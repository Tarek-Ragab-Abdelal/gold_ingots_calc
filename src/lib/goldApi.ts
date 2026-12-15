// Fetches prices.
// - Egypt: the board of its largest bullion dealer (BTC), the only accurate local
//   source. If it can't be reached, an estimate from the world gold price.
// - Everywhere else: the US gold price converted at today's exchange rate.
import { MARKETS, type MarketId } from './markets';
import { ApiError, type GoldKarat, type GoldProduct, type PriceSnapshot, type WorldPrices } from './types';

const TIMEOUT_MS = 6000;
const TROY_OUNCE_G = 31.1034768;
const PRICES_KEY = 'goldPricesV2';
const WORLD_KEY = 'worldPricesV1';
const HOUR = 60 * 60 * 1000;

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...init, signal: ctrl.signal, cache: 'no-store' });
    if (!res.ok) throw new ApiError(`HTTP ${res.status} from ${url}`, url, res.status);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export interface BtcRow { formatted_name?: string; name?: string; ask: string | number; bid: string | number }
interface BtcResponse { success: boolean; data?: { obj?: { table?: BtcRow[] } } }

const num = (v: string | number) => Number.parseFloat(String(v));

/** Turn one row of BTC's board into a product, or null for a row we don't know. */
export function mapBtcRow(row: BtcRow): GoldProduct | null {
  const label = (row.formatted_name || row.name || '').trim();
  const l = label.toLowerCase();
  const ask = num(row.ask);
  const bid = num(row.bid);
  if (!(ask > 0) || !(bid > 0)) return null;

  const gram = (karat: GoldKarat, name: string): GoldProduct =>
    ({ id: `${karat}_gold`, name, karat, kind: 'gram', weight: 1, ask, bid });
  const piece = (id: string, name: string, karat: GoldKarat, weight: number): GoldProduct =>
    ({ id, name, karat, kind: 'piece', weight, ask, bid });

  if (/^24k/.test(l)) return gram('24k', '24K Gold');
  if (/^21k/.test(l)) return gram('21k', '21K Gold');
  if (/^18k/.test(l)) return gram('18k', '18K Gold');
  if (l.includes('half') && l.includes('pound')) return piece('gold_half_pound', 'Half Pound', '21k', 4);
  if (l.includes('quarter') && l.includes('pound')) return piece('gold_quarter_pound', 'Quarter Pound', '21k', 2);
  if (l.includes('pound')) return piece('gold_pound', 'Gold Pound', '21k', 8);
  if (l.includes('ounce')) return piece('gold_ounce', 'Gold Ounce', '24k', TROY_OUNCE_G);
  const g = /^(\d+(?:\.\d+)?)\s*gram/.exec(l);
  if (g) {
    const w = Number.parseFloat(g[1]);
    return piece(`ingot_${g[1]}`, `${g[1]} Gram Ingot`, '24k', w);
  }
  return null;
}

/** 18K isn't quoted by BTC, so it is 75% of the 24K price, buy and sell alike. */
function with18k(products: GoldProduct[]): GoldProduct[] {
  if (products.some(p => p.id === '18k_gold')) return products;
  const g24 = products.find(p => p.id === '24k_gold');
  if (!g24) return products;
  const g18: GoldProduct = {
    id: '18k_gold', name: '18K Gold', karat: '18k', kind: 'gram', weight: 1,
    ask: round2(g24.ask * 0.75), bid: round2(g24.bid * 0.75), estimated: true,
  };
  const i = products.findIndex(p => p.id === '21k_gold');
  const out = [...products];
  out.splice(i >= 0 ? i + 1 : out.length, 0, g18);
  return out;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Gram products first (24K, 21K, 18K), then pieces from lightest to heaviest. */
function sortProducts(products: GoldProduct[]): GoldProduct[] {
  const order: Record<string, number> = { '24k_gold': 0, '22k_gold': 1, '21k_gold': 2, '18k_gold': 3 };
  return [...products].sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'gram' ? -1 : 1;
    if (a.kind === 'gram') return (order[a.id] ?? 9) - (order[b.id] ?? 9);
    if (a.karat !== b.karat) return a.karat === '21k' ? -1 : 1;
    return a.weight - b.weight;
  });
}

export async function fetchFromBtc(): Promise<GoldProduct[]> {
  const data = await fetchJson<BtcResponse>('https://bulliontradingcenter.com/wp-admin/admin-ajax.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'action=btc_get_stock_ajax',
  });
  const rows = data?.data?.obj?.table;
  if (!data?.success || !Array.isArray(rows)) throw new ApiError('Unexpected BTC response', 'btc');
  return productsFromBtc(rows);
}

/** BTC's rows as the app's products, in display order. */
export function productsFromBtc(rows: BtcRow[]): GoldProduct[] {
  const seen = new Set<string>();
  const products = rows.map(mapBtcRow).filter((p): p is GoldProduct => {
    if (!p || seen.has(p.id)) return false;
    seen.add(p.id);
    return true;
  });
  if (!products.some(p => p.id === '24k_gold') || !products.some(p => p.id === '21k_gold')) {
    throw new ApiError('BTC board is missing 21K or 24K', 'btc');
  }
  return sortProducts(with18k(products));
}

/** Local currency per dollar for every currency, from two free sources. */
async function fetchRates(): Promise<Record<string, number>> {
  for (const url of ['https://open.er-api.com/v6/latest/USD', 'https://api.exchangerate-api.com/v4/latest/USD']) {
    try {
      const rates = (await fetchJson<{ rates?: Record<string, number> }>(url))?.rates;
      if (rates && rates.EGP! > 0) {
        return Object.fromEntries(Object.values(MARKETS).map(m => [m.currency, rates[m.currency]!]).filter(([, r]) => Number(r) > 0));
      }
    } catch { /* try the next one */ }
  }
  throw new ApiError('No exchange rate source answered', 'fx');
}

/** The world gold price. Exchange rates move once a day, so recent ones are reused. */
export async function fetchWorld(known?: WorldPrices | null): Promise<WorldPrices> {
  const ratesAt = getStoredWorld()?.ratesAt ?? 0;
  const reuse = known && Date.now() - ratesAt < 6 * HOUR;
  const [gold, rates] = await Promise.all([
    fetchJson<{ price?: number }>('https://api.gold-api.com/price/XAU'),
    reuse ? known.rates : fetchRates(),
  ]);
  if (!gold?.price || gold.price <= 0) throw new ApiError('No world gold price', 'spot');
  const world: WorldPrices = { xau: gold.price, rates, fetchedAt: Date.now() };
  write(WORLD_KEY, { ...world, ratesAt: reuse ? ratesAt : world.fetchedAt });
  return world;
}

export async function fetchBoard(): Promise<PriceSnapshot> {
  const snap: PriceSnapshot = { products: await fetchFromBtc(), source: 'btc', fetchedAt: Date.now() };
  write(PRICES_KEY, snap);
  return snap;
}

const PURITY: Record<GoldKarat, number> = { '24k': 1, '22k': 22 / 24, '21k': 21 / 24, '18k': 18 / 24 };

/**
 * Gram prices in a country's currency from the world price. Before workmanship
 * and tax, and with no pieces: their local prices are unknown.
 */
export function worldSnapshot(world: WorldPrices, market: MarketId): PriceSnapshot {
  const g24 = (world.xau / TROY_OUNCE_G) * (world.rates[MARKETS[market].currency] ?? Number.NaN);
  // 22K is common in the Gulf but not sold in Egypt.
  const karats: GoldKarat[] = market === 'eg' ? ['24k', '21k', '18k'] : ['24k', '22k', '21k', '18k'];
  const products = karats.map((karat): GoldProduct => ({
    id: `${karat}_gold`, name: `${karat.toUpperCase()} Gold`, karat, kind: 'gram', weight: 1,
    ask: g24 * PURITY[karat], bid: g24 * PURITY[karat], estimated: true, usualFees: market === 'eg',
  }));
  return { products, source: 'spot', fetchedAt: world.fetchedAt };
}

/**
 * The prices to show in a country. In Egypt BTC's board always wins, unless BTC
 * can't be reached, the last board is over an hour old and the world price is newer.
 */
export function snapshotFor(market: MarketId, board: PriceSnapshot, world: WorldPrices, boardDown: boolean, now: number): PriceSnapshot {
  if (market !== 'eg') return worldSnapshot(world, market);
  const tooOld = now - board.fetchedAt > HOUR;
  return boardDown && tooOld && world.fetchedAt > board.fetchedAt ? worldSnapshot(world, 'eg') : board;
}

// ── local cache ───────────────────────────────────────────────
function read<T>(key: string): T | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function write(key: string, value: unknown) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(value));
  } catch { /* storage full or blocked */ }
}

/** The last BTC board fetched on this device. */
export function getStoredBoard(): PriceSnapshot | null {
  const s = read<PriceSnapshot>(PRICES_KEY);
  return s && s.source === 'btc' && Array.isArray(s.products) && s.products.length > 0 && typeof s.fetchedAt === 'number' ? s : null;
}

export function getStoredWorld(): (WorldPrices & { ratesAt: number }) | null {
  const w = read<WorldPrices & { ratesAt: number }>(WORLD_KEY);
  return w && w.xau > 0 && w.rates?.EGP! > 0 && typeof w.fetchedAt === 'number' ? w : null;
}

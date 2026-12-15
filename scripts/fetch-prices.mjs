// Saves today's prices into src/data/prices.json, so the static pages are built
// with real figures (for search engines and for the first moment of a visit).
// The app always fetches live prices on top. A source that fails keeps its last
// saved figures: this script never breaks a deploy.
import { readFile, writeFile } from 'node:fs/promises';

const FILE = new URL('../src/data/prices.json', import.meta.url);
const CURRENCIES = 'EGP SAR AED KWD QAR BHD OMR JOD IQD LBP MAD DZD TND LYD TRY USD GBP EUR INR PKR CAD AUD MYR IDR'.split(' ');

async function json(url, init) {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  return res.json();
}

async function board() {
  const data = await json('https://bulliontradingcenter.com/wp-admin/admin-ajax.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'action=btc_get_stock_ajax',
  });
  const rows = data?.data?.obj?.table;
  if (!Array.isArray(rows) || rows.length < 2) throw new Error('Unexpected BTC response');
  return { at: Date.now(), rows: rows.map(({ formatted_name, ask, bid }) => ({ formatted_name, ask, bid })) };
}

async function world() {
  const [gold, fx] = await Promise.all([
    json('https://api.gold-api.com/price/XAU'),
    json('https://open.er-api.com/v6/latest/USD'),
  ]);
  if (!(gold?.price > 0) || !(fx?.rates?.EGP > 0)) throw new Error('Unexpected world price response');
  return { at: Date.now(), xau: gold.price, rates: Object.fromEntries(CURRENCIES.map(c => [c, fx.rates[c]])) };
}

const saved = await readFile(FILE, 'utf8').then(JSON.parse).catch(() => ({}));
const [b, w] = await Promise.allSettled([board(), world()]);
for (const [name, r] of [['BTC board', b], ['World price', w]]) {
  console.log(r.status === 'fulfilled' ? `${name}: updated` : `${name}: kept the last saved figures (${r.reason.message})`);
}
const next = { board: b.value ?? saved.board, world: w.value ?? saved.world };
if (!next.board || !next.world) throw new Error('No saved prices to fall back on');
await writeFile(FILE, `${JSON.stringify(next, null, 2)}\n`);

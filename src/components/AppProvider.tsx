'use client';

// One place for prices, the chosen country and everything typed into the tools.
// It lives in the layout, so switching tools keeps all of it.
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { fetchBoard, fetchWorld, getStoredBoard, getStoredWorld, snapshotFor } from '@/lib/goldApi';
import { LocalizationService } from '@/lib/localization';
import { MARKETS, type MarketId } from '@/lib/markets';
import { moneyIn, type Money } from '@/lib/numbers';
import { hasMarketPage, href, readPath, type PageId } from '@/lib/routes';
import type { BuiltPrices } from '@/lib/seed';
import * as storage from '@/lib/storage';
import type { GoldProduct, HistoryItem, Language, PriceSnapshot, Theme, ToolInputs, WorldPrices } from '@/lib/types';

const REFRESH_MS = 5 * 60 * 1000;

interface AppState {
  lang: Language;
  /** Pick the text for the page's language. */
  t: (ar: string, en: string) => string;
  loc: LocalizationService;
  page: PageId | null;
  /** False in the static HTML and the first render, then true once saved data is loaded. */
  ready: boolean;
  theme: Theme;
  toggleTheme: () => void;

  market: MarketId;
  pickMarket: (m: MarketId) => void;
  currency: string;
  /** Money with the currency's usual decimals. */
  money: (n: number, decimals?: number) => string;
  /** Whole units for large amounts, the usual decimals for small ones. */
  moneyShort: (n: number) => string;

  snapshot: PriceSnapshot;
  products: GoldProduct[];
  /** BTC's real board: piece prices and buy-back prices are known. */
  isBoard: boolean;
  now: number;
  /** The rates the page was built with, for round example amounts that don't shift with every update. */
  builtRates: WorldPrices['rates'];
  refreshing: boolean;
  /** The last attempt to update the prices on screen failed. */
  failed: boolean;
  refresh: () => void;

  inputs: ToolInputs;
  update: (patch: Partial<ToolInputs>) => void;
  /** A typed amount in the current currency, and back again for storing. */
  show: (m: Money) => string;
  typed: (value: string) => Money;

  history: HistoryItem[];
  save: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  openSaved: (item: HistoryItem) => void;
  deleteSaved: (id: number) => void;
  clearSaved: () => void;
}

const Ctx = createContext<AppState | null>(null);

export function useApp(): AppState {
  const app = useContext(Ctx);
  if (!app) throw new Error('useApp needs AppProvider');
  return app;
}

export default function AppProvider({ lang, built, children }: Readonly<{ lang: Language; built: BuiltPrices; children: React.ReactNode }>) {
  const router = useRouter();
  const { page, market: urlMarket } = readPath(usePathname());

  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState<Theme>('light');
  const [chosen, setChosen] = useState<MarketId>('eg');
  const [inputs, setInputs] = useState<ToolInputs>(storage.DEFAULT_INPUTS);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [board, setBoard] = useState(built.board);
  const [world, setWorld] = useState<WorldPrices>(built.world);
  const [boardDown, setBoardDown] = useState(false);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [now, setNow] = useState(built.board.fetchedAt);

  // A country's own page always shows that country.
  const market = urlMarket ?? chosen;
  const loc = useMemo(() => new LocalizationService(lang), [lang]);
  const t = useCallback((ar: string, en: string) => (lang === 'ar' ? ar : en), [lang]);

  // ── what this device saved ───────────────────────────────────
  useEffect(() => {
    setTheme(storage.getTheme());
    setChosen(storage.getMarket());
    setInputs(storage.getInputs());
    setHistory(storage.getHistory());
    const b = getStoredBoard();
    if (b && b.fetchedAt > built.board.fetchedAt) setBoard(b);
    const w = getStoredWorld();
    if (w && w.fetchedAt > built.world.fetchedAt) setWorld(w);
    setNow(Date.now());
    setReady(true);
  }, [built]);

  useEffect(() => { if (ready) storage.setInputs(inputs); }, [inputs, ready]);

  // Opening a country's page carries that country over to the other tools.
  useEffect(() => {
    if (!ready || !urlMarket) return;
    setChosen(urlMarket);
    storage.setMarket(urlMarket);
  }, [ready, urlMarket]);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    storage.setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  };

  const pickMarket = (m: MarketId) => {
    setChosen(m);
    storage.setMarket(m);
    if (page === 'value' && (urlMarket ?? 'eg') !== (hasMarketPage(m) ? m : 'eg')) router.push(href('value', lang, m));
  };

  // ── prices ───────────────────────────────────────────────────
  const latest = useRef({ world, market });
  latest.current = { world, market };
  const busy = useRef<MarketId | null>(null);

  const refresh = useCallback(async () => {
    const m = latest.current.market;
    if (busy.current === m) return;
    busy.current = m;
    setRefreshing(true);
    const getWorld = () => fetchWorld(latest.current.world).then(setWorld);
    let ok = true;
    try {
      if (m === 'eg') {
        try {
          setBoard(await fetchBoard());
          setBoardDown(false);
        } catch (e) {
          console.warn('BTC prices unavailable:', e);
          setBoardDown(true);
          await getWorld();
        }
      } else {
        await getWorld();
      }
    } catch (e) {
      console.warn('World gold price unavailable:', e);
      ok = false;
    }
    // A slower answer for a country someone has left says nothing about this one.
    if (busy.current === m) {
      busy.current = null;
      setRefreshing(false);
      setFailed(!ok);
    }
    setNow(Date.now());
  }, []);

  // On arrival, on changing country, every 5 minutes and on coming back to the tab.
  const usesWorld = market !== 'eg';
  useEffect(() => {
    if (!ready) return;
    refresh();
    let last = Date.now();
    const again = () => {
      setNow(Date.now());
      if (document.visibilityState !== 'visible' || Date.now() - last < REFRESH_MS) return;
      last = Date.now();
      refresh();
    };
    const clock = setInterval(again, 30 * 1000);
    document.addEventListener('visibilitychange', again);
    window.addEventListener('online', refresh);
    return () => {
      clearInterval(clock);
      document.removeEventListener('visibilitychange', again);
      window.removeEventListener('online', refresh);
    };
  }, [ready, refresh, usesWorld]);

  const snapshot = useMemo(
    () => snapshotFor(market, board, world, boardDown, now),
    // `now` only matters once BTC is down, so a ticking clock doesn't rebuild the prices.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [market, board, world, boardDown, boardDown ? now : 0],
  );

  // ── money ────────────────────────────────────────────────────
  const { currency: code, decimals } = MARKETS[market];
  const money = (n: number, d: number = decimals) => loc.formatNumber(n, d);

  const openSaved = (item: HistoryItem) => {
    const m = item.market ?? 'eg';
    setInputs(i => storage.applyForm(i, item.form, m));
    setChosen(m);
    storage.setMarket(m);
    router.push(href(item.form.calcType === 'moneyToGold' ? 'budget' : 'value', lang, m));
  };

  const value: AppState = {
    lang, t, loc, page, ready, theme, toggleTheme,
    market, pickMarket,
    currency: loc.translate(code),
    money,
    moneyShort: n => money(n, n >= 1000 ? 0 : decimals),
    snapshot, products: snapshot.products, isBoard: snapshot.source === 'btc',
    now, refreshing, refresh, builtRates: built.world.rates,
    failed: failed || (market === 'eg' && boardDown),
    inputs,
    update: patch => setInputs(i => ({ ...i, ...patch })),
    show: m => moneyIn(m, market, world.rates),
    typed: v => ({ value: v, market }),
    history,
    save: item => setHistory(storage.addHistory(item)),
    openSaved,
    deleteSaved: id => setHistory(storage.removeHistory(id)),
    clearSaved: () => setHistory(storage.clearHistory()),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

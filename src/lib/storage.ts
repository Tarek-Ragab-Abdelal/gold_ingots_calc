// Everything the app keeps on the device: language, theme, country, what was
// typed into the tools, and saved calculations. Nothing is sent anywhere.
import { isMarket, marketFromTimeZone, type MarketId } from './markets';
import type { FormState, GoldKarat, HistoryItem, Language, Theme, ToolInputs } from './types';

const KEYS = {
  language: 'language',
  theme: 'theme',
  market: 'market',
  inputs: 'toolInputsV1',
  history: 'calcHistoryV2',
  /** The single form the app had before it was split into four tools. */
  oldForm: 'calcForm',
} as const;
const MAX_HISTORY = 50;

const none = { value: '', market: 'eg' } as const;

/**
 * Value and budget open with an example. The shop and zakat tools start empty:
 * a forgotten example there would give someone a wrong answer about their gold.
 */
export const DEFAULT_INPUTS: ToolInputs = {
  productId: '21k_gold',
  pieces: '1',
  weight: '10',
  fee: none,
  budget: { value: '250,000', market: 'eg' },
  budgetBuys: 'ingots',
  shop: { karat: '21k', weight: '', price: none, quotedFee: none, targetFee: none },
  zakat: { grams: { '24k': '', '22k': '', '21k': '', '18k': '' }, nisab: '21k' },
};

function readText(key: string): string | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
  } catch {
    return null;
  }
}
function read<T>(key: string): T | null {
  try {
    const raw = readText(key);
    return raw === null ? null : (JSON.parse(raw) as T);
  } catch {
    return null;
  }
}
function write(key: string, value: unknown) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
  } catch { /* storage full or blocked */ }
}

export const setLanguage = (l: Language) => write(KEYS.language, l);

export function getTheme(): Theme {
  const saved = readText(KEYS.theme);
  if (saved === 'light' || saved === 'dark') return saved;
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
export const setTheme = (t: Theme) => write(KEYS.theme, t);

/**
 * The country picked before, or a guess from the device's time zone. People who
 * used the app when it only covered Egypt stay on Egypt wherever they are.
 */
export function getMarket(): MarketId {
  const saved = readText(KEYS.market);
  if (isMarket(saved)) return saved;
  if (readText(KEYS.oldForm) !== null) return 'eg';
  try {
    return marketFromTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone) ?? 'eg';
  } catch {
    return 'eg';
  }
}
export const setMarket = (m: MarketId) => write(KEYS.market, m);

// ── tool inputs ──────────────────────────────────────────────
function isForm(f: unknown): f is FormState {
  const x = f as FormState;
  return !!x && (x.calcType === 'goldToMoney' || x.calcType === 'moneyToGold')
    && typeof x.productId === 'string' && typeof x.pieces === 'string' && typeof x.weight === 'string'
    && typeof x.fee === 'string' && typeof x.budget === 'string' && (x.buyMode === 'pieces' || x.buyMode === 'grams');
}

/** Ingots used to be products of their own. Now they are 24K gold of the same weight, at the same price. */
function byWeight(productId: string, weight: string): { productId: string; weight: string } {
  const grams = productId === 'gold_ounce' ? '31.1035' : /^ingot_([\d.]+)$/.exec(productId)?.[1];
  return grams ? { productId: '24k_gold', weight: grams } : { productId, weight };
}

/** Put one calculation (saved, or from the old app) into the tools' inputs. */
export function applyForm(inputs: ToolInputs, form: FormState, market: MarketId): ToolInputs {
  if (form.calcType === 'moneyToGold') {
    return { ...inputs, budget: { value: form.budget, market }, budgetBuys: /21|pound/.test(form.productId) ? 'pounds' : 'ingots' };
  }
  return { ...inputs, ...byWeight(form.productId, form.weight), pieces: form.pieces, fee: { value: form.fee, market } };
}

/** Saved inputs, checked field by field: one bad value falls back to its default. */
export function sanitizeInputs(raw: unknown): ToolInputs {
  const d = DEFAULT_INPUTS;
  const x = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>;
  const text = (v: unknown, or: string) => (typeof v === 'string' && v.length < 40 ? v : or);
  const money = (v: any, or: ToolInputs['fee']) => (v && typeof v.value === 'string' && isMarket(v.market) ? { value: text(v.value, ''), market: v.market } : or);
  const karats: GoldKarat[] = ['24k', '22k', '21k', '18k'];
  return {
    ...byWeight(text(x.productId, d.productId), text(x.weight, d.weight)),
    pieces: text(x.pieces, d.pieces),
    fee: money(x.fee, d.fee),
    budget: money(x.budget, d.budget),
    budgetBuys: x.budgetBuys === 'pounds' ? 'pounds' : 'ingots',
    shop: {
      karat: karats.includes(x.shop?.karat) ? x.shop.karat : d.shop.karat,
      weight: text(x.shop?.weight, ''),
      price: money(x.shop?.price, none),
      quotedFee: money(x.shop?.quotedFee, none),
      targetFee: money(x.shop?.targetFee, none),
    },
    zakat: {
      grams: Object.fromEntries(karats.map(k => [k, text(x.zakat?.grams?.[k], '')])) as Record<GoldKarat, string>,
      nisab: x.zakat?.nisab === '24k' ? '24k' : '21k',
    },
  };
}

export function getInputs(): ToolInputs {
  const saved = read<unknown>(KEYS.inputs);
  if (saved) return sanitizeInputs(saved);
  const old = read<unknown>(KEYS.oldForm);
  // The old app stored its defaults on the first visit; those were nobody's choice.
  if (!isForm(old) || (old.weight === '1' && old.pieces === '1' && old.budget === '100000')) return DEFAULT_INPUTS;
  return applyForm(applyForm(DEFAULT_INPUTS, { ...old, calcType: 'goldToMoney' }, 'eg'), { ...old, calcType: 'moneyToGold' }, 'eg');
}
export const setInputs = (i: ToolInputs) => write(KEYS.inputs, i);

// ── saved calculations ───────────────────────────────────────
export function getHistory(): HistoryItem[] {
  const h = read<HistoryItem[]>(KEYS.history);
  if (!Array.isArray(h)) return [];
  return h.filter(i => i && typeof i.id === 'number' && isForm(i.form) && typeof i.value === 'number')
    .sort((a, b) => b.id - a.id)
    .slice(0, MAX_HISTORY);
}
export function addHistory(item: Omit<HistoryItem, 'id' | 'timestamp'>): HistoryItem[] {
  const now = Date.now();
  const next = [{ ...item, id: now, timestamp: new Date(now).toISOString() }, ...getHistory()].slice(0, MAX_HISTORY);
  write(KEYS.history, next);
  return next;
}
export function removeHistory(id: number): HistoryItem[] {
  const next = getHistory().filter(i => i.id !== id);
  write(KEYS.history, next);
  return next;
}
export function clearHistory(): HistoryItem[] {
  write(KEYS.history, []);
  return [];
}

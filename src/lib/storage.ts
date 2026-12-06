// Everything the app keeps on the device: language, theme, the last form and saved calculations.
import type { FormState, HistoryItem, Language, Theme } from './types';

const KEYS = {
  language: 'language',
  theme: 'theme',
  form: 'calcForm',
  history: 'calcHistoryV2',
} as const;
const MAX_HISTORY = 50;

export const DEFAULT_FORM: FormState = {
  calcType: 'goldToMoney',
  productId: '21k_gold',
  pieces: '1',
  weight: '1',
  fee: '',
  budget: '100000',
  buyMode: 'pieces',
};

function read<T>(key: string): T | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(key);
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

export function getLanguage(): Language {
  try {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(KEYS.language) : null;
    if (saved === 'en' || saved === 'ar') return saved;
    const langs = typeof navigator !== 'undefined'
      ? (navigator.languages?.length ? Array.from(navigator.languages) : [navigator.language])
      : [];
    return langs.some(l => l?.toLowerCase().startsWith('ar')) ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}
export const setLanguage = (l: Language) => write(KEYS.language, l);

export function getTheme(): Theme {
  try {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(KEYS.theme) : null;
    if (saved === 'light' || saved === 'dark') return saved;
    return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}
export const setTheme = (t: Theme) => write(KEYS.theme, t);

function isForm(f: unknown): f is FormState {
  const x = f as FormState;
  return !!x && (x.calcType === 'goldToMoney' || x.calcType === 'moneyToGold')
    && typeof x.productId === 'string' && typeof x.pieces === 'string' && typeof x.weight === 'string'
    && typeof x.fee === 'string' && typeof x.budget === 'string' && (x.buyMode === 'pieces' || x.buyMode === 'grams');
}

export function getForm(): FormState {
  const f = read<FormState>(KEYS.form);
  return isForm(f) ? f : DEFAULT_FORM;
}
export const setForm = (f: FormState) => write(KEYS.form, f);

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

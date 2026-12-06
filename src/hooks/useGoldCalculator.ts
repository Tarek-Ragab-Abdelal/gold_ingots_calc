import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchPrices, fetchUsdEgp, getStoredRate, getStoredSnapshot } from '@/lib/goldApi';
import { calculate, findProduct, piecesOf } from '@/lib/calculator';
import { LocalizationService } from '@/lib/localization';
import * as storage from '@/lib/storage';
import type {
  CalculationResult, FormState, HistoryItem, Language, PriceSnapshot, Theme, ToastType,
} from '@/lib/types';

export interface Toast { id: number; message: string; type: ToastType }

const REFRESH_MS = 5 * 60 * 1000;

export type PriceStatus = 'idle' | 'loading' | 'error';

export function useGoldCalculator() {
  const [language, setLanguage] = useState<Language>('en');
  const [theme, setTheme] = useState<Theme>('light');

  const [snapshot, setSnapshot] = useState<PriceSnapshot | null>(null);
  const [usdEgp, setUsdEgp] = useState<number | null>(null);
  const [status, setStatus] = useState<PriceStatus>('loading');
  const [now, setNow] = useState(() => Date.now());

  const [form, setFormState] = useState<FormState>(storage.DEFAULT_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);
  const [hydrated, setHydrated] = useState(false);

  const locRef = useRef(new LocalizationService(language));
  if (locRef.current.getCurrentLanguage() !== language) locRef.current.setLanguage(language);
  const loc = locRef.current;
  const t = loc.translate.bind(loc);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = ++toastId.current;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(x => x.id !== id)), 2800);
  }, []);

  // ── restore saved state ──────────────────────────────────────
  useEffect(() => {
    setLanguage(storage.getLanguage());
    setTheme(storage.getTheme());
    setFormState(storage.getForm());
    setHistory(storage.getHistory());
    const cached = getStoredSnapshot();
    if (cached) setSnapshot(cached);
    const rate = getStoredRate();
    if (rate) setUsdEgp(rate.rate);
    setHydrated(true);
  }, []);

  useEffect(() => { document.documentElement.setAttribute('data-theme', theme); }, [theme]);
  useEffect(() => {
    document.documentElement.setAttribute('lang', language);
    document.documentElement.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
  }, [language]);
  useEffect(() => { if (hydrated) storage.setForm(form); }, [form, hydrated]);

  // ── prices ───────────────────────────────────────────────────
  const inFlight = useRef(false);
  const snapRef = useRef<PriceSnapshot | null>(null);
  snapRef.current = snapshot;

  const refresh = useCallback(async (userAsked = false) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setStatus('loading');
    fetchUsdEgp().then(setUsdEgp).catch(() => { /* keep the last rate */ });
    try {
      const snap = await fetchPrices();
      // An estimate never replaces real dealer prices fetched in the last hour.
      const prev = snapRef.current;
      const keepPrev = snap.source === 'spot' && prev?.source === 'btc' && Date.now() - prev.fetchedAt < 60 * 60 * 1000;
      if (!keepPrev) setSnapshot(snap);
      setStatus('idle');
      if (userAsked) showToast(locRef.current.translate('Prices updated'), 'success');
    } catch {
      setStatus('error');
      if (userAsked || snapRef.current) showToast(locRef.current.translate('Could not update prices'), 'error');
    } finally {
      inFlight.current = false;
      setNow(Date.now());
    }
  }, [showToast]);

  useEffect(() => {
    if (!hydrated) return;
    refresh();
    // Refresh every 5 minutes while the page is visible, and on coming back to it.
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') refresh();
    }, REFRESH_MS);
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      setNow(Date.now());
      const s = snapRef.current;
      if (!s || Date.now() - s.fetchedAt > REFRESH_MS) refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    const clock = setInterval(() => setNow(Date.now()), 30 * 1000);
    return () => { clearInterval(timer); clearInterval(clock); document.removeEventListener('visibilitychange', onVisible); };
  }, [hydrated, refresh]);

  const products = useMemo(() => snapshot?.products ?? [], [snapshot]);

  // If the chosen product isn't on the current board (e.g. pieces during an
  // estimate), fall back to the same karat by the gram.
  useEffect(() => {
    if (products.length === 0 || findProduct(products, form.productId)) return;
    const karat = /18/.test(form.productId) ? '18k' : /21|pound/.test(form.productId) ? '21k' : '24k';
    setFormState(f => ({ ...f, productId: `${karat}_gold` }));
  }, [products, form.productId]);

  // ── form ─────────────────────────────────────────────────────
  const updateForm = useCallback((patch: Partial<FormState>) => {
    setFormState(f => {
      const next = { ...f, ...patch };
      // A typed workmanship belongs to one product; start fresh on another.
      if (patch.productId && patch.productId !== f.productId) next.fee = '';
      return next;
    });
  }, []);

  const { errors, result } = useMemo(() => calculate(form, products), [form, products]);
  const product = findProduct(products, form.productId);
  const hasPiecesForKarat = product ? piecesOf(products, product.karat).length > 0 : false;

  /** Errors show once a field has a value, or after Calculate is pressed. */
  const visibleErrors = useMemo(() => {
    // With no prices there is nothing to choose from; the board explains why.
    if (products.length === 0) return {};
    if (submitted) return errors;
    const shown: typeof errors = {};
    for (const [k, v] of Object.entries(errors) as [keyof typeof errors, string][]) {
      const value = k === 'product' ? form.productId : form[k];
      if (value && value.trim() !== '') shown[k] = v;
    }
    return shown;
  }, [errors, submitted, form, products.length]);

  const submit = (): CalculationResult | null => {
    setSubmitted(true);
    if (!result) showToast(t('Fix the highlighted fields'), 'warning');
    return result;
  };

  // ── history ──────────────────────────────────────────────────
  const summarize = (r: CalculationResult): Omit<HistoryItem, 'id' | 'timestamp'> => {
    const base = { form, productName: r.product.name, karat: r.product.karat };
    if (r.type === 'goldToMoney') {
      const detail = r.product.kind === 'piece'
        ? `${r.pieces} × ${loc.formatGrams(r.weightPerPiece)} g`
        : `${loc.formatGrams(r.pieces)} × ${loc.formatGrams(r.weightPerPiece)} g`;
      return { ...base, value: r.sellTotal, unit: 'EGP', detail };
    }
    return { ...base, value: r.grams, unit: 'g', detail: `${loc.formatAmount(r.budget)} EGP` };
  };

  const save = () => {
    const r = submit();
    if (!r) return;
    if (r.type === 'moneyToGold' && r.grams <= 0) {
      showToast(t('Nothing to save: the budget buys no gold'), 'warning');
      return;
    }
    setHistory(storage.addHistory(summarize(r)));
    showToast(t('Saved'), 'success');
  };

  const openHistory = () => { setHistory(storage.getHistory()); setShowHistory(true); };
  const restoreHistory = (item: HistoryItem) => {
    setFormState(item.form);
    setSubmitted(true);
    setShowHistory(false);
  };
  const deleteHistory = (id: number) => setHistory(storage.removeHistory(id));
  const clearAllHistory = () => setHistory(storage.clearHistory());

  // ── copy / share ─────────────────────────────────────────────
  const describe = (r: CalculationResult): string => {
    const name = loc.productName(r.product.name);
    const egp = (n: number) => loc.formatPrice(n);
    const ar = language === 'ar';
    if (r.type === 'goldToMoney') {
      const qty = r.product.kind === 'piece' ? loc.pieces(r.pieces) : `${loc.formatGrams(r.totalWeight)} ${t('g')}`;
      return ar
        ? `${name}، ${qty}: الشراء ${egp(r.buyTotal)}، البيع ${egp(r.sellTotal)}`
        : `${name}, ${qty}: buy ${egp(r.buyTotal)}, sell ${egp(r.sellTotal)}`;
    }
    const got = r.mode === 'grams' ? `${loc.formatGrams(r.grams)} ${t('g')}`
      : r.items.map(i => `${loc.productName(i.product.name)} × ${i.count}`).join(ar ? '، ' : ', ') || '—';
    return ar
      ? `${egp(r.budget)} تشتري ${got} (${name})`
      : `${egp(r.budget)} buys ${got} (${name})`;
  };

  const copyResult = () => {
    if (!result) return;
    navigator.clipboard?.writeText(describe(result)).then(
      () => showToast(t('Copied'), 'success'),
      () => showToast(t('Could not copy'), 'error'),
    );
  };

  const share = () => {
    const ar = language === 'ar';
    const title = ar ? 'حاسبة الذهب' : 'Gold calculator';
    const text = ar
      ? 'احسب قيمة الذهب في مصر بأسعار اليوم، بالمصنعية'
      : 'Price gold in Egypt at today’s rate, with workmanship';
    const url = location.origin + '/';
    if (navigator.share) {
      navigator.share({ title, text, url }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(`${text} ${url}`).then(() => showToast(t('Link copied'), 'success'), () => {});
    }
  };

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    storage.setTheme(next);
  };
  const toggleLanguage = () => {
    const next: Language = language === 'en' ? 'ar' : 'en';
    setLanguage(next);
    storage.setLanguage(next);
  };

  return {
    language, theme, toasts, loc,
    snapshot, products, usdEgp, status, now,
    form, product, hasPiecesForKarat, errors: visibleErrors, result,
    showHistory, history,
    updateForm, submit, save, refresh,
    openHistory, restoreHistory, deleteHistory, clearAllHistory, setShowHistory,
    copyResult, share, toggleTheme, toggleLanguage,
  };
}

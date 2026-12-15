// Translations and number formatting. Numbers use Western digits in both
// languages, which is what Egyptian dealers' boards use.
import type { Language } from './types';

const AR: Record<string, string> = {
  // products
  '24K Gold': 'ذهب عيار 24',
  '22K Gold': 'ذهب عيار 22',
  '21K Gold': 'ذهب عيار 21',
  '18K Gold': 'ذهب عيار 18',
  'Gold Pound': 'جنيه ذهب',
  'Half Pound': 'نصف جنيه ذهب',
  'Quarter Pound': 'ربع جنيه ذهب',
  'Gold Ounce': 'أونصة ذهب',
  // units
  'EGP': 'ج.م',
  'g': 'جم',
  'per gram': 'للجرام',
};

/** Arabic counts: one hour, two hours (its own word), 3 to 10 plural, then singular again. */
function arCount(n: number, one: string, two: string, few: string): string {
  if (n === 1) return one;
  if (n === 2) return two;
  return `${n} ${n <= 10 ? few : one}`;
}

export class LocalizationService {
  private lang: Language;
  private amount = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  constructor(lang: Language = 'en') {
    this.lang = lang;
  }

  getCurrentLanguage(): Language { return this.lang; }
  setLanguage(lang: Language) { this.lang = lang; }
  isRTL() { return this.lang === 'ar'; }

  /** English text is the key; Arabic comes from the table, or a "N Gram Ingot" pattern. */
  translate(key: string): string {
    if (this.lang === 'en') return key;
    if (AR[key]) return AR[key];
    const ingot = /^(\d+(?:\.\d+)?) Gram Ingot$/.exec(key);
    if (ingot) return `سبيكة ${ingot[1]} جرام`;
    return key;
  }

  /** Product name, e.g. "5 g ingot" / "سبيكة 5 جرام". */
  productName(name: string): string {
    const ingot = /^(\d+(?:\.\d+)?) Gram Ingot$/.exec(name);
    if (ingot && this.lang === 'en') return `${ingot[1]} g ingot`;
    return this.translate(name);
  }

  /** Two decimals, grouped: 5,906.10 */
  formatAmount(n: number): string {
    return Number.isFinite(n) ? this.amount.format(n) : '--';
  }

  /** Money with its unit: 5,906.10 EGP / 5,906.10 ج.م */
  formatPrice(n: number): string {
    return `${this.formatAmount(n)} ${this.translate('EGP')}`;
  }

  /** Amounts that fit a small button: 250,000 in full, then "20 million". */
  formatBrief(n: number): string {
    if (n < 1e6) return this.formatNumber(n, 0);
    return new Intl.NumberFormat(this.lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
  }

  formatNumber(n: number, digits = 2): string {
    if (!Number.isFinite(n)) return '--';
    return new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
  }

  /** Grams with only the decimals that matter: 8, 31.1, 16.932 */
  formatGrams(n: number, max = 3): string {
    if (!Number.isFinite(n)) return '--';
    return new Intl.NumberFormat('en-US', { maximumFractionDigits: max }).format(n);
  }

  /** "1 piece" / "3 pieces", "قطعة واحدة" / "3 قطع" */
  pieces(n: number): string {
    const s = this.formatGrams(n, 2);
    if (this.lang === 'en') return `${s} ${n === 1 ? 'piece' : 'pieces'}`;
    if (n === 1) return 'قطعة واحدة';
    if (n === 2) return 'قطعتان';
    return `${s} ${n >= 3 && n <= 10 && Number.isInteger(n) ? 'قطع' : 'قطعة'}`;
  }

  /** "Updated 3 min ago" */
  ago(ms: number): string {
    const min = Math.max(0, Math.round(ms / 60000));
    const ar = this.lang === 'ar';
    if (min < 1) return ar ? 'الآن' : 'just now';
    if (min < 60) return ar ? `منذ ${arCount(min, 'دقيقة', 'دقيقتين', 'دقائق')}` : `${min} min ago`;
    const h = Math.round(min / 60);
    if (h < 24) return ar ? `منذ ${arCount(h, 'ساعة', 'ساعتين', 'ساعات')}` : `${h} h ago`;
    const d = Math.round(h / 24);
    return ar ? `منذ ${arCount(d, 'يوم', 'يومين', 'أيام')}` : `${d} d ago`;
  }
}

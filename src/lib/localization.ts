// Localization service for the Gold Calculator App
import { Language, LocalizationData } from './types';

export class LocalizationService {
  private currentLanguage: Language;
  private numberFormatter: Intl.NumberFormat | null = null;

  private readonly translations: LocalizationData = {
    en: {
      "5 Gram Ingot": "5 Gram Ingot",
      "10 Gram Ingot": "10 Gram Ingot",
      "20 Gram Ingot": "20 Gram Ingot",
      "Gold Ounce": "Gold Ounce",
      "50 Gram Ingot": "50 Gram Ingot",
      "100 Gram Ingot": "100 Gram Ingot",
      "Gold Pound": "Gold Pound",
      "21K/ Gold": "21K Gold",
      "24K/ Gold": "24K Gold",
      "Loading prices...": "Loading prices...",
      "Fetching latest prices...": "Fetching latest prices...",
      "Please wait...": "Please wait...",
      "Refreshing data...": "Refreshing data...",
      "USD/EGP:": "USD/EGP:",
      "Exchange rate updated": "Exchange rate updated",
      "Failed to update exchange rate": "Failed to update exchange rate",
      "Prices updated successfully": "Prices updated successfully",
      "Error fetching prices": "Error fetching prices",
      "Failed to fetch from all sources": "Failed to fetch from all sources",
      "Calculation saved": "Calculation saved",
      "Please select a product": "Please select a product",
      "Please enter a valid quantity": "Please enter a valid quantity",
      "Please enter a valid amount": "Please enter a valid amount",
      "pieces": "pieces",
      "Product": "Product",
      "Quantity": "Quantity",
      "Unit Price": "Unit price",
      "Total Value": "Total value",
      "Money Amount": "Budget",
      "You Can Get": "You can get",
      "Remaining Amount": "Left over",
      "Gold to Money": "Gold to Money",
      "Money to Gold": "Money to Gold",
      "Buy (You pay)": "Buy, you pay",
      "Sell (You get)": "Sell, you get",
      "Weight total": "Total weight",
      "Fee": "Workmanship",
      "Final Cost": "Final cost",
      "Final Amount": "Final amount",
      "Gold Equivalent": "Gold equivalent",
      "No history yet": "No history yet",
      "Final Value": "Final value",
      "Link copied": "Link copied",
      "Calculation copied": "Calculation copied",
      "Copied": "Copied",
      "BTC Gold Calculator": "BTC Gold Calculator",
      "Quick gold value & conversion — Egypt (EGP)": "Quick gold value & conversion — Egypt (EGP)",
      "18K Gold": "18K Gold",
      "21K Gold": "21K Gold",
      "24K Gold": "24K Gold",
      "EGP / g": "EGP / g",
      "Price Warning": "Price Warning",
      "Prices may not be accurate": "Prices may not be accurate",
      "Using fallback price source": "Using fallback price source",
      "Fallback API Warning": "Using a backup price source, so prices may be a few minutes old",
      "Auto Fee": "Auto Fee",
      "Fee automatically calculated": "Fee automatically calculated based on gold type",
      "Product Breakdown": "Product Breakdown",
      "Optimal Purchase": "Best mix of pieces",
      "Gold Pound (8g)": "Gold Pound (8g)",
      "Half Pound (4g)": "Half Pound (4g)", 
      "Quarter Pound (2g)": "Quarter Pound (2g)",
      "Refresh Prices": "Refresh Prices",
      "History": "History",
      "Share": "Share",
      "Gold Savings Calculator": "Gold Savings Calculator",
      "Select Product": "Select Product",
      "Choose a product...": "Choose a product...",
      "Calculation Type": "Calculation Type",
      "Quantity / Pieces": "Quantity / Pieces",
      "Weight per piece (g)": "Weight per piece (g)",
      "Auto for ingots": "Auto for ingots",
      "Money Amount (EGP)": "Money Amount (EGP)",
      "Prefer whole pieces? (min size)": "Prefer whole pieces?",
      "Whole pieces (e.g., ingots/coins)": "Whole pieces",
      "Allow grams (fractional)": "Allow grams",
      "Fee (%)": "Fee (%)",
      "Rounding": "Rounding",
      "No rounding": "No rounding",
      "2 decimals": "2 decimals",
      "Round to whole": "Round to whole",
      "Calculate": "Calculate",
      "Save": "Save",
      "Calculation Results": "Calculation Results",
      "Copy": "Copy",
      "Enter quantity": "Enter quantity",
      "Enter amount": "Enter amount",
      "Weight": "Weight",
      "Fee/g": "Fee/g",
      "Cost": "Cost",
      "Remaining Money": "Money left",
      "No calculation to save": "Calculate first, then save",
      "Copy failed": "Could not copy",
      "Calculation failed": "Calculation failed",
      "Validation error": "Check the values you entered",
      "Optional": "Optional",
      "g": "g",
      "EGP": "EGP",
      "per gram": "per gram",
      "2% of value": "2% of value"
    },
    ar: {
      "5 Gram Ingot": "سبيكة 5 جرام",
      "10 Gram Ingot": "سبيكة 10 جرام",
      "20 Gram Ingot": "سبيكة 20 جرام",
      "Gold Ounce": "أونصة الذهب",
      "50 Gram Ingot": "سبيكة 50 جرام",
      "100 Gram Ingot": "سبيكة 100 جرام",
      "Gold Pound": "الجنيه الذهب",
      "21K/ Gold": "ذهب عيار 21",
      "24K/ Gold": "ذهب عيار 24",
      "Loading prices...": "جاري تحميل الأسعار...",
      "Fetching latest prices...": "جاري جلب أحدث الأسعار...",
      "Please wait...": "يرجى الانتظار...",
      "Refreshing data...": "جاري تحديث البيانات...",
      "USD/EGP:": "دولار/جنيه:",
      "Exchange rate updated": "تم تحديث سعر الصرف",
      "Failed to update exchange rate": "فشل في تحديث سعر الصرف",
      "Prices updated successfully": "تم تحديث الأسعار بنجاح",
      "Error fetching prices": "خطأ في تحميل الأسعار",
      "Failed to fetch from all sources": "فشل في تحميل الأسعار من جميع المصادر",
      "Calculation saved": "تم حفظ العملية الحسابية",
      "Please select a product": "يرجى اختيار منتج",
      "Please enter a valid quantity": "يرجى إدخال كمية صحيحة",
      "Please enter a valid amount": "يرجى إدخال مبلغ صحيح",
      "pieces": "قطعة",
      "Product": "المنتج",
      "Quantity": "الكمية",
      "Unit Price": "سعر الوحدة",
      "Total Value": "القيمة الإجمالية",
      "Money Amount": "المبلغ المالي",
      "You Can Get": "يمكنك الحصول على",
      "Remaining Amount": "المبلغ المتبقي",
      "Gold to Money": "الذهب إلى نقود",
      "Money to Gold": "النقود إلى ذهب",
      "Buy (You pay)": "شراء، تدفع",
      "Sell (You get)": "بيع، تحصل على",
      "Weight total": "إجمالي الوزن",
      "Fee": "المصنعية",
      "Final Cost": "التكلفة النهائية",
      "Final Amount": "المبلغ النهائي",
      "Gold Equivalent": "المعادل الذهبي",
      "No history yet": "لا توجد عمليات بعد",
      "Final Value": "القيمة النهائية",
      "Link copied": "تم نسخ الرابط",
      "Calculation copied": "تم نسخ الحساب",
      "Copied": "تم النسخ",
      "BTC Gold Calculator": "حاسبة الذهب BTC",
      "Quick gold value & conversion — Egypt (EGP)": "حاسب الذهب السريع — مصر (ج.م)",
      "18K Gold": "ذهب عيار 18",
      "21K Gold": "ذهب عيار 21",
      "24K Gold": "ذهب عيار 24",
      "EGP / g": "ج.م / جرام",
      "Price Warning": "تحذير السعر",
      "Prices may not be accurate": "الأسعار قد لا تكون دقيقة",
      "Using fallback price source": "استخدام مصدر أسعار احتياطي",
      "Fallback API Warning": "نستخدم مصدر أسعار احتياطي، وقد تكون الأسعار متأخرة قليلاً",
      "Auto Fee": "رسوم تلقائية",
      "Fee automatically calculated": "الرسوم محسوبة تلقائياً حسب نوع الذهب",
      "Product Breakdown": "تفصيل المنتجات",
      "Optimal Purchase": "أفضل توزيع للقطع",
      "Gold Pound (8g)": "جنيه ذهب (8 جرام)",
      "Half Pound (4g)": "نصف جنيه (4 جرام)",
      "Quarter Pound (2g)": "ربع جنيه (2 جرام)",
      "Refresh Prices": "تحديث الأسعار",
      "History": "السجل",
      "Share": "مشاركة",
      "Gold Savings Calculator": "حاسبة مدخرات الذهب",
      "Select Product": "اختر المنتج",
      "Choose a product...": "اختر منتج...",
      "Calculation Type": "نوع العملية",
      "Quantity / Pieces": "الكمية / القطع",
      "Weight per piece (g)": "وزن القطعة (جرام)",
      "Auto for ingots": "تلقائي للسبائك",
      "Money Amount (EGP)": "المبلغ (ج.م)",
      "Prefer whole pieces? (min size)": "تفضيل قطع كاملة؟",
      "Whole pieces (e.g., ingots/coins)": "قطع كاملة (سبائك/عملات)",
      "Allow grams (fractional)": "السماح بالجرامات",
      "Fee (%)": "رسوم (%)",
      "Rounding": "التقريب",
      "No rounding": "لا تقريب",
      "2 decimals": "2 أرقام عشرية",
      "Round to whole": "تقريب للأقرب",
      "Calculate": "احسب",
      "Save": "حفظ",
      "Calculation Results": "نتائج الحساب",
      "Copy": "نسخ",
      "Enter quantity": "أدخل الكمية",
      "Enter amount": "أدخل المبلغ",
      "Weight": "الوزن",
      "Fee/g": "رسوم/جرام",
      "Cost": "التكلفة",
      "Remaining Money": "المتبقي",
      "No calculation to save": "احسب أولاً ثم احفظ",
      "Copy failed": "تعذّر النسخ",
      "Calculation failed": "تعذّر الحساب",
      "Validation error": "راجع القيم المدخلة",
      "Optional": "اختياري",
      "g": "جم",
      "EGP": "ج.م",
      "per gram": "للجرام",
      "2% of value": "2% من القيمة"
    }
  };

  constructor(initialLanguage: Language = 'en') {
    this.currentLanguage = initialLanguage;
    this.updateNumberFormatter();
  }

  getCurrentLanguage(): Language {
    return this.currentLanguage;
  }

  setLanguage(language: Language): void {
    this.currentLanguage = language;
    this.updateNumberFormatter();
  }

  toggleLanguage(): Language {
    this.currentLanguage = this.currentLanguage === 'en' ? 'ar' : 'en';
    this.updateNumberFormatter();
    return this.currentLanguage;
  }

  translate(key: string): string {
    const translations = this.translations[this.currentLanguage];
    return translations[key] || key;
  }

  /** Grouped number with Western digits in both languages, e.g. 5,906.10 */
  formatAmount(num: number, digits: number = 2): string {
    if (Number.isNaN(num)) return '--';
    return this.numberFormatter
      ? this.numberFormatter.format(num)
      : num.toFixed(digits);
  }

  /** Money with its unit after the figure, e.g. 5,906.10 EGP or 5,906.10 ج.م */
  formatPrice(price: number): string {
    if (Number.isNaN(price)) return '--';
    return `${this.formatAmount(price)} ${this.translate('EGP')}`;
  }

  formatNumber(num: number, digits: number = 2): string {
    if (Number.isNaN(num)) return '--';
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(num);
  }

  isRTL(): boolean {
    return this.currentLanguage === 'ar';
  }

  private updateNumberFormatter(): void {
    // One digit system everywhere: Western digits, also in Arabic.
    this.numberFormatter = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  // Get all available translations for a specific key (useful for debugging)
  getAllTranslations(key: string): { [lang in Language]: string } {
    return {
      en: this.translations.en[key] || key,
      ar: this.translations.ar[key] || key
    };
  }

  // Add new translation at runtime
  addTranslation(key: string, translations: Partial<{ [lang in Language]: string }>): void {
    if (translations.en) {
      this.translations.en[key] = translations.en;
    }
    if (translations.ar) {
      this.translations.ar[key] = translations.ar;
    }
  }

  // Get direction for CSS
  getDirection(): 'ltr' | 'rtl' {
    return this.isRTL() ? 'rtl' : 'ltr';
  }
}
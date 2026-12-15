// The countries the app prices in. Egypt uses BTC's local board; everywhere else
// is the US gold price converted to the local currency.
export const MARKETS = {
  eg: { ar: 'مصر', en: 'Egypt', currency: 'EGP', decimals: 2, zones: ['Africa/Cairo'] },
  sa: { ar: 'السعودية', en: 'Saudi Arabia', currency: 'SAR', decimals: 2, zones: ['Asia/Riyadh'] },
  ae: { ar: 'الإمارات', en: 'UAE', currency: 'AED', decimals: 2, zones: ['Asia/Dubai'] },
  kw: { ar: 'الكويت', en: 'Kuwait', currency: 'KWD', decimals: 3, zones: ['Asia/Kuwait'] },
  qa: { ar: 'قطر', en: 'Qatar', currency: 'QAR', decimals: 2, zones: ['Asia/Qatar'] },
  bh: { ar: 'البحرين', en: 'Bahrain', currency: 'BHD', decimals: 3, zones: ['Asia/Bahrain'] },
  om: { ar: 'عُمان', en: 'Oman', currency: 'OMR', decimals: 3, zones: ['Asia/Muscat'] },
  jo: { ar: 'الأردن', en: 'Jordan', currency: 'JOD', decimals: 3, zones: ['Asia/Amman'] },
  iq: { ar: 'العراق', en: 'Iraq', currency: 'IQD', decimals: 0, zones: ['Asia/Baghdad'] },
  lb: { ar: 'لبنان', en: 'Lebanon', currency: 'LBP', decimals: 0, zones: ['Asia/Beirut'] },
  ma: { ar: 'المغرب', en: 'Morocco', currency: 'MAD', decimals: 2, zones: ['Africa/Casablanca'] },
  dz: { ar: 'الجزائر', en: 'Algeria', currency: 'DZD', decimals: 2, zones: ['Africa/Algiers'] },
  tn: { ar: 'تونس', en: 'Tunisia', currency: 'TND', decimals: 3, zones: ['Africa/Tunis'] },
  ly: { ar: 'ليبيا', en: 'Libya', currency: 'LYD', decimals: 3, zones: ['Africa/Tripoli'] },
  tr: { ar: 'تركيا', en: 'Turkey', currency: 'TRY', decimals: 2, zones: ['Europe/Istanbul'] },
  // No time zones for the US on purpose: Google's crawler runs on US time, and
  // the default pages must show it Egypt's prices.
  us: { ar: 'الولايات المتحدة', en: 'United States', currency: 'USD', decimals: 2, zones: [] },
  gb: { ar: 'بريطانيا', en: 'United Kingdom', currency: 'GBP', decimals: 2, zones: ['Europe/London'] },
  de: { ar: 'ألمانيا', en: 'Germany', currency: 'EUR', decimals: 2, zones: ['Europe/Berlin'] },
  in: { ar: 'الهند', en: 'India', currency: 'INR', decimals: 2, zones: ['Asia/Kolkata', 'Asia/Calcutta'] },
  pk: { ar: 'باكستان', en: 'Pakistan', currency: 'PKR', decimals: 2, zones: ['Asia/Karachi'] },
  ca: { ar: 'كندا', en: 'Canada', currency: 'CAD', decimals: 2, zones: ['America/Toronto', 'America/Vancouver', 'America/Edmonton', 'America/Winnipeg', 'America/Halifax'] },
  au: { ar: 'أستراليا', en: 'Australia', currency: 'AUD', decimals: 2, zones: ['Australia/Sydney', 'Australia/Melbourne', 'Australia/Brisbane', 'Australia/Perth', 'Australia/Adelaide'] },
  my: { ar: 'ماليزيا', en: 'Malaysia', currency: 'MYR', decimals: 2, zones: ['Asia/Kuala_Lumpur'] },
  id: { ar: 'إندونيسيا', en: 'Indonesia', currency: 'IDR', decimals: 0, zones: ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'] },
} as const satisfies Record<string, { ar: string; en: string; currency: string; decimals: number; zones: readonly string[] }>;

export type MarketId = keyof typeof MARKETS;
export const MARKET_IDS = Object.keys(MARKETS) as MarketId[];

export const isMarket = (x: unknown): x is MarketId => typeof x === 'string' && Object.prototype.hasOwnProperty.call(MARKETS, x);

/** The country's name as it reads after "in": "the UAE", "Egypt". */
export function placeName(id: MarketId, lang: 'ar' | 'en'): string {
  if (lang === 'ar') return MARKETS[id].ar;
  return (['ae', 'us', 'gb'].includes(id) ? 'the ' : '') + MARKETS[id].en;
}

export function marketFromTimeZone(zone: string | undefined): MarketId | null {
  if (!zone) return null;
  return MARKET_IDS.find(id => (MARKETS[id].zones as readonly string[]).includes(zone)) ?? null;
}

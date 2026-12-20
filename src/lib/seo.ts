// Titles, descriptions and language links for every page.
import type { Metadata, Viewport } from 'next';
import { MARKETS, placeName, type MarketId } from './markets';
import { SITE, href, type PageId } from './routes';
import type { Language } from './types';

type Copy = Record<Language, [title: string, description: string]>;

const COPY: Record<PageId, Copy> = {
  home: {
    ar: ['سعر الذهب اليوم في مصر BTC عيار 21 و24 | حاسبة الذهب', 'سعر الذهب اليوم في مصر من لوحة BTC: عيار 24 و21 و18 والسبائك والجنيه الذهب، مع حاسبة لسعر الشراء بالمصنعية وسعر البيع وزكاة الذهب. مجاناً وبدون حساب.'],
    en: ['BTC gold price today in Egypt, 21K and 24K | Gold Calculator', 'Today’s BTC gold prices in Egypt for 24K, 21K, 18K, ingots and gold pounds, with a calculator for buy price with workmanship, sell value and zakat. Free.'],
  },
  value: {
    ar: ['احسب سعر الذهب اليوم بالمصنعية في مصر | حاسبة الذهب', 'اكتب الوزن والعيار لتعرف سعر شراء الذهب اليوم بالمصنعية وسعر بيعه. عيار 21 و24 و18 والجنيه الذهب وسبائك BTC من 5 إلى 100 جرام.'],
    en: ['Gold price calculator for Egypt, workmanship included | Gold Calculator', 'Enter the weight and karat to see what gold costs today with workmanship, and what it sells for. 21K, 24K, 18K, gold pounds and BTC ingots from 5 to 100 g.'],
  },
  budget: {
    ar: ['كم جرام ذهب أشتري بميزانيتي؟ سبائك وجنيهات | حاسبة الذهب', 'اكتب المبلغ لتعرف أفضل توزيع من السبائك أو الجنيهات الذهب بأسعار اليوم في مصر، والباقي معك، وقيمته لو بعته.'],
    en: ['How much gold can I buy with my budget? | Gold Calculator', 'Enter an amount to see the best mix of gold ingots or pounds at today’s prices in Egypt, what is left over, and what it would sell for.'],
  },
  shop: {
    ar: ['هل سعر محل الذهب عادل؟ اعرف المصنعية الحقيقية | حاسبة الذهب', 'اكتب وزن القطعة وسعر المحل لتعرف كم تدفع فوق قيمة الذهب للجرام، وقارنه بمصنعية السبائك والجنيه الذهب قبل أن تشتري.'],
    en: ['Is the jeweller’s gold price fair? Check the markup | Gold Calculator', 'Enter the weight and the price you were quoted to see how much you pay above the gold per gram, and compare it with ingots and gold pounds before you buy.'],
  },
  zakat: {
    ar: ['حاسبة زكاة الذهب: النصاب ومقدار الزكاة بسعر اليوم', 'اكتب وزن ذهبك المدّخر لتعرف هل بلغ نصاب 85 جراماً وكم زكاته اليوم بالنقود أو بالذهب، وفق دار الإفتاء المصرية.'],
    en: ['Gold zakat calculator: nisab and amount at today’s price', 'Enter the weight of your saved gold to see if it reaches the 85 g nisab and what zakat is due today, in cash or in gold.'],
  },
  guide: {
    ar: ['دليل استخدام حاسبة الذهب', 'كيف تحسب قيمة الذهب بالمصنعية، وتختار أفضل سبائك لميزانيتك، وتفحص سعر المحل، وتحسب زكاة الذهب، خطوة بخطوة.'],
    en: ['How to use the Gold Calculator', 'How to value gold with workmanship, pick the best ingots for a budget, check a shop’s price and work out gold zakat, step by step.'],
  },
  about: {
    ar: ['عن مطور حاسبة الذهب، طارق رجب', 'طارق رجب، مهندس برمجيات ومطور سحابي من القاهرة، صانع حاسبة الذهب المجانية ومفتوحة المصدر.'],
    en: ['About Tarek Ragab, maker of the Gold Calculator', 'Tarek Ragab is a software engineer and cloud developer from Cairo, and the maker of this free, open-source gold calculator.'],
  },
};

const CURRENCY_AR: Partial<Record<MarketId, string>> = { sa: 'بالريال السعودي', ae: 'بالدرهم', kw: 'بالدينار الكويتي', qa: 'بالريال القطري' };

function copyFor(page: PageId, lang: Language, market?: MarketId): [string, string] {
  if (!market) return COPY[page][lang];
  const place = placeName(market, lang);
  const code = MARKETS[market].currency;
  return lang === 'ar'
    ? [`سعر الذهب اليوم في ${place} ${CURRENCY_AR[market] ?? code} | حاسبة الذهب`, `سعر جرام الذهب اليوم في ${place} لعيار 24 و22 و21 و18 ${CURRENCY_AR[market] ?? code}، مع حاسبة لقيمة ذهبك. سعر تقديري قبل المصنعية والضريبة.`]
    : [`Gold price today in ${place} in ${code} | Gold Calculator`, `Today’s gold price per gram in ${place} for 24K, 22K, 21K and 18K in ${code}, with a calculator for your gold. An estimate before workmanship and tax.`];
}

export function pageMeta(page: PageId, lang: Language, market?: MarketId): Metadata {
  const [title, description] = copyFor(page, lang, market);
  const url = href(page, lang, market);
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: { ar: href(page, 'ar', market), en: href(page, 'en', market), 'x-default': href(page, 'ar', market) },
    },
    openGraph: {
      title, description, url,
      siteName: lang === 'ar' ? 'حاسبة الذهب' : 'Gold Calculator',
      locale: lang === 'ar' ? 'ar_EG' : 'en_US',
      type: 'website',
      images: [{ url: '/og.png', width: 600, height: 600, alt: lang === 'ar' ? 'حاسبة الذهب' : 'Gold Calculator' }],
    },
    twitter: { card: 'summary', title, description, images: ['/og.png'] },
  };
}

/** What every page of a language shares. */
export function siteMeta(lang: Language): Metadata {
  return {
    metadataBase: new URL(SITE),
    applicationName: lang === 'ar' ? 'حاسبة الذهب' : 'Gold Calculator',
    manifest: lang === 'ar' ? '/manifest.json' : '/manifest-en.json',
    appleWebApp: { capable: true, statusBarStyle: 'default', title: lang === 'ar' ? 'حاسبة الذهب' : 'Gold Calc' },
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '16x16 32x32 48x48' },
        { url: '/icons/favicon-32.png', type: 'image/png', sizes: '32x32' },
        { url: '/icons/logo-192.png', type: 'image/png', sizes: '192x192' },
      ],
      apple: '/icons/apple-icon.png',
      shortcut: '/favicon.ico',
    },
    robots: { index: true, follow: true },
  };
}

export const siteViewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f5f2' },
    { media: '(prefers-color-scheme: dark)', color: '#141413' },
  ],
  viewportFit: 'cover',
};

/**
 * The site's name in search results. Google reads it from a WebSite entry on
 * the homepage and keeps one name per site, so it is the same in both languages.
 */
const WEBSITE = {
  '@type': 'WebSite',
  '@id': `${SITE}/#website`,
  name: 'Gold Calculator',
  alternateName: ['حاسبة الذهب', 'Gold Calculator Egypt'],
  url: `${SITE}/`,
  inLanguage: ['ar', 'en'],
};

/** Names the site and tells search engines this is a free web app. */
export function appJsonLd(lang: Language): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [WEBSITE, webApp(lang)],
  });
}

function webApp(lang: Language) {
  return {
    '@type': 'WebApplication',
    isPartOf: { '@id': WEBSITE['@id'] },
    name: lang === 'ar' ? 'حاسبة الذهب' : 'Gold Calculator',
    url: SITE + href('home', lang),
    description: COPY.home[lang][1],
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Any',
    inLanguage: lang,
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'EGP' },
    author: { '@type': 'Person', name: 'Tarek Ragab', url: 'https://www.tarekragab.com/' },
  };
}

// Every address in the app. Pages, canonical links, the sitemap and the offline
// list in public/sw.js (checked by a test) all follow this table.
import { isMarket, type MarketId } from './markets';
import type { Language } from './types';

export const SITE = 'https://gold.tarekragab.com';

export const PATHS = {
  home: '/',
  value: '/calculator/',
  budget: '/budget/',
  shop: '/shop-price/',
  zakat: '/zakat/',
  guide: '/guide/',
  about: '/about/',
} as const;

export type PageId = keyof typeof PATHS;
export const TOOLS = ['value', 'budget', 'shop', 'zakat'] as const;
export type ToolId = (typeof TOOLS)[number];
export const isTool = (p: PageId | null): p is ToolId => (TOOLS as readonly string[]).includes(p ?? '');

/** Countries whose calculator has its own address. The rest are picked from the menu. */
export const MARKET_PAGES = ['sa', 'ae', 'kw', 'qa'] as const satisfies readonly MarketId[];
export const hasMarketPage = (m: MarketId) => (MARKET_PAGES as readonly string[]).includes(m);

/** Arabic lives at the root, English under /en. */
export function href(page: PageId, lang: Language, market?: MarketId): string {
  const path = PATHS[page] + (page === 'value' && market && hasMarketPage(market) ? `${market}/` : '');
  return lang === 'en' ? `/en${path}` : path;
}

export function readPath(pathname: string): { page: PageId | null; market: MarketId | null } {
  const path = `/${pathname.replace(/^\/en(?=\/|$)/, '').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/');
  const m = /^\/calculator\/([a-z]{2})\/$/.exec(path);
  if (m && isMarket(m[1])) return { page: 'value', market: m[1] };
  const page = (Object.keys(PATHS) as PageId[]).find(p => PATHS[p] === path) ?? null;
  return { page, market: null };
}

/** Every page once, without its language. */
export function allPages(): { page: PageId; market?: MarketId }[] {
  return [
    ...(Object.keys(PATHS) as PageId[]).map(page => ({ page })),
    ...MARKET_PAGES.map(market => ({ page: 'value' as const, market })),
  ];
}

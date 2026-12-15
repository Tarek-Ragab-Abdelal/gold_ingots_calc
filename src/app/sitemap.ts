import type { MetadataRoute } from 'next';
import { SITE, allPages, href } from '@/lib/routes';
import { BUILT_PRICES } from '@/lib/seed';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return allPages().flatMap(({ page, market }) => {
    const languages = { ar: SITE + href(page, 'ar', market), en: SITE + href(page, 'en', market), 'x-default': SITE + href(page, 'ar', market) };
    const hasPrices = page !== 'guide' && page !== 'about';
    return (['ar', 'en'] as const).map(lang => ({
      url: languages[lang],
      ...(hasPrices ? { lastModified: new Date(BUILT_PRICES.board.fetchedAt) } : {}),
      alternates: { languages },
    }));
  });
}

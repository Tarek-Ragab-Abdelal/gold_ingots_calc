import ToolPage from '@/components/ToolPage';
import type { MarketId } from '@/lib/markets';
import { MARKET_PAGES } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';

export const dynamicParams = false;
export const generateStaticParams = () => MARKET_PAGES.map(market => ({ market }));

export async function generateMetadata({ params }: { params: Promise<{ market: string }> }) {
  return pageMeta('value', 'en', (await params).market as MarketId);
}

export default function Page() {
  return <ToolPage tool="value" />;
}

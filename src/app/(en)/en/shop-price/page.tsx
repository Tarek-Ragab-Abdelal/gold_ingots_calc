import ToolPage from '@/components/ToolPage';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta('shop', 'en');

export default function Page() {
  return <ToolPage tool="shop" />;
}

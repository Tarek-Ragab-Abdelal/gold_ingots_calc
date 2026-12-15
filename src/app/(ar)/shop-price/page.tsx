import ToolPage from '@/components/ToolPage';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta('shop', 'ar');

export default function Page() {
  return <ToolPage tool="shop" />;
}

import ToolPage from '@/components/ToolPage';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta('budget', 'ar');

export default function Page() {
  return <ToolPage tool="budget" />;
}

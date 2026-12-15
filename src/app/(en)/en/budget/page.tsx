import ToolPage from '@/components/ToolPage';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta('budget', 'en');

export default function Page() {
  return <ToolPage tool="budget" />;
}

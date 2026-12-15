import Guide from '@/components/Guide';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta('guide', 'ar');

export default function Page() {
  return <Guide lang="ar" />;
}

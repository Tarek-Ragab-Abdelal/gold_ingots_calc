import Guide from '@/components/Guide';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta('guide', 'en');

export default function Page() {
  return <Guide lang="en" />;
}

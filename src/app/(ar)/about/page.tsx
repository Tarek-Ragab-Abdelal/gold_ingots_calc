import About from '@/components/About';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta('about', 'ar');

export default function Page() {
  return <About lang="ar" />;
}

import About from '@/components/About';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta('about', 'en');

export default function Page() {
  return <About lang="en" />;
}

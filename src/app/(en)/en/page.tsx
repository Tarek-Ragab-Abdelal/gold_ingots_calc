import Home from '@/components/Home';
import { appJsonLd, pageMeta } from '@/lib/seo';

export const metadata = pageMeta('home', 'en');

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: appJsonLd('en') }} />
      <Home />
    </>
  );
}

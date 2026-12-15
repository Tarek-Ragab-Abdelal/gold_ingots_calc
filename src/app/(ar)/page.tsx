import Home from '@/components/Home';
import { appJsonLd, pageMeta } from '@/lib/seo';

export const metadata = pageMeta('home', 'ar');

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: appJsonLd('ar') }} />
      <Home />
    </>
  );
}

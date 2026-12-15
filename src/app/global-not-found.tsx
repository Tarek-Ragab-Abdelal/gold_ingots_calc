import type { Metadata } from 'next';
import { toolName } from '@/components/content';
import { Icon } from '@/components/icons';
import { Fonts } from '@/components/RootShell';
import { TOOLS, href } from '@/lib/routes';
import type { Language } from '@/lib/types';
import './globals.css';

export const metadata: Metadata = { title: 'الصفحة غير موجودة | Page not found', robots: { index: false } };

// One file answers every unknown address, so it holds both languages. This picks
// the visitor's before anything is drawn; the stylesheet hides the other.
const PICK = `(function () {
  try {
    var root = document.documentElement, theme = localStorage.getItem('theme');
    if (theme !== 'dark' && theme !== 'light') theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    root.setAttribute('data-theme', theme);
    if (/^\\/en(\\/|$)/.test(location.pathname) || localStorage.getItem('language') === 'en') { root.lang = 'en'; root.dir = 'ltr'; }
  } catch (e) {}
})();`;

function Body({ lang }: { lang: Language }) {
  const t = (ar: string, en: string) => (lang === 'ar' ? ar : en);
  return (
    <div className={`only-${lang}`}>
      <header className="header">
        <div className="wrap">
          <a href={href('home', lang)} className="brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/logo-192.png" width={34} height={34} alt="" />{t('حاسبة الذهب', 'Gold Calculator')}
          </a>
        </div>
      </header>
      <main className="wrap">
        <section className="landing lost">
          <div>
            <h1>{t('لا ذهب هنا', 'No gold here')}</h1>
            <p className="landing-lede">{t('هذه الصفحة غير موجودة. ربما تغيّر عنوانها أو كُتب بشكل خاطئ.', 'This page doesn’t exist. Its address may have changed or been mistyped.')}</p>
            <div className="landing-actions">
              <a className="cta cta-gold" href={href('value', lang)}>{t('افتح الحاسبة', 'Open the calculator')}</a>
              <a className="cta cta-line" href={href('home', lang)}>{t('الصفحة الرئيسية', 'Homepage')}</a>
            </div>
          </div>
          <div className="ingot lost-bar" aria-hidden="true"><p>404</p><p>{t('الوزن 0.00 جم', 'Weight 0.00 g')}</p></div>
        </section>
        <nav className="card lost-tools" aria-label={t('الأدوات', 'Tools')}>
          {TOOLS.map(x => <a key={x} href={href(x, lang)}><Icon name={x} /><span>{toolName(x, lang)}</span></a>)}
        </nav>
      </main>
    </div>
  );
}

export default function NotFound() {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PICK }} />
        <Fonts />
      </head>
      <body><Body lang="ar" /><Body lang="en" /></body>
    </html>
  );
}

// The <html> of each language. Arabic and English have separate root layouts, so
// every page is built in its own language and direction.
import { BUILT_PRICES } from '@/lib/seed';
import type { Language } from '@/lib/types';
import AppProvider from './AppProvider';
import Shell from './Shell';

// Runs before anything is drawn:
// - sets the theme, so there is no flash of the wrong one;
// - keeps people who chose English on English when they open an Arabic address
//   (every address the app had before English got its own);
// - opens the calculator, not the homepage, for home screen installs from before
//   the calculator had its own address;
// - keeps Chrome's install prompt for the "Add to home screen" button.
const BOOT = `(function () {
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window.installPrompt = e; });
  try {
    var root = document.documentElement;
    var theme = localStorage.getItem('theme');
    if (theme !== 'dark' && theme !== 'light') theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    root.setAttribute('data-theme', theme);
    var installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    if (installed) root.setAttribute('data-installed', '');
    var path = location.pathname, next = path;
    if (!/^\\/en(\\/|$)/.test(path) && localStorage.getItem('language') === 'en') next = '/en' + path;
    if ((next === '/' || next === '/en/') && (location.hash === '#calculator' || (installed && !document.referrer))) next += 'calculator/';
    if (next !== path) location.replace(next + location.search);
  } catch (e) {}
})();`;

export const Fonts = () => (
  <>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap" />
  </>
);

export default function RootShell({ lang, children }: Readonly<{ lang: Language; children: React.ReactNode }>) {
  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
        <Fonts />
      </head>
      <body>
        <AppProvider lang={lang} built={BUILT_PRICES}><Shell>{children}</Shell></AppProvider>
      </body>
    </html>
  );
}

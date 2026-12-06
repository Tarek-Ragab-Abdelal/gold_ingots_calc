import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Gold Calculator | حاسبة الذهب - أسعار الذهب في مصر',
  description: 'احسب أسعار الذهب في مصر بدقة. حاسبة الذهب الاحترافية بأسعار لحظية لعيار 21 و18 و24. Calculate live gold prices in Egypt with Arabic and English support.',
  keywords: [
    'gold calculator', 'حاسبة الذهب', 'أسعار الذهب', 'gold prices Egypt',
    'سعر الذهب مصر', 'عيار 21', 'عيار 18', 'كيلو ذهب', 'gold ingots',
    'BTC gold', 'gold price calculator', 'سعر الذهب اليوم',
  ],
  manifest: '/manifest.json',
  metadataBase: new URL('https://gold.tarekragab.com'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Gold Calculator | حاسبة الذهب',
    description: 'احسب أسعار الذهب في مصر بدقة. Calculate live gold prices in Egypt with Arabic and English support.',
    url: 'https://gold.tarekragab.com/',
    siteName: 'Gold Calculator',
    locale: 'ar_EG',
    alternateLocale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/og.png',
        width: 600,
        height: 600,
        alt: 'Gold Calculator',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'Gold Calculator | حاسبة الذهب',
    description: 'احسب أسعار الذهب في مصر بدقة. Calculate live gold prices in Egypt.',
    images: ['/og.png'],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Gold Calc',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '16x16 32x32 48x48' },
      { url: '/icons/favicon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/icons/logo-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: '/icons/apple-icon.png',
    shortcut: '/favicon.ico',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f5f2' },
    { media: '(prefers-color-scheme: dark)', color: '#141413' },
  ],
  viewportFit: 'cover',
};

// Inline script that runs before React hydration to apply the correct language
// direction immediately, preventing a flash of wrong layout for Arabic users.
// Logic mirrors storage.getLanguage(): saved preference wins, then
// navigator.languages / navigator.language are used as fallback.
const langDetectScript = `
(function () {
  try {
    var theme = localStorage.getItem('theme');
    if (theme !== 'dark' && theme !== 'light') {
      theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', theme);
    var saved = localStorage.getItem('language');
    if (saved === 'ar') {
      document.documentElement.setAttribute('lang', 'ar');
      document.documentElement.setAttribute('dir', 'rtl');
      return;
    }
    if (saved === 'en') return;
    var langs = (navigator.languages && navigator.languages.length)
      ? Array.from(navigator.languages)
      : [navigator.language || ''];
    var isArabic = langs.some(function (l) { return l && l.toLowerCase().startsWith('ar'); });
    if (isArabic) {
      document.documentElement.setAttribute('lang', 'ar');
      document.documentElement.setAttribute('dir', 'rtl');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        {/* Runs synchronously before render to set correct lang/dir for RTL users */}
        <script dangerouslySetInnerHTML={{ __html: langDetectScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}

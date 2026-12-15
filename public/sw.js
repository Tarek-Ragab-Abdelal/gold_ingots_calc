// Service worker: makes the app installable and lets it open offline.
// - Pages: network first, so a new deploy shows up right away; cached copy offline.
// - Build assets (/_next/static, hashed names) and icons: cache first.
// - Prices and other APIs: never cached here; the app keeps its own last prices.
const CACHE = 'gold-calc-v6';
// Must list every address in src/lib/routes.ts; a test checks it.
const PAGES = [
  '/', '/calculator/', '/budget/', '/shop-price/', '/zakat/', '/guide/', '/about/',
  '/calculator/sa/', '/calculator/ae/', '/calculator/kw/', '/calculator/qa/',
  '/en/', '/en/calculator/', '/en/budget/', '/en/shop-price/', '/en/zakat/', '/en/guide/', '/en/about/',
  '/en/calculator/sa/', '/en/calculator/ae/', '/en/calculator/kw/', '/en/calculator/qa/',
];
const ASSETS = ['/manifest.json', '/manifest-en.json', '/icons/logo-192.png', '/icons/logo-96.png', '/flags/eg.svg'];

// Saves each page, the data file Next loads when you switch to it, and the
// scripts and styles it needs, so one visit is enough to work offline.
// One page that fails to download must not stop the rest.
async function fill(cache) {
  const needed = new Set(ASSETS);
  await Promise.all(PAGES.map(async url => {
    const page = await fetch(url);
    if (!page.ok) return;
    const html = await page.clone().text();
    for (const [, file] of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)) needed.add(file);
    await cache.put(url, page);
    needed.add(`${url}index.txt`);
  }).map(p => p.catch(() => {})));
  await Promise.all([...needed].map(url => cache.add(url).catch(() => {})));
}

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(fill).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true })
          .then(r => r || caches.match(url.pathname.startsWith('/en/') ? '/en/calculator/' : '/calculator/'))),
    );
    return;
  }

  // The data behind a page switch. The saved copy ignores Next's ?_rsc= suffix.
  if (url.pathname.endsWith('/index.txt')) {
    event.respondWith(fetch(req).catch(() => caches.match(url.pathname).then(r => r || Response.error())));
    return;
  }

  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/') || url.pathname.startsWith('/flags/') || url.pathname.endsWith('.png')) {
    event.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      })),
    );
  }
});

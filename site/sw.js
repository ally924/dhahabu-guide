/* Dhahabu guest guide – offline support.
   - The app shell (page, styles, scripts, fonts, images) is saved on the first full load.
   - Guide content (House Rules, contacts…) is fetched fresh whenever online, and the
     saved copy is used when offline. So offline guests get host updates as soon as
     they reconnect.
   Bump VERSION whenever app files change so phones pick up the new shell. */
const VERSION = 'guide-v38';
const SHELL = [
  './', './index.html', './manifest.webmanifest',
  './css/style.css', './js/app.js', './js/i18n.js',
  './content/default.json',
  './img/beach-pattern.svg', './img/welcome-beach.jpg', './img/icon.svg', './img/icon-180.png', './img/icon-192.png', './img/icon-512.png',
  './fonts/caveat-latin-600-normal.woff2',
  './fonts/cormorant-garamond-latin-600-normal.woff2',
  './fonts/cormorant-garamond-latin-ext-600-normal.woff2',
  './fonts/source-sans-3-latin-400-normal.woff2',
  './fonts/source-sans-3-latin-600-normal.woff2',
  './fonts/source-sans-3-latin-ext-400-normal.woff2',
  './fonts/source-sans-3-latin-ext-600-normal.woff2',
  './fonts/noto-naskh-arabic-arabic-400-normal.woff2',
  './fonts/noto-naskh-arabic-arabic-600-normal.woff2',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const isContent = url => url.pathname.includes('/content/') || url.pathname.endsWith('/api/content');

/* Network first, saved copy when offline. Only good responses are saved. */
async function networkFirst(req, fallbackKey) {
  const cache = await caches.open(VERSION);
  try {
    const res = await fetch(req, { cache: 'no-cache' });   // never reuse the browser's old copy
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch {
    return (await cache.match(req, { ignoreSearch: true }))
      || (fallbackKey && await cache.match(fallbackKey))
      || Response.error();
  }
}

/* Saved copy first (fast), refreshed in the background for next time. */
async function staleWhileRevalidate(req) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(req);
  const update = fetch(req, { cache: 'no-cache' }).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
  return hit || (await update) || Response.error();
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.includes('/admin')) return;                 // host editing is never cached
  if (req.mode === 'navigate') e.respondWith(networkFirst(req, './index.html'));
  else if (isContent(url)) e.respondWith(networkFirst(req));
  else e.respondWith(staleWhileRevalidate(req));
});

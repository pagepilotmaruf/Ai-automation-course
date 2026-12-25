// Pagepilot Maruf free command box: home-screen app cache
// Only this site's own files are cached. Login and data (Supabase) always go straight to the internet.
const CACHE = 'pmf-'+'383bceb018';
const FILES = ['./','index.html','manifest.webmanifest','fonts/hind-siliguri-bold.woff2','img/maruf.jpg','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','privacy.html'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('pmf-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;          // Supabase, fonts from elsewhere: never touched
  const isPage = req.mode === 'navigate' || /\.html$|\/$/.test(url.pathname);
  // network first (a refresh always gets the newest version), cache only when offline
  e.respondWith(fetch(isPage ? new Request(req, {cache: 'no-cache'}) : req).then(r => {
    if (r.ok && r.type === 'basic') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  }).catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || (isPage ? caches.match('index.html') : Response.error()))));
});

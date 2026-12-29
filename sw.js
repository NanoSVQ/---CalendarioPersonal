/* Permite abrir la app sin cobertura. Con conexión usa siempre la última versión publicada. */
const CACHE = 'calendario-20261229';
const ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('calendario-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const corte = new AbortController(), t = setTimeout(() => corte.abort(), 4000);
    try {
      const r = await fetch(e.request.url, {signal: corte.signal, cache: 'no-cache'});
      if (r.ok) cache.put(e.request, r.clone());
      return r;
    } catch (err) {
      return await cache.match(e.request, {ignoreSearch: true}) || await cache.match('index.html');
    } finally { clearTimeout(t); }
  })());
});

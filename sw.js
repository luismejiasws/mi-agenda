// Guarda la app en el teléfono para que abra sin internet
const CACHE = 'agenda-v11';
const FILES = ['./', 'index.html', 'manifest.json', 'icono-192.png', 'icono-512.png', 'icono-maskable.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // Las piezas de Firebase también se guardan, para abrir sin internet con la sesión puesta
  const firebase = url.origin === 'https://www.gstatic.com' && url.pathname.startsWith('/firebasejs/');
  if (e.request.method !== 'GET' || (url.origin !== location.origin && !firebase)) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const saved = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then((res) => {
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    });
    if (saved) { e.waitUntil(fresh.catch(() => {})); return saved; }
    return fresh;
  }));
});

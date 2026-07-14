const CACHE_NAME = 'app-template-v2';
const STATIC_ASSETS = [
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // NUNCA interceptar:
  // - navegaciones (documentos HTML): cachear el HTML rompe Next, porque el HTML
  //   referencia chunks versionados; al recargar sirve HTML viejo → chunks 404 →
  //   Next fuerza reload → loop infinito de `GET /`.
  // - assets de Next (`/_next/`) y llamadas a la API (`/api/`): siempre frescos.
  // - peticiones cross-origin y no-GET.
  if (
    request.mode === 'navigate' ||
    request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/_next/') ||
    url.pathname.startsWith('/api/')
  ) {
    return; // deja pasar a la red sin tocar
  }

  // Solo assets estáticos same-origin: network-first con fallback a caché.
  event.respondWith(
    fetch(request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        return response;
      })
      .catch(() => caches.match(request))
  );
});

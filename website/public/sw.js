const CACHE_NAME = 'fibervita-shell-v1';

// Never cache API, auth, admin, or checkout routes to avoid stale cart/price/order state.
const BYPASS_PREFIXES = ['/api/', '/admin', '/checkout', '/login'];
const CACHEABLE_ASSET_PREFIXES = ['/_next/static/', '/icons/'];
const CACHEABLE_EXACT_PATHS = ['/manifest.webmanifest', '/apple-icon.png', '/favicon.ico'];

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

function isCacheableStaticAsset(url) {
  if (CACHEABLE_EXACT_PATHS.includes(url.pathname)) return true;
  return CACHEABLE_ASSET_PREFIXES.some((prefix) => url.pathname.startsWith(prefix));
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (BYPASS_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) return;

  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.ok && isCacheableStaticAsset(url)) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseClone).catch(() => {});
          });
        }
        return networkResponse;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        return new Response('You appear to be offline. Reconnect to browse FIBERVITA.', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      })
  );
});


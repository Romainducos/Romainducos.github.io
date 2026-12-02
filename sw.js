const CACHE_NAME = 'portfolio-v10';
const urlsToCache = [
  '/',
  '/index.html',
  '/style.css',
  '/script.js',
  '/images/wishlist-480.png',
  '/images/wishlist-960.png',
  '/images/wishlist-480.webp',
  '/images/wishlist-960.webp',
  '/images/photo-cv-320.jpg',
  '/images/photo-cv-480.jpg',
  '/images/photo-cv-320.webp',
  '/images/photo-cv-480.webp',
  '/images/spot-the-square-240.png',
  '/images/spot-the-square-480.png',
  '/images/spot-the-square-240.webp',
  '/images/spot-the-square-480.webp',
  '/images/logo-wikipi-420.png',
  '/images/logo-wikipi-840.png'
];

// Install service worker and cache resources
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

// Activate and clean old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch with cache-first strategy for assets
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return cached version or fetch new
        return response || fetch(event.request).then(fetchResponse => {
          // Cache new resources
          if (fetchResponse && fetchResponse.status === 200) {
            const responseToCache = fetchResponse.clone();
            caches.open(CACHE_NAME).then(cache => {
              cache.put(event.request, responseToCache);
            });
          }
          return fetchResponse;
        });
      })
      .catch(() => {
        // Fallback for offline
        if (event.request.destination === 'document') {
          return caches.match('/index.html');
        }
      })
  );
});

// public/sw.js

const CACHE_NAME = 'netflix-static-cache-v1';
const DYNAMIC_CACHE_NAME = 'netflix-dynamic-cache-v1';

const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/src/main.jsx',
  '/src/App.jsx',
  '/src/styles/global.css',
  '/src/styles/home.css',
  '/src/styles/navbar.css',
  '/src/styles/signup.css',
  '/src/styles/profile.css',
  '/src/styles/search.css',
  '/src/styles/movieCard.css',
  '/src/styles/movieModal.css',
  '/src/styles/lazyImage.css',
  '/src/styles/offlineBanner.css',
  '/src/styles/errorBoundary.css'
];

// Install Service Worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Caching essential shell assets');
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Activate Service Worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME && key !== DYNAMIC_CACHE_NAME) {
            console.log('Deleting obsolete service worker cache', key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch Interceptor for offline loading
self.addEventListener('fetch', (event) => {
  // Prevent catching firebase calls or chrome extensions
  if (
    event.request.url.includes('firestore') || 
    event.request.url.includes('identitytoolkit') ||
    event.request.url.includes('chrome-extension')
  ) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(event.request)
        .then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
            return networkResponse;
          }

          const responseToCache = networkResponse.clone();
          caches.open(DYNAMIC_CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });

          return networkResponse;
        })
        .catch(() => {
          // If media/image fetch fails and is offline, return a placeholder image
          if (event.request.destination === 'image') {
            return caches.match('https://images.unsplash.com/photo-1616469829581-73993eb86b02?auto=format&fit=crop&w=350&q=80');
          }
        });
    })
  );
});

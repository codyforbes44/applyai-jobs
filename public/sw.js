const CACHE_NAME = 'apply-ai-v1.0.2';

// Cache priority resources (only static assets that exist)
const CORE_CACHE_URLS = [
  '/',
  '/ai-recruit-logo-square.png',
  '/manifest.json'
];

// Resources to cache on demand
const RUNTIME_CACHE_PATTERNS = [
  new RegExp('^https://fonts\\.googleapis\\.com/'),
  new RegExp('^https://fonts\\.gstatic\\.com/'),
  new RegExp('^https://.*\\.supabase\\.co/'),
];

// Install event - cache core resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Core assets cached');
        return cache.addAll(CORE_CACHE_URLS);
      })
      .then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              console.log('Service Worker: Old cache removed', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => self.clients.claim())
  );
});

// Fetch event - implement caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Handle navigation requests (HTML pages)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Cache successful navigation responses
          if (response.status === 200) {
            const responseClone = response.clone();
            caches.open(CACHE_NAME)
              .then((cache) => cache.put(request, responseClone));
          }
          return response;
        })
        .catch(() => {
          // Return cached homepage for failed navigation
          return caches.match('/');
        })
    );
    return;
  }

  // Handle API requests with network-first strategy (only cache GET requests)
  if (url.pathname.includes('/api/') || url.hostname.includes('supabase.co')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Only cache successful GET requests
          if (response.status === 200 && request.method === 'GET') {
            const responseClone = response.clone();
            caches.open(CACHE_NAME)
              .then((cache) => cache.put(request, responseClone));
          }
          return response;
        })
        .catch(() => {
          // Only try to return cached response for GET requests
          if (request.method === 'GET') {
            return caches.match(request);
          }
          throw new Error('Network request failed');
        })
    );
    return;
  }

  // Handle static assets with cache-first strategy (only GET requests)
  if (shouldCacheResource(request.url) && request.method === 'GET') {
    event.respondWith(
      caches.match(request)
        .then((response) => {
          if (response) {
            return response;
          }
          return fetch(request)
            .then((response) => {
              if (response.status === 200) {
                const responseClone = response.clone();
                caches.open(CACHE_NAME)
                  .then((cache) => cache.put(request, responseClone));
              }
              return response;
            });
        })
    );
  }
});

// Check if resource should be cached
function shouldCacheResource(url) {
  return RUNTIME_CACHE_PATTERNS.some(pattern => pattern.test(url)) ||
         url.includes('.js') ||
         url.includes('.css') ||
         url.includes('.png') ||
         url.includes('.jpg') ||
         url.includes('.svg') ||
         url.includes('.woff');
}

// Handle background sync for offline actions
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync') {
    event.waitUntil(handleBackgroundSync());
  }
});

function handleBackgroundSync() {
  // Process any queued offline actions
  return new Promise((resolve) => {
    console.log('Service Worker: Background sync executed');
    resolve();
  });
}

// Handle push notifications
self.addEventListener('push', (event) => {
  if (event.data) {
    const data = event.data.json();
    const options = {
      body: data.body,
      icon: '/ai-recruit-logo-square.png',
      badge: '/ai-recruit-logo-square.png',
      vibrate: [100, 50, 100],
      data: data.data,
      actions: [
        {
          action: 'open',
          title: 'Open App'
        },
        {
          action: 'close',
          title: 'Close'
        }
      ]
    };

    event.waitUntil(
      self.registration.showNotification(data.title, options)
    );
  }
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'open') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Handle HARD_REFRESH message from client
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'HARD_REFRESH') {
    console.log('Service Worker: Hard refresh requested');
    
    // Clear all caches
    event.waitUntil(
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            console.log('Service Worker: Clearing cache', cacheName);
            return caches.delete(cacheName);
          })
        );
      }).then(() => {
        // Skip waiting to activate immediately
        return self.skipWaiting();
      }).then(() => {
        // Claim all clients
        return self.clients.claim();
      }).then(() => {
        console.log('Service Worker: Hard refresh complete');
      })
    );
  }
  
  // Handle SKIP_WAITING message
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
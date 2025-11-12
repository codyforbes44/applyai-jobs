const CACHE_NAME = 'apply-ai-v2';
const IMAGE_CACHE_NAME = 'apply-ai-images-v2';
const API_CACHE_NAME = 'apply-ai-api-v2';

const CORE_CACHE_URLS = [
  '/',
  '/ai-recruit-logo-square.png',
  '/og-image-apply-ai-v3-security.png',
  '/offline-image.svg',
  '/manifest.json'
];

const CACHE_MAX_AGE = {
  images: 30 * 24 * 60 * 60 * 1000, // 30 days
  api: 5 * 60 * 1000, // 5 minutes
  static: 365 * 24 * 60 * 60 * 1000 // 1 year
};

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
  const currentCaches = [CACHE_NAME, IMAGE_CACHE_NAME, API_CACHE_NAME];
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (!currentCaches.includes(cacheName)) {
              console.log('Service Worker: Old cache removed', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => self.clients.claim())
  );
});

// Helper: Cache-first strategy with TTL
async function cacheFirst(request, cacheName, maxAge) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  
  if (cached) {
    const cachedDate = new Date(cached.headers.get('sw-cached-date') || 0);
    const now = new Date();
    
    if (now - cachedDate < maxAge) {
      return cached;
    }
  }
  
  const response = await fetch(request);
  if (response && response.status === 200) {
    const clonedResponse = response.clone();
    const headers = new Headers(clonedResponse.headers);
    headers.append('sw-cached-date', new Date().toISOString());
    
    const cachedResponse = new Response(clonedResponse.body, {
      status: clonedResponse.status,
      statusText: clonedResponse.statusText,
      headers
    });
    
    cache.put(request, cachedResponse);
  }
  
  return response;
}

// Helper: Stale-while-revalidate strategy
async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  
  const fetchPromise = fetch(request).then((response) => {
    if (response && response.status === 200) {
      const clonedResponse = response.clone();
      const headers = new Headers(clonedResponse.headers);
      headers.append('sw-cached-date', new Date().toISOString());
      
      const cachedResponse = new Response(clonedResponse.body, {
        status: clonedResponse.status,
        statusText: clonedResponse.statusText,
        headers
      });
      
      cache.put(request, cachedResponse);
    }
    return response;
  });
  
  return cached || fetchPromise;
}

// Fetch event - implement caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip cross-origin requests except for known CDNs
  if (url.origin !== self.location.origin && !RUNTIME_CACHE_PATTERNS.some(p => p.test(url.href))) {
    return;
  }

  event.respondWith(
    (async () => {
      // Navigation requests: Network-first with cache fallback
      if (request.mode === 'navigate') {
        try {
          const networkResponse = await fetch(request);
          if (networkResponse.status === 200) {
            const cache = await caches.open(CACHE_NAME);
            cache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch (error) {
          const cachedResponse = await caches.match(request) || await caches.match('/');
          if (cachedResponse) return cachedResponse;
          
          return new Response('Offline - Please check your connection', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: new Headers({ 'Content-Type': 'text/plain' })
          });
        }
      }

      // Image requests: Cache-first with long TTL
      if (request.destination === 'image' || /\.(png|jpg|jpeg|webp|avif|svg|gif)$/i.test(url.pathname)) {
        try {
          return await cacheFirst(request, IMAGE_CACHE_NAME, CACHE_MAX_AGE.images);
        } catch (error) {
          const cachedResponse = await caches.match(request);
          if (cachedResponse) return cachedResponse;
          
          // Return offline placeholder image
          return caches.match('/offline-image.svg');
        }
      }

      // API requests: Stale-while-revalidate for GET, network-only for others
      if (url.pathname.includes('/api/') || url.hostname.includes('supabase.co')) {
        if (request.method === 'GET') {
          try {
            return await staleWhileRevalidate(request, API_CACHE_NAME);
          } catch (error) {
            const cachedResponse = await caches.match(request);
            return cachedResponse || Response.error();
          }
        }
        return fetch(request); // POST, PUT, DELETE always go to network
      }

      // Static assets: Cache-first with long TTL
      if (shouldCacheResource(request.url) && request.method === 'GET') {
        try {
          return await cacheFirst(request, CACHE_NAME, CACHE_MAX_AGE.static);
        } catch (error) {
          const cachedResponse = await caches.match(request);
          return cachedResponse || Response.error();
        }
      }

      // Default: Network-first
      try {
        return await fetch(request);
      } catch (error) {
        const cachedResponse = await caches.match(request);
        return cachedResponse || Response.error();
      }
    })()
  );
});

// Check if resource should be cached
function shouldCacheResource(url) {
  return RUNTIME_CACHE_PATTERNS.some(pattern => pattern.test(url)) ||
         url.includes('.js') ||
         url.includes('.css') ||
         url.includes('.woff') ||
         url.includes('.woff2');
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
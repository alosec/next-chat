// AI Chat Assistant Service Worker
const CACHE_NAME = 'ai-chat-v1'
const API_CACHE_NAME = 'ai-chat-api-v1'

// Static assets to cache
const STATIC_ASSETS = [
  '/',
  '/chat',
  '/manifest.json',
  // Add other static assets as needed
]

// API endpoints to cache (for offline support)
const API_ENDPOINTS = [
  '/api/conversations'
]

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...')
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Caching static assets')
        return cache.addAll(STATIC_ASSETS)
      })
      .then(() => {
        // Force activation of new service worker
        return self.skipWaiting()
      })
  )
})

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...')
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME && cacheName !== API_CACHE_NAME) {
              console.log('Service Worker: Deleting old cache', cacheName)
              return caches.delete(cacheName)
            }
          })
        )
      })
      .then(() => {
        // Take control of all clients
        return self.clients.claim()
      })
  )
})

// Fetch event - serve cached content when offline
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  
  // Handle chat API requests with network-first strategy
  if (url.pathname.startsWith('/api/chat')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Don't cache streaming responses
          if (response.headers.get('content-type')?.includes('text/event-stream')) {
            return response
          }
          
          // Clone response for caching
          const responseToCache = response.clone()
          caches.open(API_CACHE_NAME)
            .then((cache) => {
              cache.put(request, responseToCache)
            })
          
          return response
        })
        .catch(() => {
          // If network fails, try to serve from cache
          return caches.match(request)
            .then((cachedResponse) => {
              if (cachedResponse) {
                return cachedResponse
              }
              
              // If no cached response, return offline message
              return new Response(
                JSON.stringify({
                  content: 'You are currently offline. Please check your connection and try again.',
                  role: 'system',
                  createdAt: new Date().toISOString()
                }),
                {
                  headers: {
                    'Content-Type': 'application/json'
                  }
                }
              )
            })
        })
    )
    return
  }
  
  // Handle other API requests
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .catch(() => {
          return caches.match(request)
        })
    )
    return
  }
  
  // Handle static assets with cache-first strategy
  event.respondWith(
    caches.match(request)
      .then((cachedResponse) => {
        // Return cached version if available
        if (cachedResponse) {
          return cachedResponse
        }
        
        // Otherwise fetch from network
        return fetch(request)
          .then((response) => {
            // Only cache successful responses
            if (response.status === 200) {
              const responseToCache = response.clone()
              caches.open(CACHE_NAME)
                .then((cache) => {
                  cache.put(request, responseToCache)
                })
            }
            
            return response
          })
      })
      .catch(() => {
        // If both cache and network fail, return offline page for navigation requests
        if (request.destination === 'document') {
          return new Response(
            `
            <!DOCTYPE html>
            <html>
            <head>
              <title>AI Chat - Offline</title>
              <meta name="viewport" content="width=device-width, initial-scale=1">
              <style>
                body { 
                  font-family: system-ui, sans-serif; 
                  text-align: center; 
                  padding: 50px; 
                  background: #f8f9fa;
                }
                .offline-container {
                  max-width: 400px;
                  margin: 0 auto;
                  padding: 40px;
                  background: white;
                  border-radius: 8px;
                  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                }
                .icon { font-size: 4rem; margin-bottom: 20px; }
                h1 { color: #dc3545; margin-bottom: 16px; }
                p { color: #6c757d; line-height: 1.6; }
                .retry-button {
                  background: #007bff;
                  color: white;
                  border: none;
                  padding: 12px 24px;
                  border-radius: 6px;
                  cursor: pointer;
                  margin-top: 20px;
                  font-size: 16px;
                }
                .retry-button:hover { background: #0056b3; }
              </style>
            </head>
            <body>
              <div class="offline-container">
                <div class="icon">📱</div>
                <h1>You're Offline</h1>
                <p>Check your internet connection and try again.</p>
                <button class="retry-button" onclick="window.location.reload()">
                  Try Again
                </button>
              </div>
            </body>
            </html>
            `,
            {
              headers: {
                'Content-Type': 'text/html'
              }
            }
          )
        }
        
        // For other requests, return a simple error response
        return new Response('Offline', { status: 503 })
      })
  )
})

// Handle background sync for message sending
self.addEventListener('sync', (event) => {
  if (event.tag === 'send-message') {
    event.waitUntil(
      // Handle queued messages when back online
      handleBackgroundSync()
    )
  }
})

// Handle push notifications (for future use)
self.addEventListener('push', (event) => {
  if (event.data) {
    const data = event.data.json()
    
    const options = {
      body: data.body,
      icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="0.9em" font-size="90">🤖</text></svg>',
      badge: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="0.9em" font-size="90">🤖</text></svg>',
      vibrate: [100, 50, 100],
      data: {
        url: data.url || '/chat'
      },
      actions: [
        {
          action: 'open',
          title: 'Open Chat'
        },
        {
          action: 'dismiss',
          title: 'Dismiss'
        }
      ]
    }
    
    event.waitUntil(
      self.registration.showNotification(data.title || 'AI Chat Assistant', options)
    )
  }
})

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  
  if (event.action === 'open' || event.action === '') {
    const url = event.notification.data?.url || '/chat'
    
    event.waitUntil(
      clients.openWindow(url)
    )
  }
})

// Background sync handler
async function handleBackgroundSync() {
  try {
    // Get queued messages from IndexedDB or localStorage
    // This would be implemented based on your queuing strategy
    console.log('Service Worker: Handling background sync for queued messages')
  } catch (error) {
    console.error('Service Worker: Background sync failed', error)
  }
}

// Message handler for communication with main thread
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})

console.log('Service Worker: Loaded')
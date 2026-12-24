const CACHE = 'lapin-reveil-v2'

const PRECACHE = [
  './',
  './index.html',
  './manifest.json',
  './images/day.jpg',
  './images/night.jpg',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './silent.mp4',
  './sw.js',
  './assets/index-DMoJEXrI.css',
  './assets/index-D_hDqYV2.js',
]

function scopedUrl(path) {
  return new URL(path, self.registration.scope).href
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE.map(scopedUrl)))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      const fetched = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone()
            caches.open(CACHE).then((cache) => cache.put(request, copy))
          }
          return response
        })
        .catch(() => {
          if (cached) return cached
          if (request.mode === 'navigate') {
            return caches.match(scopedUrl('./index.html'))
          }
          return undefined
        })

      return cached || fetched
    }),
  )
})

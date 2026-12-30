// Guarda la app para que abra sin internet. Subir el número si se quitan o renombran archivos.
const V = 'letras-3'
const FILES = ['/letras', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png', 'BebasNeue-Regular.ttf']

self.addEventListener('install', e => e.waitUntil(
  caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())
))

self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('letras-') && k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
))

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin || !/^\/letras(\/|$)/.test(url.pathname)) return
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok) {
          const copy = r.clone()
          e.waitUntil(caches.open(V).then(c => c.put(e.request, copy)))
        }
        return r
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  )
})

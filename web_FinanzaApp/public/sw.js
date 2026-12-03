// Service worker de FinanzApp. Hecho a mano, sin dependencias.
// - Navegación: red primero y, si falla, el index cacheado (app shell).
// - Assets estáticos del build: caché primero (sus nombres llevan hash).
// - Nunca se cachean rutas de la API ni respuestas con credenciales.

const VERSION = 'finanzapp-v1'
const CACHE_SHELL = `${VERSION}-shell`
const CACHE_ASSETS = `${VERSION}-assets`

const SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/assets/marca/logo-color.svg',
  '/assets/icons/icon-192.png',
  '/assets/icons/icon-512.png',
]

// Prefijos de la API: se dejan pasar sin interceptar ni guardar.
const PREFIJOS_API = [
  '/auth',
  '/carteras',
  '/categorias',
  '/miembros',
  '/invitaciones',
  '/transacciones',
  '/pagos-recurrentes',
  '/reportes',
  '/comentarios',
  '/soporte',
  '/admin',
  '/usuarios',
  '/monitoreo',
  '/notificaciones',
]

self.addEventListener('install', (evento) => {
  // Un archivo que falte no debe romper la instalación completa.
  evento.waitUntil(
    caches
      .open(CACHE_SHELL)
      .then((cache) =>
        Promise.all(SHELL.map((ruta) => cache.add(ruta).catch(() => null))),
      )
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((claves) =>
        Promise.all(
          claves
            .filter((clave) => clave !== CACHE_SHELL && clave !== CACHE_ASSETS)
            .map((clave) => caches.delete(clave)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

async function redPrimeroNavegacion(peticion) {
  const cache = await caches.open(CACHE_SHELL)

  try {
    const respuesta = await fetch(peticion)
    // Solo se guarda HTML: abrir una URL de la API en el navegador también
    // es una navegación y no debe reemplazar el app shell.
    if (respuesta.ok && (respuesta.headers.get('content-type') || '').includes('text/html')) {
      cache.put('/index.html', respuesta.clone())
      return respuesta
    }
    if (respuesta.ok) return respuesta
    return (
      (await cache.match('/index.html')) ??
      (await cache.match('/')) ??
      respuesta
    )
  } catch {
    return (
      (await cache.match('/index.html')) ??
      (await cache.match('/')) ??
      Response.error()
    )
  }
}

async function cachePrimero(peticion, nombreCache) {
  const cache = await caches.open(nombreCache)
  const guardada = await cache.match(peticion)
  if (guardada) return guardada

  const respuesta = await fetch(peticion)
  if (respuesta.ok) cache.put(peticion, respuesta.clone())
  return respuesta
}

function esRutaApi(ruta) {
  return PREFIJOS_API.some(
    (prefijo) => ruta === prefijo || ruta.startsWith(`${prefijo}/`),
  )
}

self.addEventListener('fetch', (evento) => {
  const { request } = evento

  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // Una navegación siempre es HTML: puede pedir /carteras y no es la API.
  if (request.mode === 'navigate') {
    evento.respondWith(redPrimeroNavegacion(request))
    return
  }

  if (esRutaApi(url.pathname)) return

  if (
    url.pathname.startsWith('/assets/') ||
    ['script', 'style', 'font', 'image'].includes(request.destination)
  ) {
    evento.respondWith(cachePrimero(request, CACHE_ASSETS))
  }
})

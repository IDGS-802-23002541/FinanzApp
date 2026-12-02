import { URL_API } from './configuracion.js'
import { cerrarSesionLocal, obtenerToken, renovarSesion } from './sesion.js'

async function crearError(respuesta, ruta) {
  const error = new Error(`Error ${respuesta.status} al llamar ${ruta}`)
  error.status = respuesta.status

  const contentType = respuesta.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    const cuerpo = await respuesta.json()
    if (cuerpo?.mensaje) error.message = cuerpo.mensaje
  }

  return error
}

async function solicitar(ruta, { metodo = 'GET', cuerpo, tipo = 'json', reintentar = true } = {}) {
  const headers = {}
  if (cuerpo !== undefined) headers['Content-Type'] = 'application/json'

  const token = obtenerToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const respuesta = await fetch(`${URL_API}${ruta}`, {
    method: metodo,
    headers,
    ...(cuerpo !== undefined ? { body: JSON.stringify(cuerpo) } : {}),
  })

  if (respuesta.status === 401 && !ruta.startsWith('/auth/login')) {
    if (reintentar && (await renovarSesion())) {
      return solicitar(ruta, { metodo, cuerpo, tipo, reintentar: false })
    }
    cerrarSesionLocal()
  }

  if (!respuesta.ok) throw await crearError(respuesta, ruta)
  if (respuesta.status === 204) return null
  if (tipo === 'blob') return respuesta.blob()
  if (tipo === 'archivo') {
    const disposicion = respuesta.headers.get('Content-Disposition') ?? ''
    const coincidencia = disposicion.match(/filename="([^"]+)"/i)
    return { blob: await respuesta.blob(), nombre: coincidencia?.[1] ?? 'archivo' }
  }

  const contentType = respuesta.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    const error = new Error(`Respuesta no válida al llamar ${ruta}`)
    error.status = respuesta.status
    throw error
  }

  return respuesta.json()
}

export const clienteHttp = {
  get: (ruta) => solicitar(ruta),
  post: (ruta, cuerpo) => solicitar(ruta, { metodo: 'POST', cuerpo }),
  put: (ruta, cuerpo) => solicitar(ruta, { metodo: 'PUT', cuerpo }),
  patch: (ruta, cuerpo) => solicitar(ruta, { metodo: 'PATCH', cuerpo }),
  delete: (ruta, cuerpo) => solicitar(ruta, { metodo: 'DELETE', cuerpo }),
  blob: (ruta) => solicitar(ruta, { tipo: 'blob' }),
  archivo: (ruta) => solicitar(ruta, { tipo: 'archivo' }),
}

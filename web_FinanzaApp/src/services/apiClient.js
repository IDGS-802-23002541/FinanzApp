// Cliente HTTP único de la aplicación. Adjunta el JWT y renueva la sesión cuando expira.

const API_URL = import.meta.env.VITE_API_URL ?? ''

export function limpiarSesion() {
  localStorage.removeItem('token')
  localStorage.removeItem('refreshToken')
  localStorage.removeItem('usuario')
}

function cerrarSesionLocal() {
  limpiarSesion()
  window.dispatchEvent(new Event('sesion-expirada'))
}

async function renovarSesion() {
  const refreshToken = localStorage.getItem('refreshToken')
  if (!refreshToken) {
    cerrarSesionLocal()
    return false
  }

  try {
    const respuesta = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    })

    if (!respuesta.ok) {
      cerrarSesionLocal()
      return false
    }

    const { data } = await respuesta.json()
    if (!data?.access_token) {
      cerrarSesionLocal()
      return false
    }

    localStorage.setItem('token', data.access_token)
    return true
  } catch {
    cerrarSesionLocal()
    return false
  }
}

function crearError(respuesta, ruta) {
  const error = new Error(`Error ${respuesta.status} al llamar ${ruta}`)
  error.status = respuesta.status
  return error
}

async function agregarMensaje(error, respuesta) {
  try {
    const cuerpo = await respuesta.json()
    if (cuerpo?.mensaje) error.message = cuerpo.mensaje
  } catch {
    // La respuesta no trajo JSON: se conserva el mensaje genérico.
  }
  return error
}

async function peticion(ruta, opciones = {}, puedeRenovar = true, tipo = 'json') {
  const token = localStorage.getItem('token')
  const headers = { ...opciones.headers }

  if (opciones.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }
  if (token) headers.Authorization = `Bearer ${token}`

  const respuesta = await fetch(`${API_URL}${ruta}`, { ...opciones, headers })

  if (respuesta.status === 401 && !ruta.startsWith('/auth/login')) {
    if (puedeRenovar && (await renovarSesion())) {
      return peticion(ruta, opciones, false, tipo)
    }
    cerrarSesionLocal()
  }

  if (!respuesta.ok) {
    throw await agregarMensaje(crearError(respuesta, ruta), respuesta)
  }

  if (respuesta.status === 204) return null
  if (tipo === 'blob') return respuesta.blob()
  if (tipo === 'archivo') {
    const disposicion = respuesta.headers.get('Content-Disposition') ?? ''
    const coincidencia = disposicion.match(/filename="([^"]+)"/i)
    return {
      blob: await respuesta.blob(),
      nombre: coincidencia?.[1] ?? 'archivo',
    }
  }

  const contentType = respuesta.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    const error = new Error(`Respuesta no válida al llamar ${ruta}`)
    error.status = respuesta.status
    throw error
  }

  return respuesta.json()
}

export const api = {
  get: (ruta) => peticion(ruta),
  post: (ruta, cuerpo) =>
    peticion(ruta, { method: 'POST', body: JSON.stringify(cuerpo) }),
  put: (ruta, cuerpo) =>
    peticion(ruta, { method: 'PUT', body: JSON.stringify(cuerpo) }),
  patch: (ruta, cuerpo) =>
    peticion(ruta, { method: 'PATCH', body: JSON.stringify(cuerpo) }),
  delete: (ruta, cuerpo) =>
    peticion(ruta, {
      method: 'DELETE',
      ...(cuerpo ? { body: JSON.stringify(cuerpo) } : {}),
    }),
  blob: (ruta) => peticion(ruta, {}, true, 'blob'),
  archivo: (ruta) => peticion(ruta, {}, true, 'archivo'),
}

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

  // Se llama con fetch directo para no volver a entrar en la renovación.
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
    // Si el backend no manda token, la sesión ya no sirve.
    if (!data?.access_token) {
      cerrarSesionLocal()
      return false
    }

    localStorage.setItem('token', data.access_token)
    return true
  } catch {
    // Sin red no se puede renovar: se cierra la sesión local.
    cerrarSesionLocal()
    return false
  }
}

function crearError(respuesta, ruta) {
  const error = new Error(`Error ${respuesta.status} al llamar ${ruta}`)
  error.status = respuesta.status
  return error
}

async function peticion(ruta, opciones = {}, puedeRenovar = true) {
  const token = localStorage.getItem('token')
  const respuesta = await fetch(`${API_URL}${ruta}`, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opciones.headers,
    },
  })

  // El access token dura 15 minutos: se renueva una vez y se repite la llamada.
  // Si no se puede renovar (o el 401 persiste) se cierra la sesión y el
  // ProtectedRoute manda al login en lugar de pintar el error en la pantalla.
  if (respuesta.status === 401 && !ruta.startsWith('/auth/login')) {
    if (puedeRenovar && (await renovarSesion())) {
      return peticion(ruta, opciones, false)
    }
    cerrarSesionLocal()
  }

  if (!respuesta.ok) {
    const error = crearError(respuesta, ruta)

    // El backend responde { ok: false, mensaje } cuando la petición falla.
    try {
      const cuerpo = await respuesta.json()
      if (cuerpo?.mensaje) error.message = cuerpo.mensaje
    } catch {
      // Respuesta sin JSON: se conserva el mensaje genérico.
    }

    throw error
  }

  if (respuesta.status === 204) return null

  // Si el servidor devuelve HTML (p. ej. una ruta que aún no existe en prod),
  // no se intenta parsear como JSON para no romper la pantalla.
  const tipo = respuesta.headers.get('content-type') ?? ''
  if (!tipo.includes('application/json')) {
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
  // Descargas (CSV, PDF): devuelve el archivo en vez de JSON.
  blob: async (ruta) => {
    const token = localStorage.getItem('token')
    const respuesta = await fetch(`${API_URL}${ruta}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!respuesta.ok) throw crearError(respuesta, ruta)
    return respuesta.blob()
  },
}

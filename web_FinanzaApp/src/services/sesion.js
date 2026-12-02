import { URL_API } from './configuracion.js'

const CLAVES_SESION = ['token', 'refreshToken', 'usuario']
let refrescoEnCurso = null

export function obtenerToken() {
  return localStorage.getItem('token')
}

export function limpiarSesion() {
  CLAVES_SESION.forEach((clave) => localStorage.removeItem(clave))
}

export function cerrarSesionLocal() {
  limpiarSesion()
  window.dispatchEvent(new Event('sesion-expirada'))
}

async function ejecutarRefresco() {
  const refreshToken = localStorage.getItem('refreshToken')
  if (!refreshToken) {
    limpiarSesion()
    return false
  }

  try {
    const respuesta = await fetch(`${URL_API}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    })

    if (!respuesta.ok) {
      limpiarSesion()
      return false
    }

    const { data } = await respuesta.json()
    if (!data?.access_token) {
      limpiarSesion()
      return false
    }

    localStorage.setItem('token', data.access_token)
    return true
  } catch {
    limpiarSesion()
    return false
  }
}

export function renovarSesion() {
  if (!refrescoEnCurso) {
    refrescoEnCurso = ejecutarRefresco().finally(() => {
      refrescoEnCurso = null
    })
  }
  return refrescoEnCurso
}

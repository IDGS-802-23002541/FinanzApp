import { useEffect, useState } from 'react'
import { AuthContext } from './AuthContext.js'
import { cerrarSesion as cerrarSesionApi } from '../features/auth/services/authApi.js'
import { limpiarSesion } from '../services/sesion.js'

function leerUsuarioGuardado() {
  try {
    const token = localStorage.getItem('token')
    const refreshToken = localStorage.getItem('refreshToken')
    const guardado = localStorage.getItem('usuario')

    // Sin ambos tokens no se puede renovar; se evita un 401 al recargar.
    if (!token || !refreshToken || !guardado) {
      limpiarSesion()
      return null
    }

    return JSON.parse(guardado)
  } catch {
    // Si el dato guardado está corrupto se descarta la sesión.
    limpiarSesion()
    return null
  }
}

export function AuthProvider({ children }) {
  // La sesión se restaura al recargar la página.
  const [usuario, setUsuario] = useState(leerUsuarioGuardado)

  // clienteHttp avisa cuando el refresh token ya no es válido.
  useEffect(() => {
    const manejarExpiracion = () => setUsuario(null)

    window.addEventListener('sesion-expirada', manejarExpiracion)
    return () => window.removeEventListener('sesion-expirada', manejarExpiracion)
  }, [])

  const iniciarSesion = (sesion) => {
    localStorage.setItem('token', sesion.token)
    localStorage.setItem('refreshToken', sesion.refreshToken)
    localStorage.setItem('usuario', JSON.stringify(sesion.usuario))
    setUsuario(sesion.usuario)
  }

  const cerrarSesion = async () => {
    try {
      await cerrarSesionApi()
    } catch {
      // Si la API no responde, de todos modos se cierra la sesión local.
    }

    limpiarSesion()
    setUsuario(null)
  }

  // Refleja en la sesión los datos que el backend ya persistió (p. ej. perfil).
  const actualizarUsuario = (datos) => {
    setUsuario((actual) => {
      const nuevo = { ...actual, ...datos }
      localStorage.setItem('usuario', JSON.stringify(nuevo))
      return nuevo
    })
  }

  return (
    <AuthContext.Provider
      value={{ usuario, iniciarSesion, cerrarSesion, actualizarUsuario }}
    >
      {children}
    </AuthContext.Provider>
  )
}

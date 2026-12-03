// Llamadas a la API del módulo de autenticación (usar services/clienteHttp.js).
import { clienteHttp } from '../../../services/clienteHttp.js'

// El backend devuelve el rol como rolGlobal en mayúsculas (CLIENTE/TRABAJADOR/ADMIN).
function normalizarUsuario(usuario) {
  return { ...usuario, rol: usuario.rolGlobal.toLowerCase() }
}

export async function iniciarSesion({ correo, contrasenia }) {
  const { data } = await clienteHttp.post('/auth/login', { correo, contrasenia })

  return {
    token: data.access_token,
    refreshToken: data.refresh_token,
    usuario: {
      ...normalizarUsuario(data.usuario),
      debeCambiarContrasenia: data.debeCambiarContrasenia,
    },
  }
}

export async function registrar({
  nombreUsuario,
  apaterno,
  amaterno,
  correo,
  contrasenia,
}) {
  const { data } = await clienteHttp.post('/auth/registro', {
    nombreUsuario,
    apaterno,
    amaterno,
    correo,
    contrasenia,
  })

  return data
}

// Cambia la contraseña en sesión. El backend revoca las demás sesiones.
export async function cambiarContrasenia({ actual, nueva }) {
  await clienteHttp.post('/auth/cambiar', { actual, nueva })
}

// El backend revoca la sesión asociada al access token.
export async function cerrarSesion() {
  await clienteHttp.post('/auth/logout')
}

// Pendiente en el backend: rutas /auth/recuperar y /auth/restablecer.
export async function solicitarCodigo(correo) {
  const { data } = await clienteHttp.post('/auth/recuperar', { correo })
  return data
}

export async function restablecerContrasenia({ correo, codigo, contrasenia }) {
  const { data } = await clienteHttp.post('/auth/restablecer', {
    correo,
    codigo,
    contrasenia,
  })
  return data
}

// Reactivación de una cuenta desactivada: se pide un código por correo.
export async function solicitarCodigoReactivacion(correo) {
  const { data } = await clienteHttp.post('/auth/reactivar', { correo })
  return data
}

export async function confirmarReactivacion({ correo, codigo }) {
  const { data } = await clienteHttp.post('/auth/reactivar/confirmar', { correo, codigo })
  return data
}

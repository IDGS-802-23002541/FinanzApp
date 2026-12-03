import { validarCorreo } from '../../auth/validaciones/validacion.js'

export function validarPerfil({ nombreUsuario, apaterno, amaterno, correo }) {
  const errores = {}

  if (!nombreUsuario.trim()) {
    errores.nombreUsuario = 'Ingresa tu nombre.'
  } else if (nombreUsuario.trim().length > 80) {
    errores.nombreUsuario = 'El nombre no puede exceder los 80 caracteres.'
  }

  if (apaterno.trim().length > 80) {
    errores.apaterno = 'El apellido no puede exceder los 80 caracteres.'
  }

  if (amaterno.trim().length > 80) {
    errores.amaterno = 'El apellido no puede exceder los 80 caracteres.'
  }

  const errorCorreo = validarCorreo(correo)
  if (errorCorreo) {
    errores.correo = errorCorreo
  } else if (correo.trim().length > 254) {
    errores.correo = 'El correo no puede exceder los 254 caracteres.'
  }

  return errores
}

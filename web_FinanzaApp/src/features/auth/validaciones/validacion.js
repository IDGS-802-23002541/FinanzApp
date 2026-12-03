import { CONTRASENIA_VALIDA, CORREO_VALIDO } from '../../../utils/constantes.js'

export function validarCorreo(valor) {
  const correo = valor.trim()
  if (!correo) return 'Ingresa tu correo electrónico.'
  if (!CORREO_VALIDO.test(correo)) return 'Ingresa un correo válido.'
  return null
}

export function validarContraseniaNueva(valor) {
  if (!valor) return 'Ingresa una contraseña.'
  if (!CONTRASENIA_VALIDA.test(valor)) {
    return 'Usa al menos 8 caracteres, una mayúscula y un número.'
  }
  return null
}

export function validarConfirmacion(valor, confirmacion) {
  return valor === confirmacion ? null : 'Las contraseñas no coinciden.'
}

export function validarCodigo(valor) {
  return valor.trim() ? null : 'Ingresa el código que recibiste.'
}

import { describe, expect, it } from 'vitest'
import {
  validarCodigo,
  validarConfirmacion,
  validarContraseniaNueva,
  validarCorreo,
} from './validacion.js'

describe('validarCorreo', () => {
  it('rechaza vacío y formato inválido', () => {
    expect(validarCorreo('')).toBe('Ingresa tu correo electrónico.')
    expect(validarCorreo('correo')).toBe('Ingresa un correo válido.')
  })

  it('acepta un correo válido', () => {
    expect(validarCorreo('alumno@escuela.edu.mx')).toBeNull()
  })
})

describe('validarContraseniaNueva', () => {
  it('rechaza vacía y sin requisitos', () => {
    expect(validarContraseniaNueva('')).toBe('Ingresa una contraseña.')
    expect(validarContraseniaNueva('finanza1')).not.toBeNull()
  })

  it('acepta mayúscula, número y ocho caracteres', () => {
    expect(validarContraseniaNueva('Finanza1')).toBeNull()
  })
})

describe('validarConfirmacion', () => {
  it('detecta contraseñas distintas', () => {
    expect(validarConfirmacion('Finanza1', 'Finanza2')).toBe('Las contraseñas no coinciden.')
    expect(validarConfirmacion('Finanza1', 'Finanza1')).toBeNull()
  })
})

describe('validarCodigo', () => {
  it('exige el código', () => {
    expect(validarCodigo('  ')).toBe('Ingresa el código que recibiste.')
    expect(validarCodigo('123456')).toBeNull()
  })
})

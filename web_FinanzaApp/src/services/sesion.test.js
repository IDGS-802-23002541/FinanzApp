import { describe, expect, it, vi } from 'vitest'
import { limpiarSesion, renovarSesion } from './sesion.js'

describe('sesion', () => {
  it('limpia las claves guardadas', () => {
    localStorage.setItem('token', 'a')
    localStorage.setItem('refreshToken', 'b')
    localStorage.setItem('usuario', '{}')

    limpiarSesion()

    expect(localStorage.getItem('token')).toBeNull()
    expect(localStorage.getItem('refreshToken')).toBeNull()
    expect(localStorage.getItem('usuario')).toBeNull()
  })

  it('no renueva sin refresh token', async () => {
    localStorage.setItem('token', 'a')
    limpiarSesion()

    await expect(renovarSesion()).resolves.toBe(false)
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('guarda el access token renovado', async () => {
    localStorage.setItem('refreshToken', 'refresh')
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ data: { access_token: 'nuevo' } }),
      }),
    )

    await expect(renovarSesion()).resolves.toBe(true)
    expect(localStorage.getItem('token')).toBe('nuevo')
    vi.unstubAllGlobals()
  })
})

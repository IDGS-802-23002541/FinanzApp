import { describe, expect, it } from 'vitest'
import { limpiarMonto, validarCartera, validarTransaccion } from './validacion.js'

describe('validarCartera', () => {
  it('exige nombre y categoría', () => {
    const errores = validarCartera({
      nombre: '',
      categoria: '',
      presupuesto: '',
      fechaInicio: '',
      fechaFin: '',
    })
    expect(errores.nombre).toBeDefined()
    expect(errores.categoria).toBeDefined()
  })

  it('acepta una cartera Hogar sin presupuesto ni fechas', () => {
    const errores = validarCartera({
      nombre: 'Casa',
      categoria: 'Hogar',
      presupuesto: '',
      fechaInicio: '',
      fechaFin: '',
    })
    expect(errores).toEqual({})
  })

  it('rechaza presupuesto negativo y fechas invertidas', () => {
    const errores = validarCartera({
      nombre: 'Viaje',
      categoria: 'Viaje',
      presupuesto: '-5',
      fechaInicio: '2026-03-01',
      fechaFin: '2026-01-01',
    })
    expect(errores.presupuesto).toBeDefined()
    expect(errores.fechaFin).toBeDefined()
  })
})

describe('validarTransaccion', () => {
  it('exige monto, fecha y categoría del gasto', () => {
    const errores = validarTransaccion({ tipo: 'GASTO', monto: '', fecha: '', categoriaId: null })
    expect(errores.monto).toBeDefined()
    expect(errores.fecha).toBeDefined()
    expect(errores.categoriaId).toBeDefined()
  })

  it('acepta un ingreso sin categoría', () => {
    const errores = validarTransaccion({
      tipo: 'INGRESO',
      monto: '100',
      fecha: '2026-01-01',
      categoriaId: null,
    })
    expect(errores).toEqual({})
  })
})

describe('limpiarMonto', () => {
  it('descarta letras y conserva un solo punto', () => {
    expect(limpiarMonto('12a3.45')).toBe('123.45')
  })
})

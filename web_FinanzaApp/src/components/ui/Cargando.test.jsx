import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Cargando, { FilasTablaCargando } from './Cargando.jsx'

const esqueletos = () => document.querySelectorAll('.MuiSkeleton-root')

describe('Cargando', () => {
  it('pinta tarjetas con esqueleto', () => {
    const { container } = render(<Cargando variante="tarjetas" tarjetas={2} />)
    expect(
      container.querySelectorAll('[class*="MuiPaper-root"]'),
    ).toHaveLength(2)
    expect(esqueletos().length).toBeGreaterThan(0)
  })

  it('pinta una fila por cada fila pedida en la tabla', () => {
    const { container } = render(<Cargando variante="tabla" filas={3} columnas={2} />)
    expect(container.textContent).toBe('')
    expect(esqueletos().length).toBe(2 + 3 * 2)
  })

  it('genera celdas de tabla reutilizables', () => {
    const { container } = render(
      <table>
        <tbody>
          <FilasTablaCargando filas={2} columnas={3} />
        </tbody>
      </table>,
    )
    expect(container.querySelectorAll('tr')).toHaveLength(2)
    expect(container.querySelectorAll('td')).toHaveLength(6)
  })
})

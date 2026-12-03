import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import DialogoBase from './DialogoBase.jsx'

describe('DialogoBase', () => {
  it('envía el formulario al pulsar un botón de tipo submit', () => {
    const alEnviar = vi.fn((evento) => evento.preventDefault())

    render(
      <DialogoBase
        onCerrar={() => {}}
        titulo="Prueba"
        onSubmit={alEnviar}
        acciones={
          <button type="submit">
            Guardar
          </button>
        }
      >
        <input aria-label="campo" />
      </DialogoBase>,
    )

    fireEvent.click(screen.getByText('Guardar'))

    expect(alEnviar).toHaveBeenCalledTimes(1)
  })
})

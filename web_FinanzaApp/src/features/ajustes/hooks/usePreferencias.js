import { useEffect, useState } from 'react'
import { guardarPreferencias, obtenerPreferencias } from '../services/ajustesApi.js'

const AVISOS_INICIALES = {
  notificacionesMovimientos: true,
  notificacionesSistema: true,
  notificacionesPagos: true,
}

export default function usePreferencias() {
  const [avisos, setAvisos] = useState(AVISOS_INICIALES)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let vigente = true

    async function cargar() {
      try {
        const datos = await obtenerPreferencias()
        if (!vigente) return
        setAvisos({
          notificacionesMovimientos: Boolean(datos.notificacionesMovimientos),
          notificacionesSistema: Boolean(datos.notificacionesSistema),
          notificacionesPagos: Boolean(datos.notificacionesPagos),
        })
      } catch (fallo) {
        if (!vigente) return
        setError(fallo.message || 'No se pudieron cargar tus preferencias.')
      } finally {
        if (vigente) setCargando(false)
      }
    }

    cargar()
    return () => {
      vigente = false
    }
  }, [])

  const alternar = (campo) => async (evento) => {
    const valor = evento.target.checked
    const anterior = avisos[campo]

    setError('')
    setAvisos((actual) => ({ ...actual, [campo]: valor }))
    setGuardando(campo)

    try {
      await guardarPreferencias({ [campo]: valor })
    } catch (fallo) {
      setAvisos((actual) => ({ ...actual, [campo]: anterior }))
      setError(fallo.message || 'No se pudo guardar la preferencia.')
    } finally {
      setGuardando('')
    }
  }

  return { avisos, cargando, guardando, error, alternar }
}

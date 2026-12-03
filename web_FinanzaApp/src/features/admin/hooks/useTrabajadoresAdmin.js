import { useEffect, useState } from 'react'
import { listarTrabajadores } from '../services/adminApi.js'

const POR_PAGINA = 10

export default function useTrabajadoresAdmin() {
  const [trabajadores, setTrabajadores] = useState([])
  const [paginacion, setPaginacion] = useState(null)
  const [pagina, setPagina] = useState(1)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [recarga, setRecarga] = useState(0)

  useEffect(() => {
    let vigente = true

    const cargar = async () => {
      setCargando(true)
      setError('')
      try {
        const datos = await listarTrabajadores({ pagina, porPagina: POR_PAGINA })
        if (!vigente) return

        if (datos.trabajadores.length === 0 && pagina > 1) {
          setPagina((actual) => actual - 1)
          return
        }
        setTrabajadores(datos.trabajadores)
        setPaginacion(datos.paginacion)
      } catch (err) {
        if (vigente) setError(err.message)
      } finally {
        if (vigente) setCargando(false)
      }
    }

    cargar()
    return () => {
      vigente = false
    }
  }, [pagina, recarga])

  useEffect(() => {
    const alVolver = () => {
      if (document.visibilityState === 'visible') {
        setRecarga((actual) => actual + 1)
      }
    }

    document.addEventListener('visibilitychange', alVolver)
    return () => document.removeEventListener('visibilitychange', alVolver)
  }, [])

  return {
    trabajadores,
    paginacion,
    pagina,
    cargando,
    error,
    setPagina,
    recargar: () => setRecarga((actual) => actual + 1),
  }
}

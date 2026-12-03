import { useEffect, useState } from 'react'
import { archivarComentario, listarComentarios } from '../services/adminApi.js'

const POR_PAGINA = 10

export default function useBuzonComentarios() {
  const [comentarios, setComentarios] = useState([])
  const [paginacion, setPaginacion] = useState(null)
  const [pagina, setPagina] = useState(1)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [recarga, setRecarga] = useState(0)
  const [archivando, setArchivando] = useState(false)

  useEffect(() => {
    let vigente = true

    const cargar = async () => {
      setCargando(true)
      setError('')
      try {
        const datos = await listarComentarios({ pagina, porPagina: POR_PAGINA })
        if (!vigente) return

        if (datos.comentarios.length === 0 && pagina > 1) {
          setPagina((actual) => actual - 1)
          return
        }
        setComentarios(datos.comentarios)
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

  const archivar = async (idComentario) => {
    setArchivando(true)
    setError('')
    try {
      await archivarComentario(idComentario)
      setRecarga((actual) => actual + 1)
      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setArchivando(false)
    }
  }

  return {
    comentarios,
    paginacion,
    pagina,
    cargando,
    error,
    archivando,
    archivar,
    setPagina,
    recargar: () => setRecarga((actual) => actual + 1),
  }
}

import { useEffect, useState } from 'react'
import { listarTickets, listarTrabajadores } from '../services/adminApi.js'

const FILTROS_INICIALES = {
  estado: '',
  categoria: '',
  prioridad: '',
  responsable: '',
  desde: '',
  hasta: '',
}

const POR_PAGINA = 20

export default function useTicketsAdmin() {
  const [tickets, setTickets] = useState([])
  const [filtros, setFiltros] = useState(FILTROS_INICIALES)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [pagina, setPagina] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPaginas, setTotalPaginas] = useState(0)
  const [seleccionadoId, setSeleccionadoId] = useState(null)
  const [recarga, setRecarga] = useState(0)
  const [trabajadores, setTrabajadores] = useState([])
  const [cargandoTrabajadores, setCargandoTrabajadores] = useState(true)
  const [errorAsignacion, setErrorAsignacion] = useState('')

  useEffect(() => {
    let vigente = true

    const cargar = async () => {
      setCargando(true)
      setError('')

      try {
        const datos = await listarTickets({ ...filtros, pagina, porPagina: POR_PAGINA })
        if (!vigente) return

        setTickets(datos.tickets)
        setTotal(datos.paginacion.total)
        setTotalPaginas(datos.paginacion.totalPaginas)
        setSeleccionadoId((actual) => {
          if (datos.tickets.some((ticket) => ticket.idTicket === actual)) return actual
          return datos.tickets[0]?.idTicket ?? null
        })
      } catch (err) {
        if (!vigente) return
        setTickets([])
        setTotal(0)
        setTotalPaginas(0)
        setError(err.message)
      } finally {
        if (vigente) setCargando(false)
      }
    }

    cargar()
    return () => {
      vigente = false
    }
  }, [filtros, pagina, recarga])

  useEffect(() => {
    let vigente = true

    const cargarTrabajadores = async () => {
      setCargandoTrabajadores(true)
      try {
        const datos = await listarTrabajadores({ porPagina: 100 })
        if (vigente) setTrabajadores(datos.trabajadores ?? [])
      } catch (err) {
        if (vigente) setErrorAsignacion(err.message)
      } finally {
        if (vigente) setCargandoTrabajadores(false)
      }
    }

    cargarTrabajadores()
    return () => {
      vigente = false
    }
  }, [])

  const seleccionado =
    tickets.find((ticket) => ticket.idTicket === seleccionadoId) ?? null
  const hayFiltros = Boolean(
    filtros.estado ||
      filtros.categoria ||
      filtros.prioridad ||
      filtros.responsable ||
      filtros.desde ||
      filtros.hasta,
  )

  const cambiarFiltro = (campo, valor) => {
    setFiltros((actual) => ({ ...actual, [campo]: valor }))
    setPagina(1)
  }

  const limpiarFiltros = () => {
    setFiltros(FILTROS_INICIALES)
    setPagina(1)
  }

  return {
    tickets,
    setTickets,
    filtros,
    cargando,
    error,
    pagina,
    total,
    setTotal,
    totalPaginas,
    seleccionado,
    seleccionadoId,
    setSeleccionadoId,
    trabajadores,
    cargandoTrabajadores,
    errorAsignacion,
    setErrorAsignacion,
    hayFiltros,
    setPagina,
    recargar: () => setRecarga((actual) => actual + 1),
    cambiarFiltro,
    limpiarFiltros,
  }
}

import { useEffect, useState } from 'react'
import { filtrarCarteras, listarPeriodos } from '../../carteras/services/carterasApi.js'
import { obtenerVistaPreviaReporte, descargarReporte } from '../services/reportesApi.js'
import { ETIQUETAS_TIPO, FILTROS_INICIALES, ORDEN_TIPOS } from '../constantes/constantes.js'
import { construirFiltros, idPeriodoDePreset } from '../utils/filtros.js'

export default function useReportes() {
  const [carteras, setCarteras] = useState([])
  const [periodos, setPeriodos] = useState([])
  const [filtros, setFiltros] = useState(FILTROS_INICIALES)
  const [reporte, setReporte] = useState(null)
  const [exportando, setExportando] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let vigente = true

    Promise.all([
      filtrarCarteras({ estado: 'ACTIVA' }),
      filtrarCarteras({ estado: 'FINALIZADA' }),
    ])
      .then(([activas, finalizadas]) => {
        if (!vigente) return
        const unicas = new Map()
        for (const cartera of [...activas.carteras, ...finalizadas.carteras]) {
          if (cartera.rol === 'Propietario') unicas.set(cartera.id, cartera)
        }
        setCarteras([...unicas.values()])
      })
      .catch(() => {
        if (vigente) setCarteras([])
      })

    return () => {
      vigente = false
    }
  }, [])

  useEffect(() => {
    if (!filtros.carteraId) return undefined

    let vigente = true
    listarPeriodos(filtros.carteraId)
      .then((datos) => {
        if (vigente) setPeriodos(Array.isArray(datos) ? datos : [])
      })
      .catch(() => {
        if (vigente) setPeriodos([])
      })

    return () => {
      vigente = false
    }
  }, [filtros.carteraId])

  const periodoCartera = Boolean(idPeriodoDePreset(filtros.preset))
  const periodoListo =
    periodoCartera ||
    (filtros.preset === 'personalizado'
      ? Boolean(filtros.fechaInicio && filtros.fechaFin)
      : Boolean(filtros.preset))
  const consultaLista = Boolean(filtros.carteraId) && periodoListo

  useEffect(() => {
    if (!consultaLista) return undefined

    let vigente = true
    obtenerVistaPreviaReporte(construirFiltros(filtros))
      .then((datos) => {
        if (vigente) setReporte(datos)
      })
      .catch((err) => {
        if (vigente) setError(err.message)
      })

    return () => {
      vigente = false
    }
  }, [filtros, consultaLista])

  const carterasFiltradas = filtros.tipo
    ? carteras.filter((cartera) => cartera.tipo === filtros.tipo)
    : carteras
  const tiposDisponibles = ORDEN_TIPOS.filter((tipo) =>
    carteras.some((cartera) => cartera.tipo === tipo),
  )
  const opcionesTipo = [
    { valor: '', etiqueta: 'Todos los tipos' },
    ...tiposDisponibles.map((tipo) => ({
      valor: tipo,
      etiqueta: ETIQUETAS_TIPO[tipo],
    })),
  ]

  const cambiarFiltro = (campo, valor) => {
    setReporte(null)
    setError('')
    const cartera =
      campo === 'carteraId'
        ? carteras.find((item) => String(item.id) === String(valor))
        : null
    if (campo === 'carteraId') setPeriodos([])

    setFiltros((actual) => {
      if (campo === 'tipo') {
        return {
          ...actual,
          tipo: valor,
          carteraId: '',
          preset: '',
          fechaInicio: '',
          fechaFin: '',
        }
      }
      if (campo === 'carteraId') {
        return {
          ...actual,
          carteraId: valor,
          tipo: cartera?.tipo ?? actual.tipo,
          preset: '',
          fechaInicio: '',
          fechaFin: '',
        }
      }
      return { ...actual, [campo]: valor }
    })
  }

  const exportar = async (formato) => {
    setExportando(formato)
    setError('')

    try {
      await descargarReporte(construirFiltros(filtros), formato)
    } catch (err) {
      setError(err.message)
    } finally {
      setExportando('')
    }
  }

  const grupos = (reporte?.graficas?.ingresosVsEgresos ?? []).map((fila) => ({
    etiqueta: fila.periodo,
    valores: { ingresos: fila.ingresos, gastos: fila.gastos },
  }))
  const gastosCategoria = (reporte?.graficas?.gastosPorCategoria ?? []).map((fila) => ({
    nombre: fila.categoria,
    total: fila.monto,
  }))
  const cargando = consultaLista && !reporte && !error

  return {
    carterasFiltradas,
    periodos,
    filtros,
    reporte,
    exportando,
    error,
    cargando,
    opcionesTipo,
    grupos,
    gastosCategoria,
    cambiarFiltro,
    exportar,
  }
}

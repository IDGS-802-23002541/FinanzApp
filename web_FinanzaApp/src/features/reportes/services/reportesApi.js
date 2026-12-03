import { clienteHttp } from '../../../services/clienteHttp.js'
import { descargarBlob } from '../../../utils/descargas.js'

function queryReporte(filtros = {}) {
  const params = new URLSearchParams()

  if (filtros.carteraId) params.append('carteraId', String(filtros.carteraId))
  if (filtros.tipo) params.append('tipo', filtros.tipo)
  if (filtros.periodoId) params.append('periodoId', String(filtros.periodoId))
  if (filtros.fechaInicio) params.append('fechaInicio', filtros.fechaInicio)
  if (filtros.fechaFin) params.append('fechaFin', filtros.fechaFin)
  if (filtros.cantidad) params.append('cantidad', String(filtros.cantidad))

  return params.toString()
}

export async function obtenerVistaPreviaReporte(filtros = {}) {
  const query = queryReporte(filtros)
  const { data } = await clienteHttp.get(`/reportes${query ? `?${query}` : ''}`)
  return data
}

export async function descargarReporte(filtros = {}, formato = 'CSV') {
  const query = queryReporte(filtros)
  const parametros = `${query ? `${query}&` : ''}formato=${encodeURIComponent(formato)}`
  const { blob, nombre } = await clienteHttp.archivo(`/reportes/exportar?${parametros}`)

  descargarBlob(blob, nombre || `reporte.${formato.toLowerCase()}`)
}

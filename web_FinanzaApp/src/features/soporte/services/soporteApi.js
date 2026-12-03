// Llamadas a la API del módulo de soporte al cliente (usar services/clienteHttp.js).
import { clienteHttp } from '../../../services/clienteHttp.js'

const CATEGORIAS = ['GENERAL', 'CUENTA', 'CARTERA', 'PAGOS', 'ERROR', 'OTRO']
const ESTADOS = ['ABIERTO', 'EN_PROCESO', 'CERRADO']

// clienteHttp.get no acepta opciones: la query se arma aquí.
function queryTickets({ estado, busqueda, pagina, porPagina }) {
  const params = new URLSearchParams()

  if (estado && ESTADOS.includes(estado)) params.append('estado', estado)
  if (busqueda) params.append('busqueda', busqueda)
  if (pagina) params.append('pagina', String(pagina))
  if (porPagina) params.append('porPagina', String(porPagina))

  const query = params.toString()
  return query ? `?${query}` : ''
}

export async function crearTicket({ asunto, descripcion, categoria }) {
  const { data } = await clienteHttp.post('/soporte/tickets', {
    asunto,
    descripcion,
    categoria: CATEGORIAS.includes(categoria) ? categoria : 'GENERAL',
  })

  return data.ticket
}

export async function listarTickets({ estado, busqueda, pagina = 1, porPagina = 10 } = {}) {
  const { data } = await clienteHttp.get(
    `/soporte/tickets${queryTickets({ estado, busqueda, pagina, porPagina })}`,
  )

  return data
}

// HU-09.3: el cliente solo puede editar su reporte mientras siga ABIERTO.
export async function actualizarTicket(idTicket, { asunto, descripcion, categoria }) {
  const { data } = await clienteHttp.put(`/soporte/tickets/${idTicket}`, {
    asunto,
    descripcion,
    categoria,
  })

  return data.ticket
}

// La baja es lógica: el backend marca el ticket como ELIMINADO y deja de listarse.
export async function eliminarTicket(idTicket) {
  await clienteHttp.delete(`/soporte/tickets/${idTicket}`)
}

// Respuesta del cliente en su propio reporte.
export async function responderTicket(idTicket, mensaje) {
  const { data } = await clienteHttp.post(`/soporte/tickets/${idTicket}/respuestas`, {
    mensaje: mensaje.trim(),
  })

  return data.respuesta
}

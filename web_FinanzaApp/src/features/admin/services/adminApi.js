// Llamadas a la API del módulo de administración (usar services/clienteHttp.js).
import { clienteHttp } from '../../../services/clienteHttp.js'
import { descargarBlob } from '../../../utils/descargas.js'

// Métricas agregadas para el inicio del administrador.
export async function obtenerMetricas() {
  const { data } = await clienteHttp.get('/admin/metricas')
  return data
}

// Registros reales de acceso (logs de usuarios) para el monitoreo del SLA.
export async function obtenerRegistros(limite = 200) {
  const { data } = await clienteHttp.get(`/monitoreo/registros?limite=${limite}`)
  return data
}

// Descarga el mismo listado como CSV legible en Excel.
export async function descargarRegistrosCsv() {
  const blob = await clienteHttp.blob('/monitoreo/registros.csv')
  descargarBlob(blob, 'registros-monitoreo.csv')
}

// Comentarios enviados desde la landing, del más reciente al más antiguo.
export async function listarComentarios({ pagina = 1, porPagina = 10 } = {}) {
  const params = new URLSearchParams({
    pagina: String(pagina),
    porPagina: String(porPagina),
  })
  const { data, paginacion } = await clienteHttp.get(`/comentarios?${params}`)
  return { comentarios: data ?? [], paginacion }
}

// Archiva un comentario (baja lógica).
export async function archivarComentario(idComentario) {
  const { data } = await clienteHttp.post(
    `/comentarios/${idComentario}/archivar`,
    {},
  )
  return data
}

export async function listarTickets({
  estado,
  categoria,
  prioridad,
  responsable,
  desde,
  hasta,
  pagina = 1,
  porPagina = 20,
} = {}) {
  const params = new URLSearchParams({
    pagina: String(pagina),
    porPagina: String(porPagina),
  })
  if (estado) params.append('estado', estado)
  if (categoria) params.append('categoria', categoria)
  if (prioridad) params.append('prioridad', prioridad)
  if (responsable !== undefined && responsable !== '') {
    params.append('responsable', String(responsable))
  }
  if (desde) params.append('desde', desde)
  if (hasta) params.append('hasta', hasta)

  const { data } = await clienteHttp.get(`/soporte/tickets?${params}`)
  return data
}

export async function listarTrabajadores({ pagina = 1, porPagina = 10 } = {}) {
  const params = new URLSearchParams({
    pagina: String(pagina),
    porPagina: String(porPagina),
  })
  const { data, paginacion } = await clienteHttp.get(`/admin/trabajadores?${params}`)
  return { trabajadores: data?.trabajadores ?? [], paginacion }
}

export async function editarTrabajador(idUsuario, datos) {
  const { data } = await clienteHttp.put(`/admin/trabajadores/${idUsuario}`, {
    nombreUsuario: datos.nombreUsuario.trim(),
    apaterno: datos.apaterno.trim(),
    amaterno: datos.amaterno.trim(),
    correo: datos.correo.trim().toLowerCase(),
  })
  return data.trabajador
}

export async function eliminarTrabajador(idUsuario) {
  await clienteHttp.delete(`/admin/trabajadores/${idUsuario}`)
}

// Alta de personal de soporte. Devuelve la contraseña temporal para el admin.
export async function crearTrabajador({ nombreUsuario, apaterno, amaterno, correo }) {
  const { data } = await clienteHttp.post('/admin/trabajadores', {
    nombreUsuario,
    apaterno,
    amaterno,
    correo,
  })
  return data
}

export async function catalogarTicket(idTicket, { categoria, prioridad }) {
  const cuerpo = {}
  if (categoria) cuerpo.categoria = categoria
  if (prioridad) cuerpo.prioridad = prioridad

  const { data } = await clienteHttp.post(
    `/soporte/tickets/${idTicket}/catalogar`,
    cuerpo,
  )
  return data.ticket
}

export async function asignarTicket(
  idTicket,
  { trabajadorId, idAsignacionActual } = {},
) {
  const cuerpo = { idAsignacionActual }
  if (trabajadorId) cuerpo.trabajadorId = trabajadorId

  const { data } = await clienteHttp.post(`/soporte/tickets/${idTicket}/asignar`, cuerpo)
  return data
}

export async function cerrarTicket(idTicket, observaciones = '') {
  const { data } = await clienteHttp.post(`/soporte/tickets/${idTicket}/cerrar`, {
    observaciones: observaciones.trim(),
  })
  return data
}

export async function responderTicket(idTicket, mensaje) {
  const { data } = await clienteHttp.post(`/soporte/tickets/${idTicket}/respuestas`, {
    mensaje: mensaje.trim(),
  })
  return data
}

// Llamadas a la API de invitaciones de una cartera.
import { clienteHttp } from '../../../services/clienteHttp.js'

// Invitación activa y bitácora de ingresos de la cartera.
export async function obtenerInvitacion(idCartera) {
  const { data } = await clienteHttp.get(`/carteras/${idCartera}/invitaciones`)
  return data
}

// Genera una invitación nueva (revoca la anterior).
export async function generarInvitacion(idCartera) {
  const { data } = await clienteHttp.post(`/carteras/${idCartera}/invitaciones`, {})
  return data
}

// Llamadas a la API de colaboradores de una cartera.
import { clienteHttp } from '../../../services/clienteHttp.js'

// Da de baja (borrado lógico) a un colaborador de la cartera.
export async function eliminarColaborador(idCartera, idUsuario) {
  const { data } = await clienteHttp.delete(
    `/carteras/${idCartera}/miembros/${idUsuario}`,
  )
  return data
}

// Da de baja al usuario actual como colaborador de la cartera.
export async function salirCartera(idCartera) {
  const { data } = await clienteHttp.post(`/carteras/${idCartera}/salir`, {})
  return data
}

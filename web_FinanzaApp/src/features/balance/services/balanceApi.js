// Llamadas a la API del cierre y balance de una cartera.
import { clienteHttp } from '../../../services/clienteHttp.js'

// Cierra una cartera Viaje/Evento y devuelve la cartera con su balance.
export async function finalizarCartera(idCartera) {
  const { data } = await clienteHttp.post(`/carteras/${idCartera}/finalizar`, {})
  return data
}

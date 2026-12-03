// Llamadas a la API de categorías de una cartera.
import { clienteHttp } from '../../../services/clienteHttp.js'

// Trae las categorías activas de la cartera; `tipo` filtra ingreso o gasto.
export async function listarCategorias(idCartera, tipo) {
  const query = tipo ? `?tipo=${encodeURIComponent(tipo)}` : ''
  const { data } = await clienteHttp.get(`/carteras/${idCartera}/categorias${query}`)
  return data
}

// Crea una categoría nueva en la cartera y regresa la que quedó guardada.
export async function crearCategoria(idCartera, { nombre, tipo }) {
  const { data } = await clienteHttp.post(`/carteras/${idCartera}/categorias`, {
    nombre: nombre.trim(),
    tipo,
  })
  return data
}

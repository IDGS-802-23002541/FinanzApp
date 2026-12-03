// Llamadas a la API del módulo landing (usar services/clienteHttp.js).
import { clienteHttp } from '../../../services/clienteHttp.js'

// Envía un comentario desde el formulario público de la landing.
export async function crearComentario({ nombre, correo, comentario }) {
  const { data } = await clienteHttp.post('/comentarios', {
    nombre: nombre.trim(),
    correo: correo.trim(),
    comentario: comentario.trim(),
  })
  return data
}

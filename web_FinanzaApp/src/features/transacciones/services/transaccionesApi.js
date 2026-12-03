// Llamadas a la API del módulo de transacciones (usar services/clienteHttp.js).
import { clienteHttp } from '../../../services/clienteHttp.js'

export async function listarTransacciones(
  idCartera,
  { pagina = 1, porPagina = 20, periodoId } = {},
) {
  const query = new URLSearchParams({
    pagina: String(pagina),
    porPagina: String(porPagina),
  })
  if (periodoId) query.append('periodoId', String(periodoId))
  const { data } = await clienteHttp.get(
    `/carteras/${idCartera}/transacciones?${query}`,
  )
  return data // { items, paginacion, totales }
}

// Registra un ingreso o gasto; el gasto exige categoriaId.
export async function crearTransaccion(
  idCartera,
  { tipo, monto, fecha, categoriaId, metodoPago, descripcion },
) {
  const { data } = await clienteHttp.post(`/carteras/${idCartera}/transacciones`, {
    tipo,
    monto: Number(monto),
    fecha,
    // El ingreso usa la categoría de aportaciones del backend; solo el gasto manda id.
    ...(tipo === 'GASTO' ? { categoriaId: Number(categoriaId) } : {}),
    metodoPago: metodoPago || undefined,
    descripcion: descripcion?.trim() || undefined,
  })
  return data
}

// El backend exige monto numérico también al editar: se normaliza igual que al
// crear, si no `validar_monto` responde "El monto debe ser un número".
export async function actualizarTransaccion(
  idTransaccion,
  { tipo, monto, fecha, categoriaId, metodoPago, descripcion },
) {
  const { data } = await clienteHttp.put(`/transacciones/${idTransaccion}`, {
    tipo,
    monto: Number(monto),
    fecha,
    ...(tipo === 'GASTO' ? { categoriaId: Number(categoriaId) } : {}),
    metodoPago: metodoPago || undefined,
    descripcion: descripcion?.trim() || undefined,
  })
  return data
}

export async function eliminarTransaccion(idTransaccion) {
  const { data } = await clienteHttp.delete(`/transacciones/${idTransaccion}`)
  return data
}
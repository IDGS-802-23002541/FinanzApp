// Llamadas a la API del módulo de ajustes (usar services/clienteHttp.js).
import { clienteHttp } from '../../../services/clienteHttp.js'

// HU-08.1: actualiza nombre, apellidos y correo de la cuenta en sesión.
export async function editarCuenta({ nombreUsuario, apaterno, amaterno, correo }) {
  const { data } = await clienteHttp.put('/auth/editar_cuenta', {
    nombreUsuario: nombreUsuario.trim(),
    apaterno: apaterno.trim(),
    amaterno: amaterno.trim(),
    correo: correo.trim().toLowerCase(),
  })
  return data
}

// HU-02.5a: desactivación lógica. Archiva las carteras propias y da de baja
// las colaboraciones.
export async function desactivarCuenta(contrasenia) {
  await clienteHttp.post('/auth/desactivar', { contrasenia })
}

// HU-08.3: preferencias de notificación (se guardan al instante).
export async function obtenerPreferencias() {
  const { data } = await clienteHttp.get('/auth/preferencias')
  return data
}

export async function guardarPreferencias(cambios) {
  const { data } = await clienteHttp.put('/auth/preferencias', cambios)
  return data
}

// HU-02.5b: eliminación del registro del cliente. El backend anonimiza sus
// datos, conserva las transacciones y revoca la sesión.
export async function eliminarCuenta(contrasenia) {
  await clienteHttp.delete('/auth/cuenta', { contrasenia })
}

import { useState } from 'react'
import { useAuth } from '../../../hooks/useAuth.js'
import { editarCuenta } from '../services/ajustesApi.js'
import { validarPerfil } from '../validaciones/validacion.js'

function datosDeUsuario(usuario) {
  return {
    nombreUsuario: usuario?.nombreUsuario ?? '',
    apaterno: usuario?.apaterno ?? '',
    amaterno: usuario?.amaterno ?? '',
    correo: usuario?.correo ?? '',
  }
}

export default function useFormularioPerfil() {
  const { usuario, actualizarUsuario } = useAuth()
  const [formulario, setFormulario] = useState(() => datosDeUsuario(usuario))
  const [errores, setErrores] = useState({})
  const [aviso, setAviso] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const hayCambios =
    JSON.stringify(formulario) !== JSON.stringify(datosDeUsuario(usuario))

  const actualizar = (campo) => (evento) => {
    setAviso(null)
    setErrores((actual) => ({ ...actual, [campo]: undefined }))
    setFormulario((actual) => ({ ...actual, [campo]: evento.target.value }))
  }

  const guardar = async (evento) => {
    evento.preventDefault()
    if (!hayCambios || guardando) return

    const nuevosErrores = validarPerfil(formulario)
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    setGuardando(true)
    setAviso(null)
    try {
      const datos = await editarCuenta(formulario)
      actualizarUsuario(datos)
      setFormulario(datosDeUsuario(datos))
      setAviso({ tipo: 'success', texto: 'Tus datos se actualizaron correctamente.' })
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message })
    } finally {
      setGuardando(false)
    }
  }

  return { usuario, formulario, errores, aviso, guardando, hayCambios, actualizar, guardar }
}

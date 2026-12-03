import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth.js'
import { desactivarCuenta, eliminarCuenta } from '../services/ajustesApi.js'

export default function useZonaRiesgo() {
  const { usuario, cerrarSesion } = useAuth()
  const navegar = useNavigate()
  const [accion, setAccion] = useState(null)
  const [contrasenia, setContrasenia] = useState('')
  const [errorContrasenia, setErrorContrasenia] = useState('')
  const [enviando, setEnviando] = useState(false)

  const abrir = (clave) => {
    setAccion(clave)
    setContrasenia('')
    setErrorContrasenia('')
  }

  const cancelar = () => {
    setAccion(null)
    setContrasenia('')
    setErrorContrasenia('')
  }

  const confirmar = async () => {
    if (!contrasenia) {
      setErrorContrasenia('Ingresa tu contraseña para confirmar.')
      return
    }

    setEnviando(true)
    setErrorContrasenia('')

    try {
      if (accion === 'eliminar') {
        await eliminarCuenta(contrasenia)
      } else {
        await desactivarCuenta(contrasenia)
      }

      await cerrarSesion()
      navegar('/login')
    } catch (err) {
      setErrorContrasenia(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return {
    esCliente: usuario?.rol === 'cliente',
    accion,
    contrasenia,
    errorContrasenia,
    enviando,
    abrir,
    cancelar,
    confirmar,
    setContrasenia,
    setErrorContrasenia,
  }
}

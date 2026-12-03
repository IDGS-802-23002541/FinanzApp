import { useState } from 'react'
import { Alert, Box, Stack, TextField } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout.jsx'
import BotonEnviar from '../components/BotonEnviar.jsx'
import CampoContrasena from '../../../components/ui/CampoContrasena.jsx'
import EncabezadoAuth from '../components/EncabezadoAuth.jsx'
import PieAuth from '../components/PieAuth.jsx'
import { registrar } from '../services/authApi.js'
import { validarConfirmacion, validarContraseniaNueva, validarCorreo } from '../validaciones/validacion.js'

function Registro() {
  const navegar = useNavigate()

  const [formulario, setFormulario] = useState({
    nombreUsuario: '',
    apaterno: '',
    amaterno: '',
    correo: '',
    contrasenia: '',
    confirmarContrasenia: '',
  })
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const actualizarCampo = (campo) => (evento) => {
    setFormulario((actual) => ({ ...actual, [campo]: evento.target.value }))
  }

  const validar = () => {
    const nuevos = {}

    if (!formulario.nombreUsuario.trim()) {
      nuevos.nombreUsuario = 'Ingresa tu nombre.'
    }
    if (!formulario.apaterno.trim()) {
      nuevos.apaterno = 'Ingresa tu primer apellido.'
    }

    const errorCorreo = validarCorreo(formulario.correo)
    if (errorCorreo) nuevos.correo = errorCorreo

    const errorContrasenia = validarContraseniaNueva(formulario.contrasenia)
    if (errorContrasenia) nuevos.contrasenia = errorContrasenia

    const errorConfirmacion = validarConfirmacion(
      formulario.confirmarContrasenia,
      formulario.contrasenia,
    )
    if (errorConfirmacion) nuevos.confirmarContrasenia = errorConfirmacion

    setErrores(nuevos)
    return Object.keys(nuevos).length === 0
  }

  const manejarEnvio = async (evento) => {
    evento.preventDefault()
    setError('')

    if (!validar()) return

    setEnviando(true)
    try {
      await registrar({
        nombreUsuario: formulario.nombreUsuario.trim(),
        apaterno: formulario.apaterno.trim(),
        amaterno: formulario.amaterno.trim(),
        correo: formulario.correo.trim(),
        contrasenia: formulario.contrasenia,
      })

      navegar('/login', {
        state: { mensaje: 'Tu cuenta se creó correctamente. Inicia sesión.' },
      })
    } catch (fallo) {
      setError(
        fallo.status
          ? fallo.message
          : 'No pudimos crear tu cuenta. Revisa tu conexión e intenta de nuevo.',
      )
    } finally {
      setEnviando(false)
    }
  }

  return (
    <AuthLayout>
      <EncabezadoAuth
        titulo="Crea tu cuenta"
        descripcion="Registra tus datos para empezar a organizar tus carteras."
      />

      {error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      )}

      <Box component="form" noValidate onSubmit={manejarEnvio} sx={{ mt: 4 }}>
        <Stack spacing={2.5}>
          <TextField
            required
            label="Nombre(s)"
            autoComplete="given-name"
            value={formulario.nombreUsuario}
            onChange={actualizarCampo('nombreUsuario')}
            error={Boolean(errores.nombreUsuario)}
            helperText={errores.nombreUsuario}
          />

          <TextField
            required
            label="Primer apellido"
            autoComplete="family-name"
            value={formulario.apaterno}
            onChange={actualizarCampo('apaterno')}
            error={Boolean(errores.apaterno)}
            helperText={errores.apaterno}
          />

          <TextField
            label="Segundo apellido (opcional)"
            value={formulario.amaterno}
            onChange={actualizarCampo('amaterno')}
          />

          <TextField
            required
            label="Correo electrónico"
            type="email"
            autoComplete="email"
            value={formulario.correo}
            onChange={actualizarCampo('correo')}
            error={Boolean(errores.correo)}
            helperText={errores.correo}
          />

          <CampoContrasena
            required
            label="Contraseña"
            autoComplete="new-password"
            value={formulario.contrasenia}
            onChange={actualizarCampo('contrasenia')}
            error={Boolean(errores.contrasenia)}
            helperText={errores.contrasenia}
          />

          <CampoContrasena
            required
            label="Confirmar contraseña"
            autoComplete="new-password"
            value={formulario.confirmarContrasenia}
            onChange={actualizarCampo('confirmarContrasenia')}
            error={Boolean(errores.confirmarContrasenia)}
            helperText={errores.confirmarContrasenia}
          />
        </Stack>

        <BotonEnviar
          enviando={enviando}
          texto="Crear cuenta"
          textoEnviando="Creando cuenta…"
        />
      </Box>

      <PieAuth
        texto="¿Ya tienes cuenta?"
        enlace="/login"
        etiqueta="Inicia sesión"
      />
    </AuthLayout>
  )
}

export default Registro

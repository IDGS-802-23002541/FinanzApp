import { useState } from 'react'
import { Alert, Box, Link, Stack, TextField } from '@mui/material'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout.jsx'
import BotonEnviar from '../components/BotonEnviar.jsx'
import CampoContrasena from '../../../components/ui/CampoContrasena.jsx'
import EncabezadoAuth from '../components/EncabezadoAuth.jsx'
import PieAuth from '../components/PieAuth.jsx'
import { iniciarSesion as iniciarSesionApi } from '../services/authApi.js'
import { validarCorreo } from '../validaciones/validacion.js'
import { useAuth } from '../../../hooks/useAuth.js'
import { PANEL_POR_ROL } from '../../../utils/constantes.js'

function Login() {
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const { iniciarSesion } = useAuth()

  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const validar = () => {
    const nuevos = {}
    const errorCorreo = validarCorreo(correo)
    if (errorCorreo) nuevos.correo = errorCorreo
    if (!contrasena) nuevos.contrasena = 'Ingresa tu contraseña.'

    setErrores(nuevos)
    return Object.keys(nuevos).length === 0
  }

  const manejarEnvio = async (evento) => {
    evento.preventDefault()
    setError('')

    if (!validar()) return

    setEnviando(true)
    try {
      const sesion = await iniciarSesionApi({
        correo: correo.trim(),
        contrasenia: contrasena,
      })

      iniciarSesion(sesion)
      navegar(PANEL_POR_ROL[sesion.usuario.rol] ?? '/', { replace: true })
    } catch (err) {
      setError(
        err.status
          ? err.message
          : 'No pudimos iniciar sesión. Revisa tu conexión e intenta de nuevo.',
      )
    } finally {
      setEnviando(false)
    }
  }

  return (
    <AuthLayout>
      <EncabezadoAuth
        titulo="Inicia sesión"
        descripcion="Accede al panel web para consultar tus carteras, estadísticas y balances."
      />

      {ubicacion.state?.mensaje && (
        <Alert severity="success" sx={{ mt: 3 }}>
          {ubicacion.state.mensaje}
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      )}

      <Box component="form" noValidate onSubmit={manejarEnvio} sx={{ mt: 4 }}>
        <Stack spacing={2.5}>
          <TextField
            required
            label="Correo electrónico"
            type="email"
            autoComplete="email"
            value={correo}
            onChange={(evento) => setCorreo(evento.target.value)}
            error={Boolean(errores.correo)}
            helperText={errores.correo}
          />

          <CampoContrasena
            required
            label="Contraseña"
            autoComplete="current-password"
            value={contrasena}
            onChange={(evento) => setContrasena(evento.target.value)}
            error={Boolean(errores.contrasena)}
            helperText={errores.contrasena}
          />
        </Stack>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
            mt: 1,
            '@media (max-width: 460px)': { justifyContent: 'center' },
          }}
        >
          <Link component={RouterLink} to="/recuperar" sx={{ fontSize: '0.875rem' }}>
            ¿Olvidaste tu contraseña?
          </Link>
          <Link component={RouterLink} to="/reactivar" sx={{ fontSize: '0.875rem' }}>
            ¿Desactivaste tu cuenta?
          </Link>
        </Box>

        <BotonEnviar
          enviando={enviando}
          texto="Iniciar sesión"
          textoEnviando="Iniciando sesión…"
        />
      </Box>

      <PieAuth
        texto="¿Aún no tienes cuenta?"
        enlace="/registro"
        etiqueta="Regístrate gratis"
      />
    </AuthLayout>
  )
}

export default Login

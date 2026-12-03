import { useState } from 'react'
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout.jsx'
import BotonEnviar from '../components/BotonEnviar.jsx'
import CampoContrasena from '../../../components/ui/CampoContrasena.jsx'
import EncabezadoAuth from '../components/EncabezadoAuth.jsx'
import PieAuth from '../components/PieAuth.jsx'
import { restablecerContrasenia, solicitarCodigo } from '../services/authApi.js'
import { validarCodigo,validarConfirmacion,validarContraseniaNueva,validarCorreo,} from '../validaciones/validacion.js'

const TEXTOS_PASO = {
  1: {
    titulo: 'Recupera tu contraseña',
    descripcion: 'Escribe el correo de tu cuenta y te enviaremos un código.',
  },
  2: {
    titulo: 'Ingresa el código',
    descripcion: 'Revisa tu correo y escribe el código de validación.',
  },
  3: {
    titulo: 'Crea una nueva contraseña',
    descripcion: 'Define la contraseña con la que entrarás de ahora en adelante.',
  },
}

function RecuperarContrasena() {
  const navegar = useNavigate()

  const [paso, setPaso] = useState(1)
  const [correo, setCorreo] = useState('')
  const [codigo, setCodigo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [confirmarContrasena, setConfirmarContrasena] = useState('')
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const validarPaso = () => {
    const nuevos = {}

    if (paso === 1) {
      const errorCorreo = validarCorreo(correo)
      if (errorCorreo) nuevos.correo = errorCorreo
    }

    if (paso === 2) {
      const errorCodigo = validarCodigo(codigo)
      if (errorCodigo) nuevos.codigo = errorCodigo
    }

    if (paso === 3) {
      const errorContrasenia = validarContraseniaNueva(contrasena)
      if (errorContrasenia) nuevos.contrasena = errorContrasenia

      const errorConfirmacion = validarConfirmacion(
        confirmarContrasena,
        contrasena,
      )
      if (errorConfirmacion) nuevos.confirmarContrasena = errorConfirmacion
    }

    setErrores(nuevos)
    return Object.keys(nuevos).length === 0
  }

  const manejarEnvio = async (evento) => {
    evento.preventDefault()
    setError('')

    if (!validarPaso()) return

    if (paso === 2) {
      setPaso(3)
      return
    }

    setEnviando(true)
    try {
      if (paso === 1) {
        await solicitarCodigo(correo.trim())
        setPaso(2)
      } else {
        await restablecerContrasenia({
          correo: correo.trim(),
          codigo: codigo.trim(),
          contrasenia: contrasena,
        })
        navegar('/login', {
          state: {
            mensaje: 'Tu contraseña se actualizó. Ya puedes iniciar sesión.',
          },
        })
      }
    } catch (fallo) {
      if (paso === 1) {
        setError(
          fallo.status === 404
            ? 'No encontramos una cuenta con ese correo.'
            : 'No pudimos enviar el código. Intenta de nuevo.',
        )
      } else {
        setError(
          fallo.status === 400
            ? 'El código no es válido o ya expiró.'
            : 'No pudimos cambiar tu contraseña. Intenta de nuevo.',
        )
      }
    } finally {
      setEnviando(false)
    }
  }

  const usarOtroCorreo = () => {
    setPaso(1)
    setCodigo('')
    setContrasena('')
    setConfirmarContrasena('')
    setErrores({})
    setError('')
  }

  const textoBoton =
    paso === 1 ? 'Enviar código' : paso === 2 ? 'Continuar' : 'Cambiar contraseña'
  const textoEnviando = paso === 1 ? 'Enviando…' : 'Guardando…'

  return (
    <AuthLayout volverA="/login" textoVolver="Volver a iniciar sesión">
      <EncabezadoAuth
        paso={paso}
        totalPasos={3}
        titulo={TEXTOS_PASO[paso].titulo}
        descripcion={TEXTOS_PASO[paso].descripcion}
      />

      {paso > 1 && (
        <Typography sx={{ mt: 2, color: 'var(--color-texto-secundario)' }}>
          Código enviado a <strong>{correo.trim()}</strong>
        </Typography>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error}
        </Alert>
      )}

      <Box component="form" noValidate onSubmit={manejarEnvio} sx={{ mt: 4 }}>
        <Stack spacing={2.5}>
          {paso === 1 && (
            <TextField
              label="Correo electrónico"
              type="email"
              autoComplete="email"
              required
              value={correo}
              onChange={(evento) => setCorreo(evento.target.value)}
              error={Boolean(errores.correo)}
              helperText={errores.correo}
            />
          )}

          {paso === 2 && (
            <TextField
              label="Código de validación"
              autoComplete="one-time-code"
              required
              value={codigo}
              onChange={(evento) => setCodigo(evento.target.value)}
              error={Boolean(errores.codigo)}
              helperText={errores.codigo}
            />
          )}

          {paso === 3 && (
            <>
              <CampoContrasena
                label="Nueva contraseña"
                autoComplete="new-password"
                required
                value={contrasena}
                onChange={(evento) => setContrasena(evento.target.value)}
                error={Boolean(errores.contrasena)}
                helperText={errores.contrasena}
              />
              <CampoContrasena
                label="Confirmar contraseña"
                autoComplete="new-password"
                required
                value={confirmarContrasena}
                onChange={(evento) =>
                  setConfirmarContrasena(evento.target.value)
                }
                error={Boolean(errores.confirmarContrasena)}
                helperText={errores.confirmarContrasena}
              />
            </>
          )}
        </Stack>

        <BotonEnviar
          enviando={enviando}
          texto={textoBoton}
          textoEnviando={textoEnviando}
        />

        {paso > 1 && (
          <Button
            type="button"
            fullWidth
            variant="text"
            onClick={usarOtroCorreo}
            sx={{ mt: 1, color: 'var(--color-texto-secundario)' }}
          >
            Usar otro correo
          </Button>
        )}
      </Box>

      <PieAuth
        texto="¿Ya la recordaste?"
        enlace="/login"
        etiqueta="Inicia sesión"
      />
    </AuthLayout>
  )
}

export default RecuperarContrasena

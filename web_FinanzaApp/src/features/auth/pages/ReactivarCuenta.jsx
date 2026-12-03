import { useState } from 'react'
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout.jsx'
import BotonEnviar from '../components/BotonEnviar.jsx'
import EncabezadoAuth from '../components/EncabezadoAuth.jsx'
import PieAuth from '../components/PieAuth.jsx'
import { confirmarReactivacion, solicitarCodigoReactivacion } from '../services/authApi.js'
import { validarCodigo, validarCorreo } from '../validaciones/validacion.js'

const TEXTOS_PASO = {
  1: {
    titulo: 'Reactiva tu cuenta',
    descripcion:
      'Escribe el correo de tu cuenta desactivada y te enviaremos un código.',
  },
  2: {
    titulo: 'Ingresa el código',
    descripcion: 'Revisa tu correo y escribe el código que te enviamos.',
  },
}

function ReactivarCuenta() {
  const navegar = useNavigate()

  const [paso, setPaso] = useState(1)
  const [correo, setCorreo] = useState('')
  const [codigo, setCodigo] = useState('')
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

    setErrores(nuevos)
    return Object.keys(nuevos).length === 0
  }

  const manejarEnvio = async (evento) => {
    evento.preventDefault()
    setError('')

    if (!validarPaso()) return

    setEnviando(true)
    try {
      if (paso === 2) {
        await confirmarReactivacion({
          correo: correo.trim(),
          codigo: codigo.trim(),
        })
        navegar('/login', {
          state: {
            mensaje: 'Tu cuenta se reactivó. Ya puedes iniciar sesión.',
          },
        })
        return
      }

      await solicitarCodigoReactivacion(correo.trim())
      setPaso(2)
    } catch (fallo) {
      if (paso === 1) {
        setError('No pudimos enviar el código. Intenta de nuevo.')
      } else {
        setError(
          fallo.status === 400
            ? 'El código no es válido o ya expiró.'
            : 'No pudimos reactivar tu cuenta. Intenta de nuevo.',
        )
      }
    } finally {
      setEnviando(false)
    }
  }

  return (
    <AuthLayout volverA="/login" textoVolver="Volver a iniciar sesión">
      <EncabezadoAuth
        paso={paso}
        totalPasos={2}
        titulo={TEXTOS_PASO[paso].titulo}
        descripcion={TEXTOS_PASO[paso].descripcion}
      />

      {paso === 2 && (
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
              value={codigo}
              onChange={(evento) => setCodigo(evento.target.value)}
              error={Boolean(errores.codigo)}
              helperText={errores.codigo}
            />
          )}
        </Stack>

        <BotonEnviar
          enviando={enviando}
          texto={paso === 1 ? 'Enviar código' : 'Reactivar cuenta'}
          textoEnviando={paso === 1 ? 'Enviando…' : 'Reactivando…'}
        />

        {paso === 2 && (
          <Button
            type="button"
            fullWidth
            variant="text"
            onClick={() => {
              setPaso(1)
              setCodigo('')
              setErrores({})
              setError('')
            }}
            sx={{ mt: 1, color: 'var(--color-texto-secundario)' }}
          >
            Usar otro correo
          </Button>
        )}
      </Box>

      <PieAuth
        texto="¿Ya la reactivaste?"
        enlace="/login"
        etiqueta="Inicia sesión"
      />
    </AuthLayout>
  )
}

export default ReactivarCuenta

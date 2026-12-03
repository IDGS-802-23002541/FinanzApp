import { useState } from 'react'
import { Alert, Box, Button } from '@mui/material'
import CampoContrasena from '../../../components/ui/CampoContrasena.jsx'
import { IconoCandado } from '../../../components/ui/Iconos.jsx'
import { validarConfirmacion, validarContraseniaNueva } from '../validaciones/validacion.js'
import { cambiarContrasenia } from '../services/authApi.js'

const FORMULARIO_VACIO = { actual: '', nueva: '', confirmar: '' }

const sxBoton = {
  px: 2,
  fontSize: '0.875rem',
  borderColor: 'var(--color-borde-fuerte)',
}

function validar({ actual, nueva, confirmar }) {
  const errores = {}

  if (!actual.trim()) {
    errores.actual = 'Ingresa tu contraseña actual.'
  }

  const errorNueva = validarContraseniaNueva(nueva)
  if (errorNueva) {
    errores.nueva = errorNueva
  } else if (nueva === actual) {
    errores.nueva = 'La contraseña nueva debe ser distinta a la actual.'
  }

  const errorConfirmacion = validarConfirmacion(confirmar, nueva)
  if (errorConfirmacion) errores.confirmar = errorConfirmacion

  return errores
}

function FormularioSeguridad({ alCambiar }) {
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO)
  const [errores, setErrores] = useState({})
  const [aviso, setAviso] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const actualizar = (campo) => (evento) => {
    setAviso(null)
    setErrores((actual) => ({ ...actual, [campo]: undefined }))
    setFormulario((actual) => ({ ...actual, [campo]: evento.target.value }))
  }

  const cambiar = async (evento) => {
    evento.preventDefault()

    const nuevosErrores = validar(formulario)
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    setEnviando(true)
    setAviso(null)

    try {
      await cambiarContrasenia({
        actual: formulario.actual,
        nueva: formulario.nueva,
      })

      setFormulario(FORMULARIO_VACIO)
      setAviso({
        severidad: 'success',
        texto: 'Contraseña actualizada correctamente.',
      })
      alCambiar?.()
    } catch (err) {
      setAviso({ severidad: 'error', texto: err.message })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Box component="form" noValidate onSubmit={cambiar}>
      <CampoContrasena
        size="small"
        required
        label="Contraseña actual"
        autoComplete="current-password"
        value={formulario.actual}
        onChange={actualizar('actual')}
        error={Boolean(errores.actual)}
        helperText={errores.actual}
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, minmax(0, 1fr))',
          },
          gap: 2,
          mt: 2,
        }}
      >
        <CampoContrasena
          size="small"
          required
          label="Nueva contraseña"
          autoComplete="new-password"
          value={formulario.nueva}
          onChange={actualizar('nueva')}
          error={Boolean(errores.nueva)}
          helperText={errores.nueva}
        />
        <CampoContrasena
          size="small"
          required
          label="Confirmar contraseña"
          autoComplete="new-password"
          value={formulario.confirmar}
          onChange={actualizar('confirmar')}
          error={Boolean(errores.confirmar)}
          helperText={errores.confirmar}
        />
      </Box>

      {aviso && (
        <Alert severity={aviso.severidad} sx={{ mt: 2 }}>
          {aviso.texto}
        </Alert>
      )}

      <Button
        type="submit"
        variant="outlined"
        startIcon={<IconoCandado />}
        disabled={enviando}
        sx={{ mt: 2, ...sxBoton }}
      >
        {enviando ? 'Guardando…' : 'Cambiar contraseña'}
      </Button>
    </Box>
  )
}

export default FormularioSeguridad

import { sxBotonCompacto } from '../../../components/ui/estilosBotones.js'
import { useState } from 'react'
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material'
import { editarTrabajador, crearTrabajador } from '../services/adminApi.js'
import DialogoBase from '../../../components/ui/DialogoBase.jsx'
import { CORREO_VALIDO } from '../../../utils/constantes.js'

// CA1 de HU-11.1 y HU-11.3: mismas validaciones al crear y al editar.
function validar({ nombreUsuario, apaterno, correo }) {
  const errores = {}

  if (!nombreUsuario.trim()) errores.nombreUsuario = 'Escribe el nombre.'
  if (!apaterno.trim()) errores.apaterno = 'Escribe el primer apellido.'

  if (!correo.trim()) {
    errores.correo = 'Escribe el correo.'
  } else if (!CORREO_VALIDO.test(correo.trim())) {
    errores.correo = 'El correo no tiene un formato válido.'
  }

  return errores
}

function valoresIniciales(trabajador) {
  if (!trabajador) {
    return { nombreUsuario: '', apaterno: '', amaterno: '', correo: '' }
  }

  return {
    nombreUsuario: trabajador.nombreUsuario ?? '',
    apaterno: trabajador.apaterno ?? '',
    amaterno: trabajador.amaterno ?? '',
    correo: trabajador.correo ?? '',
  }
}

function DialogoTrabajador({ trabajador, onCerrar, onGuardado }) {
  const esEdicion = Boolean(trabajador)
  const [formulario, setFormulario] = useState(() =>
    valoresIniciales(trabajador),
  )
  const [errores, setErrores] = useState({})
  const [errorEnvio, setErrorEnvio] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [temporal, setTemporal] = useState('')

  const actualizar = (campo) => (evento) =>
    setFormulario((actual) => ({ ...actual, [campo]: evento.target.value }))

  const guardar = async (evento) => {
    evento.preventDefault()

    const encontrados = validar(formulario)
    setErrores(encontrados)
    setErrorEnvio('')
    if (Object.keys(encontrados).length > 0) return

    setEnviando(true)
    try {
      if (esEdicion) {
        await editarTrabajador(trabajador.idUsuario, formulario)
        onGuardado()
        return
      }

      const { contraseniaTemporal } = await crearTrabajador(formulario)
      setTemporal(contraseniaTemporal)
      onGuardado()
    } catch (err) {
      setErrorEnvio(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <DialogoBase
      onCerrar={onCerrar}
      titulo={esEdicion ? 'Editar trabajador' : 'Nuevo trabajador'}
      maxWidth="xs"
      onSubmit={guardar}
      acciones={
        <>
          <Button onClick={onCerrar} disabled={enviando} sx={sxBotonCompacto}>
            {temporal ? 'Listo' : 'Cancelar'}
          </Button>
          {!temporal && (
            <Button
              type="submit"
              variant="contained"
              disabled={enviando}
              sx={sxBotonCompacto}
            >
              {enviando
                ? 'Guardando…'
                : esEdicion
                  ? 'Guardar cambios'
                  : 'Crear trabajador'}
            </Button>
          )}
        </>
      }
    >
      {temporal ? (
        <Stack spacing={1.5}>
          <Alert severity="success">
            Trabajador creado. Comparte estos datos con la persona.
          </Alert>
          <Typography variant="body2">
            Contraseña temporal:{' '}
            <Box component="span" sx={{ fontWeight: 700 }}>
              {temporal}
            </Box>
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: 'var(--color-texto-terciario)' }}
          >
            Se le pedirá cambiarla al iniciar sesión. Cópiala ahora: no se
            vuelve a mostrar.
          </Typography>
        </Stack>
      ) : (
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField
            size="small"
            required
            label="Nombre"
            value={formulario.nombreUsuario}
            onChange={actualizar('nombreUsuario')}
            error={Boolean(errores.nombreUsuario)}
            helperText={errores.nombreUsuario}
            autoFocus
          />
          <TextField
            size="small"
            required
            label="Primer apellido"
            value={formulario.apaterno}
            onChange={actualizar('apaterno')}
            error={Boolean(errores.apaterno)}
            helperText={errores.apaterno}
          />
          <TextField
            size="small"
            label="Segundo apellido (opcional)"
            value={formulario.amaterno}
            onChange={actualizar('amaterno')}
            error={Boolean(errores.amaterno)}
            helperText={errores.amaterno}
          />
          <TextField
            size="small"
            required
            label="Correo"
            type="email"
            value={formulario.correo}
            onChange={actualizar('correo')}
            error={Boolean(errores.correo)}
            helperText={errores.correo}
          />

          {errorEnvio && <Alert severity="error">{errorEnvio}</Alert>}
        </Stack>
      )}
    </DialogoBase>
  )
}

export default DialogoTrabajador

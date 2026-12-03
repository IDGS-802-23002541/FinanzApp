import { Box, Button, Typography } from '@mui/material'
import TarjetaSeccion from './TarjetaSeccion.jsx'
import CampoContrasena from '../../../components/ui/CampoContrasena.jsx'
import useZonaRiesgo from '../hooks/useZonaRiesgo.js'
import DialogoBase from '../../../components/ui/DialogoBase.jsx'

const sxBoton = { px: 2, fontSize: '0.875rem' }

const ACCIONES = {
  desactivar: {
    titulo: '¿Desactivar tu cuenta?',
    texto:
      'Tu cuenta quedará inactiva y cerraremos tu sesión: ya no podrás iniciar (no se borra ningún registro). ' +
      'Si tienes carteras propias, éstas pasarán a inactivas y tus colaboradores perderán acceso. ' +
      'Las transacciones que registraste se conservan.',
    boton: 'Desactivar cuenta',
  },
  eliminar: {
    titulo: '¿Eliminar tu cuenta?',
    texto:
      'Se eliminará el registro de tus datos y cerraremos tu sesión: ya no podrás iniciar. ' +
      'Si tienes carteras propias, éstas se eliminarán y tus colaboradores perderán acceso. ' +
      'Las transacciones que registraste se conservan.',
    boton: 'Eliminar cuenta',
  },
}

function ZonaRiesgo() {
  const {
    esCliente,
    accion,
    contrasenia,
    errorContrasenia,
    enviando,
    abrir,
    cancelar,
    confirmar,
    setContrasenia,
    setErrorContrasenia,
  } = useZonaRiesgo()

  if (!esCliente) return null

  const detalle = accion ? ACCIONES[accion] : null

  return (
    <TarjetaSeccion
      titulo="Zona de riesgo"
      subtitulo="Revísalas bien: sacan tu cuenta de servicio y afectan a las carteras de las que eres propietario."
    >
      <Box
        sx={{
          borderLeft: '3px solid var(--color-error)',
          backgroundColor: 'var(--color-peligro-fondo)',
          borderRadius: 'var(--radio-sm)',
          p: 1.5,
        }}
      >
        <Typography sx={{ fontSize: '0.875rem', color: 'var(--color-error)' }}>
          Al desactivar o eliminar tu cuenta, tus carteras dejan de estar
          disponibles para ti y para sus colaboradores.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 2 }}>
        <Button
          variant="outlined"
          color="warning"
          onClick={() => abrir('desactivar')}
          sx={sxBoton}
        >
          Desactivar cuenta
        </Button>
        <Button
          variant="outlined"
          color="error"
          onClick={() => abrir('eliminar')}
          sx={sxBoton}
        >
          Eliminar cuenta
        </Button>
      </Box>

      <DialogoBase
        abierto={Boolean(detalle)}
        onCerrar={cancelar}
        titulo={detalle?.titulo ?? ''}
        maxWidth="xs"
        acciones={
          <>
            <Button onClick={cancelar} sx={sxBoton} disabled={enviando}>
              Cancelar
            </Button>
            <Button
              onClick={confirmar}
              variant="contained"
              color={accion === 'eliminar' ? 'error' : 'warning'}
              disabled={enviando}
              sx={sxBoton}
            >
              {enviando ? 'Procesando…' : detalle?.boton}
            </Button>
          </>
        }
      >
        <Typography sx={{ fontSize: '0.875rem', color: 'var(--color-texto-secundario)' }}>
          {detalle?.texto}
        </Typography>
        <Box sx={{ mt: 2 }}>
          <CampoContrasena
            size="small"
            label="Contraseña actual"
            autoComplete="current-password"
            value={contrasenia}
            onChange={(evento) => {
              setContrasenia(evento.target.value)
              setErrorContrasenia('')
            }}
            error={Boolean(errorContrasenia)}
            helperText={errorContrasenia}
          />
        </Box>
      </DialogoBase>
    </TarjetaSeccion>
  )
}

export default ZonaRiesgo

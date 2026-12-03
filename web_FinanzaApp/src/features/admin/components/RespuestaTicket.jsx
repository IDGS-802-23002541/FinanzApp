import { sxBotonPanel } from '../../../components/ui/estilosBotones.js'
import PropTypes from 'prop-types'
import { Alert, Box, Button, Divider, TextField } from '@mui/material'

function RespuestaTicket({ cerrado, mensaje, errorEnvio, enviando, onCambiar, onEnviar }) {
  return (
    <>
      <Divider sx={{ my: 2.5 }} />

      {cerrado ? (
        <Alert severity="info">El ticket está cerrado; ya no admite respuestas.</Alert>
      ) : (
        <Box component="form" noValidate onSubmit={onEnviar}>
          <TextField
            fullWidth
            multiline
            minRows={3}
            label="Respuesta para el cliente"
            value={mensaje}
            onChange={(evento) => onCambiar(evento.target.value)}
            disabled={enviando}
            error={Boolean(errorEnvio)}
            helperText={errorEnvio}
          />

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1.5 }}>
            <Button
              type="submit"
              variant="contained"
              disabled={enviando || !mensaje.trim()}
              sx={sxBotonPanel}
            >
              {enviando ? 'Enviando…' : 'Enviar respuesta'}
            </Button>
          </Box>
        </Box>
      )}
    </>
  )
}

RespuestaTicket.propTypes = {
  cerrado: PropTypes.bool.isRequired,
  mensaje: PropTypes.string.isRequired,
  errorEnvio: PropTypes.string,
  enviando: PropTypes.bool.isRequired,
  onCambiar: PropTypes.func.isRequired,
  onEnviar: PropTypes.func.isRequired,
}

export default RespuestaTicket

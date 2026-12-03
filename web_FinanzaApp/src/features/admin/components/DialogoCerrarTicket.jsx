import { sxBotonPanel } from '../../../components/ui/estilosBotones.js'
import PropTypes from 'prop-types'
import { Alert, Button, DialogContentText, TextField } from '@mui/material'
import DialogoBase from '../../../components/ui/DialogoBase.jsx'

function DialogoCerrarTicket({
  abierto,
  idTicket,
  cerrando,
  solucion,
  errorCierre,
  onCerrar,
  onCambiarSolucion,
  onConfirmar,
}) {
  return (
    <DialogoBase
      abierto={abierto}
      onCerrar={() => {
        if (!cerrando) onCerrar()
      }}
      titulo="Cerrar ticket"
      maxWidth="xs"
      acciones={
        <>
          <Button onClick={onCerrar} disabled={cerrando} sx={sxBotonPanel}>
            Cancelar
          </Button>
          <Button color="error" variant="contained" onClick={onConfirmar} disabled={cerrando} sx={sxBotonPanel}>
            {cerrando ? 'Cerrando…' : 'Cerrar ticket'}
          </Button>
        </>
      }
    >
      <DialogContentText>
        ¿Cerrar el ticket #{idTicket}? La solución quedará visible para el cliente y ya
        no admitirá más respuestas.
      </DialogContentText>
      <TextField
        fullWidth
        multiline
        minRows={3}
        label="Solución aplicada"
        value={solucion}
        onChange={(evento) => onCambiarSolucion(evento.target.value)}
        disabled={cerrando}
        sx={{ mt: 2 }}
      />
      {errorCierre && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {errorCierre}
        </Alert>
      )}
    </DialogoBase>
  )
}

DialogoCerrarTicket.propTypes = {
  abierto: PropTypes.bool.isRequired,
  idTicket: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  cerrando: PropTypes.bool.isRequired,
  solucion: PropTypes.string.isRequired,
  errorCierre: PropTypes.string,
  onCerrar: PropTypes.func.isRequired,
  onCambiarSolucion: PropTypes.func.isRequired,
  onConfirmar: PropTypes.func.isRequired,
}

export default DialogoCerrarTicket

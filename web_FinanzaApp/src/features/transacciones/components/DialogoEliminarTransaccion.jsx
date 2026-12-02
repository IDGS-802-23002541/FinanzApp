import { useState } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Typography,
} from '@mui/material'
import DialogoTitulo from '../../../components/ui/DialogoTitulo.jsx'
import { formatearMonto } from '../../../utils/formato.js'
import { eliminarTransaccion } from '../api.js'

export default function DialogoEliminarTransaccion({ transaccion, onCerrar, onEliminada }) {
  const [error, setError] = useState('')

  const confirmar = async () => {
    setError('')
    try {
      await eliminarTransaccion(transaccion.idTransaccion)
      onEliminada()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Dialog open onClose={onCerrar} maxWidth="xs" fullWidth>
      <DialogoTitulo alCerrar={onCerrar}>Eliminar transacción</DialogoTitulo>
      <DialogContent>
        <Typography>
          ¿Eliminar “{transaccion.descripcion || 'Sin descripción'}” por{' '}
          {formatearMonto(transaccion.monto)}?
        </Typography>
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onCerrar}>Cancelar</Button>
        <Button color="error" variant="contained" onClick={confirmar}>
          Eliminar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

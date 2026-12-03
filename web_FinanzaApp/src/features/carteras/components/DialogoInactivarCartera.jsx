import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Typography,
} from '@mui/material'
import DialogoTitulo from '../../../components/ui/DialogoTitulo.jsx'
import { inactivarCartera } from '../api.js'

export default function DialogoInactivarCartera({ cartera, onCerrar, onInactivada }) {
  const [error, setError] = useState('')
  const [inactivando, setInactivando] = useState(false)

  const confirmar = async () => {
    setInactivando(true)
    setError('')

    try {
      await inactivarCartera(cartera.id)
      onInactivada()
    } catch (err) {
      setError(err.message)
    } finally {
      setInactivando(false)
    }
  }

  return (
    <Dialog open onClose={onCerrar} maxWidth="xs" fullWidth>
      <DialogoTitulo alCerrar={onCerrar} sx={{ fontWeight: 700 }}>
        Eliminar cartera
      </DialogoTitulo>
      <DialogContent>
        <Typography sx={{ fontSize: '0.875rem', color: 'var(--color-texto-secundario)' }}>
          Se dará de baja {cartera.nombre} y sus miembros dejarán de verla. El
          historial se conserva.
        </Typography>

        <Box
          sx={{
            mt: 2,
            p: 1.5,
            borderLeft: '3px solid var(--color-alerta)',
            backgroundColor: 'var(--color-superficie-suave)',
            borderRadius: 'var(--radio-sm)',
          }}
        >
          <Typography sx={{ fontSize: '0.8125rem', color: 'var(--color-alerta)' }}>
            La baja es lógica: no se borra información físicamente.
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onCerrar} disabled={inactivando}>
          Cancelar
        </Button>
        <Button
          color="error"
          variant="contained"
          onClick={confirmar}
          disabled={inactivando}
        >
          {inactivando ? 'Eliminando…' : 'Eliminar cartera'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

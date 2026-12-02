import { Paper, Typography } from '@mui/material'
import { formatearMonto } from '../../../utils/formato.js'

export default function TarjetaBalance({ etiqueta, valor, destacada = false }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        flex: 1,
        minWidth: 160,
        border: '1px solid var(--color-borde)',
        borderRadius: 'var(--radio-lg)',
        backgroundColor: destacada
          ? 'var(--color-superficie-suave)'
          : 'var(--color-superficie)',
      }}
    >
      <Typography variant="caption" sx={{ color: 'var(--color-texto-terciario)' }}>
        {etiqueta}
      </Typography>
      <Typography sx={{ mt: 0.5, fontSize: '1.15rem', fontWeight: 800 }}>
        {formatearMonto(valor)}
      </Typography>
    </Paper>
  )
}

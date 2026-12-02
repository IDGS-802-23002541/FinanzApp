import { Paper, Typography } from '@mui/material'

export default function TarjetaIndicador({ etiqueta, valor }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        flex: 1,
        minWidth: 150,
        border: '1px solid var(--color-borde)',
        borderRadius: 'var(--radio-lg)',
      }}
    >
      <Typography variant="caption" sx={{ color: 'var(--color-texto-terciario)' }}>
        {etiqueta}
      </Typography>
      <Typography sx={{ mt: 0.5, fontSize: '1.15rem', fontWeight: 800 }}>
        {valor}
      </Typography>
    </Paper>
  )
}

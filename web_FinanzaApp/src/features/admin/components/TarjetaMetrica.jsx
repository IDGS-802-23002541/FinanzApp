import { Paper, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'

export default function TarjetaMetrica({ etiqueta, valor, detalle, alerta = false, to }) {
  const contenido = (
    <>
      <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.04em' }}>
        {etiqueta}
      </Typography>
      <Typography
        sx={{
          fontSize: '2rem',
          fontWeight: 800,
          lineHeight: 1.1,
          color: alerta ? 'var(--color-error, #b3261e)' : 'inherit',
        }}
      >
        {valor}
      </Typography>
      {detalle && (
        <Typography variant="body2" sx={{ color: 'var(--color-texto-terciario)' }}>
          {detalle}
        </Typography>
      )}
    </>
  )

  const sx = {
    p: 2.5,
    height: '100%',
    border: '1px solid var(--color-borde)',
    borderRadius: 'var(--radio-lg)',
    textAlign: 'left',
    display: 'flex',
    flexDirection: 'column',
    gap: 0.5,
  }

  if (!to) return <Paper elevation={0} sx={sx}>{contenido}</Paper>

  return (
    <Paper
      elevation={0}
      component={RouterLink}
      to={to}
      sx={{
        ...sx,
        textDecoration: 'none',
        color: 'inherit',
        transition: 'border-color 0.2s ease, transform 0.2s ease',
        '&:hover': {
          borderColor: 'var(--color-borde-fuerte)',
          transform: 'translateY(-2px)',
        },
      }}
    >
      {contenido}
      <Typography variant="body2" sx={{ mt: 1, color: 'var(--color-primario)', fontWeight: 700 }}>
        Ver detalle →
      </Typography>
    </Paper>
  )
}

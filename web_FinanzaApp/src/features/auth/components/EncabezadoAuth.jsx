import { Typography } from '@mui/material'

export default function EncabezadoAuth({ paso, totalPasos, titulo, descripcion }) {
  return (
    <>
      {paso && totalPasos && (
        <Typography
          sx={{
            fontSize: '0.75rem',
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--color-texto-terciario)',
          }}
        >
          Paso {paso} de {totalPasos}
        </Typography>
      )}
      <Typography variant="h1" sx={{ color: 'var(--color-texto)' }}>
        {titulo}
      </Typography>
      {descripcion && (
        <Typography sx={{ mt: 1, color: 'var(--color-texto-terciario)' }}>
          {descripcion}
        </Typography>
      )}
    </>
  )
}

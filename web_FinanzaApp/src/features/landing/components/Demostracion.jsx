import { Box, Typography } from '@mui/material'
import { POSTER_DEMO, VIDEO_DEMO, contenedor } from '../constantes.js'
import EncabezadoSeccion from './EncabezadoSeccion.jsx'
import Revelar from './Revelar.jsx'

export default function Demostracion() {
  return (
    <Box
      component="section"
      id="demostracion"
      sx={{
        ...contenedor,
        py: { xs: 6, md: 9 },
        borderTop: '1px solid var(--color-borde)',
      }}
    >
      <EncabezadoSeccion
        etiqueta="En la práctica"
        titulo="Así se siente tener tus cuentas en orden"
        texto="Planea, registra y comparte tus gastos sin perder el control."
      />
      <Revelar distancia={32} sx={{ mt: 4 }}>
        <Box
          sx={{
            p: { xs: 1, sm: 1.5 },
            backgroundColor: 'var(--color-superficie)',
            border: '1px solid var(--color-borde)',
            borderRadius: 'var(--radio-lg)',
          }}
        >
          <Box
            component="video"
            controls
            muted
            loop
            playsInline
            preload="metadata"
            poster={POSTER_DEMO}
            src={VIDEO_DEMO}
            aria-label="Video de cómo funciona FinanzApp"
            sx={{
              display: 'block',
              width: '100%',
              aspectRatio: '16 / 9',
              objectFit: 'cover',
              borderRadius: 'var(--radio-sm)',
            }}
          />
        </Box>
      </Revelar>
      <Typography
        variant="caption"
        sx={{ display: 'block', mt: 1.5, color: 'var(--color-texto-secundario)' }}
      >
        Video: Tima Miroshnichenko / Pexels
      </Typography>
    </Box>
  )
}

import PropTypes from 'prop-types'
import { Box, Stack, Typography } from '@mui/material'
import Tarjeta from '../../../components/ui/Tarjeta.jsx'

const estiloTitulo = { fontSize: '0.9375rem', fontWeight: 700, lineHeight: 1.5 }
const estiloSubtitulo = {
  fontSize: '0.78125rem',
  color: 'var(--color-texto-terciario)',
  lineHeight: 1.5,
}

// Sección blanca del interior de Ajustes (mockup de Figma).
function TarjetaSeccion({ titulo, subtitulo, avatar, children }) {
  return (
    <Tarjeta sx={{ p: 2.5 }}>
      {avatar ? (
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          {avatar}
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={estiloTitulo}>{titulo}</Typography>
            <Typography sx={estiloSubtitulo}>{subtitulo}</Typography>
          </Box>
        </Stack>
      ) : (
        <>
          <Typography sx={estiloTitulo}>{titulo}</Typography>
          <Typography sx={{ ...estiloSubtitulo, mt: 0.5 }}>{subtitulo}</Typography>
        </>
      )}

      <Box sx={{ mt: 1.5 }}>{children}</Box>
    </Tarjeta>
  )
}

TarjetaSeccion.propTypes = {
  titulo: PropTypes.string.isRequired,
  subtitulo: PropTypes.string,
  avatar: PropTypes.node,
  children: PropTypes.node,
}

export default TarjetaSeccion

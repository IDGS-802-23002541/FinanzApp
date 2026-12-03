import PropTypes from 'prop-types'
import { Box, Stack, Typography } from '@mui/material'
import { AvatarUsuario } from '../../../components/ui/Iconos.jsx'
import { formatearFecha } from '../../../utils/formato.js'

function ConversacionTicket({ respuestas }) {
  return (
    <>
      <Typography sx={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-texto)' }}>
        Conversación
      </Typography>

      {respuestas.length === 0 ? (
        <Typography
          sx={{ mt: 1.5, fontSize: '0.8125rem', color: 'var(--color-texto-terciario)' }}
        >
          Aún no hay respuestas.
        </Typography>
      ) : (
        <Stack spacing={1.5} sx={{ mt: 1.5 }}>
          {respuestas.map((respuesta) => (
            <Box
              key={respuesta.idRespuesta}
              sx={{ display: 'flex', gap: 1.25, alignItems: 'flex-start' }}
            >
              <AvatarUsuario
                iniciales={respuesta.iniciales}
                nombreUsuario={respuesta.autor}
                tamano={32}
              />
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--color-texto)' }}
                >
                  {respuesta.autor || 'Soporte'}
                  <Box
                    component="span"
                    sx={{ ml: 1, fontWeight: 400, color: 'var(--color-texto-terciario)' }}
                  >
                    {formatearFecha(respuesta.fechaCreacion)}
                  </Box>
                </Typography>
                <Typography
                  sx={{
                    mt: 0.25,
                    fontSize: '0.875rem',
                    color: 'var(--color-texto-secundario)',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {respuesta.mensaje}
                </Typography>
              </Box>
            </Box>
          ))}
        </Stack>
      )}
    </>
  )
}

ConversacionTicket.propTypes = {
  respuestas: PropTypes.arrayOf(PropTypes.object).isRequired,
}

export default ConversacionTicket

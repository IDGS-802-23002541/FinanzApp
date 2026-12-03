import { Box, ButtonBase, Chip, Stack, Typography } from '@mui/material'
import EstadoTicket from '../../../components/ui/EstadoTicket.jsx'
import { formatearFecha } from '../../../utils/formato.js'
import { IconoFlechaDerecha } from '../../../components/ui/Iconos.jsx'

const CATEGORIAS = {
  GENERAL: 'General',
  CUENTA: 'Mi cuenta',
  CARTERA: 'Carteras',
  PAGOS: 'Pagos',
  ERROR: 'Error de la aplicación',
  OTRO: 'Otro',
}

export default function ItemTicket({ ticket, onAbrir }) {
  return (
    <ButtonBase
      onClick={() => onAbrir(ticket)}
      aria-label={`Abrir el reporte ${ticket.idTicket}: ${ticket.asunto}`}
      sx={{
        display: 'block',
        width: '100%',
        p: 2,
        textAlign: 'left',
        border: '1px solid var(--color-borde)',
        borderRadius: 'var(--radio-md)',
        transition: 'background-color 120ms ease, border-color 120ms ease',
        '&:hover': {
          backgroundColor: 'var(--color-superficie-suave)',
          borderColor: 'var(--color-borde-fuerte)',
        },
      }}
    >
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: '1rem', fontWeight: 700, lineHeight: 1.3 }}>
            #{ticket.idTicket} · {ticket.asunto}
          </Typography>

          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{ alignItems: 'center', flexWrap: 'wrap', mt: 0.75 }}
          >
            <EstadoTicket estado={ticket.estado} />
            <Chip
              size="small"
              label={CATEGORIAS[ticket.categoria] ?? ticket.categoria}
              sx={{
                backgroundColor: 'var(--color-superficie-suave)',
                color: 'var(--color-texto-secundario)',
              }}
            />
            <Typography sx={{ fontSize: '0.75rem', color: 'var(--color-texto-terciario)' }}>
              {ticket.fechaCreacion ? formatearFecha(ticket.fechaCreacion) : ''}
              {` · ${ticket.respuestas?.length ?? 0} respuesta(s)`}
            </Typography>
          </Stack>
        </Box>

        <IconoFlechaDerecha sx={{ fontSize: 18, color: 'var(--color-texto-terciario)' }} />
      </Stack>
    </ButtonBase>
  )
}

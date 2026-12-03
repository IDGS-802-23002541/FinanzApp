import { Box, Stack, Typography } from '@mui/material'
import EstadoTicket from '../../soporte/components/EstadoTicket.jsx'
import { formatearFecha } from '../../../utils/formato.js'

export default function TarjetasTicketsAdmin({ tickets, seleccionadoId, onAbrir }) {
  return (
    <Stack spacing={1.25}>
      {tickets.map((ticket) => {
        const activo = ticket.idTicket === seleccionadoId

        return (
          <Box
            key={ticket.idTicket}
            onClick={() => onAbrir(ticket.idTicket)}
            sx={{
              p: 2,
              border: '1px solid',
              borderColor: activo ? 'var(--color-primario)' : 'var(--color-borde)',
              borderRadius: 'var(--radio-lg)',
              backgroundColor: activo
                ? 'var(--color-superficie-suave)'
                : 'var(--color-superficie)',
              cursor: 'pointer',
            }}
          >
            <Stack
              direction="row"
              sx={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 1.5 }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography noWrap sx={{ fontWeight: 700 }}>
                  #{ticket.idTicket} · {ticket.asunto}
                </Typography>
                <Typography sx={{ mt: 0.25, fontSize: '0.75rem', color: 'var(--color-texto-secundario)' }}>
                  {ticket.cliente || 'Sin cliente'}
                  {ticket.asignado ? ` · ${ticket.asignado}` : ' · Sin asignar'}
                </Typography>
                <Typography sx={{ fontSize: '0.75rem', color: 'var(--color-texto-terciario)' }}>
                  {formatearFecha(ticket.fechaCreacion)}
                </Typography>
              </Box>
              <EstadoTicket estado={ticket.estado} />
            </Stack>
          </Box>
        )
      })}
    </Stack>
  )
}

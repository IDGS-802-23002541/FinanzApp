import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material'
import EstadoTicket from '../../soporte/components/EstadoTicket.jsx'
import { formatearFecha } from '../../../utils/formato.js'

const CATEGORIAS = {
  GENERAL: 'General',
  CUENTA: 'Cuenta',
  CARTERA: 'Cartera',
  PAGOS: 'Pagos',
  ERROR: 'Error',
  OTRO: 'Otro',
}

const sxCabecera = {
  fontSize: '0.75rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
  color: 'var(--color-texto-terciario)',
  borderBottom: '1px solid var(--color-borde)',
  whiteSpace: 'nowrap',
}

const sxCelda = {
  borderBottom: '1px solid var(--color-borde)',
  fontSize: '0.875rem',
  color: 'var(--color-texto)',
  py: 1.5,
}

export default function TablaTicketsAdmin({ tickets, seleccionadoId, onAbrir }) {
  return (
    <Paper
      elevation={0}
      sx={{
        border: '1px solid var(--color-borde)',
        borderRadius: 'var(--radio-lg)',
        backgroundColor: 'var(--color-superficie)',
        overflow: 'hidden',
      }}
    >
      <TableContainer>
        <Table size="small" sx={{ minWidth: 760 }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ ...sxCabecera, width: 90 }}>Folio</TableCell>
              <TableCell sx={sxCabecera}>Asunto</TableCell>
              <TableCell sx={sxCabecera}>Cliente</TableCell>
              <TableCell sx={{ ...sxCabecera, width: 150 }}>Estatus</TableCell>
              <TableCell sx={sxCabecera}>Categoría</TableCell>
              <TableCell sx={sxCabecera}>Asignado</TableCell>
              <TableCell sx={sxCabecera}>Fecha</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tickets.map((ticket) => {
              const activo = ticket.idTicket === seleccionadoId
              return (
                <TableRow
                  key={ticket.idTicket}
                  hover
                  selected={activo}
                  tabIndex={0}
                  onClick={() => onAbrir(ticket.idTicket)}
                  onKeyDown={(evento) => {
                    if (evento.key === 'Enter' || evento.key === ' ') {
                      evento.preventDefault()
                      onAbrir(ticket.idTicket)
                    }
                  }}
                  sx={{
                    cursor: 'pointer',
                    '&.Mui-selected': {
                      backgroundColor: 'var(--color-superficie-suave)',
                    },
                    '&.Mui-selected:hover': {
                      backgroundColor: 'var(--color-superficie-suave)',
                    },
                    '&:last-child td': { borderBottom: 0 },
                  }}
                >
                  <TableCell sx={{ ...sxCelda, fontWeight: 700 }}>
                    #{ticket.idTicket}
                  </TableCell>
                  <TableCell sx={sxCelda}>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        color: 'var(--color-texto)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        maxWidth: 320,
                      }}
                    >
                      {ticket.asunto}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ ...sxCelda, color: 'var(--color-texto-secundario)' }}>
                    {ticket.cliente || '—'}
                  </TableCell>
                  <TableCell sx={sxCelda}>
                    <EstadoTicket estado={ticket.estado} />
                  </TableCell>
                  <TableCell sx={{ ...sxCelda, color: 'var(--color-texto-secundario)' }}>
                    {CATEGORIAS[ticket.categoria] ?? ticket.categoria}
                  </TableCell>
                  <TableCell sx={{ ...sxCelda, color: 'var(--color-texto-secundario)' }}>
                    {ticket.asignado || 'Sin asignar'}
                  </TableCell>
                  <TableCell
                    sx={{
                      ...sxCelda,
                      color: 'var(--color-texto-terciario)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {formatearFecha(ticket.fechaCreacion)}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  )
}

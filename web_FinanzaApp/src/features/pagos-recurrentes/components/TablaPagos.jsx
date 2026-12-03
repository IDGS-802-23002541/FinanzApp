import {
  Box,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material'
import { formatearFecha, formatearMonto } from '../../../utils/formato.js'
import { IconoCheck } from '../../../components/ui/Iconos.jsx'
import { venceHoyOAntes } from '../../../utils/fechas.js'

const COLUMNAS = [
  'Concepto',
  'Categoría',
  'Monto',
  'Frecuencia',
  'Próximo vencimiento',
  'Estado',
]

export default function TablaPagos({
  pagos,
  esPropietario,
  nombreCategoria,
  hoy,
  marcandoId,
  onMarcar,
  onEditar,
  onEliminar,
}) {
  const columnas = esPropietario ? [...COLUMNAS, 'Acciones'] : COLUMNAS

  return (
    <TableContainer
      sx={{
        border: '1px solid var(--color-borde)',
        borderRadius: 'var(--radio-lg)',
        backgroundColor: 'var(--color-superficie)',
      }}
    >
      <Table size="small">
        <TableHead>
          <TableRow>
            {columnas.map((columna) => (
              <TableCell
                key={columna}
                align={columna === 'Monto' ? 'right' : 'left'}
                sx={{
                  fontWeight: 700,
                  color: 'var(--color-texto-secundario)',
                  backgroundColor: 'var(--color-superficie-suave)',
                }}
              >
                {columna}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {pagos.map((pago) => (
            <TableRow key={pago.id}>
              <TableCell sx={{ fontWeight: 600 }}>{pago.nombre}</TableCell>
              <TableCell>{nombreCategoria(pago.categoriaId)}</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>
                {formatearMonto(pago.monto)}
              </TableCell>
              <TableCell>{pago.frecuencia}</TableCell>
              <TableCell>
                <Typography sx={{ fontSize: '0.875rem' }}>
                  {pago.proximaEjecucion
                    ? formatearFecha(pago.proximaEjecucion)
                    : 'Sin fecha'}
                </Typography>
                {pago.ultimaEjecucion?.fechaProgramada && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                    <IconoCheck sx={{ fontSize: 13, color: 'var(--color-exito)' }} />
                    <Typography sx={{ fontSize: '0.75rem', color: 'var(--color-texto-terciario)' }}>
                      Último pago: {formatearFecha(pago.ultimaEjecucion.fechaProgramada)}
                    </Typography>
                  </Box>
                )}
              </TableCell>
              <TableCell>
                <Chip
                  label={
                    pago.estado === 'Pendiente' &&
                    !venceHoyOAntes(pago.proximaEjecucion, hoy)
                      ? 'Programado'
                      : pago.estado
                  }
                  size="small"
                  sx={{
                    backgroundColor: 'var(--color-superficie-suave)',
                    color:
                      pago.estado === 'Pendiente' &&
                      venceHoyOAntes(pago.proximaEjecucion, hoy)
                        ? 'var(--color-primario)'
                        : 'var(--color-texto-secundario)',
                    fontWeight: 600,
                  }}
                />
              </TableCell>
              {esPropietario && (
                <TableCell>
                  {pago.estado !== 'Cancelado' && (
                    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.5 }}>
                      {pago.estado === 'Pendiente' && (
                        <Tooltip
                          title={
                            !venceHoyOAntes(pago.proximaEjecucion, hoy)
                              ? `Disponible el ${formatearFecha(pago.proximaEjecucion)}`
                              : ''
                          }
                        >
                          <span>
                            <Button
                              size="small"
                              variant="contained"
                              startIcon={<IconoCheck sx={{ fontSize: 15 }} />}
                              onClick={() => onMarcar(pago)}
                              disabled={
                                marcandoId === pago.id ||
                                !venceHoyOAntes(pago.proximaEjecucion, hoy)
                              }
                            >
                              {marcandoId === pago.id ? 'Marcando…' : 'Marcar hecho'}
                            </Button>
                          </span>
                        </Tooltip>
                      )}
                      <Button size="small" onClick={() => onEditar(pago)}>
                        Editar
                      </Button>
                      <Button size="small" color="error" onClick={() => onEliminar(pago)}>
                        Eliminar
                      </Button>
                    </Box>
                  )}
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

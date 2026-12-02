import { Box, Button, Chip, Stack, Tooltip, Typography } from '@mui/material'
import { formatearFecha, formatearMonto } from '../../../utils/formato.js'
import { venceHoyOAntes } from '../fechas.js'

export default function TarjetasPagos({
  pagos,
  esPropietario,
  nombreCategoria,
  hoy,
  marcandoId,
  onMarcar,
  onEditar,
  onEliminar,
}) {
  return (
    <Stack spacing={1.25}>
      {pagos.map((pago) => (
        <Box
          key={pago.id}
          sx={{
            p: 2,
            border: '1px solid var(--color-borde)',
            borderRadius: 'var(--radio-lg)',
            backgroundColor: 'var(--color-superficie)',
          }}
        >
          <Stack
            direction="row"
            sx={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 1.5 }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography noWrap sx={{ fontWeight: 700 }}>
                {pago.nombre}
              </Typography>
              <Typography sx={{ mt: 0.25, fontSize: '0.75rem', color: 'var(--color-texto-terciario)' }}>
                {nombreCategoria(pago.categoriaId)} · {pago.frecuencia}
              </Typography>
              <Typography sx={{ fontSize: '0.75rem', color: 'var(--color-texto-terciario)' }}>
                {pago.proximaEjecucion
                  ? `Próximo: ${formatearFecha(pago.proximaEjecucion)}`
                  : 'Sin fecha'}
              </Typography>
            </Box>
            <Typography sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}>
              {formatearMonto(pago.monto)}
            </Typography>
          </Stack>

          <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mt: 1.5, flexWrap: 'wrap' }}>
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
            <Box sx={{ flex: 1 }} />
            {esPropietario && pago.estado !== 'Cancelado' && (
              <>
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
                        onClick={() => onMarcar(pago)}
                        disabled={
                          marcandoId === pago.id ||
                          !venceHoyOAntes(pago.proximaEjecucion, hoy)
                        }
                      >
                        {marcandoId === pago.id ? 'Marcando…' : 'Marcar'}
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
              </>
            )}
          </Stack>
        </Box>
      ))}
    </Stack>
  )
}

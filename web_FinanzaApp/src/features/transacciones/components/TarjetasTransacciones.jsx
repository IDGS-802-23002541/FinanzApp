import { Box, Button, Stack, Typography } from '@mui/material'
import { formatearFecha, formatearMonto } from '../../../utils/formato.js'

export default function TarjetasTransacciones({
  items,
  puedeEditar,
  onEditar,
  onEliminar,
}) {
  return (
    <Stack spacing={1.25} sx={{ mt: 2 }}>
      {items.length === 0 && (
        <Typography sx={{ py: 4, textAlign: 'center', color: 'var(--color-texto-secundario)' }}>
          Sin transacciones.
        </Typography>
      )}
      {items.map((item) => (
        <Box
          key={item.idTransaccion}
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
                {item.descripcion || 'Sin descripción'}
              </Typography>
              <Typography sx={{ mt: 0.25, fontSize: '0.75rem', color: 'var(--color-texto-terciario)' }}>
                {formatearFecha(item.fecha)}
                {item.categoria?.nombre ? ` · ${item.categoria.nombre}` : ''}
              </Typography>
            </Box>
            <Typography
              sx={{
                fontWeight: 800,
                whiteSpace: 'nowrap',
                color:
                  item.tipo === 'INGRESO'
                    ? 'var(--color-primario)'
                    : 'var(--color-negativo)',
              }}
            >
              {item.tipo === 'INGRESO' ? '+' : '−'}
              {formatearMonto(item.monto)}
            </Typography>
          </Stack>

          <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mt: 1.5 }}>
            <Typography
              sx={{ flex: 1, fontSize: '0.75rem', color: 'var(--color-texto-terciario)' }}
              noWrap
            >
              {item.autor?.nombre ?? ''}
            </Typography>
            {puedeEditar && (
              <>
                <Button size="small" onClick={() => onEditar(item)}>
                  Editar
                </Button>
                <Button size="small" color="error" onClick={() => onEliminar(item)}>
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

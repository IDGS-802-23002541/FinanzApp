import {
  Button,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { IconoBuscar } from '../../../components/ui/Iconos.jsx'

const FILTROS = [
  { valor: '', texto: 'Todos' },
  { valor: 'ABIERTO', texto: 'Pendiente' },
  { valor: 'EN_PROCESO', texto: 'En proceso' },
  { valor: 'ESPERA', texto: 'En espera' },
  { valor: 'RESUELTO', texto: 'Resuelto' },
  { valor: 'CERRADO', texto: 'Cerrado' },
]

export default function FiltrosTicketsCliente({
  filtro,
  texto,
  cargando,
  error,
  total,
  onFiltro,
  onTexto,
}) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      sx={{
        alignItems: { xs: 'stretch', sm: 'center' },
        justifyContent: 'space-between',
        gap: 1.5,
      }}
    >
      <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1 }}>
        {FILTROS.map((opcion) => {
          const activo = filtro === opcion.valor

          return (
            <Button
              key={opcion.valor || 'todos'}
              size="small"
              variant={activo ? 'contained' : 'outlined'}
              onClick={() => onFiltro(opcion.valor)}
              sx={{
                height: 'var(--altura-control-sm)',
                px: 2,
                borderRadius: 'var(--radio-pill)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                borderColor: activo ? 'var(--color-primario)' : 'var(--color-borde)',
                backgroundColor: activo
                  ? 'var(--color-primario)'
                  : 'var(--color-superficie)',
                color: activo
                  ? 'var(--color-sobre-primario)'
                  : 'var(--color-texto-secundario)',
              }}
            >
              {opcion.texto}
            </Button>
          )
        })}
      </Stack>

      {!cargando && !error && (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ alignItems: { xs: 'stretch', sm: 'center' }, width: { xs: '100%', sm: 'auto' } }}
        >
          <TextField
            size="small"
            placeholder="Buscar reporte…"
            value={texto}
            onChange={(evento) => onTexto(evento.target.value)}
            sx={{
              width: { xs: '100%', sm: 260 },
              '& .MuiOutlinedInput-root': { minHeight: 40 },
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <IconoBuscar sx={{ fontSize: 16 }} />
                  </InputAdornment>
                ),
              },
            }}
          />
          <Typography sx={{ fontSize: '0.8125rem', color: 'var(--color-texto-secundario)' }}>
            {total === 1 ? '1 reporte' : `${total} reportes`}
          </Typography>
        </Stack>
      )}
    </Stack>
  )
}

import { Box, Button, MenuItem, Stack, TextField, Typography } from '@mui/material'

const ESTADOS = {
  ABIERTO: 'Abierto',
  EN_PROCESO: 'En proceso',
  CERRADO: 'Cerrado',
}

const CATEGORIAS = {
  GENERAL: 'General',
  CUENTA: 'Cuenta',
  CARTERA: 'Cartera',
  PAGOS: 'Pagos',
  ERROR: 'Error',
  OTRO: 'Otro',
}

const PRIORIDADES = {
  BAJA: 'Baja',
  MEDIA: 'Media',
  ALTA: 'Alta',
  URGENTE: 'Urgente',
}

const sxBoton = {
  px: 2,
  borderRadius: 'var(--radio-md)',
  fontSize: '0.875rem',
  fontWeight: 600,
  textTransform: 'none',
}

export default function FiltrosTicketsAdmin({
  filtros,
  trabajadores,
  cargandoTrabajadores,
  hayFiltros,
  total,
  onChange,
  onLimpiar,
}) {
  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      spacing={1.5}
      sx={{ alignItems: { xs: 'stretch', md: 'center' }, flexWrap: 'wrap' }}
    >
      <TextField
        select
        size="small"
        label="Estatus"
        value={filtros.estado}
        onChange={(evento) => onChange('estado', evento.target.value)}
        sx={{ minWidth: 180 }}
      >
        <MenuItem value="">Todos</MenuItem>
        {Object.entries(ESTADOS).map(([valor, texto]) => (
          <MenuItem key={valor} value={valor}>
            {texto}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        select
        size="small"
        label="Prioridad"
        value={filtros.prioridad}
        onChange={(evento) => onChange('prioridad', evento.target.value)}
        sx={{ minWidth: 180 }}
      >
        <MenuItem value="">Todas</MenuItem>
        {Object.entries(PRIORIDADES).map(([valor, texto]) => (
          <MenuItem key={valor} value={valor}>
            {texto}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        select
        size="small"
        label="Categoría"
        value={filtros.categoria}
        onChange={(evento) => onChange('categoria', evento.target.value)}
        sx={{ minWidth: 160 }}
      >
        <MenuItem value="">Todas</MenuItem>
        {Object.entries(CATEGORIAS).map(([valor, texto]) => (
          <MenuItem key={valor} value={valor}>
            {texto}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        select
        size="small"
        label="Responsable"
        value={filtros.responsable}
        onChange={(evento) => onChange('responsable', evento.target.value)}
        disabled={cargandoTrabajadores}
        sx={{ minWidth: 200 }}
      >
        <MenuItem value="">Todos</MenuItem>
        <MenuItem value="0">Sin asignar</MenuItem>
        {trabajadores.map((trabajador) => (
          <MenuItem key={trabajador.idUsuario} value={String(trabajador.idUsuario)}>
            {trabajador.nombre}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        type="date"
        size="small"
        label="Desde"
        value={filtros.desde}
        onChange={(evento) => onChange('desde', evento.target.value)}
        slotProps={{ inputLabel: { shrink: true } }}
        sx={{ minWidth: 160 }}
      />

      <TextField
        type="date"
        size="small"
        label="Hasta"
        value={filtros.hasta}
        onChange={(evento) => onChange('hasta', evento.target.value)}
        slotProps={{ inputLabel: { shrink: true } }}
        sx={{ minWidth: 160 }}
      />

      <Button onClick={onLimpiar} disabled={!hayFiltros} sx={sxBoton}>
        Limpiar filtros
      </Button>

      <Box sx={{ flex: 1 }} />

      <Typography sx={{ fontSize: '0.8125rem', color: 'var(--color-texto-terciario)' }}>
        {total} {total === 1 ? 'ticket' : 'tickets'}
      </Typography>
    </Stack>
  )
}

import {
  Box,
  Button,
  ListSubheader,
  MenuItem,
  Paper,
  Stack,
  TextField,
} from '@mui/material'
import { PRESETS } from '../constantes.js'
import { formatearFecha } from '../../../utils/formato.js'

export default function FiltrosReporte({
  filtros,
  opcionesTipo,
  carterasFiltradas,
  periodos,
  exportando,
  hayDatos,
  onChange,
  onExportar,
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        border: '1px solid var(--color-borde)',
        borderRadius: 'var(--radio-lg)',
      }}
    >
      <Stack spacing={2}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              md: 'repeat(3, minmax(0, 1fr))',
            },
            gap: 2,
          }}
        >
          <TextField
            select
            label="Tipo"
            value={filtros.tipo}
            onChange={(evento) => onChange('tipo', evento.target.value)}
            size="small"
          >
            {opcionesTipo.map((tipo) => (
              <MenuItem key={tipo.valor || 'todos'} value={tipo.valor}>
                {tipo.etiqueta}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Cartera"
            value={filtros.carteraId}
            onChange={(evento) => onChange('carteraId', evento.target.value)}
            size="small"
            helperText={
              carterasFiltradas.length === 0
                ? 'No hay carteras de este tipo.'
                : 'El reporte es de una sola cartera.'
            }
          >
            {carterasFiltradas.map((cartera) => (
              <MenuItem key={cartera.id} value={cartera.id}>
                {cartera.nombre}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Periodo"
            value={filtros.preset}
            onChange={(evento) => onChange('preset', evento.target.value)}
            size="small"
            disabled={!filtros.carteraId}
            helperText={
              filtros.preset
                ? undefined
                : filtros.carteraId
                  ? 'Elige un periodo.'
                  : 'Primero elige una cartera.'
            }
          >
            {periodos.length > 0 && <ListSubheader>Periodos de la cartera</ListSubheader>}
            {periodos.map((periodo) => (
              <MenuItem key={periodo.idPeriodo} value={`periodo:${periodo.idPeriodo}`}>
                {periodo.nombre} ({formatearFecha(periodo.fechaInicio.slice(0, 10))} –{' '}
                {formatearFecha(periodo.fechaFin.slice(0, 10))})
              </MenuItem>
            ))}
            {periodos.length > 0 && <ListSubheader>Otros rangos</ListSubheader>}
            {PRESETS.map((preset) => (
              <MenuItem key={preset.valor} value={preset.valor}>
                {preset.etiqueta}
              </MenuItem>
            ))}
          </TextField>

          {filtros.preset === 'personalizado' && (
            <>
              <TextField
                label="Desde"
                type="date"
                value={filtros.fechaInicio}
                onChange={(evento) => onChange('fechaInicio', evento.target.value)}
                size="small"
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                label="Hasta"
                type="date"
                value={filtros.fechaFin}
                onChange={(evento) => onChange('fechaFin', evento.target.value)}
                size="small"
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </>
          )}
        </Box>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Button
            variant="outlined"
            onClick={() => onExportar('CSV')}
            disabled={Boolean(exportando) || !hayDatos}
          >
            {exportando === 'CSV' ? 'Generando...' : 'Exportar CSV'}
          </Button>
          <Button
            variant="outlined"
            onClick={() => onExportar('PDF')}
            disabled={Boolean(exportando) || !hayDatos}
          >
            {exportando === 'PDF' ? 'Generando...' : 'Exportar PDF'}
          </Button>
        </Stack>
      </Stack>
    </Paper>
  )
}

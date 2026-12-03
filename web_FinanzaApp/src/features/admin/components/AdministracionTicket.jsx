import { sxBotonPanel } from '../../../components/ui/estilosBotones.js'
import PropTypes from 'prop-types'
import { Alert, Box, Button, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { AREAS_PERSONAL, CATEGORIAS, PRIORIDADES } from '../constantes/ticketCatalogos.js'

function AdministracionTicket({
  trabajadores,
  cargandoTrabajadores,
  errorTrabajadores,
  catalogoActual,
  guardandoCatalogo,
  errorCatalogo,
  avisoCatalogo,
  onCambiarCatalogo,
  onGuardarCatalogo,
  mostrarReasignar,
  onAlternarReasignar,
  trabajadorSeleccionado,
  onCambiarTrabajador,
  asignando,
  onAsignar,
}) {
  return (
    <Box sx={{ mt: 3 }}>
      <Typography
        sx={{
          fontSize: '0.75rem',
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: 'var(--color-texto-terciario)',
        }}
      >
        Administración
      </Typography>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ mt: 1.5, alignItems: { xs: 'stretch', sm: 'center' } }}
      >
        <TextField
          select
          size="small"
          label="Categoría"
          value={catalogoActual.categoria}
          onChange={(evento) => onCambiarCatalogo('categoria', evento.target.value)}
          disabled={guardandoCatalogo}
          sx={{ minWidth: 160 }}
        >
          {Object.entries(CATEGORIAS).map(([valor, texto]) => (
            <MenuItem key={valor} value={valor}>
              {texto}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          label="Prioridad"
          value={catalogoActual.prioridad}
          onChange={(evento) => onCambiarCatalogo('prioridad', evento.target.value)}
          disabled={guardandoCatalogo}
          sx={{ minWidth: 150 }}
        >
          {Object.entries(PRIORIDADES).map(([valor, texto]) => (
            <MenuItem key={valor} value={valor}>
              {texto}
            </MenuItem>
          ))}
        </TextField>

        <Button
          size="small"
          variant="outlined"
          onClick={onGuardarCatalogo}
          disabled={guardandoCatalogo}
          sx={sxBotonPanel}
        >
          {guardandoCatalogo ? 'Guardando…' : 'Guardar'}
        </Button>

        <Button
          size="small"
          onClick={onAlternarReasignar}
          sx={{ ...sxBotonPanel, color: 'var(--color-texto-secundario)' }}
        >
          {mostrarReasignar ? 'Ocultar reasignación' : 'Reasignar'}
        </Button>
      </Stack>

      {errorCatalogo && (
        <Alert severity="error" sx={{ mt: 1.5 }}>
          {errorCatalogo}
        </Alert>
      )}
      {avisoCatalogo && (
        <Alert severity="success" sx={{ mt: 1.5 }}>
          {avisoCatalogo}
        </Alert>
      )}

      {mostrarReasignar && (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ mt: 1.5, alignItems: { xs: 'stretch', sm: 'center' } }}
        >
          <TextField
            select
            size="small"
            label="Asignar a otro trabajador"
            value={trabajadorSeleccionado}
            onChange={(evento) => onCambiarTrabajador(evento.target.value)}
            disabled={asignando || cargandoTrabajadores}
            sx={{ minWidth: { xs: 0, sm: 260 }, flex: 1 }}
            helperText={
              cargandoTrabajadores
                ? 'Cargando trabajadores…'
                : trabajadores.length === 0
                  ? 'No hay trabajadores activos.'
                  : ' '
            }
          >
            {trabajadores.map((trabajador) => (
              <MenuItem key={trabajador.idUsuario} value={String(trabajador.idUsuario)}>
                {trabajador.nombre} ·{' '}
                {AREAS_PERSONAL[trabajador.rolGlobal] ?? trabajador.rolGlobal}
              </MenuItem>
            ))}
          </TextField>

          <Button
            size="small"
            variant="contained"
            onClick={onAsignar}
            disabled={asignando || !trabajadorSeleccionado.trim()}
            sx={sxBotonPanel}
          >
            Asignar
          </Button>
        </Stack>
      )}

      {errorTrabajadores && (
        <Alert severity="warning" sx={{ mt: 1.5 }}>
          {errorTrabajadores}
        </Alert>
      )}
    </Box>
  )
}

AdministracionTicket.propTypes = {
  trabajadores: PropTypes.arrayOf(PropTypes.object).isRequired,
  cargandoTrabajadores: PropTypes.bool,
  errorTrabajadores: PropTypes.string,
  catalogoActual: PropTypes.shape({
    categoria: PropTypes.string.isRequired,
    prioridad: PropTypes.string.isRequired,
  }).isRequired,
  guardandoCatalogo: PropTypes.bool.isRequired,
  errorCatalogo: PropTypes.string,
  avisoCatalogo: PropTypes.string,
  onCambiarCatalogo: PropTypes.func.isRequired,
  onGuardarCatalogo: PropTypes.func.isRequired,
  mostrarReasignar: PropTypes.bool.isRequired,
  onAlternarReasignar: PropTypes.func.isRequired,
  trabajadorSeleccionado: PropTypes.string.isRequired,
  onCambiarTrabajador: PropTypes.func.isRequired,
  asignando: PropTypes.bool.isRequired,
  onAsignar: PropTypes.func.isRequired,
}

export default AdministracionTicket

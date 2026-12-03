import { Alert, Box, Divider, FormControlLabel, Switch, Typography } from '@mui/material'
import TarjetaSeccion from './TarjetaSeccion.jsx'
import Cargando from '../../../components/ui/Cargando.jsx'
import usePreferencias from '../hooks/usePreferencias.js'
import { useTema } from '../../../hooks/useTema.js'

const sxEtiqueta = {
  '& .MuiFormControlLabel-label': {
    fontSize: '0.875rem',
    color: 'var(--color-texto)',
  },
}
const estiloSeccion = {
  fontSize: '0.875rem',
  fontWeight: 700,
  color: 'var(--color-texto)',
}

const AVISOS = [
  { campo: 'notificacionesMovimientos', etiqueta: 'Movimientos en cartera' },
  { campo: 'notificacionesSistema', etiqueta: 'Recordatorios del sistema' },
  { campo: 'notificacionesPagos', etiqueta: 'Recordatorios de pagos recurrentes' },
]

function Preferencias() {
  const { tema, cambiarTema } = useTema()
  const { avisos, cargando, guardando, error, alternar } = usePreferencias()

  return (
    <TarjetaSeccion titulo="Preferencias" subtitulo="Tema y avisos">
      <FormControlLabel
        sx={sxEtiqueta}
        control={
          <Switch
            checked={tema === 'oscuro'}
            onChange={(evento) =>
              cambiarTema(evento.target.checked ? 'oscuro' : 'claro')
            }
          />
        }
        label="Modo oscuro"
      />
      <Divider sx={{ my: 1.5, borderColor: 'var(--color-borde)' }} />

      <Typography sx={estiloSeccion}>Avisos</Typography>

      {cargando ? (
        <Cargando variante="formulario" filas={3} />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {AVISOS.map((aviso) => (
            <FormControlLabel
              key={aviso.campo}
              sx={sxEtiqueta}
              control={
                <Switch
                  checked={avisos[aviso.campo]}
                  onChange={alternar(aviso.campo)}
                  disabled={guardando === aviso.campo}
                />
              }
              label={aviso.etiqueta}
            />
          ))}
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 1.5 }}>
          {error}
        </Alert>
      )}
    </TarjetaSeccion>
  )
}

export default Preferencias

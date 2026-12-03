import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  MenuItem,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import SelectorCategorias from './SelectorCategorias.jsx'
import useFormularioTransaccion from '../hooks/useFormularioTransaccion.js'
import DialogoTitulo from '../../../components/ui/DialogoTitulo.jsx'

const METODOS_PAGO = [
  { valor: 'EFECTIVO', etiqueta: 'Efectivo' },
  { valor: 'TARJETA', etiqueta: 'Tarjeta' },
  { valor: 'TRANSFERENCIA', etiqueta: 'Transferencia' },
]

function DialogoNuevaTransaccion({ idCartera, onCerrar, onGuardada, transaccion }) {
  const tema = useTheme()
  const pantallaChica = useMediaQuery(tema.breakpoints.down('sm'))
  const {
    esEdicion,
    formulario,
    errores,
    errorEnvio,
    enviando,
    actualizar,
    actualizarMonto,
    cambiarTipo,
    cambiarCategoria,
    enviar,
  } = useFormularioTransaccion({ idCartera, transaccion, onGuardada })

  return (
    <Dialog open onClose={onCerrar} maxWidth="sm" fullWidth fullScreen={pantallaChica}>
      <Box component="form" noValidate onSubmit={enviar}>
        <DialogoTitulo alCerrar={onCerrar} sx={{ fontWeight: 700 }}>
          {esEdicion ? 'Editar movimiento' : 'Nuevo movimiento'}
        </DialogoTitulo>

        <DialogContent dividers>
          <Stack spacing={2}>
            <ToggleButtonGroup
              exclusive
              size="small"
              value={formulario.tipo}
              onChange={cambiarTipo}
              sx={{ width: '100%' }}
            >
              <ToggleButton value="GASTO" sx={{ flex: 1 }}>
                Gasto
              </ToggleButton>
              <ToggleButton value="INGRESO" sx={{ flex: 1 }}>
                Ingreso
              </ToggleButton>
            </ToggleButtonGroup>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
                gap: 2,
              }}
            >
              <TextField
                size="small"
                required
                label="Monto"
                placeholder="$0.00"
                type="text"
                inputMode="decimal"
                value={formulario.monto}
                onChange={actualizarMonto}
                error={Boolean(errores.monto)}
                helperText={errores.monto}
                autoFocus
                slotProps={{ inputLabel: { shrink: true } }}
              />

              <TextField
                size="small"
                required
                label="Fecha"
                type="date"
                value={formulario.fecha}
                onChange={actualizar('fecha')}
                error={Boolean(errores.fecha)}
                helperText={errores.fecha}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Box>

            {formulario.tipo === 'GASTO' && (
              <Box>
                <SelectorCategorias
                  idCartera={idCartera}
                  tipo="GASTO"
                  required
                  value={formulario.categoriaId}
                  onChange={cambiarCategoria}
                />
                {errores.categoriaId && (
                  <Typography
                    sx={{ mt: 0.5, ml: 1.75, fontSize: '0.75rem', color: 'var(--color-error)' }}
                  >
                    {errores.categoriaId}
                  </Typography>
                )}
              </Box>
            )}

            <TextField
              size="small"
              select
              label="Método de pago"
              value={formulario.metodoPago}
              onChange={actualizar('metodoPago')}
            >
              {METODOS_PAGO.map((metodo) => (
                <MenuItem key={metodo.valor} value={metodo.valor}>
                  {metodo.etiqueta}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              size="small"
              label="Descripción"
              placeholder="¿De qué fue el movimiento?"
              multiline
              minRows={2}
              value={formulario.descripcion}
              onChange={actualizar('descripcion')}
              slotProps={{ htmlInput: { maxLength: 500 } }}
            />

            {errorEnvio && <Alert severity="error">{errorEnvio}</Alert>}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onCerrar} disabled={enviando}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={enviando}>
            {enviando ? 'Guardando…' : esEdicion ? 'Guardar cambios' : 'Guardar'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}

export default DialogoNuevaTransaccion

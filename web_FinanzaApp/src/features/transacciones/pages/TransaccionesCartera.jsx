import { Suspense, lazy, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  Alert,
  Box,
  Chip,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { formatearMonto } from '../../../utils/formato.js'
import useTransaccionesCartera from '../hooks/useTransaccionesCartera.js'
import TarjetasTransacciones from '../components/TarjetasTransacciones.jsx'
import TablaTransacciones from '../components/TablaTransacciones.jsx'
import Cargando from '../../../components/ui/Cargando.jsx'

const DialogoEliminarTransaccion = lazy(
  () => import('../components/DialogoEliminarTransaccion.jsx'),
)
const DialogoNuevaTransaccion = lazy(
  () => import('../../carteras/components/DialogoNuevaTransaccion.jsx'),
)

function TransaccionesCartera() {
  const { cartera, id, recarga, recargar } = useOutletContext()
  const tema = useTheme()
  const esMovil = useMediaQuery(tema.breakpoints.down('md'))
  const esHogar = cartera.categoria === 'Hogar'
  const puedeEditar = cartera.rol === 'Propietario' && cartera.estatus === 'Activa'
  const {
    items,
    paginacion,
    totales,
    porPagina,
    periodoId,
    periodos,
    cargando,
    error,
    setPagina,
    setPorPagina,
    setPeriodoId,
  } = useTransaccionesCartera(id, { esHogar, recarga })
  const [editando, setEditando] = useState(null)
  const [eliminando, setEliminando] = useState(null)

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        border: '1px solid var(--color-borde)',
        borderRadius: 'var(--radio-lg)',
        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          Transacciones
        </Typography>

        {esHogar && (
          <TextField
            size="small"
            select
            label="Periodo"
            value={periodoId}
            onChange={(evento) => setPeriodoId(evento.target.value)}
            sx={{ minWidth: 220 }}
          >
            <MenuItem value="">Todos los periodos</MenuItem>
            {periodos.map((periodo) => (
              <MenuItem key={periodo.idPeriodo} value={String(periodo.idPeriodo)}>
                {periodo.nombre}
              </MenuItem>
            ))}
          </TextField>
        )}
      </Stack>

      <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 2, flexWrap: 'wrap' }}>
        <Chip
          label={`Ingresos: ${formatearMonto(totales.totalIngresos)}`}
          sx={{
            backgroundColor: 'var(--color-superficie-suave)',
            color: 'var(--color-exito)',
            fontWeight: 700,
          }}
        />
        <Chip
          label={`Gastos: ${formatearMonto(totales.totalGastos)}`}
          sx={{
            backgroundColor: 'var(--color-seleccion)',
            color: 'var(--color-error)',
            fontWeight: 700,
          }}
        />
        <Chip
          label={`Balance: ${formatearMonto(totales.balance)}`}
          sx={{
            backgroundColor: 'var(--color-superficie)',
            border: '1px solid var(--color-borde)',
            fontWeight: 700,
          }}
        />
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      {cargando ? (
        <Box sx={{ mt: 2 }}>
          <Cargando variante="tabla" columnas={6} filas={4} />
        </Box>
      ) : esMovil ? (
        <TarjetasTransacciones
          items={items}
          puedeEditar={puedeEditar}
          onEditar={setEditando}
          onEliminar={setEliminando}
        />
      ) : (
        <TablaTransacciones
          items={items}
          categoriaCartera={cartera.categoria}
          puedeEditar={puedeEditar}
          paginacion={paginacion}
          porPagina={porPagina}
          onEditar={setEditando}
          onEliminar={setEliminando}
          onPagina={setPagina}
          onPorPagina={(valor) => {
            setPorPagina(valor)
            setPagina(1)
          }}
        />
      )}

      {editando && (
        <Suspense fallback={null}>
          <DialogoNuevaTransaccion
            idCartera={id}
            categoriaCartera={cartera.categoria}
            transaccion={editando}
            onCerrar={() => setEditando(null)}
            onGuardada={() => {
              setEditando(null)
              recargar()
            }}
          />
        </Suspense>
      )}

      {eliminando && (
        <Suspense fallback={null}>
          <DialogoEliminarTransaccion
            transaccion={eliminando}
            onCerrar={() => setEliminando(null)}
            onEliminada={() => {
              setEliminando(null)
              recargar()
            }}
          />
        </Suspense>
      )}
    </Paper>
  )
}

export default TransaccionesCartera

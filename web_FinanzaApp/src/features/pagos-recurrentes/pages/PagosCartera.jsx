import { Suspense, lazy, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { marcarPagoHecho } from '../api.js'
import usePagosCartera from '../hooks/usePagosCartera.js'
import TablaPagos from '../components/TablaPagos.jsx'
import TarjetasPagos from '../components/TarjetasPagos.jsx'
import Cargando from '../../../components/ui/Cargando.jsx'
import { IconoMas } from '../../../components/ui/Iconos.jsx'
import { hoyISO, venceHoyOAntes } from '../fechas.js'

const DialogoNuevoPago = lazy(() => import('../components/DialogoNuevoPago.jsx'))
const DialogoEliminarPago = lazy(
  () => import('../components/DialogoEliminarPago.jsx'),
)

const sxBoton = {
  px: 2,
  borderRadius: 'var(--radio-md)',
  fontSize: '0.875rem',
  fontWeight: 600,
  textTransform: 'none',
}

function PagosCartera() {
  const { cartera, id } = useOutletContext()
  const tema = useTheme()
  const esMovil = useMediaQuery(tema.breakpoints.down('md'))
  const { pagos, categorias, cargando, error, recarga, recargar } = usePagosCartera(id)
  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [editando, setEditando] = useState(null)
  const [porEliminar, setPorEliminar] = useState(null)
  const [marcandoId, setMarcandoId] = useState(null)
  const [aviso, setAviso] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const [recargaRecordatorioCerrado, setRecargaRecordatorioCerrado] = useState(null)

  const esPropietario = cartera?.rol === 'Propietario'
  const hoy = hoyISO()
  const nombreCategoria = (categoriaId) =>
    categorias.find((categoria) => categoria.idCategoria === categoriaId)?.nombre ??
    'Sin categoría'
  const pagosPorVencer = pagos.filter(
    (pago) => pago.estado === 'Pendiente' && venceHoyOAntes(pago.proximaEjecucion, hoy),
  )
  const recordatorioVisible =
    pagosPorVencer.length > 0 && recargaRecordatorioCerrado !== recarga

  const manejarGuardado = () => {
    setDialogoAbierto(false)
    setEditando(null)
    recargar()
  }

  const marcarHecho = async (pago) => {
    if (marcandoId != null) return

    setMarcandoId(pago.id)
    setErrorAccion('')
    setAviso('')

    try {
      await marcarPagoHecho(pago.id)
      setAviso(`Pago “${pago.nombre}” marcado como hecho.`)
      recargar()
    } catch (err) {
      setErrorAccion(err.message)
    } finally {
      setMarcandoId(null)
    }
  }

  return (
    <Stack spacing={2.5}>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h2">Pagos recurrentes</Typography>
          <Typography sx={{ fontSize: '0.875rem', color: 'var(--color-texto-terciario)', mt: 0.5 }}>
            Registra los pagos fijos de esta cartera y consulta su próximo vencimiento.
          </Typography>
        </Box>

        {esPropietario && (
          <Button
            variant="contained"
            startIcon={<IconoMas sx={{ fontSize: 16 }} />}
            onClick={() => setDialogoAbierto(true)}
            sx={sxBoton}
          >
            Nuevo pago
          </Button>
        )}
      </Box>

      {recordatorioVisible && (
        <Alert severity="warning" onClose={() => setRecargaRecordatorioCerrado(recarga)}>
          {pagosPorVencer.length === 1
            ? `Tienes un pago por vencer: ${pagosPorVencer[0].nombre}.`
            : `Tienes ${pagosPorVencer.length} pagos por vencer: ${pagosPorVencer
                .map((pago) => pago.nombre)
                .join(', ')}.`}{' '}
          Márcalos como hechos cuando los pagues.
        </Alert>
      )}

      {aviso && (
        <Alert severity="success" onClose={() => setAviso('')}>
          {aviso}
        </Alert>
      )}

      {errorAccion && (
        <Alert severity="error" onClose={() => setErrorAccion('')}>
          {errorAccion}
        </Alert>
      )}

      {cargando ? (
        <Cargando variante="tabla" columnas={6} filas={4} />
      ) : error ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={recargar}>
              Reintentar
            </Button>
          }
        >
          {error}
        </Alert>
      ) : pagos.length === 0 ? (
        <Box
          sx={{
            py: 6,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
            border: '1px dashed var(--color-borde-fuerte)',
            borderRadius: 'var(--radio-lg)',
          }}
        >
          <Typography sx={{ fontSize: '0.875rem', color: 'var(--color-texto-secundario)' }}>
            Aún no hay pagos recurrentes en esta cartera.
          </Typography>
          {esPropietario && (
            <Button
              variant="contained"
              startIcon={<IconoMas sx={{ fontSize: 16 }} />}
              onClick={() => setDialogoAbierto(true)}
              sx={sxBoton}
            >
              Registrar el primero
            </Button>
          )}
        </Box>
      ) : esMovil ? (
        <TarjetasPagos
          pagos={pagos}
          esPropietario={esPropietario}
          nombreCategoria={nombreCategoria}
          hoy={hoy}
          marcandoId={marcandoId}
          onMarcar={marcarHecho}
          onEditar={setEditando}
          onEliminar={setPorEliminar}
        />
      ) : (
        <TablaPagos
          pagos={pagos}
          esPropietario={esPropietario}
          nombreCategoria={nombreCategoria}
          hoy={hoy}
          marcandoId={marcandoId}
          onMarcar={marcarHecho}
          onEditar={setEditando}
          onEliminar={setPorEliminar}
        />
      )}

      {dialogoAbierto && (
        <Suspense fallback={null}>
          <DialogoNuevoPago
            carteraId={id}
            onCerrar={() => setDialogoAbierto(false)}
            onGuardado={manejarGuardado}
          />
        </Suspense>
      )}

      {editando && (
        <Suspense fallback={null}>
          <DialogoNuevoPago
            carteraId={id}
            pago={editando}
            onCerrar={() => setEditando(null)}
            onGuardado={manejarGuardado}
          />
        </Suspense>
      )}

      {porEliminar && (
        <Suspense fallback={null}>
          <DialogoEliminarPago
            pago={porEliminar}
            onCerrar={() => setPorEliminar(null)}
            onEliminado={() => {
              setPorEliminar(null)
              recargar()
            }}
          />
        </Suspense>
      )}
    </Stack>
  )
}

export default PagosCartera

import { useEffect, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  ListSubheader,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { filtrarCarteras, listarPeriodos } from '../../carteras/api.js'
import GraficaBarras from '../../carteras/components/GraficaBarras.jsx'
import GraficaDona from '../../carteras/components/GraficaDona.jsx'
import EstadoVacio from '../../../components/ui/EstadoVacio.jsx'
import { IconoArchivo } from '../../../components/ui/Iconos.jsx'
import EncabezadoPagina from '../../../components/ui/EncabezadoPagina.jsx'
import Cargando from '../../../components/ui/Cargando.jsx'
import {
  fechasDePreset,
  formatearFecha,
  formatearMonto,
} from '../../../utils/formato.js'
import { descargarReporte, obtenerVistaPreviaReporte } from '../api.js'

const ETIQUETAS_TIPO = {
  HOGAR: 'Hogar',
  VIAJE: 'Viaje',
  EVENTO: 'Evento',
  OTRO: 'Otro',
}

// Orden fijo del enum del backend; solo se muestran los que tiene el usuario.
const ORDEN_TIPOS = ['HOGAR', 'VIAJE', 'EVENTO', 'OTRO']

const PRESETS = [
  { valor: 'mes', etiqueta: 'Último mes' },
  { valor: '3m', etiqueta: 'Últimos 3 meses' },
  { valor: '6m', etiqueta: 'Últimos 6 meses' },
  { valor: 'personalizado', etiqueta: 'Personalizado' },
]

const FILTROS_INICIALES = {
  tipo: '',
  carteraId: '',
  preset: '',
  fechaInicio: '',
  fechaFin: '',
}

// Las opciones de periodo propio de la cartera se guardan como "periodo:<id>".
const idPeriodoDePreset = (preset) =>
  preset.startsWith('periodo:') ? preset.slice('periodo:'.length) : ''

// Arma los filtros que espera la API: o un periodo de la cartera o un rango.
function construirFiltros(filtros) {
  const periodoId = idPeriodoDePreset(filtros.preset)
  if (periodoId) {
    return { ...filtros, periodoId, fechaInicio: '', fechaFin: '' }
  }
  const rango = fechasDePreset(filtros.preset)
  return {
    ...filtros,
    periodoId: '',
    fechaInicio: rango?.desde ?? '',
    fechaFin: rango?.hasta ?? '',
  }
}

function TarjetaIndicador({ etiqueta, valor }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        flex: 1,
        minWidth: 150,
        border: '1px solid var(--color-borde)',
        borderRadius: 'var(--radio-lg)',
      }}
    >
      <Typography variant="caption" sx={{ color: 'var(--color-texto-terciario)' }}>
        {etiqueta}
      </Typography>
      <Typography sx={{ mt: 0.5, fontSize: '1.15rem', fontWeight: 800 }}>
        {valor}
      </Typography>
    </Paper>
  )
}

function Reportes() {
  const [carteras, setCarteras] = useState([])
  const [periodos, setPeriodos] = useState([])
  const [filtros, setFiltros] = useState(FILTROS_INICIALES)
  const [reporte, setReporte] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [exportando, setExportando] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let vigente = true

    Promise.all([
      filtrarCarteras({ estado: 'ACTIVA' }),
      filtrarCarteras({ estado: 'FINALIZADA' }),
    ])
      .then(([activas, finalizadas]) => {
        if (!vigente) return
        // Los reportes incluyen activas y finalizadas, solo del propietario.
        const unicas = new Map()
        for (const cartera of [
          ...activas.carteras,
          ...finalizadas.carteras,
        ]) {
          if (cartera.rol === 'Propietario') unicas.set(cartera.id, cartera)
        }
        setCarteras([...unicas.values()])
      })
      .catch(() => {
        if (vigente) setCarteras([])
      })

    return () => {
      vigente = false
    }
  }, [])

  const carterasFiltradas = filtros.tipo
    ? carteras.filter((cartera) => cartera.tipo === filtros.tipo)
    : carteras

  // El selector se llena con los tipos que existen entre las carteras cargadas.
  const tiposDisponibles = ORDEN_TIPOS.filter((tipo) =>
    carteras.some((cartera) => cartera.tipo === tipo),
  )
  const opcionesTipo = [
    { valor: '', etiqueta: 'Todos los tipos' },
    ...tiposDisponibles.map((tipo) => ({
      valor: tipo,
      etiqueta: ETIQUETAS_TIPO[tipo],
    })),
  ]

  // Al elegir cartera se cargan sus periodos reales para no adivinar el rango.
  useEffect(() => {
    if (!filtros.carteraId) {
      setPeriodos([])
      return
    }

    let vigente = true
    listarPeriodos(filtros.carteraId)
      .then((datos) => {
        if (vigente) setPeriodos(Array.isArray(datos) ? datos : [])
      })
      .catch(() => {
        if (vigente) setPeriodos([])
      })

    return () => {
      vigente = false
    }
  }, [filtros.carteraId])

  // La vista previa se carga sola cuando hay cartera y periodo elegidos.
  useEffect(() => {
    // Un periodo propio de la cartera ya trae sus fechas; no necesita rango.
    const esPeriodoCartera = Boolean(idPeriodoDePreset(filtros.preset))
    // El periodo personalizado necesita ambas fechas antes de consultar.
    const periodoListo =
      esPeriodoCartera ||
      (filtros.preset === 'personalizado'
        ? Boolean(filtros.fechaInicio && filtros.fechaFin)
        : Boolean(filtros.preset))

    if (!filtros.carteraId || !periodoListo) {
      setReporte(null)
      setError('')
      setCargando(false)
      return
    }

    // Bandera para descartar respuestas viejas si los filtros cambian rapido.
    let vigente = true
    setCargando(true)
    setError('')

    obtenerVistaPreviaReporte(construirFiltros(filtros))
      .then((datos) => {
        if (vigente) setReporte(datos)
      })
      .catch((err) => {
        if (!vigente) return
        setError(err.message)
        setReporte(null)
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })

    return () => {
      vigente = false
    }
  }, [filtros])

  const cambiarFiltro = (campo) => (evento) => {
    const valor = evento.target.value
    setReporte(null)
    setError('')

    if (campo === 'carteraId') {
      // Al elegir una cartera su tipo se refleja en el filtro.
      const cartera = carteras.find((c) => String(c.id) === String(valor))
      setFiltros((actual) => ({
        ...actual,
        carteraId: valor,
        tipo: cartera ? cartera.tipo : actual.tipo,
      }))
      return
    }

    setFiltros((actual) => {
      if (campo === 'tipo') {
        return {
          ...actual,
          tipo: valor,
          carteraId: '',
          preset: '',
          fechaInicio: '',
          fechaFin: '',
        }
      }
      if (campo === 'carteraId') {
        // Al elegir cartera se autocompleta el tipo y se resetea el periodo.
        const cartera = carteras.find(
          (item) => String(item.id) === String(valor),
        )
        return {
          ...actual,
          carteraId: valor,
          tipo: cartera?.tipo ?? actual.tipo,
          preset: '',
          fechaInicio: '',
          fechaFin: '',
        }
      }
      return { ...actual, [campo]: valor }
    })
  }

  const exportar = async (formato) => {
    setExportando(formato)
    setError('')

    try {
      await descargarReporte(construirFiltros(filtros), formato)
    } catch (err) {
      setError(err.message)
    } finally {
      setExportando('')
    }
  }

  const series = [
    { clave: 'ingresos', nombre: 'Ingresos', color: 'var(--color-primario)' },
    { clave: 'gastos', nombre: 'Gastos', color: 'var(--color-error)' },
  ]
  const grupos = (reporte?.graficas?.ingresosVsEgresos ?? []).map((fila) => ({
    etiqueta: fila.periodo,
    valores: { ingresos: fila.ingresos, gastos: fila.gastos },
  }))
  const gastosCategoria = (reporte?.graficas?.gastosPorCategoria ?? []).map(
    (fila) => ({ nombre: fila.categoria, total: fila.monto }),
  )

  return (
    <Stack spacing={3}>
      <EncabezadoPagina
        titulo="Reportes"
        descripcion="Elige tipo, cartera y periodo; revisa la vista previa y descarga en CSV o PDF."
      />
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
              onChange={cambiarFiltro('tipo')}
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
              onChange={cambiarFiltro('carteraId')}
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
              onChange={cambiarFiltro('preset')}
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
              {periodos.length > 0 && (
                <ListSubheader>Periodos de la cartera</ListSubheader>
              )}
              {periodos.map((periodo) => (
                <MenuItem
                  key={periodo.idPeriodo}
                  value={`periodo:${periodo.idPeriodo}`}
                >
                  {periodo.nombre} (
                  {formatearFecha(periodo.fechaInicio.slice(0, 10))} –{' '}
                  {formatearFecha(periodo.fechaFin.slice(0, 10))})
                </MenuItem>
              ))}
              {periodos.length > 0 && (
                <ListSubheader>Otros rangos</ListSubheader>
              )}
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
                  onChange={cambiarFiltro('fechaInicio')}
                  size="small"
                  slotProps={{ inputLabel: { shrink: true } }}
                />
                <TextField
                  label="Hasta"
                  type="date"
                  value={filtros.fechaFin}
                  onChange={cambiarFiltro('fechaFin')}
                  size="small"
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </>
            )}
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Button
              variant="outlined"
              onClick={() => exportar('CSV')}
              disabled={Boolean(exportando) || !reporte?.hayDatos}
            >
              {exportando === 'CSV' ? 'Generando...' : 'Exportar CSV'}
            </Button>
            <Button
              variant="outlined"
              onClick={() => exportar('PDF')}
              disabled={Boolean(exportando) || !reporte?.hayDatos}
            >
              {exportando === 'PDF' ? 'Generando...' : 'Exportar PDF'}
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {error && <Alert severity="error">{error}</Alert>}

      {!cargando && !reporte && !error && (
        <EstadoVacio
          Icono={IconoArchivo}
          titulo={filtros.carteraId ? 'Listo para consultar' : 'Elige una cartera'}
          descripcion={
            filtros.carteraId
              ? 'Presiona "Actualizar vista previa" para ver los indicadores y las gráficas.'
              : 'El reporte se genera sobre una cartera. Elige el tipo y luego la cartera.'
          }
        />
      )}

      {cargando ? (
        <Cargando variante="detalle" tarjetas={4} />
      ) : reporte && !reporte.hayDatos ? (
        <EstadoVacio
          Icono={IconoArchivo}
          titulo="No hay datos en ese periodo"
          descripcion="Prueba con otro rango de fechas o con otra cartera."
        />
      ) : reporte ? (
        <>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <TarjetaIndicador
              etiqueta="Ingresos"
              valor={formatearMonto(reporte.indicadores.totalIngresos)}
            />
            <TarjetaIndicador
              etiqueta="Gastos"
              valor={formatearMonto(reporte.indicadores.totalGastos)}
            />
            <TarjetaIndicador
              etiqueta="Ahorro"
              valor={formatearMonto(reporte.indicadores.ahorro)}
            />
            <TarjetaIndicador
              etiqueta="Movimientos"
              valor={reporte.indicadores.movimientos}
            />
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr' },
              gap: 3,
            }}
          >
            <GraficaBarras
              titulo="Ingresos vs egresos"
              grupos={grupos}
              series={series}
            />
            <GraficaDona titulo="Gastos por categoría" datos={gastosCategoria} />
          </Box>
        </>
      ) : null}
    </Stack>
  )
}

export default Reportes


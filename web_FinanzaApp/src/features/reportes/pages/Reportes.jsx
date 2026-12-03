import { Alert, Box, Stack } from '@mui/material'
import useReportes from '../hooks/useReportes.js'
import FiltrosReporte from '../components/FiltrosReporte.jsx'
import TarjetaIndicador from '../../../components/ui/TarjetaIndicador.jsx'
import GraficaBarras from '../../../components/graficas/GraficaBarras.jsx'
import GraficaDona from '../../../components/graficas/GraficaDona.jsx'
import EstadoVacio from '../../../components/ui/EstadoVacio.jsx'
import EncabezadoPagina from '../../../components/ui/EncabezadoPagina.jsx'
import Cargando from '../../../components/ui/Cargando.jsx'
import { IconoArchivo } from '../../../components/ui/Iconos.jsx'
import { formatearMonto } from '../../../utils/formato.js'

const SERIES = [
  { clave: 'ingresos', nombre: 'Ingresos', color: 'var(--color-primario)' },
  { clave: 'gastos', nombre: 'Gastos', color: 'var(--color-error)' },
]

function Reportes() {
  const {
    carterasFiltradas,
    periodos,
    filtros,
    reporte,
    exportando,
    error,
    cargando,
    opcionesTipo,
    grupos,
    gastosCategoria,
    cambiarFiltro,
    exportar,
  } = useReportes()

  return (
    <Stack spacing={3}>
      <EncabezadoPagina
        titulo="Reportes"
        descripcion="Elige tipo, cartera y periodo; revisa la vista previa y descarga en CSV o PDF."
      />

      <FiltrosReporte
        filtros={filtros}
        opcionesTipo={opcionesTipo}
        carterasFiltradas={carterasFiltradas}
        periodos={periodos}
        exportando={exportando}
        hayDatos={reporte?.hayDatos}
        onChange={cambiarFiltro}
        onExportar={exportar}
      />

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
            <TarjetaIndicador etiqueta="Movimientos" valor={reporte.indicadores.movimientos} />
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr' },
              gap: 3,
            }}
          >
            <GraficaBarras titulo="Ingresos vs egresos" grupos={grupos} series={SERIES} />
            <GraficaDona titulo="Gastos por categoría" datos={gastosCategoria} />
          </Box>
        </>
      ) : null}
    </Stack>
  )
}

export default Reportes

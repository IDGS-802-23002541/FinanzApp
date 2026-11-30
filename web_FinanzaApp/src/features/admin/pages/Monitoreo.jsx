import { useEffect, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { descargarRegistrosCsv, obtenerRegistros } from '../api.js'
import EncabezadoPagina from '../../../components/ui/EncabezadoPagina.jsx'
import Cargando from '../../../components/ui/Cargando.jsx'

function formatearFecha(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('es-MX', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

const SLO_DISPONIBILIDAD = 99
const ULTIMO_REGISTRO_MINUTOS = 15

function minutosDesde(iso) {
  if (!iso) return null
  const fecha = new Date(iso)
  if (Number.isNaN(fecha.getTime())) return null
  return (Date.now() - fecha.getTime()) / 60000
}

function TarjetaKpi({ etiqueta, valor, detalle, alerta }) {
  return (
    <Paper
      elevation={0}
      sx={{ p: 2, border: '1px solid var(--color-borde)', borderRadius: 2 }}
    >
      <Typography
        sx={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.04em' }}
      >
        {etiqueta}
      </Typography>
      <Typography
        sx={{
          fontSize: '1.8rem',
          fontWeight: 800,
          lineHeight: 1.1,
          color: alerta ? 'var(--color-error, #b3261e)' : 'inherit',
        }}
      >
        {valor}
      </Typography>
      {detalle && (
        <Typography variant="body2" sx={{ color: 'var(--color-texto-terciario)' }}>
          {detalle}
        </Typography>
      )}
    </Paper>
  )
}

function colorEstatus(estatus) {
  if (estatus >= 500) return 'var(--color-error, #b3261e)'
  if (estatus >= 400) return 'var(--color-advertencia, #b26a00)'
  return 'var(--color-primario)'
}

function Monitoreo() {
  const [registros, setRegistros] = useState([])
  const [kpis, setKpis] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [exportando, setExportando] = useState(false)
  const [error, setError] = useState('')

  const minutosSinRegistros = minutosDesde(kpis?.ultimoRegistroEn)
  const datosDetenidos =
    minutosSinRegistros !== null && minutosSinRegistros > ULTIMO_REGISTRO_MINUTOS

  const cargar = async () => {
    setError('')
    setCargando(true)
    try {
      const datos = await obtenerRegistros()
      setRegistros(datos.registros)
      setKpis(datos.kpis)
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    let vigente = true
    obtenerRegistros()
      .then((datos) => {
        if (vigente) {
          setRegistros(datos.registros)
          setKpis(datos.kpis)
        }
      })
      .catch((err) => {
        if (vigente) setError(err.message)
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })
    return () => {
      vigente = false
    }
  }, [])

  const exportar = async () => {
    setExportando(true)
    setError('')
    try {
      await descargarRegistrosCsv()
    } catch (err) {
      setError(err.message)
    } finally {
      setExportando(false)
    }
  }

  return (
    <Stack spacing={3}>
      <EncabezadoPagina
        titulo="Monitoreo"
        descripcion="Registros reales de acceso: quién entró, a qué ruta, con qué estatus y a qué hora. Forma parte de los SLI del SLA. Se muestran los últimos 1000 registros de la API."
      >
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
          <Button variant="outlined" onClick={cargar} disabled={cargando}>
            Actualizar
          </Button>
          <Button variant="contained" onClick={exportar} disabled={exportando}>
            {exportando ? 'Exportando…' : 'Exportar CSV (1000)'}
          </Button>
        </Stack>
      </EncabezadoPagina>

      {error && <Alert severity="error">{error}</Alert>}

      {datosDetenidos && (
        <Alert severity="warning">
          El último registro es de hace {Math.round(minutosSinRegistros)} minutos.
          El archivo de logs pudo dejar de escribirse: revise el espacio en disco
          del servidor.
        </Alert>
      )}

      {kpis && kpis.total > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)', md: 'repeat(5, 1fr)' },
            gap: 2,
          }}
        >
          <TarjetaKpi
            etiqueta="DISPONIBILIDAD"
            valor={`${kpis.disponibilidad}%`}
            detalle={`Meta SLO ${SLO_DISPONIBILIDAD}%`}
            alerta={kpis.disponibilidad < SLO_DISPONIBILIDAD}
          />
          <TarjetaKpi
            etiqueta="LATENCIA P95"
            valor={`${kpis.latenciaP95Ms} ms`}
            detalle={`Promedio ${kpis.latenciaPromedioMs} ms`}
            alerta={kpis.latenciaP95Ms > 2000}
          />
          <TarjetaKpi
            etiqueta="PETICIONES"
            valor={kpis.total}
            detalle="En la ventana mostrada"
          />
          <TarjetaKpi
            etiqueta="ERRORES 5XX"
            valor={kpis.errores5xx}
            detalle={
              kpis.errores4xx > 0
                ? `${kpis.errores4xx} respuestas 4xx aparte`
                : 'Sin fallas del servidor'
            }
            alerta={kpis.errores5xx > 0}
          />
          <TarjetaKpi
            etiqueta="USUARIOS"
            valor={kpis.usuariosUnicos}
            detalle="Distintos en la ventana"
          />
        </Box>
      )}

      {cargando ? (
        <Cargando variante="tabla" columnas={6} filas={4} />
      ) : registros.length === 0 ? (
        <Alert severity="info">
          Todavía no hay registros de acceso. Se guardan con cada petición al
          servicio.
        </Alert>
      ) : (
        <Paper
          elevation={0}
          sx={{ border: '1px solid var(--color-borde)', overflow: 'auto' }}
        >
          <Table size="small" sx={{ minWidth: 720 }}>
            <TableHead>
              <TableRow>
                <TableCell>Fecha y hora</TableCell>
                <TableCell>Estatus</TableCell>
                <TableCell>Método</TableCell>
                <TableCell>Ruta</TableCell>
                <TableCell>Usuario</TableCell>
                <TableCell align="right">Duración</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {registros.map((registro, indice) => (
                <TableRow key={`${registro.fechaHora}-${indice}`}>
                  <TableCell>{formatearFecha(registro.fechaHora)}</TableCell>
                  <TableCell>
                    <Typography
                      component="span"
                      sx={{
                        fontWeight: 700,
                        color: colorEstatus(registro.estatus),
                      }}
                    >
                      {registro.estatus}
                    </Typography>
                  </TableCell>
                  <TableCell>{registro.metodo}</TableCell>
                  <TableCell>{registro.ruta}</TableCell>
                  <TableCell>{registro.usuario}</TableCell>
                  <TableCell align="right">{registro.duracionMs} ms</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}
    </Stack>
  )
}

export default Monitoreo

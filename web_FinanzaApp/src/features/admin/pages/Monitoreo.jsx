import { useEffect, useState } from 'react'
import {
  Alert,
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

function colorEstatus(estatus) {
  if (estatus >= 500) return 'var(--color-error, #b3261e)'
  if (estatus >= 400) return 'var(--color-advertencia, #b26a00)'
  return 'var(--color-primario)'
}

function Monitoreo() {
  const [registros, setRegistros] = useState([])
  const [cargando, setCargando] = useState(true)
  const [exportando, setExportando] = useState(false)
  const [error, setError] = useState('')

  const cargar = async () => {
    setError('')
    try {
      const datos = await obtenerRegistros()
      setRegistros(datos.registros)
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
        if (vigente) setRegistros(datos.registros)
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
        descripcion="Registros reales de acceso: quién entró, a qué ruta, con qué estatus y a qué hora. Forma parte de los SLI del SLA."
      >
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
          <Button variant="outlined" onClick={cargar} disabled={cargando}>
            Actualizar
          </Button>
          <Button variant="contained" onClick={exportar} disabled={exportando}>
            {exportando ? 'Exportando…' : 'Exportar CSV'}
          </Button>
        </Stack>
      </EncabezadoPagina>

      {error && <Alert severity="error">{error}</Alert>}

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

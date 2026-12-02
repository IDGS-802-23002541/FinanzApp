import { Alert, Box, Button, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import useMetricasAdmin from '../hooks/useMetricasAdmin.js'
import TarjetaMetrica from '../components/TarjetaMetrica.jsx'
import EncabezadoPagina from '../../../components/ui/EncabezadoPagina.jsx'
import Cargando from '../../../components/ui/Cargando.jsx'

function InicioAdmin() {
  const { metricas, cargando, error } = useMetricasAdmin()

  if (cargando) return <Cargando variante="tarjetas" tarjetas={5} />
  if (error) return <Alert severity="error">{error}</Alert>
  if (!metricas) return <Alert severity="info">No hay métricas disponibles.</Alert>

  const { clientes, trabajadores, tickets } = metricas
  const pendientes = tickets.abiertos + tickets.enProceso + tickets.enEspera

  return (
    <Stack spacing={3}>
      <EncabezadoPagina
        titulo="Inicio"
        descripcion="Resumen del uso de la plataforma y de la capacidad de soporte."
      />

      <Box>
        <Typography variant="h2" sx={{ mb: 1.5 }}>
          Clientes
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
            gap: 2,
          }}
        >
          <TarjetaMetrica etiqueta="Total de clientes" valor={clientes.total} />
          <TarjetaMetrica etiqueta="Clientes activos" valor={clientes.activos} />
          <TarjetaMetrica etiqueta="Clientes inactivos" valor={clientes.inactivos} />
        </Box>
      </Box>

      <Box>
        <Typography variant="h2" sx={{ mb: 1.5 }}>
          Soporte
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(5, 1fr)' },
            gap: 2,
          }}
        >
          <TarjetaMetrica
            etiqueta="Trabajadores activos"
            valor={trabajadores.activos}
            to="/admin/trabajadores"
          />
          <TarjetaMetrica etiqueta="Tickets totales" valor={tickets.total} to="/admin/tickets" />
          <TarjetaMetrica
            etiqueta="Pendientes"
            valor={pendientes}
            detalle="Abiertos, en proceso y en espera"
            to="/admin/tickets"
          />
          <TarjetaMetrica etiqueta="Respondidos" valor={tickets.resueltos} to="/admin/tickets" />
          <TarjetaMetrica etiqueta="Cerrados" valor={tickets.cerrados} to="/admin/tickets" />
        </Box>
      </Box>

      <Button
        component={RouterLink}
        to="/admin/tickets"
        variant="outlined"
        sx={{ alignSelf: { xs: 'stretch', sm: 'flex-start' } }}
      >
        Ir a soporte
      </Button>
    </Stack>
  )
}

export default InicioAdmin

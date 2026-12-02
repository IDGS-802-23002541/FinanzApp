import { useEffect, useRef, useState } from 'react'
import { Alert, Box, Button, Pagination, Stack, Typography, useMediaQuery, useTheme } from '@mui/material'
import EncabezadoPagina from '../../../components/ui/EncabezadoPagina.jsx'
import Cargando from '../../../components/ui/Cargando.jsx'
import FiltrosTicketsAdmin from '../components/FiltrosTicketsAdmin.jsx'
import TablaTicketsAdmin from '../components/TablaTicketsAdmin.jsx'
import TarjetasTicketsAdmin from '../components/TarjetasTicketsAdmin.jsx'
import DetalleTicketAdmin from '../components/DetalleTicketAdmin.jsx'
import useTicketsAdmin from '../hooks/useTicketsAdmin.js'

function TicketsAdmin() {
  const detalleRef = useRef(null)
  const bajarAlDetalle = useRef(false)
  const tema = useTheme()
  const esMovil = useMediaQuery(tema.breakpoints.down('md'))
  const {
    tickets,
    setTickets,
    filtros,
    cargando,
    error,
    pagina,
    total,
    setTotal,
    totalPaginas,
    seleccionado,
    seleccionadoId,
    setSeleccionadoId,
    trabajadores,
    cargandoTrabajadores,
    errorAsignacion,
    hayFiltros,
    setPagina,
    recargar,
    cambiarFiltro,
    limpiarFiltros,
  } = useTicketsAdmin()
  const [resaltarDetalle, setResaltarDetalle] = useState(false)
  const [avisoCierre, setAvisoCierre] = useState('')

  useEffect(() => {
    if (!seleccionadoId || !bajarAlDetalle.current) return
    bajarAlDetalle.current = false
    detalleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    requestAnimationFrame(() => detalleRef.current?.focus())
  }, [seleccionadoId])

  const destacarDetalle = () => {
    setResaltarDetalle(false)
    requestAnimationFrame(() => setResaltarDetalle(true))
  }

  const abrirDetalle = (idTicket) => {
    setAvisoCierre('')
    destacarDetalle()

    if (idTicket === seleccionadoId) {
      detalleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      detalleRef.current?.focus()
      return
    }

    bajarAlDetalle.current = true
    setSeleccionadoId(idTicket)
  }

  const alCerrarTicket = (idTicket) => {
    const restantes = tickets.filter((ticket) => ticket.idTicket !== idTicket)
    setAvisoCierre('Ticket cerrado correctamente.')
    setTickets(restantes)
    setTotal((actual) => Math.max(0, actual - 1))
    setSeleccionadoId(null)

    if (restantes.length === 0 && pagina > 1) setPagina(pagina - 1)
    else if (restantes.length === 0) recargar()
  }

  return (
    <Stack spacing={3}>
      <EncabezadoPagina
        titulo="Tickets de soporte"
        descripcion="Revisa las solicitudes de los clientes y responde desde aquí."
      />

      <FiltrosTicketsAdmin
        filtros={filtros}
        trabajadores={trabajadores}
        cargandoTrabajadores={cargandoTrabajadores}
        hayFiltros={hayFiltros}
        total={total}
        onChange={cambiarFiltro}
        onLimpiar={limpiarFiltros}
      />

      {error && (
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
      )}

      {avisoCierre && <Alert severity="success">{avisoCierre}</Alert>}

      {cargando ? (
        <Cargando variante={esMovil ? 'lista' : 'tabla'} columnas={7} filas={6} />
      ) : tickets.length === 0 ? (
        <Box
          sx={{
            p: 4,
            border: '1px dashed var(--color-borde-fuerte)',
            borderRadius: 'var(--radio-lg)',
            textAlign: 'center',
          }}
        >
          <Typography sx={{ fontSize: '0.875rem', color: 'var(--color-texto-secundario)' }}>
            {hayFiltros
              ? 'No hay tickets que coincidan con los filtros.'
              : 'No hay tickets para mostrar.'}
          </Typography>
          {hayFiltros && (
            <Button size="small" onClick={limpiarFiltros} sx={{ mt: 1.5 }}>
              Limpiar filtros
            </Button>
          )}
        </Box>
      ) : esMovil ? (
        <TarjetasTicketsAdmin
          tickets={tickets}
          seleccionadoId={seleccionadoId}
          onAbrir={abrirDetalle}
        />
      ) : (
        <TablaTicketsAdmin
          tickets={tickets}
          seleccionadoId={seleccionadoId}
          onAbrir={abrirDetalle}
        />
      )}

      {totalPaginas > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <Pagination
            count={totalPaginas}
            page={pagina}
            onChange={(_evento, valor) => setPagina(valor)}
            size={esMovil ? 'medium' : 'small'}
          />
        </Box>
      )}

      {!seleccionado ? (
        <Box
          sx={{
            p: 4,
            border: '1px dashed var(--color-borde-fuerte)',
            borderRadius: 'var(--radio-lg)',
            textAlign: 'center',
          }}
        >
          <Typography sx={{ fontSize: '0.875rem', color: 'var(--color-texto-secundario)' }}>
            Selecciona un ticket para atenderlo.
          </Typography>
        </Box>
      ) : (
        <Box
          ref={detalleRef}
          tabIndex={-1}
          onAnimationEnd={() => setResaltarDetalle(false)}
          sx={{
            border: '1px solid var(--color-borde)',
            borderRadius: 'var(--radio-lg)',
            backgroundColor: 'var(--color-superficie)',
            p: 2.5,
            scrollMarginTop: 24,
            '&:focus': { outline: 'none' },
            animation: resaltarDetalle ? 'destacarDetalle 2.2s ease-out' : 'none',
            '@keyframes destacarDetalle': {
              '0%': {
                borderColor: 'var(--color-resaltado)',
                boxShadow:
                  '0 0 0 4px color-mix(in srgb, var(--color-resaltado) 30%, transparent)',
              },
              '100%': {
                borderColor: 'var(--color-borde)',
                boxShadow:
                  '0 0 0 0 color-mix(in srgb, var(--color-resaltado) 0%, transparent)',
              },
            },
          }}
        >
          <DetalleTicketAdmin
            key={seleccionado.idTicket}
            ticket={seleccionado}
            trabajadores={trabajadores}
            cargandoTrabajadores={cargandoTrabajadores}
            errorTrabajadores={errorAsignacion}
            recargar={recargar}
            onCerrado={alCerrarTicket}
          />
        </Box>
      )}
    </Stack>
  )
}

export default TicketsAdmin

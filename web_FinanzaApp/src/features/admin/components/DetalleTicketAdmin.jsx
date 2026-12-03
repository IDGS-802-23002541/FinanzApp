import { sxBotonPanel } from '../../../components/ui/estilosBotones.js'
import { useState } from 'react'
import { Alert, Box, Button, Chip, Stack, Typography } from '@mui/material'
import EstadoTicket from '../../../components/ui/EstadoTicket.jsx'
import { asignarTicket, catalogarTicket, cerrarTicket, responderTicket } from '../services/adminApi.js'
import { formatearFecha } from '../../../utils/formato.js'
import { useAuth } from '../../../hooks/useAuth.js'
import { ROLES } from '../../../utils/constantes.js'
import { CATEGORIAS, PRIORIDADES } from '../constantes/ticketCatalogos.js'
import ConversacionTicket from './ConversacionTicket.jsx'
import RespuestaTicket from './RespuestaTicket.jsx'
import AdministracionTicket from './AdministracionTicket.jsx'
import DialogoCerrarTicket from './DialogoCerrarTicket.jsx'

export default function DetalleTicketAdmin({
  ticket,
  trabajadores,
  cargandoTrabajadores,
  errorTrabajadores,
  recargar,
  onCerrado,
}) {
  const { usuario } = useAuth()
  const [mensaje, setMensaje] = useState('')
  const [errorEnvio, setErrorEnvio] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [trabajadorSeleccionado, setTrabajadorSeleccionado] = useState('')
  const [asignando, setAsignando] = useState(false)
  const [errorAsignacion, setErrorAsignacion] = useState('')
  const [avisoAsignacion, setAvisoAsignacion] = useState('')
  const [porCerrar, setPorCerrar] = useState(false)
  const [solucion, setSolucion] = useState('')
  const [mostrarReasignar, setMostrarReasignar] = useState(false)
  const [cerrando, setCerrando] = useState(false)
  const [errorCierre, setErrorCierre] = useState('')
  const [catalogo, setCatalogo] = useState(null)
  const [guardandoCatalogo, setGuardandoCatalogo] = useState(false)
  const [errorCatalogo, setErrorCatalogo] = useState('')
  const [avisoCatalogo, setAvisoCatalogo] = useState('')

  const cerrado = ticket.estado === 'CERRADO'
  const respuestas = ticket.respuestas ?? []
  const asignadoAmi = ticket.asignacionActual?.trabajadorId === usuario?.idUsuario
  const esAdmin = usuario?.rol === ROLES.ADMIN
  const puedeTomar = !ticket.asignado || asignadoAmi || esAdmin
  const catalogoActual = catalogo ?? {
    categoria: ticket.categoria ?? 'GENERAL',
    prioridad: ticket.prioridad ?? 'MEDIA',
  }

  const asignar = async (trabajadorId) => {
    if (asignando) return

    setAsignando(true)
    setErrorAsignacion('')
    setAvisoAsignacion('')

    try {
      await asignarTicket(ticket.idTicket, {
        trabajadorId,
        idAsignacionActual: ticket.asignacionActual?.idAsignacion ?? null,
      })
      setTrabajadorSeleccionado('')
      setAvisoAsignacion('Ticket asignado correctamente.')
      recargar()
    } catch (err) {
      setErrorAsignacion(err.message)
      if (err.status === 409) recargar()
    } finally {
      setAsignando(false)
    }
  }

  const guardarCatalogo = async () => {
    if (guardandoCatalogo || cerrado) return

    setGuardandoCatalogo(true)
    setErrorCatalogo('')
    setAvisoCatalogo('')
    try {
      await catalogarTicket(ticket.idTicket, catalogoActual)
      setCatalogo(null)
      setAvisoCatalogo('Ticket catalogado correctamente.')
      recargar()
    } catch (err) {
      setErrorCatalogo(err.message)
    } finally {
      setGuardandoCatalogo(false)
    }
  }

  const cambiarCatalogo = (campo, valor) =>
    setCatalogo({ ...catalogoActual, [campo]: valor })

  const cerrar = async () => {
    if (cerrando) return

    if (!solucion.trim()) {
      setErrorCierre('Describe la solución aplicada para cerrar el ticket.')
      return
    }

    setCerrando(true)
    setErrorCierre('')

    try {
      await cerrarTicket(ticket.idTicket, solucion.trim())
      setPorCerrar(false)
      setSolucion('')
      onCerrado(ticket.idTicket)
    } catch (err) {
      setErrorCierre(err.message)
    } finally {
      setCerrando(false)
    }
  }

  const enviarRespuesta = async (evento) => {
    evento.preventDefault()
    if (cerrado) return

    const texto = mensaje.trim()
    if (!texto) {
      setErrorEnvio('Escribe la respuesta.')
      return
    }

    setEnviando(true)
    setErrorEnvio('')

    try {
      await responderTicket(ticket.idTicket, texto)
      setMensaje('')
      recargar()
    } catch (err) {
      setErrorEnvio(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <Typography
        sx={{
          fontSize: '0.6875rem',
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--color-texto-terciario)',
        }}
      >
        Detalle del ticket y respuesta
      </Typography>
      <Typography
        sx={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--color-texto)', mt: 0.5 }}
      >
        {ticket.asunto}
      </Typography>

      <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', mt: 1.5 }}>
        <EstadoTicket estado={ticket.estado} />
        <Chip
          size="small"
          label={CATEGORIAS[ticket.categoria] ?? ticket.categoria}
          variant="outlined"
        />
        <Chip
          size="small"
          label={PRIORIDADES[ticket.prioridad] ?? ticket.prioridad}
          variant="outlined"
        />
        <Typography
          sx={{ alignSelf: 'center', fontSize: '0.75rem', color: 'var(--color-texto-terciario)' }}
        >
          {formatearFecha(ticket.fechaCreacion)}
        </Typography>
      </Stack>

      <Typography
        sx={{
          mt: 2,
          fontSize: '0.875rem',
          color: 'var(--color-texto-secundario)',
          whiteSpace: 'pre-wrap',
        }}
      >
        {ticket.descripcion}
      </Typography>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        sx={{ alignItems: { xs: 'stretch', sm: 'center' }, mt: 2 }}
      >
        <Typography sx={{ fontSize: '0.875rem', color: 'var(--color-texto-secundario)' }}>
          Asignado a:{' '}
          <Box component="span" sx={{ fontWeight: 700, color: 'var(--color-texto)' }}>
            {ticket.asignado || 'Sin asignar'}
          </Box>
          {asignadoAmi && ' (tú)'}
        </Typography>

        <Box sx={{ flex: 1 }} />

        {!cerrado && puedeTomar && !asignadoAmi && (
          <Button
            size="small"
            variant="contained"
            onClick={() => asignar()}
            disabled={asignando}
            sx={sxBotonPanel}
          >
            {asignando ? 'Tomando…' : 'Tomar ticket'}
          </Button>
        )}
        {!cerrado && (
          <Button
            size="small"
            color="error"
            variant="outlined"
            onClick={() => {
              setErrorCierre('')
              setSolucion('')
              setPorCerrar(true)
            }}
            disabled={cerrando}
            sx={sxBotonPanel}
          >
            Cerrar ticket
          </Button>
        )}
      </Stack>

      {(errorAsignacion || avisoAsignacion) && (
        <Stack spacing={1.5} sx={{ mt: 1.5 }}>
          {errorAsignacion && <Alert severity="warning">{errorAsignacion}</Alert>}
          {avisoAsignacion && <Alert severity="success">{avisoAsignacion}</Alert>}
        </Stack>
      )}

      <ConversacionTicket respuestas={respuestas} />

      <RespuestaTicket
        cerrado={cerrado}
        mensaje={mensaje}
        errorEnvio={errorEnvio}
        enviando={enviando}
        onCambiar={(valor) => {
          setMensaje(valor)
          setErrorEnvio('')
        }}
        onEnviar={enviarRespuesta}
      />

      {esAdmin && !cerrado && (
        <AdministracionTicket
          trabajadores={trabajadores}
          cargandoTrabajadores={cargandoTrabajadores}
          errorTrabajadores={errorTrabajadores}
          catalogoActual={catalogoActual}
          guardandoCatalogo={guardandoCatalogo}
          errorCatalogo={errorCatalogo}
          avisoCatalogo={avisoCatalogo}
          onCambiarCatalogo={cambiarCatalogo}
          onGuardarCatalogo={guardarCatalogo}
          mostrarReasignar={mostrarReasignar}
          onAlternarReasignar={() => setMostrarReasignar((actual) => !actual)}
          trabajadorSeleccionado={trabajadorSeleccionado}
          onCambiarTrabajador={setTrabajadorSeleccionado}
          asignando={asignando}
          onAsignar={() => asignar(Number(trabajadorSeleccionado))}
        />
      )}

      <DialogoCerrarTicket
        abierto={porCerrar}
        idTicket={ticket.idTicket}
        cerrando={cerrando}
        solucion={solucion}
        errorCierre={errorCierre}
        onCerrar={() => setPorCerrar(false)}
        onCambiarSolucion={(valor) => {
          setSolucion(valor)
          setErrorCierre('')
        }}
        onConfirmar={cerrar}
      />
    </>
  )
}

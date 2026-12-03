import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import EstadoTicket from '../../soporte/components/EstadoTicket.jsx'
import {
  asignarTicket,
  catalogarTicket,
  cerrarTicket,
  responderTicket,
} from '../api.js'
import { formatearFecha } from '../../../utils/formato.js'
import { useAuth } from '../../../hooks/useAuth.js'
import { ROLES } from '../../../utils/constantes.js'
import DialogoTitulo from '../../../components/ui/DialogoTitulo.jsx'
import { AvatarUsuario } from '../../../components/ui/Iconos.jsx'

const CATEGORIAS = {
  GENERAL: 'General',
  CUENTA: 'Cuenta',
  CARTERA: 'Cartera',
  PAGOS: 'Pagos',
  ERROR: 'Error',
  OTRO: 'Otro',
}

const PRIORIDADES = {
  BAJA: 'Baja',
  MEDIA: 'Media',
  ALTA: 'Alta',
  URGENTE: 'Urgente',
}

const AREAS_PERSONAL = {
  ADMIN: 'Administrador',
  TRABAJADOR: 'Trabajador',
}

const sxBoton = {
  px: 2,
  borderRadius: 'var(--radio-md)',
  fontSize: '0.875rem',
  fontWeight: 600,
  textTransform: 'none',
}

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
            sx={sxBoton}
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
            sx={sxBoton}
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

      <Typography sx={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-texto)' }}>
        Conversación
      </Typography>

      {respuestas.length === 0 ? (
        <Typography
          sx={{ mt: 1.5, fontSize: '0.8125rem', color: 'var(--color-texto-terciario)' }}
        >
          Aún no hay respuestas.
        </Typography>
      ) : (
        <Stack spacing={1.5} sx={{ mt: 1.5 }}>
          {respuestas.map((respuesta) => (
            <Box
              key={respuesta.idRespuesta}
              sx={{ display: 'flex', gap: 1.25, alignItems: 'flex-start' }}
            >
              <AvatarUsuario
                iniciales={respuesta.iniciales}
                nombreUsuario={respuesta.autor}
                tamano={32}
              />
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--color-texto)' }}
                >
                  {respuesta.autor || 'Soporte'}
                  <Box
                    component="span"
                    sx={{ ml: 1, fontWeight: 400, color: 'var(--color-texto-terciario)' }}
                  >
                    {formatearFecha(respuesta.fechaCreacion)}
                  </Box>
                </Typography>
                <Typography
                  sx={{
                    mt: 0.25,
                    fontSize: '0.875rem',
                    color: 'var(--color-texto-secundario)',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {respuesta.mensaje}
                </Typography>
              </Box>
            </Box>
          ))}
        </Stack>
      )}

      <Divider sx={{ my: 2.5 }} />

      {cerrado ? (
        <Alert severity="info">El ticket está cerrado; ya no admite respuestas.</Alert>
      ) : (
        <Box component="form" noValidate onSubmit={enviarRespuesta}>
          <TextField
            fullWidth
            multiline
            minRows={3}
            label="Respuesta para el cliente"
            value={mensaje}
            onChange={(evento) => {
              setMensaje(evento.target.value)
              setErrorEnvio('')
            }}
            disabled={enviando}
            error={Boolean(errorEnvio)}
            helperText={errorEnvio}
          />

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1.5 }}>
            <Button
              type="submit"
              variant="contained"
              disabled={enviando || !mensaje.trim()}
              sx={sxBoton}
            >
              {enviando ? 'Enviando…' : 'Enviar respuesta'}
            </Button>
          </Box>
        </Box>
      )}

      {esAdmin && !cerrado && (
        <Box sx={{ mt: 3 }}>
          <Typography
            sx={{
              fontSize: '0.75rem',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'var(--color-texto-terciario)',
            }}
          >
            Administración
          </Typography>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            sx={{ mt: 1.5, alignItems: { xs: 'stretch', sm: 'center' } }}
          >
            <TextField
              select
              size="small"
              label="Categoría"
              value={catalogoActual.categoria}
              onChange={(evento) =>
                setCatalogo((actual) => ({ ...actual, categoria: evento.target.value }))
              }
              disabled={guardandoCatalogo}
              sx={{ minWidth: 160 }}
            >
              {Object.entries(CATEGORIAS).map(([valor, texto]) => (
                <MenuItem key={valor} value={valor}>
                  {texto}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              size="small"
              label="Prioridad"
              value={catalogoActual.prioridad}
              onChange={(evento) =>
                setCatalogo((actual) => ({ ...actual, prioridad: evento.target.value }))
              }
              disabled={guardandoCatalogo}
              sx={{ minWidth: 150 }}
            >
              {Object.entries(PRIORIDADES).map(([valor, texto]) => (
                <MenuItem key={valor} value={valor}>
                  {texto}
                </MenuItem>
              ))}
            </TextField>

            <Button
              size="small"
              variant="outlined"
              onClick={guardarCatalogo}
              disabled={guardandoCatalogo}
              sx={sxBoton}
            >
              {guardandoCatalogo ? 'Guardando…' : 'Guardar'}
            </Button>

            <Button
              size="small"
              onClick={() => setMostrarReasignar((actual) => !actual)}
              sx={{ ...sxBoton, color: 'var(--color-texto-secundario)' }}
            >
              {mostrarReasignar ? 'Ocultar reasignación' : 'Reasignar'}
            </Button>
          </Stack>
          {errorCatalogo && (
            <Alert severity="error" sx={{ mt: 1.5 }}>
              {errorCatalogo}
            </Alert>
          )}
          {avisoCatalogo && (
            <Alert severity="success" sx={{ mt: 1.5 }}>
              {avisoCatalogo}
            </Alert>
          )}

          {mostrarReasignar && (
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              sx={{ mt: 1.5, alignItems: { xs: 'stretch', sm: 'center' } }}
            >
              <TextField
                select
                size="small"
                label="Asignar a otro trabajador"
                value={trabajadorSeleccionado}
                onChange={(evento) => setTrabajadorSeleccionado(evento.target.value)}
                disabled={asignando || cargandoTrabajadores}
                sx={{ minWidth: { xs: 0, sm: 260 }, flex: 1 }}
                helperText={
                  cargandoTrabajadores
                    ? 'Cargando trabajadores…'
                    : trabajadores.length === 0
                      ? 'No hay trabajadores activos.'
                      : ' '
                }
              >
                {trabajadores.map((trabajador) => (
                  <MenuItem key={trabajador.idUsuario} value={String(trabajador.idUsuario)}>
                    {trabajador.nombre} ·{' '}
                    {AREAS_PERSONAL[trabajador.rolGlobal] ?? trabajador.rolGlobal}
                  </MenuItem>
                ))}
              </TextField>

              <Button
                size="small"
                variant="contained"
                onClick={() => asignar(Number(trabajadorSeleccionado))}
                disabled={asignando || !trabajadorSeleccionado.trim()}
                sx={sxBoton}
              >
                Asignar
              </Button>
            </Stack>
          )}

          {errorTrabajadores && (
            <Alert severity="warning" sx={{ mt: 1.5 }}>
              {errorTrabajadores}
            </Alert>
          )}
        </Box>
      )}

      <Dialog
        open={porCerrar}
        onClose={() => {
          if (!cerrando) setPorCerrar(false)
        }}
        fullWidth
        maxWidth="xs"
      >
        <DialogoTitulo alCerrar={() => !cerrando && setPorCerrar(false)}>
          Cerrar ticket
        </DialogoTitulo>
        <DialogContent>
          <DialogContentText>
            ¿Cerrar el ticket #{ticket.idTicket}? La solución quedará visible para el
            cliente y ya no admitirá más respuestas.
          </DialogContentText>
          <TextField
            fullWidth
            multiline
            minRows={3}
            label="Solución aplicada"
            value={solucion}
            onChange={(evento) => {
              setSolucion(evento.target.value)
              setErrorCierre('')
            }}
            disabled={cerrando}
            sx={{ mt: 2 }}
          />
          {errorCierre && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {errorCierre}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPorCerrar(false)} disabled={cerrando} sx={sxBoton}>
            Cancelar
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={cerrar}
            disabled={cerrando}
            sx={sxBoton}
          >
            {cerrando ? 'Cerrando…' : 'Cerrar ticket'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

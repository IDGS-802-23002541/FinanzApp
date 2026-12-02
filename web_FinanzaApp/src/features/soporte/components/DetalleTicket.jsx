import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import EstadoTicket from './EstadoTicket.jsx'
import DialogoTitulo from '../../../components/ui/DialogoTitulo.jsx'
import { AvatarUsuario } from '../../../components/ui/Iconos.jsx'
import { formatearFecha } from '../../../utils/formato.js'
import { responderTicket } from '../api.js'

// Estados en los que el reporte ya no admite cambios (CA4).
const SOLO_LECTURA = ['CERRADO']

// Detalle de un reporte con su conversación (ticket #212).
// El backend no tiene GET /soporte/tickets/{id}: el ticket llega del listado,
// que ya incluye respuestas y asignación actual.
function DetalleTicket({
  abierto = false,
  alCerrar,
  ticket,
  alEditar,
  alEliminar,
  alResponder,
}) {
  const [respuestas, setRespuestas] = useState(ticket?.respuestas ?? [])
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [errorEnvio, setErrorEnvio] = useState('')
  const soloLectura = SOLO_LECTURA.includes(ticket?.estado)
  // HU-09.3: editar y eliminar solo mientras el reporte siga pendiente.
  const puedeModificar = ticket?.estado === 'ABIERTO'

  const enviarRespuesta = async (evento) => {
    evento.preventDefault()
    const texto = mensaje.trim()
    if (!texto) {
      setErrorEnvio('Escribe tu respuesta.')
      return
    }

    setEnviando(true)
    setErrorEnvio('')
    try {
      const respuesta = await responderTicket(ticket.idTicket, texto)
      setRespuestas((actuales) => [...actuales, respuesta])
      setMensaje('')
      alResponder?.()
    } catch (err) {
      setErrorEnvio(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Dialog open={abierto} onClose={alCerrar} fullWidth maxWidth="sm">
      <DialogoTitulo alCerrar={alCerrar}>
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ alignItems: 'center', flexWrap: 'wrap' }}
        >
          <Typography sx={{ fontSize: '1.15rem', fontWeight: 700 }}>
            {ticket ? `#${ticket.idTicket} · ${ticket.asunto}` : 'Detalle del reporte'}
          </Typography>
          {ticket?.estado && <EstadoTicket estado={ticket.estado} />}
        </Stack>
      </DialogoTitulo>

      <DialogContent dividers>
        <Stack spacing={2}>
          <Typography
            variant="body2"
            sx={{ color: 'var(--color-texto-terciario)' }}
          >
            {ticket?.fechaCreacion
              ? `Creado el ${formatearFecha(ticket.fechaCreacion)}`
              : ''}
            {ticket?.fechaCierre
              ? ` · Cerrado el ${formatearFecha(ticket.fechaCierre)}`
              : ''}
          </Typography>

          {soloLectura && (
            <Alert severity="info">
              Este reporte ya está cerrado: solo se puede consultar.
            </Alert>
          )}

          <Typography variant="body1">{ticket?.descripcion}</Typography>

          <Divider sx={{ borderColor: 'var(--color-borde)' }} />

          <Typography variant="h3">Conversación</Typography>

          {respuestas.length === 0 ? (
            <Box
              sx={{
                p: 2,
                border: '1px dashed var(--color-borde)',
                borderRadius: 'var(--radio-md)',
              }}
            >
              <Typography
                variant="body2"
                sx={{ color: 'var(--color-texto-terciario)' }}
              >
                Todavía no hay respuestas para este reporte.
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1.5}>
              {respuestas.map((respuesta) => (
                <Box
                  key={respuesta.idRespuesta}
                  sx={{
                    p: 2,
                    border: '1px solid var(--color-borde)',
                    borderRadius: 'var(--radio-md)',
                    backgroundColor: 'var(--color-superficie-suave)',
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1.25}
                    sx={{ alignItems: 'center', mb: 1 }}
                  >
                    <AvatarUsuario
                      iniciales={respuesta.iniciales}
                      nombreUsuario={respuesta.autor}
                      tamano={28}
                    />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700 }}>
                        {respuesta.autor ?? 'Soporte'}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{ color: 'var(--color-texto-terciario)' }}
                      >
                        {respuesta.fechaCreacion
                          ? formatearFecha(respuesta.fechaCreacion)
                          : ''}
                      </Typography>
                    </Box>
                  </Stack>
                  <Typography variant="body1">{respuesta.mensaje}</Typography>
                </Box>
              ))}
            </Stack>
          )}
          {!soloLectura && (
            <Box component="form" noValidate onSubmit={enviarRespuesta} sx={{ mt: 2 }}>
              <TextField
                fullWidth
                multiline
                minRows={2}
                label="Responder al soporte"
                value={mensaje}
                onChange={(evento) => {
                  setMensaje(evento.target.value)
                  setErrorEnvio('')
                }}
                disabled={enviando}
                error={Boolean(errorEnvio)}
                helperText={errorEnvio}
              />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                <Button
                  type="submit"
                  variant="contained"
                  size="small"
                  disabled={enviando || !mensaje.trim()}
                >
                  {enviando ? 'Enviando…' : 'Responder'}
                </Button>
              </Box>
            </Box>
          )}
        </Stack>
      </DialogContent>

      {puedeModificar && (alEditar || alEliminar) && (
        <DialogActions>
          {alEditar && (
            <Button onClick={() => alEditar(ticket)}>Editar</Button>
          )}
          {alEliminar && (
            <Button color="error" onClick={() => alEliminar(ticket)}>
              Eliminar
            </Button>
          )}
        </DialogActions>
      )}
    </Dialog>
  )
}

export default DetalleTicket

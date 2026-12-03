import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  Pagination,
  Paper,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material'
import FormularioTicket from '../components/FormularioTicket.jsx'
import DetalleTicket from '../components/DetalleTicket.jsx'
import DialogoEditarTicket from '../components/DialogoEditarTicket.jsx'
import FiltrosTicketsCliente from '../components/FiltrosTicketsCliente.jsx'
import ItemTicket from '../components/ItemTicket.jsx'
import EncabezadoPagina from '../../../components/ui/EncabezadoPagina.jsx'
import Cargando from '../../../components/ui/Cargando.jsx'
import DialogoTitulo from '../../../components/ui/DialogoTitulo.jsx'
import { IconoMas, IconoPersonas } from '../../../components/ui/Iconos.jsx'
import useMisTickets from '../hooks/useMisTickets.js'
import { eliminarTicket } from '../api.js'

const estiloPapel = {
  p: 3,
  border: '1px solid var(--color-borde)',
  borderRadius: 'var(--radio-lg)',
  backgroundColor: 'var(--color-superficie)',
}

function MisTickets() {
  const {
    filtro,
    texto,
    pagina,
    tickets,
    paginacion,
    cargando,
    error,
    porPagina,
    setTexto,
    setPagina,
    cambiarFiltro,
    recargar,
  } = useMisTickets()
  const [formularioAbierto, setFormularioAbierto] = useState(false)
  const [seleccionado, setSeleccionado] = useState(null)
  const [editando, setEditando] = useState(null)
  const [borrando, setBorrando] = useState(null)
  const [eliminando, setEliminando] = useState(false)
  const [aviso, setAviso] = useState(null)

  const alCrear = (ticket) => {
    setFormularioAbierto(false)
    setAviso({
      severidad: 'success',
      texto: ticket?.idTicket
        ? `El reporte #${ticket.idTicket} se creó. Ya puedes seguirlo aquí.`
        : 'Tu reporte se creó correctamente.',
    })
    cambiarFiltro('')
    recargar()
  }

  const abrirEdicion = (ticket) => {
    setSeleccionado(null)
    setEditando(ticket)
  }

  const alGuardarEdicion = (actualizado) => {
    setEditando(null)
    setAviso({
      severidad: 'success',
      texto: `El reporte #${actualizado.idTicket} se actualizó.`,
    })
    recargar()
  }

  const confirmarBorrado = async () => {
    if (!borrando || eliminando) return

    setEliminando(true)
    try {
      await eliminarTicket(borrando.idTicket)
      setAviso({
        severidad: 'success',
        texto: `El reporte #${borrando.idTicket} se eliminó.`,
      })
      setBorrando(null)
      if (tickets.length === 1 && pagina > 1) setPagina(pagina - 1)
      else recargar()
    } catch (fallo) {
      setAviso({
        severidad: 'error',
        texto: fallo.message || 'No se pudo eliminar el reporte.',
      })
    } finally {
      setEliminando(false)
    }
  }

  const mensajeVacio =
    filtro === ''
      ? 'Aún no tienes reportes. Cuéntanos si algo no funciona o tienes una duda.'
      : 'No tienes reportes con ese estado.'
  const desde = paginacion.total === 0 ? 0 : (pagina - 1) * porPagina + 1
  const hasta = Math.min(pagina * porPagina, paginacion.total)

  return (
    <Stack spacing={3}>
      <EncabezadoPagina
        titulo="Soporte"
        descripcion="Reporta un problema y da seguimiento a tus solicitudes."
      >
        <Button
          variant="contained"
          startIcon={<IconoMas sx={{ fontSize: 16 }} />}
          onClick={() => setFormularioAbierto(true)}
        >
          Nuevo reporte
        </Button>
      </EncabezadoPagina>

      <Box>
        <Typography variant="h2" sx={{ mb: 1.5 }}>
          Mis reportes
        </Typography>
        <FiltrosTicketsCliente
          filtro={filtro}
          texto={texto}
          cargando={cargando}
          error={error}
          total={paginacion.total}
          onFiltro={cambiarFiltro}
          onTexto={setTexto}
        />
      </Box>

      <Paper elevation={0} sx={estiloPapel}>
        {cargando && <Cargando variante="lista" filas={4} />}

        {!cargando && error && (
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

        {!cargando && !error && tickets.length === 0 && (
          <Stack spacing={2} sx={{ alignItems: 'center', py: 4, textAlign: 'center' }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                backgroundColor: 'var(--color-superficie-suave)',
                color: 'var(--color-texto-secundario)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <IconoPersonas sx={{ fontSize: 22 }} />
            </Box>
            <Typography sx={{ maxWidth: 380, fontSize: '0.875rem', color: 'var(--color-texto-secundario)' }}>
              {mensajeVacio}
            </Typography>
            {filtro === '' ? (
              <Button
                variant="contained"
                startIcon={<IconoMas sx={{ fontSize: 16 }} />}
                onClick={() => setFormularioAbierto(true)}
              >
                Nuevo reporte
              </Button>
            ) : (
              <Button variant="outlined" onClick={() => cambiarFiltro('')}>
                Ver todos
              </Button>
            )}
          </Stack>
        )}

        {!cargando && !error && tickets.length > 0 && (
          <Stack spacing={1.5}>
            {tickets.map((ticket) => (
              <ItemTicket key={ticket.idTicket} ticket={ticket} onAbrir={setSeleccionado} />
            ))}
          </Stack>
        )}

        {!cargando && !error && paginacion.totalPaginas > 1 && (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1.5, mt: 2.5 }}
          >
            <Typography sx={{ fontSize: '0.8125rem', color: 'var(--color-texto-secundario)' }}>
              Mostrando {desde}–{hasta} de {paginacion.total}
            </Typography>
            <Pagination
              count={paginacion.totalPaginas}
              page={pagina}
              onChange={(_evento, nueva) => setPagina(nueva)}
              color="primary"
              size="small"
            />
          </Stack>
        )}
      </Paper>

      <Dialog
        open={formularioAbierto}
        onClose={() => setFormularioAbierto(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogoTitulo alCerrar={() => setFormularioAbierto(false)}>
          Nuevo reporte
        </DialogoTitulo>
        <DialogContent dividers>
          <FormularioTicket alCrear={alCrear} />
        </DialogContent>
      </Dialog>

      <DetalleTicket
        key={seleccionado?.idTicket}
        abierto={Boolean(seleccionado)}
        alCerrar={() => setSeleccionado(null)}
        ticket={seleccionado}
        alEditar={abrirEdicion}
        alEliminar={setBorrando}
        alResponder={recargar}
      />

      <DialogoEditarTicket
        key={editando?.idTicket}
        abierto={Boolean(editando)}
        ticket={editando}
        alCerrar={() => setEditando(null)}
        alGuardar={alGuardarEdicion}
      />

      <Dialog
        open={Boolean(borrando)}
        onClose={() => (eliminando ? null : setBorrando(null))}
        maxWidth="xs"
        fullWidth
      >
        <DialogoTitulo alCerrar={() => setBorrando(null)}>Eliminar reporte</DialogoTitulo>
        <DialogContent>
          <DialogContentText>
            ¿Seguro que quieres eliminar el reporte #{borrando?.idTicket}? Esta acción
            no se puede deshacer.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBorrando(null)} disabled={eliminando}>
            Cancelar
          </Button>
          <Button color="error" onClick={confirmarBorrado} disabled={eliminando}>
            {eliminando ? 'Eliminando…' : 'Eliminar'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(aviso)}
        autoHideDuration={4000}
        onClose={() => setAviso(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={aviso?.severidad ?? 'success'} onClose={() => setAviso(null)} variant="filled">
          {aviso?.texto}
        </Alert>
      </Snackbar>
    </Stack>
  )
}

export default MisTickets

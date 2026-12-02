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
  IconButton,
  Pagination,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import useBuzonComentarios from '../hooks/useBuzonComentarios.js'
import { formatearFecha } from '../../../utils/formato.js'
import { IconoPapelera } from '../../../components/ui/Iconos.jsx'
import DialogoTitulo from '../../../components/ui/DialogoTitulo.jsx'
import EncabezadoPagina from '../../../components/ui/EncabezadoPagina.jsx'
import Cargando from '../../../components/ui/Cargando.jsx'
import EstadoVacio from '../../../components/ui/EstadoVacio.jsx'
import { IconoPersonas } from '../../../components/ui/Iconos.jsx'

const ESTADOS = {
  PENDIENTE: 'Pendiente',
  ATENDIDO: 'Atendido',
  ARCHIVADO: 'Archivado',
}

function BuzonComentarios() {
  const {
    comentarios,
    paginacion,
    pagina,
    cargando,
    error,
    archivando,
    archivar,
    setPagina,
  } = useBuzonComentarios()
  const [seleccionado, setSeleccionado] = useState(null)
  const [porArchivar, setPorArchivar] = useState(null)

  const confirmarArchivar = async () => {
    if (await archivar(porArchivar.idComentario)) setPorArchivar(null)
  }

  return (
    <Stack spacing={3}>
      <EncabezadoPagina
        titulo="Buzón de comentarios"
        descripcion="Comentarios enviados desde la landing."
      />

      {error && <Alert severity="error">{error}</Alert>}

      {cargando ? (
        <Cargando variante="lista" filas={4} />
      ) : comentarios.length === 0 ? (
        <EstadoVacio
          Icono={IconoPersonas}
          titulo="Sin comentarios todavía"
          descripcion="Aquí aparecerán los comentarios que se envíen desde la landing."
        />
      ) : (
        <Stack spacing={1.5}>
          {comentarios.map((comentario) => (
            <Paper
              key={comentario.idComentario}
              elevation={0}
              sx={{
                p: 2,
                border: '1px solid var(--color-borde)',
                borderRadius: 'var(--radio-md)',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 2,
                  flexWrap: 'wrap',
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 700 }}>
                    {comentario.nombre}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: 'var(--color-texto-terciario)' }}
                  >
                    {comentario.correo}
                  </Typography>
                </Box>
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: 'center', flexWrap: 'wrap' }}
                >
                  <Chip
                    label={ESTADOS[comentario.estado] ?? comentario.estado}
                    size="small"
                    sx={{
                      backgroundColor: 'var(--color-superficie-suave)',
                      color: 'var(--color-texto-secundario)',
                      fontWeight: 700,
                    }}
                  />
                  <Typography
                    variant="body2"
                    sx={{ color: 'var(--color-texto-terciario)' }}
                  >
                    {formatearFecha(comentario.fechaCreacion)}
                  </Typography>
                </Stack>
              </Box>

              <Typography
                sx={{
                  mt: 1,
                  color: 'var(--color-texto-secundario)',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {comentario.comentario}
              </Typography>

              <Stack direction="row" spacing={1} sx={{ mt: 1, alignItems: 'center' }}>
                <Button size="small" onClick={() => setSeleccionado(comentario)}>
                  Ver completo
                </Button>
                <Tooltip title="Archivar comentario">
                  <IconButton
                    size="small"
                    onClick={() => setPorArchivar(comentario)}
                    aria-label={`Archivar comentario de ${comentario.nombre}`}
                    sx={{ color: 'var(--color-texto-terciario)' }}
                  >
                    <IconoPapelera />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}

      {paginacion && paginacion.totalPaginas > 1 && (
        <Pagination
          count={paginacion.totalPaginas}
          page={pagina}
          onChange={(_evento, valor) => setPagina(valor)}
          color="primary"
          sx={{ alignSelf: 'center' }}
        />
      )}

      <Dialog
        open={Boolean(seleccionado)}
        onClose={() => setSeleccionado(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogoTitulo alCerrar={() => setSeleccionado(null)}>
          {seleccionado?.nombre}
        </DialogoTitulo>
        <DialogContent>
          <Typography
            variant="body2"
            sx={{ color: 'var(--color-texto-terciario)' }}
          >
            {seleccionado?.correo} ·{' '}
            {seleccionado && formatearFecha(seleccionado.fechaCreacion)}
          </Typography>
          <Typography sx={{ mt: 2, whiteSpace: 'pre-wrap' }}>
            {seleccionado?.comentario}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSeleccionado(null)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(porArchivar)} onClose={() => setPorArchivar(null)}>
        <DialogoTitulo alCerrar={() => setPorArchivar(null)}>
          Archivar comentario
        </DialogoTitulo>
        <DialogContent>
          <DialogContentText>
            ¿Deseas archivar el comentario de {porArchivar?.nombre}? Dejará de
            mostrarse en el buzón, pero se conservará el registro.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPorArchivar(null)} disabled={archivando}>
            Cancelar
          </Button>
          <Button
            onClick={confirmarArchivar}
            color="error"
            variant="contained"
            disabled={archivando}
          >
            {archivando ? 'Archivando…' : 'Archivar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}

export default BuzonComentarios


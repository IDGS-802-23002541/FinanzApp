import { Suspense, lazy } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material'
import useInvitacionCartera from '../hooks/useInvitacionCartera.js'
import { formatearFecha } from '../../../utils/formato.js'
import EstadoVacio from '../../../components/ui/EstadoVacio.jsx'
import Cargando from '../../../components/ui/Cargando.jsx'
import { IconoCandado, IconoPersonas } from '../../../components/ui/Iconos.jsx'

const QRCode = lazy(() => import('react-qr-code'))

function InvitacionQR() {
  const { cartera, id } = useOutletContext()
  const esPropietario = cartera.rol === 'Propietario'
  const { datos, cargando, error, generando, generar } = useInvitacionCartera(
    id,
    esPropietario,
  )

  if (!esPropietario) {
    return (
      <EstadoVacio
        Icono={IconoCandado}
        titulo="Solo el propietario administra la invitación"
        descripcion="Pídele al propietario de la cartera que genere el código QR o la clave."
      />
    )
  }

  if (cargando) {
    return <Cargando variante="detalle" tarjetas={2} />
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>
  }

  const invitacion = datos?.invitacion
  const ingresos = datos?.ingresos ?? []

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        border: '1px solid var(--color-borde)',
        borderRadius: 'var(--radio-lg)',
        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
      }}
    >
      <Stack spacing={3}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              Invitación QR
            </Typography>
            <Typography sx={{ color: 'var(--color-texto-secundario)' }}>
              Comparte el QR o la clave de 8 caracteres.
            </Typography>
          </Box>
          <Button
            variant="contained"
            onClick={generar}
            disabled={generando || cartera.estatus !== 'Activa'}
          >
            {generando ? 'Generando…' : invitacion ? 'Generar nueva' : 'Generar invitación'}
          </Button>
        </Box>

        {invitacion ? (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'auto 1fr' },
              gap: 3,
              alignItems: 'center',
            }}
          >
            <Box
              sx={{
                p: 2,
                backgroundColor: 'var(--paleta-blanco)',
                borderRadius: 2,
                justifySelf: 'center',
              }}
            >
              <Suspense fallback={null}>
                <QRCode value={invitacion.qrContenido} size={180} />
              </Suspense>
            </Box>

            <Stack spacing={1}>
              <Typography sx={{ color: 'var(--color-texto-secundario)' }}>Clave</Typography>
              <Typography
                sx={{
                  fontFamily: 'monospace',
                  fontSize: '1.5rem',
                  fontWeight: 800,
                  letterSpacing: '0.2rem',
                }}
              >
                {invitacion.codigo}
              </Typography>
              <Typography sx={{ color: 'var(--color-texto-terciario)' }}>
                Vence: {formatearFecha(invitacion.fechaExpiracion)}
              </Typography>
              <Typography sx={{ color: 'var(--color-texto-terciario)' }}>
                Estado: {invitacion.estado}
              </Typography>
            </Stack>
          </Box>
        ) : (
          <EstadoVacio
            Icono={IconoPersonas}
            titulo="Aún no hay una invitación activa"
            descripcion="Genera una invitación para compartir la cartera con un QR o una clave de 8 caracteres."
          />
        )}

        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
            Bitácora de ingresos
          </Typography>
          {ingresos.length === 0 ? (
            <Typography sx={{ color: 'var(--color-texto-secundario)' }}>
              Todavía no se ha unido nadie.
            </Typography>
          ) : (
            <Stack spacing={1}>
              {ingresos.map((persona) => (
                <Box
                  key={persona.idUsuario}
                  sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}
                >
                  <Typography>{persona.nombre}</Typography>
                  <Typography sx={{ color: 'var(--color-texto-terciario)' }}>
                    {formatearFecha(persona.fechaUnion)}
                  </Typography>
                </Box>
              ))}
            </Stack>
          )}
        </Box>
      </Stack>
    </Paper>
  )
}

export default InvitacionQR

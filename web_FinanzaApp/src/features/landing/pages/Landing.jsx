import { useEffect, useState } from 'react'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  Stack,
  ThemeProvider,
  Typography,
} from '@mui/material'
import { Link as RouterLink, Navigate, useLocation } from 'react-router-dom'
import FormularioComentarios from '../components/FormularioComentarios.jsx'
import LandingHeader from '../components/LandingHeader.jsx'
import Hero from '../components/Hero.jsx'
import Revelar from '../components/Revelar.jsx'
import EncabezadoSeccion from '../components/EncabezadoSeccion.jsx'
import TarjetaLanding from '../components/TarjetaLanding.jsx'
import ListaBeneficios from '../components/ListaBeneficios.jsx'
import MockNavegador from '../components/MockNavegador.jsx'
import MockTelefono from '../components/MockTelefono.jsx'
import IlustracionEjemplo from '../components/IlustracionEjemplo.jsx'
import IconoAcordeon from '../components/IconoAcordeon.jsx'
import Logo from '../../../components/ui/Logo.jsx'
import { crearTemaClaro } from '../../../theme/temaMui.js'
import { useAuth } from '../../../hooks/useAuth.js'
import { PANEL_POR_ROL } from '../../../utils/constantes.js'
import {
  BENEFICIOS,
  BLANCO,
  BORDE_SOBRE_OSCURO,
  COMPARATIVA,
  DATOS,
  EJEMPLOS,
  PASOS,
  PETROLEO,
  POSTER_DEMO,
  PREGUNTAS,
  TEXTO_SOBRE_OSCURO,
  VIDEO_DEMO,
  contenedor,
} from '../constantes.js'

function Landing() {
  const { usuario } = useAuth()
  const { hash } = useLocation()
  // La landing es siempre clara: tema propio aunque la cuenta esté en oscuro.
  const [temaClaro] = useState(() => crearTemaClaro())

  // El navegador intenta saltar al ancla antes de que React pinte las secciones,
  // así que un enlace compartido como /#dudas se quedaría al inicio.
  useEffect(() => {
    if (!hash) return
    const seccion = document.getElementById(hash.slice(1))
    if (seccion) seccion.scrollIntoView({ behavior: 'instant', block: 'start' })
  }, [hash])

  // CA4: con sesión activa se va directo al inicio del rol.
  if (usuario) {
    return <Navigate to={PANEL_POR_ROL[usuario.rol] ?? '/'} replace />
  }

  return (
    <ThemeProvider theme={temaClaro}>
      <LandingHeader />
      <Box
        component="main"
        className="tema-claro"
        sx={{ backgroundColor: 'var(--color-fondo)', color: 'var(--color-texto)' }}
      >
        <Hero />
        <Box
          component="section"
          sx={{
            ...contenedor,
            py: { xs: 8, md: 10 },
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 2.5,
          }}
        >
          {BENEFICIOS.map(({ titulo, Icono, texto, detalle }, indice) => (
            <Revelar key={titulo} delay={indice * 90} sx={{ height: '100%' }}>
              <TarjetaLanding>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: 'var(--radio-md)',
                    backgroundColor: 'var(--color-seleccion)',
                    color: 'var(--color-seleccion-texto)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icono sx={{ fontSize: 22 }} />
                </Box>
                <Typography sx={{ mt: 2.5, fontWeight: 700, fontSize: '1.1rem' }}>
                  {titulo}
                </Typography>
                <Typography sx={{ mt: 1, color: 'var(--color-texto-secundario)' }}>
                  {texto}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    mt: 2,
                    pt: 1.5,
                    borderTop: '1px solid var(--color-borde)',
                    color: 'var(--color-seleccion-texto)',
                    fontWeight: 700,
                  }}
                >
                  {detalle}
                </Typography>
              </TarjetaLanding>
            </Revelar>
          ))}
        </Box>

        <Box
          component="section"
          id="producto"
          sx={{
            ...contenedor,
            py: { xs: 6, md: 9 },
            borderTop: '1px solid var(--color-borde)',
          }}
        >
          <EncabezadoSeccion
            etiqueta="Producto"
            titulo="Web y móvil, cada una para lo suyo"
            texto="Administra desde la computadora y registra gastos desde el celular."
          />

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
              gap: 2.5,
              mt: 4,
            }}
          >
            {COMPARATIVA.map((columna, indice) => (
              <Revelar key={columna.titulo} delay={indice * 120} sx={{ height: '100%' }}>
                <TarjetaLanding>
                  <Stack
                    direction="row"
                    sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2 }}
                  >
                    <Typography sx={{ fontWeight: 700, fontSize: '1.15rem' }}>
                      {columna.titulo}
                    </Typography>
                    <Chip
                      label={columna.etiqueta}
                      size="small"
                      sx={{
                        backgroundColor: 'var(--color-superficie-suave)',
                        color: 'var(--color-texto-secundario)',
                        fontWeight: 600,
                      }}
                    />
                  </Stack>
                  <ListaBeneficios items={columna.items} />
                  {indice === 0 ? <MockNavegador /> : <MockTelefono />}
                </TarjetaLanding>
              </Revelar>
            ))}
          </Box>
        </Box>

        <Box
          component="section"
          sx={{
            backgroundColor: PETROLEO,
            color: BLANCO,
            borderBottom: `1px solid ${BORDE_SOBRE_OSCURO}`,
          }}
        >
          <Box
            sx={{
              ...contenedor,
              py: { xs: 5, md: 6 },
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
              gap: { xs: 0, sm: 3 },
            }}
          >
            {DATOS.map((dato, indice) => (
              <Revelar key={dato.texto} delay={indice * 90}>
                <Box
                  sx={{
                    py: { xs: 2.5, sm: 0 },
                    textAlign: { xs: 'center', sm: 'left' },
                    borderTop: {
                      xs: indice === 0 ? 'none' : `1px solid ${BORDE_SOBRE_OSCURO}`,
                      sm: 'none',
                    },
                    pl: { sm: indice === 0 ? 0 : 3 },
                    borderLeft: {
                      sm: indice === 0 ? 'none' : `1px solid ${BORDE_SOBRE_OSCURO}`,
                    },
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: { xs: '2rem', md: '2.75rem' },
                      fontWeight: 800,
                      lineHeight: 1,
                      letterSpacing: '-0.03em',
                      color: 'var(--color-acento)',
                    }}
                  >
                    {dato.valor}
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 1, color: TEXTO_SOBRE_OSCURO }}>
                    {dato.texto}
                  </Typography>
                </Box>
              </Revelar>
            ))}
          </Box>
        </Box>

        <Box
          component="section"
          sx={{ backgroundColor: PETROLEO, color: BLANCO }}
        >
          <Box sx={{ ...contenedor, py: { xs: 8, md: 10 } }}>
            <EncabezadoSeccion
              etiqueta="Empezar"
              titulo="Así de fácil es empezar"
              texto="Tres pasos y tu cartera queda lista."
              oscuro
            />
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                gap: 2.5,
                mt: 4,
              }}
            >
              {PASOS.map((paso, indice) => (
                <Revelar key={paso.numero} delay={indice * 90} sx={{ height: '100%' }}>
                  <TarjetaLanding
                    sx={{
                      backgroundColor: BLANCO,
                      color: PETROLEO,
                      borderColor: 'transparent',
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '2rem',
                        fontWeight: 800,
                        lineHeight: 1,
                        color: 'var(--paleta-terracota)',
                      }}
                    >
                      {paso.numero}
                    </Typography>
                    <Typography sx={{ mt: 2, fontWeight: 700 }}>{paso.titulo}</Typography>
                    <Typography sx={{ mt: 1, color: 'var(--color-texto-secundario)' }}>
                      {paso.texto}
                    </Typography>
                  </TarjetaLanding>
                </Revelar>
              ))}
            </Box>
          </Box>
        </Box>

        <Box
          component="section"
          id="demostracion"
          sx={{
            ...contenedor,
            py: { xs: 6, md: 9 },
            borderTop: '1px solid var(--color-borde)',
          }}
        >
          <EncabezadoSeccion
            etiqueta="En la práctica"
            titulo="Así se siente tener tus cuentas en orden"
            texto="Planea, registra y comparte tus gastos sin perder el control."
          />
          <Revelar distancia={32} sx={{ mt: 4 }}>
            <Box
              sx={{
                p: { xs: 1, sm: 1.5 },
                backgroundColor: 'var(--color-superficie)',
                border: '1px solid var(--color-borde)',
                borderRadius: 'var(--radio-lg)',
              }}
            >
              <Box
                component="video"
                controls
                muted
                loop
                playsInline
                preload="metadata"
                poster={POSTER_DEMO}
                src={VIDEO_DEMO}
                aria-label="Video de cómo funciona FinanzApp"
                sx={{
                  display: 'block',
                  width: '100%',
                  aspectRatio: '16 / 9',
                  objectFit: 'cover',
                  borderRadius: 'var(--radio-sm)',
                }}
              />
            </Box>
          </Revelar>
          <Typography
            variant="caption"
            sx={{ display: 'block', mt: 1.5, color: 'var(--color-texto-secundario)' }}
          >
            Video: Tima Miroshnichenko / Pexels
          </Typography>
        </Box>

        <Box
          component="section"
          id="ejemplos"
          sx={{
            ...contenedor,
            py: { xs: 6, md: 9 },
            borderTop: '1px solid var(--color-borde)',
          }}
        >
          <EncabezadoSeccion
            etiqueta="Carteras"
            titulo="Una cartera para cada plan"
            texto="Elige el tipo de cartera según lo que quieras organizar."
          />
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: 2.5,
              mt: 4,
            }}
          >
            {EJEMPLOS.map(({ titulo, ilustracion, descripcion, ejemplos }, indice) => (
              <Revelar key={titulo} delay={indice * 90} sx={{ height: '100%' }}>
                <TarjetaLanding>
                  <Box
                    sx={{
                      borderRadius: 'var(--radio-md)',
                      backgroundColor: 'var(--color-superficie-suave)',
                      p: 1,
                    }}
                  >
                    <IlustracionEjemplo tipo={ilustracion} />
                  </Box>
                  <Typography sx={{ mt: 2, fontWeight: 700 }}>{titulo}</Typography>
                  <Typography sx={{ mt: 1, color: 'var(--color-texto-secundario)' }}>
                    {descripcion}
                  </Typography>
                  <Stack spacing={0.75} sx={{ mt: 2 }}>
                    {ejemplos.map((ejemplo) => (
                      <Typography
                        key={ejemplo}
                        variant="body2"
                        sx={{ color: 'var(--color-texto-secundario)' }}
                      >
                        · {ejemplo}
                      </Typography>
                    ))}
                  </Stack>
                </TarjetaLanding>
              </Revelar>
            ))}
          </Box>
        </Box>

        <Box
          component="section"
          id="dudas"
          sx={{
            ...contenedor,
            py: { xs: 6, md: 9 },
            borderTop: '1px solid var(--color-borde)',
          }}
        >
          <EncabezadoSeccion
            etiqueta="Dudas"
            titulo="Preguntas frecuentes"
            texto="Lo que más nos preguntan antes de empezar."
          />
          <Stack spacing={1.5} sx={{ mt: 4 }}>
            {PREGUNTAS.map((item) => (
              <Accordion
                key={item.pregunta}
                elevation={0}
                disableGutters
                sx={{
                  border: '1px solid var(--color-borde)',
                  borderRadius: 'var(--radio-md) !important',
                  backgroundColor: 'var(--color-superficie)',
                  '&::before': { display: 'none' },
                }}
              >
                <AccordionSummary expandIcon={<IconoAcordeon />}>
                  <Typography sx={{ fontWeight: 600 }}>{item.pregunta}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography sx={{ color: 'var(--color-texto-secundario)' }}>
                    {item.respuesta}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Stack>
        </Box>

        <Box
          component="section"
          id="contacto"
          sx={{
            ...contenedor,
            py: { xs: 6, md: 9 },
            borderTop: '1px solid var(--color-borde)',
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '0.9fr 1.1fr' },
              gap: { xs: 4, md: 6 },
              alignItems: 'start',
            }}
          >
            <Revelar>
              <EncabezadoSeccion
                etiqueta="Contacto"
                titulo="¿Tienes una idea o una duda?"
                texto="Escríbenos. Leemos todos los comentarios para mejorar FinanzApp."
              />
              <ListaBeneficios
                items={[
                  'No necesitas crear una cuenta',
                  'Tu correo solo se usa para responderte',
                  'Nos ayuda a priorizar nuevas funciones',
                ]}
              />
            </Revelar>
            <Revelar delay={120}>
              <FormularioComentarios />
            </Revelar>
          </Box>
        </Box>

        <Box component="section" sx={{ ...contenedor, pb: { xs: 8, md: 10 } }}>
          <Box
            sx={{
              p: { xs: 3, md: 5 },
              backgroundColor: PETROLEO,
              color: BLANCO,
              border: `1px solid ${BORDE_SOBRE_OSCURO}`,
              borderRadius: 'var(--radio-lg)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 3,
              flexWrap: 'wrap',
            }}
          >
            <Box>
              <Typography
                component="h2"
                sx={{
                  fontSize: { xs: '1.5rem', md: '2rem' },
                  fontWeight: 800,
                  lineHeight: 1.15,
                  letterSpacing: '-0.02em',
                }}
              >
                Empieza a organizar tus cuentas hoy
              </Typography>
              <Typography sx={{ mt: 1, color: TEXTO_SOBRE_OSCURO }}>
                Crear tu primera cartera toma menos de un minuto.
              </Typography>
            </Box>
            <Button
              component={RouterLink}
              to="/registro"
              sx={{
                backgroundColor: BLANCO,
                color: PETROLEO,
                fontWeight: 700,
                '&:hover': { backgroundColor: 'var(--color-acento)' },
              }}
            >
              Crear cuenta gratis
            </Button>
          </Box>
        </Box>

        <Box
          component="footer"
          sx={{ backgroundColor: PETROLEO, color: BLANCO }}
        >
          <Box
            sx={{
              ...contenedor,
              py: 4,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 2,
              flexWrap: 'wrap',
            }}
          >
            <Logo variante="blanco" alto={26} conTexto />
            <Typography variant="body2" sx={{ color: TEXTO_SOBRE_OSCURO }}>
              Hecho para que las cuentas no se vuelvan un problema.
            </Typography>
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  )
}

export default Landing

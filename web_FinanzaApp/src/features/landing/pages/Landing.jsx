import { useEffect, useState } from 'react'
import { Box, ThemeProvider } from '@mui/material'
import { Navigate, useLocation } from 'react-router-dom'
import LandingHeader from '../components/LandingHeader.jsx'
import Hero from '../components/Hero.jsx'
import Beneficios from '../components/Beneficios.jsx'
import Producto from '../components/Producto.jsx'
import Datos from '../components/Datos.jsx'
import Pasos from '../components/Pasos.jsx'
import Demostracion from '../components/Demostracion.jsx'
import Ejemplos from '../components/Ejemplos.jsx'
import Preguntas from '../components/Preguntas.jsx'
import Contacto from '../components/Contacto.jsx'
import Cierre from '../components/Cierre.jsx'
import FooterLanding from '../components/FooterLanding.jsx'
import { crearTemaClaro } from '../../../theme/temaMui.js'
import { useAuth } from '../../../hooks/useAuth.js'
import { PANEL_POR_ROL } from '../../../utils/constantes.js'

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
        <Beneficios />
        <Producto />
        <Datos />
        <Pasos />
        <Demostracion />
        <Ejemplos />
        <Preguntas />
        <Contacto />
        <Cierre />
        <FooterLanding />
      </Box>
    </ThemeProvider>
  )
}

export default Landing

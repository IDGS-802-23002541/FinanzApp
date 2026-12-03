import { lazy } from 'react'

export const Landing = lazy(() => import('../features/landing/pages/Landing.jsx'))
export const Login = lazy(() => import('../features/auth/pages/Login.jsx'))
export const Registro = lazy(() => import('../features/auth/pages/Registro.jsx'))
export const RecuperarContrasena = lazy(
  () => import('../features/auth/pages/RecuperarContrasena.jsx'),
)
export const ReactivarCuenta = lazy(
  () => import('../features/auth/pages/ReactivarCuenta.jsx'),
)
export const CambioObligatorio = lazy(
  () => import('../features/auth/pages/CambioObligatorio.jsx'),
)
export const ListaCarteras = lazy(
  () => import('../features/carteras/pages/ListaCarteras.jsx'),
)
export const DetalleCartera = lazy(
  () => import('../features/carteras/pages/DetalleCartera.jsx'),
)
export const ResumenCartera = lazy(
  () => import('../features/carteras/pages/ResumenCartera.jsx'),
)
export const InvitacionCartera = lazy(
  () => import('../features/invitaciones/pages/InvitacionCartera.jsx'),
)
export const CierreBalance = lazy(
  () => import('../features/balance/pages/CierreBalance.jsx'),
)
export const ColaboradoresCartera = lazy(
  () => import('../features/colaboradores/pages/ColaboradoresCartera.jsx'),
)
export const TransaccionesCartera = lazy(
  () => import('../features/transacciones/pages/TransaccionesCartera.jsx'),
)
export const Reportes = lazy(() => import('../features/reportes/pages/Reportes.jsx'))
export const PagosCartera = lazy(
  () => import('../features/pagos-recurrentes/pages/PagosCartera.jsx'),
)
export const Ajustes = lazy(() => import('../features/ajustes/pages/Ajustes.jsx'))
export const Soporte = lazy(() => import('../features/soporte/pages/MisTickets.jsx'))
export const InicioAdmin = lazy(() => import('../features/admin/pages/Inicio.jsx'))
export const Trabajadores = lazy(() => import('../features/admin/pages/Trabajadores.jsx'))
export const TicketsAdmin = lazy(() => import('../features/admin/pages/Tickets.jsx'))
export const BuzonComentarios = lazy(
  () => import('../features/admin/pages/BuzonComentarios.jsx'),
)
export const Monitoreo = lazy(() => import('../features/admin/pages/Monitoreo.jsx'))
export const PanelLayout = lazy(() => import('../layouts/PanelLayout.jsx'))
export const PaginaNoEncontrada = lazy(() => import('../pages/PaginaNoEncontrada.jsx'))

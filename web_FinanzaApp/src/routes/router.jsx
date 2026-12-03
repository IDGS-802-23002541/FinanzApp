import { Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import PublicLayout from '../layouts/PublicLayout.jsx'
import ProtectedRoute from '../routes/ProtectedRoute.jsx'
import RoleRoute from '../routes/RoleRoute.jsx'
import Cargando from '../components/ui/Cargando.jsx'
import { ROLES } from '../utils/constantes.js'
import {
  Ajustes,
  BuzonComentarios,
  CambioObligatorio,
  CierreBalance,
  Contribuyentes,
  DetalleCartera,
  DetalleResumen,
  InicioAdmin,
  InvitacionQR,
  Landing,
  ListaCarteras,
  Login,
  Monitoreo,
  PaginaNoEncontrada,
  PagosCartera,
  PanelLayout,
  ReactivarCuenta,
  RecuperarContrasena,
  Registro,
  Reportes,
  Soporte,
  TicketsAdmin,
  Trabajadores,
  TransaccionesCartera,
} from './paginas.jsx'

function conSuspenso(elemento) {
  return (
    <Suspense fallback={<Cargando variante="detalle" tarjetas={3} />}>
      {elemento}
    </Suspense>
  )
}

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: conSuspenso(<Landing />) },
      { path: '/login', element: conSuspenso(<Login />) },
      { path: '/registro', element: conSuspenso(<Registro />) },
      { path: '/recuperar', element: conSuspenso(<RecuperarContrasena />) },
      { path: '/reactivar', element: conSuspenso(<ReactivarCuenta />) },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      { path: '/cambiar-contrasenia', element: conSuspenso(<CambioObligatorio />) },
      {
        element: conSuspenso(<PanelLayout />),
        children: [
          {
            element: <RoleRoute roles={[ROLES.CLIENTE]} />,
            children: [
              { path: '/carteras', element: conSuspenso(<ListaCarteras />) },
              {
                path: '/carteras/:id',
                element: conSuspenso(<DetalleCartera />),
                children: [
                  { index: true, element: <Navigate to="resumen" replace /> },
                  { path: 'resumen', element: conSuspenso(<DetalleResumen />) },
                  { path: 'transacciones', element: conSuspenso(<TransaccionesCartera />) },
                  { path: 'contribuyentes', element: conSuspenso(<Contribuyentes />) },
                  { path: 'pagos', element: conSuspenso(<PagosCartera />) },
                  { path: 'invitacion', element: conSuspenso(<InvitacionQR />) },
                  { path: 'cierre', element: conSuspenso(<CierreBalance />) },
                ],
              },
              { path: '/reportes', element: conSuspenso(<Reportes />) },
              { path: '/soporte', element: conSuspenso(<Soporte />) },
            ],
          },
          {
            element: <RoleRoute roles={[ROLES.ADMIN, ROLES.TRABAJADOR]} />,
            children: [
              {
                element: <RoleRoute roles={[ROLES.ADMIN]} />,
                children: [
                  { path: '/admin', element: conSuspenso(<InicioAdmin />) },
                  { path: '/admin/trabajadores', element: conSuspenso(<Trabajadores />) },
                  { path: '/admin/monitoreo', element: conSuspenso(<Monitoreo />) },
                ],
              },
              { path: '/admin/tickets', element: conSuspenso(<TicketsAdmin />) },
              { path: '/admin/comentarios', element: conSuspenso(<BuzonComentarios />) },
            ],
          },
          { path: '/ajustes', element: conSuspenso(<Ajustes />) },
        ],
      },
    ],
  },
  { path: '*', element: conSuspenso(<PaginaNoEncontrada />) },
])

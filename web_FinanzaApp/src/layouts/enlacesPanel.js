import { ROLES } from '../utils/constantes.js'

export const ENLACES_POR_ROL = {
  [ROLES.ADMIN]: [
    { ruta: '/admin', texto: 'Inicio', grupo: 'Principal', exacto: true },
    { ruta: '/admin/trabajadores', texto: 'Trabajadores', grupo: 'Principal' },
    { ruta: '/admin/comentarios', texto: 'Buzón', grupo: 'Principal' },
    { ruta: '/admin/tickets', texto: 'Tickets', grupo: 'Principal' },
    { ruta: '/admin/monitoreo', texto: 'Monitoreo', grupo: 'Principal' },
    { ruta: '/ajustes', texto: 'Ajustes', grupo: 'Cuenta' },
  ],
  [ROLES.TRABAJADOR]: [
    { ruta: '/admin/tickets', texto: 'Tickets', grupo: 'Principal' },
    { ruta: '/admin/comentarios', texto: 'Buzón', grupo: 'Principal' },
    { ruta: '/ajustes', texto: 'Ajustes', grupo: 'Cuenta' },
  ],
  [ROLES.CLIENTE]: [
    { ruta: '/carteras', texto: 'Carteras', grupo: 'Principal' },
    { ruta: '/reportes', texto: 'Reportes', grupo: 'Principal' },
    { ruta: '/soporte', texto: 'Soporte', grupo: 'Principal' },
    { ruta: '/ajustes', texto: 'Ajustes', grupo: 'Cuenta' },
  ],
}

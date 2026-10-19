export const APP_ROUTES = {
  auth: {
    login: '/login',
    recuperarContrasena: '/recuperar-contrasena',
    restablecerContrasena: '/restablecer-contrasena',
  },
  cliente: {
    root: '/',
    misTurnos: '/mis-turnos',
    perfil: '/perfil',
  },
  admin: {
    root: '/admin',
    turnosFijos: '/admin/fijos',
    horarios: '/admin/horarios',
    clientes: '/admin/clientes',
    servicios: '/admin/servicios',
  },
} as const;
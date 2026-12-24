interface OpcionesPaginacion {
  limit?: number;
  offset?: number;
}

export const API_ROUTES = {
  perfiles: {
    miPerfil: '/perfiles/mi-perfil',
    clientes: (idPeluqueria: string, opciones: OpcionesPaginacion & { busqueda?: string } = {}) => {
      const params = new URLSearchParams({ idPeluqueria });
      if (opciones.limit !== undefined) params.set('limit', String(opciones.limit));
      if (opciones.offset !== undefined) params.set('offset', String(opciones.offset));
      if (opciones.busqueda) params.set('busqueda', opciones.busqueda);
      return `/perfiles/clientes?${params.toString()}`;
    },
  },

  turnos: {
    base: '/turnos',
    misTurnos: '/turnos/mis-turnos',
    admin: (fecha: string) => `/turnos/admin?fecha=${fecha}`,
    cancelar: (idTurno: string) => `/turnos/${idTurno}/cancelar`,
    marcarFalto: (idTurno: string) => `/turnos/${idTurno}/falto`,
  },

  turnosFijos: {
    base: '/turnos-fijos',
    listar: (idPeluqueria: string) => `/turnos-fijos?idPeluqueria=${idPeluqueria}`,
    darDeBaja: (idTurnoFijo: string) => `/turnos-fijos/${idTurnoFijo}/baja`,
    generarProximos: '/turnos-fijos/generar-proximos',
    horariosOcupados: (idPeluqueria: string, diaSemana: number) =>
      `/turnos-fijos/horarios-ocupados?idPeluqueria=${idPeluqueria}&diaSemana=${diaSemana}`,
  },

  disponibilidad: {
    base: (idPeluqueria: string, fecha: string) =>
      `/disponibilidad?idPeluqueria=${idPeluqueria}&fecha=${fecha}`,
  },

  horarios: {
    dia: (idPeluqueria: string, diaSemana: number) =>
      `/horarios/dia?idPeluqueria=${idPeluqueria}&diaSemana=${diaSemana}`,
    agregarFranja: '/horarios/dia',
    eliminarFranja: (idFranja: string) => `/horarios/dia/${idFranja}`,
    bloqueo: '/horarios/bloqueo',
    listarBloqueos: (idPeluqueria: string, opciones: OpcionesPaginacion = {}) => {
      const params = new URLSearchParams({ idPeluqueria });
      if (opciones.limit !== undefined) params.set('limit', String(opciones.limit));
      if (opciones.offset !== undefined) params.set('offset', String(opciones.offset));
      return `/horarios/bloqueo?${params.toString()}`;
    },
    eliminarBloqueo: (idBloqueo: string) => `/horarios/bloqueo/${idBloqueo}`,
  },

  servicios: {
    base: '/servicios',
    activos: (idPeluqueria: string) => `/servicios?idPeluqueria=${idPeluqueria}`,
    admin: '/servicios/admin',
    orden: '/servicios/orden',
    porId: (idServicio: string) => `/servicios/${idServicio}`,
  },

  notificaciones: {
    suscribir: '/notificaciones/suscribir',
  },

  avisos: {
    base: '/avisos',
    leidos: '/avisos/leidos',
  },
} as const;
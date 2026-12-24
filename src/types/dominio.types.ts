export type RolUsuario = 'cliente' | 'admin' | 'superadmin';

export interface Peluqueria {
  id: string;
  nombre: string;
  duracion_turno_minutos: number;
  direccion: string | null;
  telefono_contacto: string | null;
  instagram: string | null;
  bio_peluquero: string | null;
}
// Mensaje que se muestra al entrar a la app (ej: "el peluquero canceló tu turno").
export interface Aviso {
  id: string;
  mensaje: string;
}

export type EstadoTurno = 'confirmado' | 'cancelado' | 'completado' | 'falto';
export type CreadoPor = 'cliente' | 'admin';

export interface Perfil {
  id: string;
  id_peluqueria: string | null;
  nombre_completo: string | null;
  telefono: string | null;
  foto_url: string | null;
  rol: RolUsuario;
  creado_en: string;
}

export interface Turno {
  id: string;
  id_peluqueria: string;
  id_cliente: string | null;
  nombre_cliente: string;
  telefono_cliente: string | null;
  fecha: string;
  hora: string;
  precio: number;
  id_servicio: string | null;
  nombre_servicio: string | null;
  estado: EstadoTurno;
  creado_por: CreadoPor;
  id_turno_fijo: string | null;
  se_aplico_recargo_cancelacion: boolean;
  creado_en: string;
}

export interface Servicio {
  id: string;
  id_peluqueria: string;
  nombre: string;
  precio: number;
  activo: boolean;
  orden: number;
  creado_en: string;
}

export interface TurnoFijo {
  id: string;
  id_peluqueria: string;
  id_cliente: string | null;
  nombre_cliente: string | null;
  telefono_cliente: string | null;
  dia_semana: number;
  hora: string;
  frecuencia_dias: number;
  activo: boolean;
  fecha_inicio: string;
  creado_en: string;
}

export interface SlotDisponible {
  hora: string;
  disponible: boolean;
}

export interface AvisoOrdenLlegada {
  horaInicio: string;
  horaFin: string;
}

export interface RespuestaDisponibilidad {
  slots: SlotDisponible[];
  avisoOrdenLlegada: AvisoOrdenLlegada | null;
}

export interface ClienteConRanking {
  perfil: Perfil;
  cantidadTurnos: number;
}

export interface HorarioAtencion {
  id: string;
  id_peluqueria: string;
  dia_semana: number;
  hora_inicio: string;
  hora_fin: string;
}

export interface HorarioBloqueado {
  id: string;
  id_peluqueria: string;
  fecha: string;
  hora_inicio: string | null;
  hora_fin: string | null;
  motivo: string | null;
  tipo: 'bloqueado' | 'orden_llegada';
}

export interface ClienteAdmin {
  id: string;
  nombre: string;
  telefono: string | null;
  esFijo: boolean;
  cantidadTurnos: number;
}

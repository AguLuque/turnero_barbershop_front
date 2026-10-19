import { apiFetch } from './api';
import { API_ROUTES } from '../config/api.routes';
import type { Servicio } from '../types/dominio.types';
import { obtenerIdPeluqueriaActual } from './peluqueriaActual.servicio';

export interface DatosServicio {
  nombre?: string;
  precio?: number;
  activo?: boolean;
  orden?: number;
}

export const serviciosServicio = {
  // Solo los activos: es lo que ve el cliente al reservar.
  async listarActivos(): Promise<Servicio[]> {
    const idPeluqueria = await obtenerIdPeluqueriaActual();
    const { servicios } = await apiFetch<{ servicios: Servicio[] }>(API_ROUTES.servicios.activos(idPeluqueria), {
      requiereAuth: false,
    });
    return servicios;
  },

  async listarParaAdmin(): Promise<Servicio[]> {
    const { servicios } = await apiFetch<{ servicios: Servicio[] }>(API_ROUTES.servicios.admin);
    return servicios;
  },

  async crear(datos: DatosServicio & { nombre: string; precio: number }): Promise<Servicio> {
    const { servicio } = await apiFetch<{ servicio: Servicio }>(API_ROUTES.servicios.base, {
      metodo: 'POST',
      cuerpo: datos,
    });
    return servicio;
  },

  async actualizar(idServicio: string, datos: DatosServicio): Promise<Servicio> {
    const { servicio } = await apiFetch<{ servicio: Servicio }>(API_ROUTES.servicios.porId(idServicio), {
      metodo: 'PATCH',
      cuerpo: datos,
    });
    return servicio;
  },

  // Guarda el orden completo: ids de todos los servicios en la posicion deseada.
  async reordenar(idsEnOrden: string[]): Promise<Servicio[]> {
    const { servicios } = await apiFetch<{ servicios: Servicio[] }>(API_ROUTES.servicios.orden, {
      metodo: 'PATCH',
      cuerpo: { ids: idsEnOrden },
    });
    return servicios;
  },

  async eliminar(idServicio: string): Promise<void> {
    await apiFetch<{ eliminado: boolean }>(API_ROUTES.servicios.porId(idServicio), { metodo: 'DELETE' });
  },
};

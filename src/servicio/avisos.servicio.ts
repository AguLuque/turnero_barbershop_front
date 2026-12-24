import { apiFetch } from './api';
import { API_ROUTES } from '../config/api.routes';
import type { Aviso } from '../types/dominio.types';

export const avisosServicio = {
  async listarPendientes(): Promise<Aviso[]> {
    const { avisos } = await apiFetch<{ avisos: Aviso[] }>(API_ROUTES.avisos.base);
    return avisos;
  },

  async marcarLeidos(ids: string[]): Promise<void> {
    await apiFetch(API_ROUTES.avisos.leidos, { metodo: 'POST', cuerpo: { ids } });
  },
};

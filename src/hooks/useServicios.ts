import { useEffect, useState, useCallback, useRef } from 'react';
import { serviciosServicio } from '../servicio/servicios.servicio';
import type { Servicio } from '../types/dominio.types';

// paraAdmin = true incluye los servicios desactivados (panel de gestion).
export function useServicios(paraAdmin: boolean = false) {
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const idPeticionRef = useRef(0);

  const recargar = useCallback(async () => {
    const idPeticion = ++idPeticionRef.current;
    setCargando(true);
    setError(null);
    try {
      const resultado = paraAdmin
        ? await serviciosServicio.listarParaAdmin()
        : await serviciosServicio.listarActivos();
      if (idPeticionRef.current !== idPeticion) return;
      setServicios(resultado);
    } catch (err) {
      if (idPeticionRef.current !== idPeticion) return;
      setError(err instanceof Error ? err.message : 'Error al cargar los servicios');
    } finally {
      if (idPeticionRef.current === idPeticion) setCargando(false);
    }
  }, [paraAdmin]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  // Permite reflejar un cambio al instante (ej. reordenar) antes de que responda el servidor.
  const reemplazarServicios = useCallback((nuevos: Servicio[]) => {
    idPeticionRef.current++; // descarta cualquier carga en curso que traeria el orden viejo
    setServicios(nuevos);
    setCargando(false);
  }, []);

  return { servicios, cargando, error, recargar, reemplazarServicios };
}

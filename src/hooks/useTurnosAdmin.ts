import { useEffect, useState, useCallback, useRef } from 'react';
import { turnosServicio } from '../servicio/turnos.servicio';
import type { Turno } from '../types/dominio.types';

export function useTurnosAdmin(fecha: string) {
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const idPeticionRef = useRef(0);

  const recargar = useCallback(async () => {
    const idPeticion = ++idPeticionRef.current;
    setCargando(true);
    setError(null);
    try {
      const resultado = await turnosServicio.adminListarPorFecha(fecha);
      if (idPeticionRef.current !== idPeticion) return;
      setTurnos(resultado);
    } catch (err) {
      if (idPeticionRef.current !== idPeticion) return;
      setError(err instanceof Error ? err.message : 'Error al cargar los turnos');
    } finally {
      if (idPeticionRef.current === idPeticion) setCargando(false);
    }
  }, [fecha]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { turnos, cargando, error, recargar };
}

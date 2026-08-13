import { useEffect, useState, useCallback, useRef } from 'react';
import { horariosServicio } from '../servicio/horarios.servicio';
import type { HorarioAtencion } from '../types/dominio.types';

export function useHorarios(diaSemana: number) {
  const [franjas, setFranjas] = useState<HorarioAtencion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const idPeticionRef = useRef(0);

  const recargar = useCallback(async () => {
    const idPeticion = ++idPeticionRef.current;
    setCargando(true);
    setError(null);
    try {
      const resultado = await horariosServicio.listarFranjasDelDia(diaSemana);
      if (idPeticionRef.current !== idPeticion) return;
      setFranjas(resultado);
    } catch (err) {
      if (idPeticionRef.current !== idPeticion) return;
      setError(err instanceof Error ? err.message : 'Error al cargar los horarios');
    } finally {
      if (idPeticionRef.current === idPeticion) setCargando(false);
    }
  }, [diaSemana]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { franjas, cargando, error, recargar };
}

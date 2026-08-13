import { useEffect, useState, useCallback, useRef } from 'react';
import { turnosServicio } from '../servicio/turnos.servicio';
import type { AvisoOrdenLlegada, SlotDisponible } from '../types/dominio.types';

export function useDisponibilidad(fecha: string) {
  const [slots, setSlots] = useState<SlotDisponible[]>([]);
  const [avisoOrdenLlegada, setAvisoOrdenLlegada] = useState<AvisoOrdenLlegada | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const idPeticionRef = useRef(0);

  const recargar = useCallback(async () => {
    const idPeticion = ++idPeticionRef.current;
    setCargando(true);
    setError(null);
    try {
      const resultado = await turnosServicio.obtenerDisponibilidad(fecha);
      if (idPeticionRef.current !== idPeticion) return;
      setSlots(resultado.slots);
      setAvisoOrdenLlegada(resultado.avisoOrdenLlegada);
    } catch (err) {
      if (idPeticionRef.current !== idPeticion) return;
      setError(err instanceof Error ? err.message : 'Error al cargar disponibilidad');
    } finally {
      if (idPeticionRef.current === idPeticion) setCargando(false);
    }
  }, [fecha]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { slots, avisoOrdenLlegada, cargando, error, recargar };
}

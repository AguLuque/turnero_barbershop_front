import { useEffect, useState, useCallback } from 'react';
import { turnosServicio } from '../servicio/turnos.servicio';
import type { Turno } from '../types/dominio.types';

export function useTurnos() {
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const resultado = await turnosServicio.listarMisTurnos();
      setTurnos(resultado);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar tus turnos');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  // Muestra el turno como cancelado al instante y lo confirma con la respuesta
  // del servidor; si falla, lo vuelve a su estado anterior.
  async function cancelarTurno(idTurno: string) {
    const anterior = turnos.find((t) => t.id === idTurno);
    const reemplazar = (turno: Turno) =>
      setTurnos((actuales) => actuales.map((t) => (t.id === turno.id ? turno : t)));

    if (anterior) reemplazar({ ...anterior, estado: 'cancelado' });
    try {
      reemplazar(await turnosServicio.cancelar(idTurno));
    } catch (err) {
      if (anterior) reemplazar(anterior);
      throw err;
    }
  }

  return { turnos, cargando, error, recargar, cancelarTurno };
}
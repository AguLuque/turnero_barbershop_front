import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { avisosServicio } from '../../servicio/avisos.servicio';

const DURACION_AVISO_MS = 10_000;

// No dibuja nada: al entrar a la app (y al volver a ella desde segundo plano)
// muestra, como mensaje suave, los avisos que el usuario no recibio por
// notificacion push (ej: "el peluquero canceló tu turno") y los marca como leidos.
export function AvisosPendientes() {
  const idsYaMostrados = useRef(new Set<string>());
  const consultando = useRef(false);

  useEffect(() => {
    async function mostrarPendientes() {
      if (consultando.current) return;
      consultando.current = true;

      try {
        const avisos = await avisosServicio.listarPendientes();
        const nuevos = avisos.filter((aviso) => !idsYaMostrados.current.has(aviso.id));
        if (nuevos.length === 0) return;

        for (const aviso of nuevos) {
          idsYaMostrados.current.add(aviso.id);
          toast(aviso.mensaje, { duration: DURACION_AVISO_MS });
        }
        await avisosServicio.marcarLeidos(nuevos.map((aviso) => aviso.id));
      } catch {
        // Los avisos son un extra: si fallan no hay que molestar al usuario con un error.
      } finally {
        consultando.current = false;
      }
    }

    function alVolverALaApp() {
      if (document.visibilityState === 'visible') mostrarPendientes();
    }

    mostrarPendientes();
    document.addEventListener('visibilitychange', alVolverALaApp);
    return () => document.removeEventListener('visibilitychange', alVolverALaApp);
  }, []);

  return null;
}

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Plus, CalendarOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useHorarios } from '../hooks/useHorarios';
import { horariosServicio } from '../servicio/horarios.servicio';
import { obtenerDuracionTurnoActual, actualizarDuracionTurno } from '../servicio/peluqueriaActual.servicio';
import { TarjetaFranjaHoraria } from '../components/turnos/InfoHorarios.admin';
import { FormularioFranjaHoraria } from '../components/turnos/formularioHorarios.admin';
import { FormularioBloqueoDia, type ItemBloqueo } from '../components/turnos/formBloqueoHorario.admin';
import type { HorarioAtencion, HorarioBloqueado } from '../types/dominio.types';
import { ModalConfirmarEliminarFranja } from '../components/turnos/confirmarEliminarHorarios.admin';
import { TarjetaBloqueo } from '../components/turnos/InfoBloqueoHorario.admin';
import { ModalConfirmarDesbloqueo } from '../components/turnos/confirmarDesbloqueoHorario.admin';

const DURACIONES_TURNO = [15, 20, 30, 40, 45, 60, 90];
const BLOQUEOS_POR_PAGINA = 10;

const DIAS_SEMANA = [
  { valor: 1, etiqueta: 'Lunes' },
  { valor: 2, etiqueta: 'Martes' },
  { valor: 3, etiqueta: 'Miércoles' },
  { valor: 4, etiqueta: 'Jueves' },
  { valor: 5, etiqueta: 'Viernes' },
  { valor: 6, etiqueta: 'Sábado' },
  { valor: 0, etiqueta: 'Domingo' },
];

export function Horarios() {
  const [diaSemana, setDiaSemana] = useState(1);
  const { franjas, cargando, error: errorFranjas, recargar } = useHorarios(diaSemana);
  const [mostrarFormularioFranja, setMostrarFormularioFranja] = useState(false);
  const [franjaAEliminar, setFranjaAEliminar] = useState<HorarioAtencion | null>(null);

  const [mostrarFormularioBloqueo, setMostrarFormularioBloqueo] = useState(false);
  const [bloqueos, setBloqueos] = useState<HorarioBloqueado[]>([]);
  const [totalBloqueos, setTotalBloqueos] = useState(0);
  const [cargandoBloqueos, setCargandoBloqueos] = useState(true);
  const [errorBloqueos, setErrorBloqueos] = useState<string | null>(null);
  const [cargandoMasBloqueos, setCargandoMasBloqueos] = useState(false);
  const [bloqueoADesbloquear, setBloqueoADesbloquear] = useState<HorarioBloqueado | null>(null);

  const hayMasBloqueos = bloqueos.length < totalBloqueos;

  const [duracionTurno, setDuracionTurno] = useState<number | null>(null);
  const [guardandoDuracion, setGuardandoDuracion] = useState(false);

  useEffect(() => {
    obtenerDuracionTurnoActual()
      .then(setDuracionTurno)
      .catch((err) => toast.error(err instanceof Error ? err.message : 'No se pudo cargar la duración del turno'));
  }, []);

  useEffect(() => {
    if (errorFranjas) toast.error(errorFranjas);
  }, [errorFranjas]);

  async function handleCambiarDuracionTurno(nuevaDuracion: number) {
    if (guardandoDuracion) return;
    const duracionAnterior = duracionTurno;
    setDuracionTurno(nuevaDuracion);
    setGuardandoDuracion(true);
    try {
      await actualizarDuracionTurno(nuevaDuracion);
      toast.success('Duración de turno actualizada');
    } catch (error) {
      setDuracionTurno(duracionAnterior);
      toast.error(error instanceof Error ? error.message : 'No se pudo actualizar la duración del turno');
    } finally {
      setGuardandoDuracion(false);
    }
  }

  async function cargarBloqueos() {
    setCargandoBloqueos(true);
    setErrorBloqueos(null);
    try {
      const resultado = await horariosServicio.listarBloqueos({ limit: BLOQUEOS_POR_PAGINA, offset: 0 });
      setBloqueos(resultado.bloqueos);
      setTotalBloqueos(resultado.total);
    } catch (err) {
      const mensaje = err instanceof Error ? err.message : 'No se pudieron cargar los días bloqueados';
      setErrorBloqueos(mensaje);
      toast.error(mensaje);
    } finally {
      setCargandoBloqueos(false);
    }
  }

  async function cargarMasBloqueos() {
    if (cargandoMasBloqueos) return;
    setCargandoMasBloqueos(true);
    try {
      const resultado = await horariosServicio.listarBloqueos({
        limit: BLOQUEOS_POR_PAGINA,
        offset: bloqueos.length,
      });
      setBloqueos((actual) => [...actual, ...resultado.bloqueos]);
      setTotalBloqueos(resultado.total);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudieron cargar más días bloqueados');
    } finally {
      setCargandoMasBloqueos(false);
    }
  }

  useEffect(() => {
    cargarBloqueos();
  }, []);

  async function handleAgregarFranja(horaInicio: string, horaFin: string) {
    try {
      await horariosServicio.agregarFranja({ diaSemana, horaInicio, horaFin });
      toast.success('Franja horaria agregada');
      await recargar();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo agregar la franja');
    }
  }

  async function handleConfirmarEliminarFranja(franja: HorarioAtencion) {
    try {
      const { turnosCancelados } = await horariosServicio.eliminarFranja(franja.id);
      toast.success(
        turnosCancelados > 0
          ? `Franja eliminada. Se cancelaron ${turnosCancelados} turno(s) que ya estaban reservados.`
          : 'Franja horaria eliminada'
      );
      await recargar();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo eliminar la franja');
    } finally {
      setFranjaAEliminar(null);
    }
  }

  async function handleGuardarBloqueo(fecha: string, motivo: string, items: ItemBloqueo[]) {
    try {
      let totalCancelados = 0;
      for (const item of items) {
        const { turnosCancelados } = await horariosServicio.crearBloqueo({
          fecha,
          motivo: motivo || undefined,
          horaInicio: item.horaInicio,
          horaFin: item.horaFin,
          tipo: item.tipo,
        });
        totalCancelados += turnosCancelados;
      }
      toast.success(
        totalCancelados > 0
          ? `Horario actualizado. Se cancelaron ${totalCancelados} turno(s) que ya estaban reservados.`
          : 'Horario actualizado correctamente'
      );
      await cargarBloqueos();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo guardar el bloqueo');
    }
  }


  async function handleConfirmarDesbloqueo(bloqueo: HorarioBloqueado) {
    try {
      await horariosServicio.eliminarBloqueo(bloqueo.id);
      toast.success('Día desbloqueado correctamente');
      await cargarBloqueos();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo desbloquear el día');
    } finally {
      setBloqueoADesbloquear(null);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Horarios de atención</h1>

      <div className="space-y-1 border-b pb-4">
        <Label>Duración de cada turno</Label>
        <Select
          value={duracionTurno !== null ? String(duracionTurno) : ''}
          onValueChange={(v) => v && handleCambiarDuracionTurno(Number(v))}
          disabled={guardandoDuracion}
        >
          <SelectTrigger>
            <SelectValue placeholder="Elegí una duración">
              {guardandoDuracion ? 'Guardando...' : duracionTurno !== null ? `${duracionTurno} minutos` : ''}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {DURACIONES_TURNO.map((duracion) => (
              <SelectItem key={duracion} value={String(duracion)}>
                {duracion} minutos
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          Cambiar esto afecta cada cuánto se generan los horarios disponibles para reservar.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {DIAS_SEMANA.map((dia) => (
          <Button
            key={dia.valor}
            size="sm"
            variant={diaSemana === dia.valor ? 'default' : 'outline'}
            onClick={() => setDiaSemana(dia.valor)}
          >
            {dia.etiqueta}
          </Button>
        ))}
      </div>

      <Button onClick={() => setMostrarFormularioFranja(true)} className="w-full gap-2">
        <Plus size={18} />
        Agregar franja horaria
      </Button>

      {cargando ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : franjas.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No atendés este día. Agregá una franja si querés habilitarlo.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {franjas.map((franja) => (
            <TarjetaFranjaHoraria key={franja.id} franja={franja} onEliminar={setFranjaAEliminar} />
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-3 border-t pt-4">
        <Button
          variant="outline"
          className="w-full gap-2"
          onClick={() => setMostrarFormularioBloqueo(true)}
        >
          <CalendarOff size={18} />
          Bloquear un día puntual
        </Button>
        <p className="text-xs text-muted-foreground">
          Usalo para feriados o imprevistos, sin afectar la configuración habitual.
        </p>

        <h2 className="mt-2 text-sm font-semibold text-muted-foreground">Días bloqueados</h2>
        {cargandoBloqueos ? (
          <Skeleton className="h-14 w-full" />
        ) : errorBloqueos && bloqueos.length === 0 ? (
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">No pudimos cargar los días bloqueados.</p>
            <Button variant="outline" size="sm" onClick={cargarBloqueos}>
              Reintentar
            </Button>
          </div>
        ) : bloqueos.length === 0 ? (
          <p className="text-sm text-muted-foreground">No hay días bloqueados próximamente</p>
        ) : (
          <div className="flex flex-col gap-2">
            {bloqueos.map((bloqueo) => (
              <TarjetaBloqueo key={bloqueo.id} bloqueo={bloqueo} onDesbloquear={setBloqueoADesbloquear} />
            ))}

            {hayMasBloqueos && (
              <Button
                variant="outline"
                className="mt-2 w-full"
                onClick={cargarMasBloqueos}
                disabled={cargandoMasBloqueos}
              >
                {cargandoMasBloqueos ? 'Cargando...' : 'Ver más días bloqueados'}
              </Button>
            )}
          </div>
        )}
      </div>

      <FormularioFranjaHoraria
        abierto={mostrarFormularioFranja}
        onCerrar={() => setMostrarFormularioFranja(false)}
        onGuardar={handleAgregarFranja}
      />

      <ModalConfirmarEliminarFranja
        franja={franjaAEliminar}
        onCerrar={() => setFranjaAEliminar(null)}
        onConfirmar={handleConfirmarEliminarFranja}
      />
      <FormularioBloqueoDia
        abierto={mostrarFormularioBloqueo}
        bloqueos={bloqueos}
        onCerrar={() => setMostrarFormularioBloqueo(false)}
        onGuardar={handleGuardarBloqueo}
      />

      <ModalConfirmarDesbloqueo
        bloqueo={bloqueoADesbloquear}
        onCerrar={() => setBloqueoADesbloquear(null)}
        onConfirmar={handleConfirmarDesbloqueo}
      />
    </div>
  );
}
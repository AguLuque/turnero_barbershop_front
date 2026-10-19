import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { turnosServicio } from '../../servicio/turnos.servicio';
import { useServicios } from '../../hooks/useServicios';
import { formatearPrecio } from '../../utils/formatoPrecio';
import type { SlotDisponible } from '../../types/dominio.types';

interface Props {
  abierto: boolean;
  fecha: string;
  onCerrar: () => void;
  onCreado: () => void;
}

export function AdminFormularioTurno({ abierto, fecha, onCerrar, onCreado }: Props) {
  const [slots, setSlots] = useState<SlotDisponible[]>([]);
  const [cargandoSlots, setCargandoSlots] = useState(true);
  const [errorSlots, setErrorSlots] = useState<string | null>(null);
  const [hora, setHora] = useState('');
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [idServicio, setIdServicio] = useState('');
  const [enviando, setEnviando] = useState(false);
  const { servicios, recargar: recargarServicios } = useServicios();

  useEffect(() => {
    if (abierto) {
      setHora('');
      setNombre('');
      setTelefono('');
      setIdServicio('');
      recargarServicios();
      setCargandoSlots(true);
      setErrorSlots(null);
      turnosServicio
        .obtenerDisponibilidad(fecha)
        .then((resultado) => setSlots(resultado.slots))
        .catch((err) => {
          setSlots([]);
          setErrorSlots(err instanceof Error ? err.message : 'No se pudieron cargar los horarios');
        })
        .finally(() => setCargandoSlots(false));
    }
  }, [abierto, fecha, recargarServicios]);

  // Preselecciona el primer servicio, y corrige la seleccion si el elegido ya no existe.
  useEffect(() => {
    if (abierto && !servicios.some((s) => s.id === idServicio)) {
      setIdServicio(servicios[0]?.id ?? '');
    }
  }, [abierto, servicios, idServicio]);

  const servicioElegido = servicios.find((s) => s.id === idServicio);

  const disponibles = slots.filter((slot) => slot.disponible);
  const noAtiendeEsteDia = !cargandoSlots && !errorSlots && slots.length === 0;
  const sinTurnosLibres = !cargandoSlots && slots.length > 0 && disponibles.length === 0;

  async function handleGuardar() {
    if (enviando) return;
    if (!hora || !nombre.trim()) return;
    setEnviando(true);
    try {
      await turnosServicio.reservar({
        fecha,
        hora,
        nombreCliente: nombre.trim(),
        telefonoCliente: telefono.trim(),
        idServicio: idServicio || undefined,
      });
      onCreado();
      onCerrar();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo guardar el turno');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Dialog open={abierto} onOpenChange={(open) => !open && onCerrar()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cargar un turno manual</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label>Horario</Label>

            {cargandoSlots ? (
              <p className="text-sm text-muted-foreground">Buscando horarios...</p>
            ) : errorSlots ? (
              <p className="rounded-md bg-muted p-3 text-sm font-medium text-muted-foreground">
                No pudimos cargar los horarios: {errorSlots}
              </p>
            ) : noAtiendeEsteDia ? (
              <p className="rounded-md bg-muted p-3 text-sm font-medium text-muted-foreground">
                No hay atención este día
              </p>
            ) : sinTurnosLibres ? (
              <p className="rounded-md bg-muted p-3 text-sm font-medium text-muted-foreground">
                Turnos completos, no quedan horarios disponibles
              </p>
            ) : (
              <Select value={hora} onValueChange={(value) => setHora(value ?? '')}>
                <SelectTrigger>
                  <SelectValue placeholder="Elegí un horario" />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false} className="max-h-56">
                  {disponibles.map((slot) => (
                    <SelectItem key={slot.hora} value={slot.hora}>
                      {slot.hora}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {servicios.length > 0 && (
            <div className="space-y-1">
              <Label>Servicio</Label>
              <Select value={idServicio} onValueChange={(value) => setIdServicio(value ?? '')}>
                <SelectTrigger>
                  <SelectValue placeholder="Elegí un servicio">
                    {servicioElegido && `${servicioElegido.nombre} · ${formatearPrecio(servicioElegido.precio)}`}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  {servicios.map((servicio) => (
                    <SelectItem key={servicio.id} value={servicio.id}>
                      {servicio.nombre} · {formatearPrecio(servicio.precio)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-1">
            <Label htmlFor="nombre-admin">Nombre y apellido</Label>
            <Input id="nombre-admin" value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </div>

          <div className="space-y-1">
            <Label htmlFor="telefono-admin">Teléfono</Label>
            <Input id="telefono-admin" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button onClick={handleGuardar} disabled={!hora || !nombre.trim() || enviando}>
            {enviando ? 'Guardando...' : 'Guardar turno'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
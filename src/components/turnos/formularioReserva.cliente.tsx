import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { formatearFechaLegible } from '../../utils/formatoFecha';
import { formatearPrecio } from '../../utils/formatoPrecio';
import { useServicios } from '../../hooks/useServicios';

interface DatosFormulario {
  nombreCliente: string;
  telefonoCliente: string;
  idServicio?: string;
}

interface Props {
  abierto: boolean;
  fecha: string;
  hora: string | null;
  nombreSugerido?: string | null;
  telefonoSugerido?: string | null;
  onCerrar: () => void;
  onConfirmar: (datos: DatosFormulario) => Promise<void>;
}

export function FormularioReserva({
  abierto,
  fecha,
  hora,
  nombreSugerido,
  telefonoSugerido,
  onCerrar,
  onConfirmar,
}: Props) {
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [idServicio, setIdServicio] = useState('');
  const [enviando, setEnviando] = useState(false);
  const { servicios, cargando: cargandoServicios, recargar: recargarServicios } = useServicios();

  // Se vuelven a pedir al abrir, para mostrar siempre los precios vigentes.
  useEffect(() => {
    if (abierto) recargarServicios();
  }, [abierto, recargarServicios]);

  // Al abrir el formulario, se autocompleta con los datos del perfil del cliente logueado.
  // Sigue siendo editable por si quiere reservar a nombre de otra persona.
  useEffect(() => {
    if (abierto) {
      setNombre(nombreSugerido ?? '');
      setTelefono(telefonoSugerido ?? '');
    }
  }, [abierto, nombreSugerido, telefonoSugerido]);

  // Preselecciona el primer servicio, y corrige la seleccion si el elegido ya no existe.
  useEffect(() => {
    if (abierto && !servicios.some((s) => s.id === idServicio)) {
      setIdServicio(servicios[0]?.id ?? '');
    }
  }, [abierto, servicios, idServicio]);

  // Si la barberia no cargo servicios, se puede reservar igual (el back usa el precio base).
  const faltaElegirServicio = servicios.length > 0 && !idServicio;

  async function handleConfirmar() {
    if (enviando) return;
    if (!nombre.trim() || faltaElegirServicio) return;
    setEnviando(true);
    try {
      await onConfirmar({
        nombreCliente: nombre.trim(),
        telefonoCliente: telefono.trim(),
        idServicio: idServicio || undefined,
      });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Dialog open={abierto} onOpenChange={(open) => !open && onCerrar()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirmar turno</DialogTitle>
          <DialogDescription>{hora && `${formatearFechaLegible(fecha)} a las ${hora}`}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="nombre">Nombre y apellido</Label>
            <Input id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Juan Perez" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="telefono">Teléfono (opcional)</Label>
            <Input
              id="telefono"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="3512345678"
            />
          </div>

          {cargandoServicios ? (
            <Skeleton className="h-20 w-full" />
          ) : (
            servicios.length > 0 && (
              <div className="space-y-2">
                <Label id="label-servicio">Servicio</Label>
                <div role="radiogroup" aria-labelledby="label-servicio" className="grid gap-2">
                  {servicios.map((servicio) => {
                    const seleccionado = servicio.id === idServicio;
                    return (
                      <button
                        key={servicio.id}
                        type="button"
                        role="radio"
                        aria-checked={seleccionado}
                        onClick={() => setIdServicio(servicio.id)}
                        className={`flex items-center justify-between gap-3 rounded-lg border p-3 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                          seleccionado
                            ? 'border-primary bg-primary/5'
                            : 'border-border bg-background hover:border-primary/40'
                        }`}
                      >
                        <span className={`text-sm ${seleccionado ? 'font-medium' : ''}`}>{servicio.nombre}</span>
                        <span className="font-semibold">{formatearPrecio(servicio.precio)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button onClick={handleConfirmar} disabled={!nombre.trim() || faltaElegirServicio || enviando}>
            {enviando ? 'Guardando...' : 'Confirmar turno'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

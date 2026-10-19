import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useServicios } from '../hooks/useServicios';
import { serviciosServicio } from '../servicio/servicios.servicio';
import { TarjetaServicio } from '../components/servicios/infoServicio.admin';
import { FormularioServicio } from '../components/servicios/formularioServicio.admin';
import { ModalConfirmarEliminarServicio } from '../components/servicios/confirmarEliminarServicio.admin';
import type { Servicio } from '../types/dominio.types';

export function Servicios() {
  const { servicios, cargando, error, recargar, reemplazarServicios } = useServicios(true);
  const sensores = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [servicioAEditar, setServicioAEditar] = useState<Servicio | null>(null);
  const [servicioAEliminar, setServicioAEliminar] = useState<Servicio | null>(null);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  function abrirNuevo() {
    setServicioAEditar(null);
    setFormularioAbierto(true);
  }

  function abrirEdicion(servicio: Servicio) {
    setServicioAEditar(servicio);
    setFormularioAbierto(true);
  }

  async function handleGuardar(datos: { nombre: string; precio: number }) {
    try {
      if (servicioAEditar) {
        await serviciosServicio.actualizar(servicioAEditar.id, datos);
        toast.success('Servicio actualizado');
      } else {
        // Los nuevos van al final de la lista.
        const orden = servicios.reduce((maximo, s) => Math.max(maximo, s.orden), -1) + 1;
        await serviciosServicio.crear({ ...datos, orden });
        toast.success('Servicio agregado');
      }
      await recargar();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo guardar el servicio');
      throw err;
    }
  }

  async function handleCambiarActivo(servicio: Servicio) {
    try {
      await serviciosServicio.actualizar(servicio.id, { activo: !servicio.activo });
      toast.success(servicio.activo ? 'Servicio oculto para los clientes' : 'Servicio visible para los clientes');
      await recargar();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo actualizar el servicio');
    }
  }

  // El nuevo orden se ve al instante; si el servidor falla, vuelve al anterior.
  async function handleFinArrastre({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;

    const ordenAnterior = servicios;
    const desde = servicios.findIndex((s) => s.id === active.id);
    const hasta = servicios.findIndex((s) => s.id === over.id);
    const nuevoOrden = arrayMove(servicios, desde, hasta);
    reemplazarServicios(nuevoOrden);

    try {
      reemplazarServicios(await serviciosServicio.reordenar(nuevoOrden.map((s) => s.id)));
    } catch (err) {
      reemplazarServicios(ordenAnterior);
      toast.error(err instanceof Error ? err.message : 'No se pudo guardar el nuevo orden');
    }
  }

  async function handleConfirmarEliminar(servicio: Servicio) {
    try {
      await serviciosServicio.eliminar(servicio.id);
      toast.success('Servicio eliminado');
      await recargar();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo eliminar el servicio');
    } finally {
      setServicioAEliminar(null);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <div>
        <h1 className="text-xl font-semibold">Servicios y precios</h1>
        <p className="text-sm text-muted-foreground">
          Son los servicios que tus clientes eligen al reservar. Cuando cambien los precios, actualizalos acá.
          Arrastralos desde la manija para elegir en qué orden los ven tus clientes.
        </p>
      </div>

      <Button onClick={abrirNuevo} className="w-full gap-2">
        <Plus size={18} />
        Agregar servicio
      </Button>

      {cargando ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : servicios.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          Todavía no cargaste servicios. Agregá al menos uno para que tus clientes vean los precios.
        </p>
      ) : (
        <DndContext sensors={sensores} collisionDetection={closestCenter} onDragEnd={handleFinArrastre}>
          <SortableContext items={servicios.map((s) => s.id)} strategy={verticalListSortingStrategy}>
            <div className="flex flex-col gap-2">
              {servicios.map((servicio) => (
                <TarjetaServicio
                  key={servicio.id}
                  servicio={servicio}
                  onEditar={abrirEdicion}
                  onCambiarActivo={handleCambiarActivo}
                  onEliminar={setServicioAEliminar}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <FormularioServicio
        abierto={formularioAbierto}
        servicio={servicioAEditar}
        onCerrar={() => setFormularioAbierto(false)}
        onGuardar={handleGuardar}
      />

      <ModalConfirmarEliminarServicio
        servicio={servicioAEliminar}
        onCerrar={() => setServicioAEliminar(null)}
        onConfirmar={handleConfirmarEliminar}
      />
    </div>
  );
}

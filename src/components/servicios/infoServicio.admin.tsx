import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Pencil, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Servicio } from '../../types/dominio.types';
import { formatearPrecio } from '../../utils/formatoPrecio';

interface Props {
  servicio: Servicio;
  onEditar: (servicio: Servicio) => void;
  onCambiarActivo: (servicio: Servicio) => void;
  onEliminar: (servicio: Servicio) => void;
}

// Se arrastra solo desde la manija, asi en el celular se puede seguir
// scrolleando la lista tocando el resto de la tarjeta.
export function TarjetaServicio({ servicio, onEditar, onCambiarActivo, onEliminar }: Props) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: servicio.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? 'relative z-10' : undefined}
    >
      <Card className={`py-0 transition-shadow ${isDragging ? 'shadow-lg ring-1 ring-primary' : ''}`}>
        <CardContent className="flex items-center gap-2 p-4 pl-2">
          <button
            ref={setActivatorNodeRef}
            type="button"
            aria-label={`Mover ${servicio.nombre}`}
            className={`flex shrink-0 touch-none items-center self-stretch rounded-md px-1 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            {...attributes}
            {...listeners}
          >
            <GripVertical size={18} />
          </button>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className={`truncate font-medium ${servicio.activo ? '' : 'text-muted-foreground'}`}>{servicio.nombre}</p>
            <p className="text-sm font-semibold">{formatearPrecio(servicio.precio)}</p>
            {!servicio.activo && (
              <Badge className="mt-1 w-fit bg-gray-100 text-gray-700">Oculto para los clientes</Badge>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Button variant="outline" size="sm" onClick={() => onCambiarActivo(servicio)}>
              {servicio.activo ? 'Ocultar' : 'Mostrar'}
            </Button>
            <Button variant="ghost" size="icon" aria-label="Editar servicio" onClick={() => onEditar(servicio)}>
              <Pencil size={18} />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Eliminar servicio" onClick={() => onEliminar(servicio)}>
              <Trash2 size={18} />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

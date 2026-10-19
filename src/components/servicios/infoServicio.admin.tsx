import { Pencil, Trash2 } from 'lucide-react';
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

export function TarjetaServicio({ servicio, onEditar, onCambiarActivo, onEliminar }: Props) {
  return (
    <Card className="py-0">
      <CardContent className="flex items-center justify-between gap-3 p-4">
        <div className="flex min-w-0 flex-col gap-1">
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
  );
}

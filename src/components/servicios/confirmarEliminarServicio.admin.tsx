import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import type { Servicio } from '../../types/dominio.types';

interface Props {
  servicio: Servicio | null;
  onCerrar: () => void;
  onConfirmar: (servicio: Servicio) => Promise<void>;
}

export function ModalConfirmarEliminarServicio({ servicio, onCerrar, onConfirmar }: Props) {
  const [procesando, setProcesando] = useState(false);

  if (!servicio) return null;

  const handleConfirmar = async () => {
    if (procesando) return;
    setProcesando(true);
    try {
      await onConfirmar(servicio);
    } finally {
      setProcesando(false);
    }
  };

  return (
    <AlertDialog open={!!servicio} onOpenChange={(open) => !open && onCerrar()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar este servicio?</AlertDialogTitle>
          <AlertDialogDescription>
            Vas a eliminar <strong>{servicio.nombre}</strong>. Los clientes ya no van a poder elegirlo. Los turnos
            que ya están reservados con este servicio mantienen su precio. Si solo querés dejar de ofrecerlo por un
            tiempo, podés ocultarlo.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Volver</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirmar} disabled={procesando}>
            {procesando ? 'Eliminando...' : 'Sí, eliminar'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

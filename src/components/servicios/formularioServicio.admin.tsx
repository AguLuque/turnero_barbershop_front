import { useEffect, useState } from 'react';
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
import type { Servicio } from '../../types/dominio.types';

const LARGO_MAXIMO_NOMBRE = 60;

interface Props {
  abierto: boolean;
  // Si viene un servicio se edita; si es null se crea uno nuevo.
  servicio: Servicio | null;
  onCerrar: () => void;
  onGuardar: (datos: { nombre: string; precio: number }) => Promise<void>;
}

export function FormularioServicio({ abierto, servicio, onCerrar, onGuardar }: Props) {
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (abierto) {
      setNombre(servicio?.nombre ?? '');
      setPrecio(servicio ? String(Number(servicio.precio)) : '');
    }
  }, [abierto, servicio]);

  const precioNumerico = Number(precio);
  const precioValido = precio.trim() !== '' && Number.isFinite(precioNumerico) && precioNumerico >= 0;
  const formularioCompleto = nombre.trim() !== '' && precioValido;

  async function handleGuardar() {
    if (enviando || !formularioCompleto) return;
    setEnviando(true);
    try {
      await onGuardar({ nombre: nombre.trim(), precio: precioNumerico });
      onCerrar();
    } catch {
      // El padre ya mostro el error; el formulario queda abierto para corregir.
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Dialog open={abierto} onOpenChange={(open) => !open && onCerrar()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{servicio ? 'Editar servicio' : 'Nuevo servicio'}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="nombre-servicio">Nombre</Label>
            <Input
              id="nombre-servicio"
              value={nombre}
              maxLength={LARGO_MAXIMO_NOMBRE}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Corte + barba"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="precio-servicio">Precio</Label>
            <Input
              id="precio-servicio"
              type="number"
              inputMode="numeric"
              min={0}
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              placeholder="20000"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button onClick={handleGuardar} disabled={!formularioCompleto || enviando}>
            {enviando ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

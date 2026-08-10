import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useClientes } from '../hooks/useClientes.Admin';
import { TarjetaCliente } from '../components/turnos/infoCliente.admin';
import type { ClienteAdmin } from '../types/dominio.types';

const MINIMO_CARACTERES_BUSQUEDA = 3;
const DEMORA_BUSQUEDA_MS = 300;

export function Clientes() {
  const [busquedaInput, setBusquedaInput] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const navigate = useNavigate();

  // Ahora la busqueda le pega al backend, asi que esperamos a que el
  // peluquero termine de tipear antes de disparar el request (si no,
  // saldria un llamado a la API por cada letra).
  useEffect(() => {
    const texto = busquedaInput.trim();
    const id = setTimeout(() => {
      setBusqueda(texto.length >= MINIMO_CARACTERES_BUSQUEDA ? texto : '');
    }, DEMORA_BUSQUEDA_MS);
    return () => clearTimeout(id);
  }, [busquedaInput]);

  const { clientes, cargando, cargandoMas, hayMasClientes, cargarMas } = useClientes(busqueda);

  function handleVerHistorial(cliente: ClienteAdmin) {
    navigate('/admin/clientes/historial', { state: { cliente } });
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Clientes</h1>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
        <Input
          value={busquedaInput}
          onChange={(e) => setBusquedaInput(e.target.value)}
          placeholder={`Buscar cliente (mín. ${MINIMO_CARACTERES_BUSQUEDA} letras)...`}
          className="pl-9"
        />
      </div>

      {cargando ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : clientes.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {busqueda ? 'No se encontraron clientes con ese nombre' : 'Todavía no hay clientes registrados'}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {clientes.map((cliente, index) => (
            <div
              key={cliente.id}
              onClick={() => handleVerHistorial(cliente)}
              className="cursor-pointer"
            >
              <TarjetaCliente
                cliente={cliente}
                posicion={index + 1}
              />
            </div>
          ))}

          {hayMasClientes && (
            <Button
              variant="outline"
              className="mt-2 w-full"
              onClick={cargarMas}
              disabled={cargandoMas}
            >
              {cargandoMas ? 'Cargando...' : 'Ver más clientes'}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

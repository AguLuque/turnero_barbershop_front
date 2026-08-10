import { useEffect, useState, useCallback } from 'react';
import { perfilesServicio } from '../servicio/perfiles.servicio';
import type { ClienteAdmin } from '../types/dominio.types';

const CLIENTES_POR_PAGINA = 10;

export function useClientes(busqueda: string) {
  const [clientes, setClientes] = useState<ClienteAdmin[]>([]);
  const [total, setTotal] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async (textoBusqueda: string) => {
    setCargando(true);
    setError(null);
    try {
      const resultado = await perfilesServicio.adminListarClientes({
        limit: CLIENTES_POR_PAGINA,
        offset: 0,
        busqueda: textoBusqueda || undefined,
      });
      setClientes(resultado.clientes);
      setTotal(resultado.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar los clientes');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar(busqueda);
  }, [busqueda, cargar]);

  async function cargarMas() {
    if (cargandoMas) return;
    setCargandoMas(true);
    try {
      const resultado = await perfilesServicio.adminListarClientes({
        limit: CLIENTES_POR_PAGINA,
        offset: clientes.length,
        busqueda: busqueda || undefined,
      });
      setClientes((actual) => [...actual, ...resultado.clientes]);
      setTotal(resultado.total);
    } finally {
      setCargandoMas(false);
    }
  }

  const hayMasClientes = clientes.length < total;

  return {
    clientes,
    cargando,
    cargandoMas,
    error,
    hayMasClientes,
    cargarMas,
    recargar: () => cargar(busqueda),
  };
}

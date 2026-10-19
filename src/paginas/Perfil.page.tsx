import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { AlertCircle, Bell } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { usePerfil } from '../hooks/usePerfil';
import { useAuth } from '../hooks/useAuth';
import {
  estaInstaladaComoPWA,
  soportaNotificacionesPush,
  suscribirseANotificaciones,
  traducirErrorNotificaciones,
} from '../servicio/notificacionesPush.servicio';

export function Perfil() {
  const { perfil, cargando, error: errorPerfil, actualizar } = usePerfil();

  useEffect(() => {
    if (errorPerfil) toast.error(errorPerfil);
  }, [errorPerfil]);
  const { sesion, cerrarSesion, reintentarCargarPerfil } = useAuth();
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [suscribiendo, setSuscribiendo] = useState(false);

  useEffect(() => {
    if (perfil) {
      setNombre(perfil.nombre_completo ?? '');
      setTelefono(perfil.telefono ?? '');
    }
  }, [perfil]);

  async function handleGuardar() {
    if (guardando) return;
    setGuardando(true);
    try {
      await actualizar({ nombre_completo: nombre, telefono });
      // El perfil del AuthContext (el que usa Home.tsx para decidir si redirigir)
      // vive aparte del de usePerfil, asi que hay que refrescarlo a mano.
      await reintentarCargarPerfil();
      toast.success('Perfil actualizado');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo actualizar el perfil');
    } finally {
      setGuardando(false);
    }
  }

  async function handleActivarNotificaciones() {
    if (suscribiendo) return;
    if (!estaInstaladaComoPWA()) {
      toast.info('Para recibir recordatorios de tus turnos, primero instalá la aplicación en tu pantalla de inicio.');
      return;
    }
    setSuscribiendo(true);
    try {
      await suscribirseANotificaciones();
      toast.success('¡Listo! Te vamos a avisar antes de cada turno');
    } catch (error) {
      const mensajeOriginal = error instanceof Error ? error.message : 'No se pudo activar las notificaciones';
      toast.error(traducirErrorNotificaciones(mensajeOriginal));
    } finally {
      setSuscribiendo(false);
    }
  }

  if (cargando) {
    return (
      <div className="mx-auto flex max-w-md flex-col gap-4 p-4">
        <Skeleton className="mx-auto h-24 w-24 rounded-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  const email = sesion?.user.email ?? '';
  const inicial = (perfil?.nombre_completo ?? email).charAt(0).toUpperCase();
  const hayCambios = nombre !== (perfil?.nombre_completo ?? '') || telefono !== (perfil?.telefono ?? '');

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 p-4">
      {!perfil?.telefono && (
        <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>Agregá tu número de teléfono para que el peluquero pueda contactarte si hace falta.</p>
        </div>
      )}

      <div className="flex flex-col items-center gap-2">
        <Avatar className="h-24 w-24">
          <AvatarImage src={perfil?.foto_url ?? undefined} />
          <AvatarFallback>{inicial}</AvatarFallback>
        </Avatar>
        <p className="text-sm text-muted-foreground">{email}</p>
      </div>

      <Separator />

      <div className="space-y-1">
        <Label htmlFor="nombre">Nombre y apellido</Label>
        <Input id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
      </div>

      <div className="space-y-1">
        <Label htmlFor="telefono">Teléfono</Label>
        <Input
          id="telefono"
          type="tel"
          inputMode="numeric"
          value={telefono}
          onChange={(e) => setTelefono(e.target.value.replace(/\D/g, ''))}
        />
      </div>

      <Button onClick={handleGuardar} disabled={guardando || !hayCambios}>
        {guardando ? 'Guardando...' : 'Guardar cambios'}
      </Button>

      {soportaNotificacionesPush() && (
        <Button variant="outline" className="gap-2" onClick={handleActivarNotificaciones} disabled={suscribiendo}>
          <Bell size={18} />
          {suscribiendo ? 'Activando...' : 'Activar recordatorios de turno'}
        </Button>
      )}

      <Button variant="outline" onClick={cerrarSesion}>
        Cerrar sesión
      </Button>
    </div>
  );
}
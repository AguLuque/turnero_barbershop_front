import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { Sparkles } from 'lucide-react';

const CLAVE_VERSION_AVISADA = 'actualizacion-avisada-en-version';

function yaSeAvisoEnEstaVersion(): boolean {
  try {
    return localStorage.getItem(CLAVE_VERSION_AVISADA) === __APP_VERSION__;
  } catch {
    // Sin localStorage (modo privado, etc.) preferimos avisar a quedarnos callados.
    return false;
  }
}

function recordarQueSeAviso(): void {
  try {
    localStorage.setItem(CLAVE_VERSION_AVISADA, __APP_VERSION__);
  } catch {
    // Si no se puede guardar, el cartel simplemente volvera a salir: no es grave.
  }
}

// Avisa que hay una version nueva UNA sola vez: la primera vez que se entra
// despues de que se publico. Si la persona no la aplica en ese momento, el
// service worker nuevo se activa solo la proxima vez que abra la app desde cero,
// asi que no hace falta insistir con el cartel en cada entrada.
export function ActualizacionDisponible() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  // Se decide al montar y no cambia: asi el cartel no desaparece de golpe en esta
  // misma sesion cuando guardamos que ya se mostro.
  const [debeMostrarse] = useState(() => !yaSeAvisoEnEstaVersion());

  useEffect(() => {
    if (needRefresh && debeMostrarse) recordarQueSeAviso();
  }, [needRefresh, debeMostrarse]);

  if (!needRefresh || !debeMostrarse) return null;

  return (
    <AlertDialog open>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Sparkles size={24} />
          </div>
          <AlertDialogTitle className="text-center">¡Hay novedades!</AlertDialogTitle>
          <AlertDialogDescription className="text-center">
            Actualizamos la aplicación con mejoras. Actualizá ahora para seguir disfrutando de la
            mejor experiencia, sin perder nada de lo que ya cargaste.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="sm:justify-center">
          <AlertDialogAction className="w-full" onClick={() => updateServiceWorker(true)}>
            Actualizar ahora
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

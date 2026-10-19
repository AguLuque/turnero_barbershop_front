import { NavLink } from 'react-router-dom';
import { CalendarClock, Repeat, Clock, Users, Scissors } from 'lucide-react';
import { toast } from 'sonner';

const items = [
  { to: '/admin', label: 'Turnos', icono: CalendarClock, disponible: true },
  { to: '/admin/fijos', label: 'Fijos', icono: Repeat, disponible: true },
  { to: '/admin/horarios', label: 'Horarios', icono: Clock, disponible: true },
  { to: '/admin/clientes', label: 'Clientes', icono: Users, disponible: true },
  { to: '/admin/servicios', label: 'Servicios', icono: Scissors, disponible: true },
];

export function AdminBottomNav() {
  return (
    // z-40: queda por encima del contenido (ej. una tarjeta mientras se arrastra).
    // Grilla de columnas iguales para que las 5 opciones entren en cualquier ancho
    // de celular sin cortarse ni empujarse entre si.
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid max-w-md grid-cols-5 pt-2">
      {items.map(({ to, label, icono: Icono, disponible }) =>
        disponible ? (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              `flex min-w-0 flex-col items-center gap-1 px-0.5 pb-2 text-[11px] leading-tight min-[360px]:text-xs ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`
            }
          >
            <Icono size={22} className="shrink-0" />
            <span className="w-full truncate text-center">{label}</span>
          </NavLink>
        ) : (
          <button
            key={to}
            onClick={() => toast('Próximamente')}
            className="flex min-w-0 flex-col items-center gap-1 px-0.5 pb-2 text-[11px] leading-tight text-muted-foreground/40 min-[360px]:text-xs"
          >
            <Icono size={22} className="shrink-0" />
            <span className="w-full truncate text-center">{label}</span>
          </button>
        )
      )}
      </div>
    </nav>
  );
}
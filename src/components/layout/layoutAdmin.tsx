import { Outlet } from 'react-router-dom';
import { Header } from './header';
import { AdminBottomNav } from './adminBottomNav';
import { AvisosPendientes } from './avisosPendientes';

export function LayoutAdmin() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 pb-[calc(5rem+env(safe-area-inset-bottom))]">
        <Outlet />
      </main>
      <AdminBottomNav />
      <AvisosPendientes />
    </div>
  );
}
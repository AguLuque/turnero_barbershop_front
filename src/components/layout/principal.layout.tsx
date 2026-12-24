import { Outlet } from 'react-router-dom';
import { Header } from './header';
import { BottomNav } from './BottomNav';
import { AvisosPendientes } from './avisosPendientes';

export function LayoutPrincipal() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 pb-20">
        <Outlet />
      </main>
      <BottomNav />
      <AvisosPendientes />
    </div>
  );
}
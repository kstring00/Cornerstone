import { Outlet } from 'react-router-dom';
import { BottomTabBar } from './BottomTabBar';

export function AppLayout() {
  return (
    <div className="min-h-dvh bg-stone-50 pb-24">
      <main className="max-w-lg mx-auto px-5 pt-6">
        <Outlet />
      </main>
      <BottomTabBar />
    </div>
  );
}

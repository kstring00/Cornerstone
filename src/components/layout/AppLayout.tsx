import { Outlet } from 'react-router-dom';
import { BottomTabBar } from './BottomTabBar';
import { HelplineBanner } from './HelplineLink';

export function AppLayout() {
  return (
    <div className="min-h-dvh bg-stone-50 pb-24">
      <HelplineBanner />
      <main className="max-w-lg mx-auto px-5 pt-4">
        <Outlet />
      </main>
      <BottomTabBar />
    </div>
  );
}

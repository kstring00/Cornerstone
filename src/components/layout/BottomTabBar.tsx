import { NavLink } from 'react-router-dom';

const tabs = [
  { to: '/', label: 'Home', icon: '◆' },
  { to: '/container', label: 'Container', icon: '○' },
  { to: '/victories', label: 'Victories', icon: '✦' },
  { to: '/settings', label: 'Settings', icon: '⚙' },
];

export function BottomTabBar() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-stone-50/95 backdrop-blur border-t border-stone-200 safe-bottom z-40">
      <div className="flex justify-around items-center max-w-lg mx-auto px-2 pt-2 pb-3">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-2 min-w-[64px] min-h-[48px] rounded-xl transition-colors ${
                isActive
                  ? 'text-stone-700'
                  : 'text-stone-400 hover:text-stone-600'
              }`
            }
          >
            <span className="text-lg leading-none">{tab.icon}</span>
            <span className="text-[11px] font-medium">{tab.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

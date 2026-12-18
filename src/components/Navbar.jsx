import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Informe', icon: '📊', end: true },
  { to: '/movimientos', label: 'Movimientos', icon: '💸' },
  { to: '/inversiones', label: 'Inversiones', icon: '📈' },
  { to: '/tareas', label: 'Tareas', icon: '✅' },
  { to: '/contacto', label: 'Contacto', icon: '✉️' },
];

export function Navbar() {
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-0 inset-x-0 z-40 bg-crema/95 backdrop-blur border-t border-beige pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <div className="max-w-lg mx-auto px-1.5 pt-2 grid grid-cols-5 gap-0.5">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `min-w-0 flex flex-col items-center justify-center py-1 px-0.5 rounded-xl transition ${
                isActive
                  ? 'text-carbon font-bold bg-arena/80'
                  : 'text-piedra font-semibold hover:text-carbon'
              }`
            }
          >
            <span className="text-base sm:text-lg leading-none" aria-hidden="true">
              {item.icon}
            </span>
            <span className="mt-1 text-[10px] sm:text-[11px] leading-tight tracking-tight whitespace-nowrap truncate max-w-full">
              {item.label}
            </span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
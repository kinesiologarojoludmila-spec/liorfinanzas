import { NavLink } from 'react-router-dom';

export function Navbar() {
  // Esta función aplica las clases de Tailwind según si la ruta está activa o no
  const linkStyle = ({ isActive }) =>
    `flex flex-col items-center justify-center gap-1 transition ${
      isActive ? 'text-carbon font-bold' : 'text-piedra hover:text-carbon font-medium'
    }`;

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-beige">
      <div className="max-w-lg mx-auto grid grid-cols-4 h-16 items-center px-2">
        <NavLink to="/" className={linkStyle}>
          <span className="text-base">📊</span>
          <span className="text-[10px]">Informe</span>
        </NavLink>

        <NavLink to="/movimientos" className={linkStyle}>
          <span className="text-base">💸</span>
          <span className="text-[10px]">Finanzas</span>
        </NavLink>

        <NavLink to="/tareas" className={linkStyle}>
          <span className="text-base">✅</span>
          <span className="text-[10px]">Tareas</span>
        </NavLink>

        <NavLink to="/contacto" className={linkStyle}>
          <span className="text-base">✉️</span>
          <span className="text-[10px]">Contacto</span>
        </NavLink>
      </div>
    </nav>
  );
}
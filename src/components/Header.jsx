export function Header() {
  return (
    <header className="sticky top-0 z-30 bg-crema/95 backdrop-blur-md border-b border-beige px-4 py-3.5">
      <div className="max-w-lg mx-auto flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-bold bg-carbon text-crema px-2.5 py-1 rounded-md">
            LF
          </span>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-carbon leading-none">
              Lior Finanzas
            </h1>
            <span className="text-[10px] font-semibold text-piedra">
              Gestión Integral de Tareas y Finanzas
            </span>
          </div>
        </div>

        <span className="text-[11px] font-bold bg-arena text-carbon px-3 py-1.5 rounded-full border border-beige">
          Controlá. Organizá. Crecé.
        </span>
      </div>
    </header>
  );
}
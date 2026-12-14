import { useApp } from '../context/AppContext';

export function InformePage() {
  const { loading, error, dolar, movimientos, tareas } = useApp();

  // Cálculos financieros en tiempo real
  const ingresosCobrados = movimientos
    .filter((m) => m.tipo === 'income' && m.estado === 'paid')
    .reduce((acc, m) => acc + Number(m.monto), 0);

  const egresosPagados = movimientos
    .filter((m) => m.tipo === 'expense' && m.estado === 'paid')
    .reduce((acc, m) => acc + Number(m.monto), 0);

  const pendientesPago = movimientos
    .filter((m) => m.tipo === 'expense' && m.estado === 'pending')
    .reduce((acc, m) => acc + Number(m.monto), 0);

  const balanceNeto = ingresosCobrados - egresosPagados;
  const tareasPendientes = tareas.filter((t) => !t.completada).length;

  const formatMoney = (num) =>
    '$ ' + Number(num).toLocaleString('es-AR', { maximumFractionDigits: 0 });

  if (loading) {
    return (
      <div className="card-editorial rounded-3xl p-8 text-center">
        <p className="text-sm font-bold text-carbon animate-pulse">
          Conectando con APIs y calculando balances...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-terracota-light border border-terracota rounded-3xl p-5 text-center">
        <p className="text-xs font-bold text-terracota-dark">⚠️ {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Tarjeta Principal: Balance Neto */}
      <section className="card-editorial rounded-3xl p-5">
        <span className="text-xs font-semibold text-piedra">Balance Neto Actual</span>
        <div
          className={`text-3xl font-bold tracking-tight my-1 ${
            balanceNeto >= 0 ? 'text-carbon' : 'text-terracota-dark'
          }`}
        >
          {formatMoney(balanceNeto)}
        </div>
        <p className="text-[11px] text-piedra">
          Ingresos cobrados menos egresos pagados
        </p>
      </section>

      {/* Grid 2x2 de Indicadores */}
      <section className="grid grid-cols-2 gap-3">
        <div className="card-editorial rounded-2xl p-4">
          <span className="text-[10px] font-bold text-piedra uppercase">Ingresos</span>
          <div className="text-lg font-bold text-menta-dark mt-1">
            {formatMoney(ingresosCobrados)}
          </div>
          <span className="text-[10px] text-piedra">Cobrados</span>
        </div>

        <div className="card-editorial rounded-2xl p-4">
          <span className="text-[10px] font-bold text-piedra uppercase">Egresos</span>
          <div className="text-lg font-bold text-terracota-dark mt-1">
            {formatMoney(egresosPagados)}
          </div>
          <span className="text-[10px] text-piedra">Pagados</span>
        </div>

        <div className="card-editorial rounded-2xl p-4">
          <span className="text-[10px] font-bold text-piedra uppercase">Por Pagar</span>
          <div className="text-lg font-bold text-ambar mt-1">
            {formatMoney(pendientesPago)}
          </div>
          <span className="text-[10px] text-piedra">Pendientes</span>
        </div>

        <div className="card-editorial rounded-2xl p-4">
          <span className="text-[10px] font-bold text-piedra uppercase">Tareas API</span>
          <div className="text-lg font-bold text-carbon mt-1">
            {tareasPendientes} pend.
          </div>
          <span className="text-[10px] text-piedra">De {tareas.length} totales</span>
        </div>
      </section>

      {/* Tarjeta de Cotización desde API pública */}
      {dolar && (
        <section className="card-editorial rounded-2xl p-4 bg-dolar-light/40 border-dolar/20 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-dolar-dark uppercase tracking-wider block">
              💵 Dólar Blue (API en vivo)
            </span>
            <span className="text-xs text-piedra">
              Compra: ${dolar.compra} · Venta: <strong>${dolar.venta}</strong>
            </span>
          </div>
          <span className="text-[10px] font-bold bg-dolar text-white px-2.5 py-1 rounded-full">
            En línea
          </span>
        </section>
      )}
    </div>
  );
}
import { useApp } from '../context/AppContext';

export function InformePage() {
  const {
    loading,
    error,
    dolar,
    movimientos,
    tareas,
    categoriasGasto = [],
    agregarCategoria,
    editarCategoria,
    eliminarCategoria,
  } = useApp();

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

  // Desglose por categoría de gasto
  const gastosPorCategoria = categoriasGasto.map((cat) => {
    const items = movimientos.filter(
      (m) => m.tipo === 'expense' && m.categoria === cat
    );
    const total = items.reduce((acc, m) => acc + Number(m.monto), 0);
    const pagado = items
      .filter((m) => m.estado === 'paid')
      .reduce((acc, m) => acc + Number(m.monto), 0);
    const pendiente = items
      .filter((m) => m.estado === 'pending')
      .reduce((acc, m) => acc + Number(m.monto), 0);

    return { categoria: cat, cantidad: items.length, total, pagado, pendiente };
  });

  const totalGastosCategorias = gastosPorCategoria.reduce(
    (acc, g) => acc + g.total,
    0
  );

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
          <span className="text-[10px] font-bold text-piedra uppercase">Tareas</span>
          <div className="text-lg font-bold text-carbon mt-1">
            {tareasPendientes} pend.
          </div>
          <span className="text-[10px] text-piedra">De {tareas.length} totales</span>
        </div>
      </section>

      {/* Informe detallado por categoría + CRUD */}
      <section className="card-editorial rounded-3xl p-4 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-carbon">
          Gastos por Categoría
        </h3>

        {/* Agregar categoría */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const input = e.currentTarget.elements.nuevaCat;
            if (!input.value.trim()) return;
            agregarCategoria(input.value);
            input.value = '';
          }}
          className="flex gap-2"
        >
          <input
            name="nuevaCat"
            type="text"
            placeholder="Nueva categoría..."
            className="flex-1 bg-crema border border-beige rounded-xl px-3 py-2 text-xs text-carbon"
          />
          <button
            type="submit"
            className="bg-carbon text-crema text-xs font-bold px-3.5 py-2 rounded-xl"
          >
            Agregar
          </button>
        </form>

        {/* Filas por categoría */}
        <div className="space-y-2">
          {gastosPorCategoria.map((g) => {
            const pct =
              totalGastosCategorias > 0
                ? Math.round((g.total / totalGastosCategorias) * 100)
                : 0;

            return (
              <div
                key={g.categoria}
                className="bg-crema border border-beige rounded-2xl p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-carbon">{g.categoria}</span>
                    <span className="text-[10px] text-piedra ml-2">
                      {g.cantidad} mov. · {pct}%
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        const nuevo = window.prompt('Nuevo nombre:', g.categoria);
                        if (nuevo) editarCategoria(g.categoria, nuevo);
                      }}
                      className="text-[11px] font-bold bg-arena px-2 py-0.5 rounded-lg text-carbon"
                    >
                      ✎
                    </button>
                    {g.categoria !== 'General' && (
                      <button
                        type="button"
                        onClick={() => eliminarCategoria(g.categoria)}
                        className="text-[11px] font-bold bg-terracota-light text-terracota-dark px-2 py-0.5 rounded-lg"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex justify-between text-[11px] text-piedra">
                  <span>Total: {formatMoney(g.total)}</span>
                  <span>
                    Pagado: {formatMoney(g.pagado)} · Pend.: {formatMoney(g.pendiente)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tarjetas de Cotización desde API pública */}
      {(dolar?.oficial || dolar?.blue) && (
        <section className="grid grid-cols-2 gap-3">
          {/* Dólar Oficial */}
          {dolar?.oficial && (
            <div className="card-editorial rounded-2xl p-4 bg-arena/60 border-beige">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold text-carbon uppercase tracking-wider">
                  🏦 Dólar Oficial
                </span>
                <span className="w-2 h-2 rounded-full bg-menta"></span>
              </div>
              <div className="text-base font-bold text-carbon">
                ${dolar.oficial.venta ?? '--'}
              </div>
              <span className="text-[10px] text-piedra block mt-0.5">
                Compra: ${dolar.oficial.compra ?? '--'}
              </span>
            </div>
          )}

          {/* Dólar Blue */}
          {dolar?.blue && (
            <div className="card-editorial rounded-2xl p-4 bg-dolar-light/40 border-dolar/20">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold text-dolar-dark uppercase tracking-wider">
                  💵 Dólar Blue
                </span>
                <span className="w-2 h-2 rounded-full bg-dolar"></span>
              </div>
              <div className="text-base font-bold text-dolar-dark">
                ${dolar.blue.venta ?? '--'}
              </div>
              <span className="text-[10px] text-piedra block mt-0.5">
                Compra: ${dolar.blue.compra ?? '--'}
              </span>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
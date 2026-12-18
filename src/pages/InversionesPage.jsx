import { useState } from 'react';
import { useApp } from '../context/AppContext';

const TIPOS_INVERSION = [
  { id: 'dolar', label: 'Compra dólar' },
  { id: 'fondos', label: 'Fondos' },
  { id: 'renta_fija', label: 'Renta fija' },
  { id: 'renta_variable', label: 'Renta variable' },
  { id: 'plazo_fijo', label: 'Plazo fijo' },
];

export function InversionesPage() {
  const {
    dolar,
    movimientos,
    inversiones = [],
    transferirDesdeBalance,
    comprarDolares,
    venderDolares,
    eliminarInversion,
  } = useApp();

  const oficialVenta = Number(dolar?.oficial?.venta) || 0;
  const oficialCompra = Number(dolar?.oficial?.compra) || 0;

  // Saldo neto en USD acumulado (compras suman, ventas restan)
  const saldoUsd = inversiones
    .filter((inv) => inv.tipo === 'dolar')
    .reduce((acc, inv) => acc + Number(inv.cantidadUsd || 0), 0);

  // Valuación de USD en ARS al oficial de venta del día
  const valorDolaresEnPesos = saldoUsd * oficialVenta;

  // Resto de tramos (en ARS)
  const totalOtrosTramos = inversiones
    .filter((inv) => inv.tipo !== 'dolar')
    .reduce((acc, inv) => acc + Number(inv.monto || 0), 0);

  const totalInversionesPesos = valorDolaresEnPesos + totalOtrosTramos;

  // Balance disponible mensual
  const ingresosCobrados = movimientos
    .filter((m) => m.tipo === 'income' && m.estado === 'paid')
    .reduce((acc, m) => acc + Number(m.monto), 0);
  const egresosPagados = movimientos
    .filter((m) => m.tipo === 'expense' && m.estado === 'paid')
    .reduce((acc, m) => acc + Number(m.monto), 0);
  const balanceDisponible = ingresosCobrados - egresosPagados;

  // Estado formulario general
  const [tipo, setTipo] = useState('dolar');
  const [monto, setMonto] = useState('');
  const [nota, setNota] = useState('');
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [origenBalance, setOrigenBalance] = useState(true);

  // Estado específico USD (compra / venta)
  const [modoUsd, setModoUsd] = useState('compra'); // 'compra' | 'venta'
  const [tcCompra, setTcCompra] = useState(oficialCompra || '');
  const [tcVenta, setTcVenta] = useState(oficialVenta || '');
  const [usdAVender, setUsdAVender] = useState('');

  const usdCalculados =
    Number(monto) > 0 && Number(tcCompra) > 0
      ? (Number(monto) / Number(tcCompra)).toFixed(2)
      : '0.00';

  const pesosEstimadosVenta =
    Number(usdAVender) > 0 && Number(tcVenta) > 0
      ? Math.round(Number(usdAVender) * Number(tcVenta))
      : 0;

  const formatMoney = (num) =>
    '$ ' + Number(num || 0).toLocaleString('es-AR', { maximumFractionDigits: 0 });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (tipo === 'dolar') {
      if (modoUsd === 'compra') {
        if (!monto || Number(monto) <= 0 || !tcCompra || Number(tcCompra) <= 0) return;
        comprarDolares({
          montoPesos: Number(monto),
          cotizacionCompra: Number(tcCompra),
          nota: nota.trim(),
          fecha,
          origenBalance,
        });
        setMonto('');
      } else {
        if (!usdAVender || Number(usdAVender) <= 0 || !tcVenta || Number(tcVenta) <= 0) return;
        if (Number(usdAVender) > saldoUsd) return;
        venderDolares({
          cantidadUsd: Number(usdAVender),
          cotizacionVenta: Number(tcVenta),
          nota: nota.trim(),
          fecha,
          acreditarEnBalance: origenBalance,
        });
        setUsdAVender('');
      }
      setNota('');
      return;
    }

    if (!monto || Number(monto) <= 0) return;
    transferirDesdeBalance({
      tipo,
      monto: Number(monto),
      moneda: 'ARS',
      nota: nota.trim(),
      fecha,
      origenBalance,
    });
    setMonto('');
    setNota('');
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-carbon">Inversiones y Ahorros</h2>
        <p className="text-xs text-piedra">
          Balance disponible: <strong>{formatMoney(balanceDisponible)}</strong>
        </p>
        <p className="text-xs text-carbon mt-0.5">
          Total inversiones (ARS): <strong>{formatMoney(totalInversionesPesos)}</strong>
          {oficialVenta > 0 && (
            <span className="text-[11px] text-piedra ml-1">
              (USD a oficial venta ${oficialVenta})
            </span>
          )}
        </p>
      </div>

      {/* Tarjetas por tramo */}
      <section className="grid grid-cols-2 gap-2.5">
        {TIPOS_INVERSION.map((t) => {
          const esDolar = t.id === 'dolar';
          const valorMostrar = esDolar
            ? `${saldoUsd.toLocaleString('es-AR', { maximumFractionDigits: 2 })} USD`
            : formatMoney(
                inversiones
                  .filter((inv) => inv.tipo === t.id)
                  .reduce((acc, inv) => acc + Number(inv.monto || 0), 0)
              );

          return (
            <div key={t.id} className="card-editorial rounded-2xl p-3.5">
              <span className="text-[10px] font-bold uppercase text-piedra">
                {t.label}
              </span>
              <div className="text-sm font-bold text-carbon mt-1">
                {valorMostrar}
              </div>
              {esDolar && (
                <span className="text-[10px] text-piedra block mt-0.5">
                  Valuado: {formatMoney(valorDolaresEnPesos)}
                </span>
              )}
            </div>
          );
        })}
      </section>

      {/* Formulario */}
      <form onSubmit={handleSubmit} className="card-editorial rounded-3xl p-4 space-y-3">
        <select
          value={tipo}
          onChange={(e) => setTipo(e.target.value)}
          className="w-full bg-crema border border-beige rounded-xl px-3 py-2.5 text-xs font-bold text-carbon"
        >
          {TIPOS_INVERSION.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>

        {tipo === 'dolar' ? (
          <>
            <div className="grid grid-cols-2 gap-2 bg-arena p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => setModoUsd('compra')}
                className={`py-2 rounded-xl text-xs font-bold ${
                  modoUsd === 'compra' ? 'bg-carbon text-crema' : 'text-piedra'
                }`}
              >
                Comprar USD
              </button>
              <button
                type="button"
                onClick={() => setModoUsd('venta')}
                className={`py-2 rounded-xl text-xs font-bold ${
                  modoUsd === 'venta' ? 'bg-carbon text-crema' : 'text-piedra'
                }`}
              >
                Vender USD
              </button>
            </div>

            {modoUsd === 'compra' ? (
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="Monto en pesos ($)"
                  value={monto}
                  onChange={(e) => setMonto(e.target.value)}
                  required
                  className="bg-crema border border-beige rounded-xl px-3 py-2.5 text-xs font-bold text-carbon"
                />
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="Valor compra USD"
                  value={tcCompra}
                  onChange={(e) => setTcCompra(e.target.value)}
                  required
                  className="bg-crema border border-beige rounded-xl px-3 py-2.5 text-xs font-bold text-carbon"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  max={saldoUsd || undefined}
                  placeholder={`USD a vender (disp. ${saldoUsd})`}
                  value={usdAVender}
                  onChange={(e) => setUsdAVender(e.target.value)}
                  required
                  className="bg-crema border border-beige rounded-xl px-3 py-2.5 text-xs font-bold text-carbon"
                />
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="Valor venta USD"
                  value={tcVenta}
                  onChange={(e) => setTcVenta(e.target.value)}
                  required
                  className="bg-crema border border-beige rounded-xl px-3 py-2.5 text-xs font-bold text-carbon"
                />
              </div>
            )}

            <p className="text-[11px] text-piedra">
              {modoUsd === 'compra'
                ? `Recibís aprox.: ${usdCalculados} USD`
                : `Recibís aprox.: ${formatMoney(pesosEstimadosVenta)} ARS`}
            </p>
          </>
        ) : (
          <input
            type="number"
            min="1"
            step="0.01"
            placeholder="Monto ($ ARS)"
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
            required
            className="w-full bg-crema border border-beige rounded-xl px-3 py-2.5 text-xs font-bold text-carbon"
          />
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="bg-crema border border-beige rounded-xl px-3 py-2 text-xs font-semibold text-carbon"
          />
          <input
            type="text"
            placeholder="Nota opcional"
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            className="bg-crema border border-beige rounded-xl px-3 py-2 text-xs text-carbon"
          />
        </div>

        <label className="flex items-center gap-2 text-xs text-piedra">
          <input
            type="checkbox"
            checked={origenBalance}
            onChange={(e) => setOrigenBalance(e.target.checked)}
          />
          {tipo === 'dolar' && modoUsd === 'venta'
            ? 'Acreditar pesos en el balance mensual (ingreso)'
            : 'Descontar del balance mensual (egreso)'}
        </label>

        <button
          type="submit"
          className="w-full bg-carbon text-crema font-bold text-xs py-3 rounded-xl"
        >
          {tipo === 'dolar'
            ? modoUsd === 'compra'
              ? 'Confirmar Compra USD'
              : 'Confirmar Venta USD'
            : 'Registrar Pase'}
        </button>
      </form>

      {/* Historial */}
      <div className="space-y-2 pb-4">
        {inversiones.map((inv) => {
          const esDolar = inv.tipo === 'dolar';
          return (
            <div
              key={inv.id}
              className="card-editorial rounded-2xl p-3.5 flex items-center justify-between gap-2"
            >
              <div>
                <span className="text-[10px] font-bold bg-arena px-2 py-0.5 rounded-full text-carbon">
                  {esDolar
                    ? `${inv.operacion === 'venta' ? 'Venta' : 'Compra'} USD @ $${inv.cotizacion}`
                    : inv.tipo}
                </span>
                <p className="text-xs font-bold text-carbon mt-1">
                  {inv.nota || inv.fecha}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-carbon">
                  {esDolar
                    ? `${Number(inv.cantidadUsd).toLocaleString('es-AR', { maximumFractionDigits: 2 })} USD`
                    : formatMoney(inv.monto)}
                </span>
                <button
                  type="button"
                  onClick={() => eliminarInversion(inv.id)}
                  className="text-[11px] font-bold bg-terracota-light text-terracota-dark px-2 py-1 rounded-lg"
                >
                  ✕
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
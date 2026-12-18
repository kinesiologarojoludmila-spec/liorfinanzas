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
    movimientos,
    inversiones = [],
    transferirDesdeBalance,
    eliminarInversion,
  } = useApp();

  const [tipo, setTipo] = useState('dolar');
  const [monto, setMonto] = useState('');
  const [moneda, setMoneda] = useState('ARS');
  const [nota, setNota] = useState('');
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [origenBalance, setOrigenBalance] = useState(true);

  const ingresosCobrados = movimientos
    .filter((m) => m.tipo === 'income' && m.estado === 'paid')
    .reduce((acc, m) => acc + Number(m.monto), 0);

  const egresosPagados = movimientos
    .filter((m) => m.tipo === 'expense' && m.estado === 'paid')
    .reduce((acc, m) => acc + Number(m.monto), 0);

  const balanceDisponible = ingresosCobrados - egresosPagados;

  const formatMoney = (num) =>
    '$ ' + Number(num).toLocaleString('es-AR', { maximumFractionDigits: 0 });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!monto || Number(monto) <= 0) return;

    transferirDesdeBalance({
      tipo,
      monto: Number(monto),
      moneda,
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
      </div>

      {/* Resumen por tramo */}
      <section className="grid grid-cols-2 gap-2.5">
        {TIPOS_INVERSION.map((t) => {
          const totalTipo = inversiones
            .filter((inv) => inv.tipo === t.id)
            .reduce((acc, inv) => acc + Number(inv.monto), 0);

          return (
            <div key={t.id} className="card-editorial rounded-2xl p-3.5">
              <span className="text-[10px] font-bold uppercase text-piedra">
                {t.label}
              </span>
              <div className="text-sm font-bold text-carbon mt-1">
                {formatMoney(totalTipo)}
              </div>
            </div>
          );
        })}
      </section>

      {/* Pase desde balance mensual */}
      <form onSubmit={handleSubmit} className="card-editorial rounded-3xl p-4 space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-carbon">
          + Pasar al ahorro / inversión
        </span>

        <div className="grid grid-cols-2 gap-2.5">
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            className="bg-crema border border-beige rounded-xl px-3 py-2.5 text-xs font-bold text-carbon"
          >
            {TIPOS_INVERSION.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="1"
            step="0.01"
            placeholder="Monto ($)"
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
            required
            className="bg-crema border border-beige rounded-xl px-3 py-2.5 text-xs font-bold text-carbon"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <select
            value={moneda}
            onChange={(e) => setMoneda(e.target.value)}
            className="bg-crema border border-beige rounded-xl px-3 py-2 text-xs font-semibold text-carbon"
          >
            <option value="ARS">ARS</option>
            <option value="USD">USD</option>
          </select>
          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="bg-crema border border-beige rounded-xl px-3 py-2 text-xs font-semibold text-carbon"
          />
        </div>

        <input
          type="text"
          placeholder="Nota opcional (ej. MEP, FCI money market...)"
          value={nota}
          onChange={(e) => setNota(e.target.value)}
          className="w-full bg-crema border border-beige rounded-xl px-3.5 py-2.5 text-xs text-carbon"
        />

        <label className="flex items-center gap-2 text-xs text-piedra">
          <input
            type="checkbox"
            checked={origenBalance}
            onChange={(e) => setOrigenBalance(e.target.checked)}
          />
          Descontar del balance mensual (registra egreso)
        </label>

        <button
          type="submit"
          className="w-full bg-carbon text-crema font-bold text-xs py-3 rounded-xl"
        >
          Registrar Pase
        </button>
      </form>

      {/* Historial */}
      <div className="space-y-2 pb-4">
        {inversiones.map((inv) => {
          const labelTipo =
            TIPOS_INVERSION.find((t) => t.id === inv.tipo)?.label || inv.tipo;
          return (
            <div
              key={inv.id}
              className="card-editorial rounded-2xl p-3.5 flex items-center justify-between gap-2"
            >
              <div>
                <span className="text-[10px] font-bold bg-arena px-2 py-0.5 rounded-full text-carbon">
                  {labelTipo} · {inv.moneda}
                </span>
                <p className="text-xs font-bold text-carbon mt-1">
                  {inv.nota || inv.fecha}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-carbon">
                  {formatMoney(inv.monto)}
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
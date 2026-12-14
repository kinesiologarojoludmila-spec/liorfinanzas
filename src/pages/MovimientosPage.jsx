import { useState } from 'react';
import { useApp } from '../context/AppContext';

export function MovimientosPage() {
  const {
    movimientos,
    agregarMovimiento,
    editarMovimiento,
    toggleEstadoMovimiento,
    eliminarMovimiento,
  } = useApp();

  // Estados del formulario
  const [tipo, setTipo] = useState('income');
  const [monto, setMonto] = useState('');
  const [motivo, setMotivo] = useState('');
  const [categoria, setCategoria] = useState('Consultorio');
  const [estado, setEstado] = useState('paid');
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);

  // Estado para saber si estamos editando un registro existente
  const [editandoId, setEditandoId] = useState(null);
  const [filtro, setFiltro] = useState('all');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!monto || Number(monto) <= 0 || !motivo.trim()) return;

    const datosMovimiento = {
      tipo,
      monto: Number(monto),
      motivo: motivo.trim(),
      categoria,
      estado,
      fecha,
    };

    if (editandoId) {
      editarMovimiento(editandoId, datosMovimiento);
      setEditandoId(null);
    } else {
      agregarMovimiento(datosMovimiento);
    }

    // Limpiar formulario
    setMonto('');
    setMotivo('');
  };

  const iniciarEdicion = (mov) => {
    setEditandoId(mov.id);
    setTipo(mov.tipo);
    setMonto(mov.monto);
    setMotivo(mov.motivo);
    setCategoria(mov.categoria);
    setEstado(mov.estado);
    setFecha(mov.fecha);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setMonto('');
    setMotivo('');
  };

  // Filtrado dinámico para la vista (Leer)
  const movimientosFiltrados = movimientos.filter((m) => {
    if (filtro === 'income') return m.tipo === 'income';
    if (filtro === 'expense') return m.tipo === 'expense';
    if (filtro === 'pending') return m.estado === 'pending';
    return true;
  });

  const formatMoney = (num) =>
    '$ ' + Number(num).toLocaleString('es-AR', { maximumFractionDigits: 0 });

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-carbon">Gestión de Movimientos</h2>
        <p className="text-xs text-piedra">
          Creá, editá o cambiá el estado de tus ingresos y egresos
        </p>
      </div>

      {/* FORMULARIO CREAR / EDITAR */}
      <form onSubmit={handleSubmit} className="card-editorial rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-carbon">
            {editandoId ? '✎ Editando Registro' : '+ Nuevo Movimiento'}
          </span>
          {editandoId && (
            <button
              type="button"
              onClick={cancelarEdicion}
              className="text-[11px] font-bold text-terracota-dark underline"
            >
              Cancelar edición
            </button>
          )}
        </div>

        {/* Selector Ingreso / Egreso */}
        <div className="grid grid-cols-2 gap-2 bg-arena p-1 rounded-2xl">
          <button
            type="button"
            onClick={() => setTipo('income')}
            className={`py-2 rounded-xl text-xs font-bold transition ${
              tipo === 'income' ? 'bg-menta text-white shadow-xs' : 'text-piedra'
            }`}
          >
            + Ingreso
          </button>
          <button
            type="button"
            onClick={() => setTipo('expense')}
            className={`py-2 rounded-xl text-xs font-bold transition ${
              tipo === 'expense' ? 'bg-terracota text-white shadow-xs' : 'text-piedra'
            }`}
          >
            − Egreso
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="bg-crema border border-beige rounded-xl px-3 py-2.5 text-xs font-bold text-carbon"
          >
            <option value="Consultorio">🩺 Consultorio</option>
            <option value="Hogar">🏡 Hogar</option>
            <option value="Departamento">🏢 Departamento</option>
            <option value="Emprendimiento">✨ Emprendimiento</option>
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

        <input
          type="text"
          placeholder="Motivo o concepto (Ej. Honorarios, Alquiler...)"
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          required
          className="w-full bg-crema border border-beige rounded-xl px-3.5 py-2.5 text-xs font-medium text-carbon"
        />

        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            required
            className="bg-crema border border-beige rounded-xl px-3 py-2 text-xs font-semibold text-carbon"
          />
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            className="bg-crema border border-beige rounded-xl px-3 py-2 text-xs font-semibold text-carbon"
          >
            <option value="paid">{tipo === 'income' ? 'Cobrado' : 'Pagado'}</option>
            <option value="pending">Pendiente</option>
          </select>
        </div>

        <button
          type="submit"
          className={`w-full text-white font-bold text-xs py-3 rounded-xl transition ${
            editandoId
              ? 'bg-oro-dark hover:bg-oro'
              : tipo === 'income'
              ? 'bg-menta hover:bg-menta-dark'
              : 'bg-terracota hover:bg-terracota-dark'
          }`}
        >
          {editandoId ? 'Guardar Cambios' : tipo === 'income' ? 'Registrar Ingreso' : 'Registrar Egreso'}
        </button>
      </form>

      {/* FILTROS */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { id: 'all', label: 'Todos' },
          { id: 'income', label: 'Ingresos' },
          { id: 'expense', label: 'Egresos' },
          { id: 'pending', label: 'Pendientes' },
        ].map((chip) => (
          <button
            key={chip.id}
            onClick={() => setFiltro(chip.id)}
            className={`text-xs font-semibold px-4 py-1.5 rounded-full transition ${
              filtro === chip.id ? 'bg-carbon text-crema' : 'bg-arena text-piedra'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* LISTADO DE MOVIMIENTOS (LEER, EDITAR, ELIMINAR) */}
      <div className="space-y-2.5 pb-4">
        {movimientosFiltrados.length === 0 ? (
          <div className="card-editorial rounded-2xl p-6 text-center text-xs text-piedra">
            No hay movimientos para mostrar en este filtro.
          </div>
        ) : (
          movimientosFiltrados.map((m) => {
            const esIngreso = m.tipo === 'income';
            const estaPago = m.estado === 'paid';
            return (
              <div
                key={m.id}
                className="card-editorial rounded-2xl p-3.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold bg-arena text-carbon px-2 py-0.5 rounded-full">
                      {m.categoria}
                    </span>
                    <span className="text-[10px] text-piedra">{m.fecha}</span>
                  </div>
                  <h4 className="text-sm font-bold text-carbon truncate mt-1">
                    {m.motivo}
                  </h4>
                  <button
                    onClick={() => toggleEstadoMovimiento(m.id)}
                    className={`mt-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      estaPago
                        ? 'bg-menta-light text-menta-dark'
                        : 'bg-ambar-light text-ambar'
                    }`}
                  >
                    {estaPago ? (esIngreso ? '✓ Cobrado' : '✓ Pagado') : '◷ Pendiente'}
                  </button>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <span
                    className={`text-sm font-bold ${
                      esIngreso ? 'text-menta-dark' : 'text-terracota-dark'
                    }`}
                  >
                    {esIngreso ? '+' : '−'}
                    {formatMoney(m.monto)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => iniciarEdicion(m)}
                      title="Editar"
                      className="text-[11px] font-bold bg-arena hover:bg-beige text-carbon px-2 py-1 rounded-lg"
                    >
                      ✎
                    </button>
                    <button
                      onClick={() => eliminarMovimiento(m.id)}
                      title="Eliminar"
                      className="text-[11px] font-bold bg-terracota-light hover:bg-terracota text-terracota-dark hover:text-white px-2 py-1 rounded-lg transition"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
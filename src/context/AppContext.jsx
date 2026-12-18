import { createContext, useContext, useState, useEffect } from 'react';
import { fetchTareasIniciales, fetchCotizacionesDolar } from '../services/api';

const AppContext = createContext();

export function AppProvider({ children }) {
  // 1. Estados de carga y error (requisito obligatorio de la consigna)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 2. Estados de datos (Tareas desde API + Dólar desde API + Finanzas locales)
  const [tareas, setTareas] = useState([]);
  const [dolar, setDolar] = useState(null);
  const [movimientos, setMovimientos] = useState([
    { id: 1, tipo: 'income', monto: 450000, motivo: 'Honorarios Consultorio', categoria: 'Trabajo', estado: 'paid', fecha: '2026-12-05' },
    { id: 2, tipo: 'expense', monto: 120000, motivo: 'Expensas y Servicios', categoria: 'Hogar', estado: 'paid', fecha: '2026-12-08' },
  ]);

  // 3. Efecto que se ejecuta UNA vez al abrir la app para consumir las APIs
  useEffect(() => {
    async function cargarDatos() {
      try {
        setLoading(true);
        setError(null);
        const [dolaresData] = await Promise.all([
          fetchTareasIniciales(),
          fetchCotizacionesDolar(),
        ]);
        setTareas([]);
        setDolar(dolaresData); // Ahora guarda { blue: {...}, oficial: {...} }
      } catch (err) {
        setError(err.message || 'Ocurrió un error al conectar con las APIs');
      } finally {
        setLoading(false);
      }
    }
    cargarDatos();
  }, []);

  // Categorías derivadas de tus movimientos iniciales + General
  const [categoriasGasto, setCategoriasGasto] = useState([
    'Trabajo',
    'Hogar',
    'Personal',
    'Finanzas',
    'Salud y Bienestar',
    'Proyectos y Emprendimientos',
  ]);
  const [inversiones, setInversiones] = useState([]);

  // ================= CRUD DE CATEGORÍAS DE GASTO =================
  const agregarCategoria = (nombre) => {
    const limpia = nombre.trim();
    if (!limpia) return;
    setCategoriasGasto((prev) => (prev.includes(limpia) ? prev : [...prev, limpia]));
  };

  const editarCategoria = (nombreAnterior, nombreNuevo) => {
    const limpia = nombreNuevo.trim();
    if (!limpia || limpia === nombreAnterior) return;

    setCategoriasGasto((prev) =>
      prev.map((cat) => (cat === nombreAnterior ? limpia : cat))
    );
    setMovimientos((prev) =>
      prev.map((m) =>
        m.categoria === nombreAnterior ? { ...m, categoria: limpia } : m
      )
    );
  };

  const eliminarCategoria = (nombre) => {
    setCategoriasGasto((prev) => prev.filter((cat) => cat !== nombre));
    setMovimientos((prev) =>
      prev.map((m) =>
        m.categoria === nombre ? { ...m, categoria: 'General' } : m
      )
    );
  };

  // ================= INVERSIONES Y AHORROS =================
  const transferirDesdeBalance = ({
    tipo,
    monto,
    moneda = 'ARS',
    nota = '',
    fecha = new Date().toISOString().slice(0, 10),
    origenBalance = true,
  }) => {
    const montoNum = Number(monto);
    if (!tipo || Number.isNaN(montoNum) || montoNum <= 0) return;

    const nuevaInversion = {
      id: Date.now(),
      tipo,
      monto: montoNum,
      moneda,
      nota,
      fecha,
      origenBalance: Boolean(origenBalance),
    };

    setInversiones((prev) => [nuevaInversion, ...prev]);

    if (origenBalance) {
      setMovimientos((prev) => [
        {
          id: Date.now() + 1,
          tipo: 'expense',
          monto: montoNum,
          motivo: nota || `Inversión (${tipo})`,
          categoria: 'Inversiones',
          estado: 'paid',
          fecha,
        },
        ...prev,
      ]);
    }
  };

  const comprarDolares = ({
    montoPesos,
    cotizacionCompra,
    nota = '',
    fecha = new Date().toISOString().slice(0, 10),
    origenBalance = true,
  }) => {
    const pesos = Number(montoPesos);
    const tc = Number(cotizacionCompra);
    if (Number.isNaN(pesos) || pesos <= 0 || Number.isNaN(tc) || tc <= 0) return;

    const cantidadUsd = Number((pesos / tc).toFixed(4));

    setInversiones((prev) => [
      {
        id: Date.now(),
        tipo: 'dolar',
        operacion: 'compra',
        monto: pesos,
        cantidadUsd,
        cotizacion: tc,
        moneda: 'USD',
        nota: nota || `Compra USD @ $${tc}`,
        fecha,
        origenBalance: Boolean(origenBalance),
      },
      ...prev,
    ]);

    if (origenBalance) {
      setMovimientos((prev) => [
        {
          id: Date.now() + 1,
          tipo: 'expense',
          monto: pesos,
          motivo: nota || `Compra USD (${cantidadUsd} @ $${tc})`,
          categoria: 'Inversiones',
          estado: 'paid',
          fecha,
        },
        ...prev,
      ]);
    }
  };

  const venderDolares = ({
    cantidadUsd,
    cotizacionVenta,
    nota = '',
    fecha = new Date().toISOString().slice(0, 10),
    acreditarEnBalance = true,
  }) => {
    const usd = Number(cantidadUsd);
    const tcVenta = Number(cotizacionVenta);
    if (Number.isNaN(usd) || usd <= 0 || Number.isNaN(tcVenta) || tcVenta <= 0) return;

    const pesosRecibidos = Math.round(usd * tcVenta);

    setInversiones((prev) => [
      {
        id: Date.now(),
        tipo: 'dolar',
        operacion: 'venta',
        monto: pesosRecibidos,
        cantidadUsd: -usd,
        cotizacion: tcVenta,
        moneda: 'USD',
        nota: nota || `Venta USD @ $${tcVenta}`,
        fecha,
        origenBalance: Boolean(acreditarEnBalance),
      },
      ...prev,
    ]);

    if (acreditarEnBalance) {
      setMovimientos((prev) => [
        {
          id: Date.now() + 1,
          tipo: 'income',
          monto: pesosRecibidos,
          motivo: nota || `Venta USD (${usd} @ $${tcVenta})`,
          categoria: 'Inversiones',
          estado: 'paid',
          fecha,
        },
        ...prev,
      ]);
    }
  };

  const eliminarInversion = (id) => {
    setInversiones((prev) => prev.filter((inv) => inv.id !== id));
  };

  const [categoriasTarea, setCategoriasTarea] = useState([
    'Trabajo',
    'Hogar',
    'Personal',
    'Finanzas',
    'Salud y Bienestar',
    'Proyectos y Emprendimientos',
    'General',
  ]);

  const agregarCategoriaTarea = (nombre) => {
    const limpia = nombre.trim();
    if (!limpia) return;
    setCategoriasTarea((prev) => (prev.includes(limpia) ? prev : [...prev, limpia]));
  };

  const editarCategoriaTarea = (nombreAnterior, nombreNuevo) => {
    const limpia = nombreNuevo.trim();
    if (!limpia || limpia === nombreAnterior) return;

    setCategoriasTarea((prev) =>
      prev.map((cat) => (cat === nombreAnterior ? limpia : cat))
    );
    // Actualiza también las tareas que ya tenían esa categoría
    setTareas((prev) =>
      prev.map((t) =>
        t.categoria === nombreAnterior ? { ...t, categoria: limpia } : t
      )
    );
  };

  const eliminarCategoriaTarea = (nombre) => {
    if (nombre === 'General') return;
    setCategoriasTarea((prev) => prev.filter((cat) => cat !== nombre));
    // Pasa las tareas huérfanas a 'General'
    setTareas((prev) =>
      prev.map((t) =>
        t.categoria === nombre ? { ...t, categoria: 'General' } : t
      )
    );
  };

  // ================= CRUD DE TAREAS =================
  const agregarTarea = (titulo, categoria = 'General') => {
    const nueva = {
      id: Date.now(),
      titulo,
      completada: false,
      categoria,
    };
    setTareas([nueva, ...tareas]);
  };

  const editarTarea = (id, nuevoTitulo, nuevaCategoria) => {
    setTareas(
      tareas.map((t) =>
        t.id === id ? { ...t, titulo: nuevoTitulo, categoria: nuevaCategoria } : t
      )
    );
  };

  const toggleTarea = (id) => {
    setTareas(
      tareas.map((t) =>
        t.id === id ? { ...t, completada: !t.completada } : t
      )
    );
  };

  const eliminarTarea = (id) => {
    setTareas(tareas.filter((t) => t.id !== id));
  };

  // ================= CRUD DE MOVIMIENTOS FINANCIEROS =================
  const agregarMovimiento = (nuevoMov) => {
    setMovimientos([{ ...nuevoMov, id: Date.now() }, ...movimientos]);
  };

  const editarMovimiento = (id, movActualizado) => {
    setMovimientos(
      movimientos.map((m) => (m.id === id ? { ...movActualizado, id } : m))
    );
  };

  const toggleEstadoMovimiento = (id) => {
    setMovimientos(
      movimientos.map((m) =>
        m.id === id ? { ...m, estado: m.estado === 'paid' ? 'pending' : 'paid' } : m
      )
    );
  };

  const eliminarMovimiento = (id) => {
    setMovimientos(movimientos.filter((m) => m.id !== id));
  };

  return (
    <AppContext.Provider
      value={{
        loading,
        error,
        dolar,
        tareas,
        agregarTarea,
        editarTarea,
        toggleTarea,
        eliminarTarea,
        movimientos,
        agregarMovimiento,
        editarMovimiento,
        toggleEstadoMovimiento,
        eliminarMovimiento,
        categoriasGasto,
        agregarCategoria,
        editarCategoria,
        eliminarCategoria,
        inversiones,
        transferirDesdeBalance,
        comprarDolares,
        venderDolares,
        eliminarInversion,
        categoriasTarea,
        agregarCategoriaTarea,
        editarCategoriaTarea,
        eliminarCategoriaTarea,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// Hook personalizado para consumir el contexto fácilmente en cualquier página
export function useApp() {
  return useContext(AppContext);
}
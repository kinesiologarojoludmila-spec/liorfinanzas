import { useState } from 'react';
import { useApp } from '../context/AppContext';

export function TareasPage() {
  const {
  loading,
  error,
  tareas,
  agregarTarea,
  editarTarea,
  toggleTarea,
  eliminarTarea,
  categoriasTarea = [],
  agregarCategoriaTarea,
  editarCategoriaTarea,
  eliminarCategoriaTarea,
} = useApp();

  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState('Finanzas');
  const [editandoId, setEditandoId] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!titulo.trim()) return;

    if (editandoId) {
      editarTarea(editandoId, titulo.trim(), categoria);
      setEditandoId(null);
    } else {
      agregarTarea(titulo.trim(), categoria);
    }
    setTitulo('');
  };

  const iniciarEdicion = (tarea) => {
    setEditandoId(tarea.id);
    setTitulo(tarea.titulo);
    setCategoria(tarea.categoria || 'General');
  };

  if (loading) {
    return (
      <div className="card-editorial rounded-3xl p-8 text-center">
        <p className="text-xs font-bold text-carbon animate-pulse">
          Cargando tareas desde la API pública...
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
      <div>
        <h2 className="text-lg font-bold text-carbon">Tareas y Compromisos</h2>
        <p className="text-xs text-piedra">
          Datos iniciales desde API externa · Gestión CRUD local
        </p>
      </div>

      {/* FORMULARIO CREAR / EDITAR TAREA */}
      <form onSubmit={handleSubmit} className="card-editorial rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-carbon">
            {editandoId ? '✎ Editando Tarea' : '+ Nueva Tarea'}
          </span>
          {editandoId && (
            <button
              type="button"
              onClick={() => {
                setEditandoId(null);
                setTitulo('');
              }}
              className="text-[11px] font-bold text-terracota-dark underline"
            >
              Cancelar
            </button>
          )}
        </div>

        <input
          type="text"
          placeholder="Ej. Pagar vencimiento AFIP, Comprar dólares..."
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          required
          className="w-full bg-crema border border-beige rounded-xl px-3.5 py-2.5 text-xs font-medium text-carbon"
        />

        <div className="flex gap-2">
          <select
        value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          className="bg-crema border border-beige rounded-xl px-3 py-2.5 text-xs font-bold text-carbon"
          >
        {categoriasTarea.map((cat) => (
          <option key={cat} value={cat}>
          {cat}
          </option>
          ))}
          </select>

          <button
            type="submit"
            className="flex-1 bg-carbon hover:bg-carbon/90 text-crema font-bold text-xs py-2.5 rounded-xl transition"
          >
            {editandoId ? 'Actualizar Tarea' : 'Agregar Tarea'}
          </button>
        </div>
      </form>


      {/* LISTA DE TAREAS */}
      <section className="card-editorial rounded-3xl p-4 space-y-2.5">
  <span className="text-xs font-bold uppercase tracking-wider text-carbon">
    Categorías de Tareas
  </span>

  <form
    onSubmit={(e) => {
      e.preventDefault();
      const input = e.currentTarget.elements.nuevaCatTarea;
      if (!input.value.trim()) return;
      agregarCategoriaTarea(input.value);
      input.value = '';
    }}
    className="flex gap-2"
  >
    <input
      name="nuevaCatTarea"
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

  <div className="flex flex-wrap gap-1.5">
    {categoriasTarea.map((cat) => (
      <div
        key={cat}
        className="flex items-center gap-1 bg-arena px-2.5 py-1 rounded-full text-[11px] font-semibold text-carbon"
      >
        <span>{cat}</span>
        <button
          type="button"
          onClick={() => {
            const nuevo = window.prompt('Nuevo nombre:', cat);
            if (nuevo) editarCategoriaTarea(cat, nuevo);
          }}
          className="text-[10px] hover:opacity-70"
          title="Renombrar"
        >
          ✎
        </button>
        {cat !== 'General' && (
          <button
            type="button"
            onClick={() => eliminarCategoriaTarea(cat)}
            className="text-[10px] text-terracota-dark hover:opacity-70"
            title="Eliminar"
          >
            ✕
          </button>
        )}
      </div>
    ))}
  </div>
</section>
      

      {/* LISTA DE TAREAS */}
      <div className="space-y-2.5 pb-4">
        {tareas.map((t) => (
          <div
            key={t.id}
            className={`card-editorial rounded-2xl p-3.5 flex items-center justify-between gap-2.5 transition ${
              t.completada ? 'opacity-65' : ''
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => toggleTarea(t.id)}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition ${
                  t.completada
                    ? 'bg-menta border-menta text-white'
                    : 'border-beige bg-crema text-transparent'
                }`}
              >
                ✓
              </button>
              <div className="min-w-0">
                <span className="text-[10px] font-bold bg-arena text-piedra px-2 py-0.5 rounded-full">
                  {t.categoria}
                </span>
                <p
                  className={`text-xs font-semibold text-carbon mt-1 ${
                    t.completada ? 'line-through text-piedra' : ''
                  }`}
                >
                  {t.titulo}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => iniciarEdicion(t)}
                title="Editar tarea"
                className="text-[11px] font-bold bg-arena hover:bg-beige text-carbon px-2 py-1 rounded-lg"
              >
                ✎
              </button>
              <button
                onClick={() => eliminarTarea(t.id)}
                title="Eliminar tarea"
                className="text-[11px] font-bold bg-terracota-light hover:bg-terracota text-terracota-dark hover:text-white px-2 py-1 rounded-lg transition"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
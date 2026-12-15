// Servicio encargado exclusivamente de comunicarse con las APIs externas

export async function fetchTareasIniciales() {
  const response = await fetch('https://dummyjson.com/todos?limit=6');
  if (!response.ok) {
    throw new Error('No se pudieron cargar las tareas desde la API');
  }
  const data = await response.json();
  return data.todos.map((item) => ({
    id: item.id,
    titulo: item.todo,
    completada: item.completed,
    categoria: 'General',
  }));
}

export async function fetchCotizacionesDolar() {
  const [resBlue, resOficial] = await Promise.all([
    fetch('https://dolarapi.com/v1/dolares/blue'),
    fetch('https://dolarapi.com/v1/dolares/oficial'),
  ]);

  if (!resBlue.ok || !resOficial.ok) {
    throw new Error('Error al obtener las cotizaciones del dólar');
  }

  const [blue, oficial] = await Promise.all([
    resBlue.json(),
    resOficial.json(),
  ]);

  return { blue, oficial };
}
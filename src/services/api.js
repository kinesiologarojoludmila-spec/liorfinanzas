// Servicio encargado exclusivamente de comunicarse con las APIs externas

export async function fetchTareasIniciales() {
  const response = await fetch('https://dummyjson.com/todos?limit=6');
  if (!response.ok) {
    throw new Error('No se pudieron cargar las tareas desde la API');
  }
  const data = await response.json();
  // Adaptamos los datos de la API a un formato limpio en español para nuestra app
  return data.todos.map((item) => ({
    id: item.id,
    titulo: item.todo,
    completada: item.completed,
    categoria: 'General',
  }));
}

export async function fetchCotizacionDolar() {
  const response = await fetch('https://dolarapi.com/v1/dolares/blue');
  if (!response.ok) {
    throw new Error('Error al obtener la cotización del dólar');
  }
  return await response.json(); // Devuelve { compra, venta, fechaActualizacion, ... }
}

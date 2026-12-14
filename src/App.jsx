import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Header } from './components/Header';
import { Navbar } from './components/Navbar';
import { InformePage } from './pages/InformePage';
import { MovimientosPage } from './pages/MovimientosPage';
import { TareasPage } from './pages/TareasPage';
import { ContactoPage } from './pages/ContactoPage';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        {/* Componente fijo superior */}
        <Header />

        {/* Contenedor dinámico donde cambian las páginas */}
        <main className="max-w-lg w-full mx-auto px-4 pt-4 flex-1">
          <Routes>
            <Route path="/" element={<InformePage />} />
            <Route path="/movimientos" element={<MovimientosPage />} />
            <Route path="/tareas" element={<TareasPage />} />
            <Route path="/contacto" element={<ContactoPage />} />
          </Routes>
        </main>

        {/* Componente fijo inferior */}
        <Navbar />
      </div>
    </BrowserRouter>
  );
}

export default App;
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Header } from './components/Header';
import { Navbar } from './components/Navbar';
import { InformePage } from './pages/InformePage';
import { MovimientosPage } from './pages/MovimientosPage';
import { TareasPage } from './pages/TareasPage';
import { InversionesPage } from './pages/InversionesPage';
import { ContactoPage } from './pages/ContactoPage';

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="max-w-lg w-full mx-auto px-4 pt-4 flex-1">
            <Routes>
              <Route path="/" element={<InformePage />} />
              <Route path="/movimientos" element={<MovimientosPage />} />
              <Route path="/tareas" element={<TareasPage />} />
              <Route path="/inversiones" element={<InversionesPage />} />
              <Route path="/contacto" element={<ContactoPage />} />
            </Routes>
          </main>
          <Navbar />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
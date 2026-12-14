import { useState } from 'react';

export function ContactoPage() {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [mensaje, setMensaje] = useState('');

  // Estados para validación, carga, éxito y error
  const [erroresValidacion, setErroresValidacion] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [estadoEnvio, setEstadoEnvio] = useState(null); // 'success' | 'error' | null

  // Reemplazá este texto por tu Access Key real de Web3Forms
  const ACCESS_KEY = 'd5f28c57-949d-4f72-89f7-d1bb30d7d21e';

  const validarFormulario = () => {
    const nuevosErrores = {};
    if (!nombre.trim() || nombre.trim().length < 2) {
      nuevosErrores.nombre = 'Ingresá tu nombre (mínimo 2 caracteres).';
    }
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !regexEmail.test(email)) {
      nuevosErrores.email = 'Ingresá un correo electrónico válido.';
    }
    if (!mensaje.trim() || mensaje.trim().length < 10) {
      nuevosErrores.mensaje = 'El mensaje debe tener al menos 10 caracteres.';
    }
    setErroresValidacion(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEstadoEnvio(null);

    if (!validarFormulario()) return;

    try {
      setEnviando(true);
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: `Nuevo mensaje desde Lior Finanzas - ${nombre}`,
          from_name: 'Lior Finanzas App',
          name: nombre,
          email: email,
          message: mensaje,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setEstadoEnvio('success');
        setNombre('');
        setEmail('');
        setMensaje('');
        setErroresValidacion({});
      } else {
        setEstadoEnvio('error');
      }
    } catch (error) {
      setEstadoEnvio('error');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-carbon">Contacto y Soporte</h2>
        <p className="text-xs text-piedra">
          ¿Tenés dudas sobre Lior Finanzas? Escribinos y te respondemos por mail.
        </p>
      </div>

      {/* Mensaje de confirmación */}
      {estadoEnvio === 'success' && (
        <div className="bg-menta-light border border-menta rounded-2xl p-4 text-menta-dark">
          <p className="text-xs font-bold">✓ ¡Mensaje enviado correctamente!</p>
          <p className="text-[11px] mt-0.5">
            Revisá tu casilla de correo, ya recibimos tu consulta.
          </p>
        </div>
      )}

      {/* Mensaje de error */}
      {estadoEnvio === 'error' && (
        <div className="bg-terracota-light border border-terracota rounded-2xl p-4 text-terracota-dark">
          <p className="text-xs font-bold">⚠️ No se pudo enviar el mensaje</p>
          <p className="text-[11px] mt-0.5">
            Verificá tu conexión o que la Access Key de Web3Forms esté bien configurada.
          </p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="card-editorial rounded-3xl p-5 space-y-3.5"
      >
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-piedra mb-1">
            Nombre
          </label>
          <input
            type="text"
            placeholder="Tu nombre completo"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="w-full bg-crema border border-beige rounded-xl px-3.5 py-2.5 text-xs font-medium text-carbon"
          />
          {erroresValidacion.nombre && (
            <p className="text-[11px] font-semibold text-terracota-dark mt-1">
              {erroresValidacion.nombre}
            </p>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-piedra mb-1">
            Correo electrónico
          </label>
          <input
            type="email"
            placeholder="tuemail@ejemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-crema border border-beige rounded-xl px-3.5 py-2.5 text-xs font-medium text-carbon"
          />
          {erroresValidacion.email && (
            <p className="text-[11px] font-semibold text-terracota-dark mt-1">
              {erroresValidacion.email}
            </p>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-piedra mb-1">
            Mensaje
          </label>
          <textarea
            rows="4"
            placeholder="Escribí tu consulta o comentario..."
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            className="w-full bg-crema border border-beige rounded-xl px-3.5 py-2.5 text-xs font-medium text-carbon resize-none"
          />
          {erroresValidacion.mensaje && (
            <p className="text-[11px] font-semibold text-terracota-dark mt-1">
              {erroresValidacion.mensaje}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="w-full bg-carbon hover:bg-carbon/90 disabled:opacity-50 text-crema font-bold text-xs py-3.5 rounded-xl transition"
        >
          {enviando ? 'Enviando correo...' : 'Enviar Mensaje'}
        </button>
      </form>
    </div>
  );
}
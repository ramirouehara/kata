import { useEffect, useState } from 'react';
import './App.css';

const MENSAJES = {
  consultando: 'Consultando la API…',
  conectada: 'API conectada',
  error: 'La API no responde',
};

const ESPERA_MAXIMA_MS = 5000;

export function App() {
  const [estadoApi, setEstadoApi] = useState('consultando');

  useEffect(() => {
    // Cancela el pedido si el componente se desmonta antes de que llegue la respuesta.
    const controller = new AbortController();
    // Corta el pedido si la API tarda demasiado, para no quedar consultando para siempre.
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(ESPERA_MAXIMA_MS)]);

    fetch('/api/health', { signal })
      .then((response) => setEstadoApi(response.ok ? 'conectada' : 'error'))
      .catch(() => {
        // Si se canceló por el desmontaje, el componente ya no existe: no hay nada que actualizar.
        if (!controller.signal.aborted) setEstadoApi('error');
      });

    return () => controller.abort();
  }, []);

  return (
    <main className="inicio">
      <img className="inicio__isotipo" src="/isotipo.svg" alt="" />
      <h1 className="inicio__titulo">Kata</h1>
      <p className="inicio__bajada">Producción de video entre el equipo y sus clientes.</p>
      <p className={`inicio__estado inicio__estado--${estadoApi}`}>
        <code>/api/health</code> · {MENSAJES[estadoApi]}
      </p>
    </main>
  );
}

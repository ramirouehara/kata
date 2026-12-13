import { useEffect, useState } from 'react';
import './App.css';

const MENSAJES = {
  consultando: 'Consultando la API…',
  conectada: 'API conectada',
  error: 'La API no responde',
};

export function App() {
  const [estadoApi, setEstadoApi] = useState('consultando');

  useEffect(() => {
    fetch('/api/health')
      .then((response) => setEstadoApi(response.ok ? 'conectada' : 'error'))
      .catch(() => setEstadoApi('error'));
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

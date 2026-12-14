import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import { RUTA_CAMBIAR_CONTRASENA, RutaProtegida } from './components/RutaProtegida.jsx';
import { SesionProvider, useSesion } from './components/Sesion.jsx';
import { CambiarContrasena } from './pages/CambiarContrasena.jsx';
import { Login } from './pages/Login.jsx';
import './App.css';

export function App() {
  return (
    <SesionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path={RUTA_CAMBIAR_CONTRASENA}
            element={
              <RutaProtegida>
                <CambiarContrasena />
              </RutaProtegida>
            }
          />
          <Route
            path="*"
            element={
              <RutaProtegida>
                <Bienvenida />
              </RutaProtegida>
            }
          />
        </Routes>
      </BrowserRouter>
    </SesionProvider>
  );
}

// Pantalla provisoria hasta que esté el menú según el rol.
function Bienvenida() {
  const { usuario, salir } = useSesion();
  const [error, setError] = useState('');

  async function cerrarSesion() {
    try {
      await salir();
    } catch (errorApi) {
      setError(errorApi.message);
    }
  }

  return (
    <main className="inicio">
      <img className="inicio__isotipo" src="/isotipo.svg" alt="" />
      <h1 className="inicio__titulo">Hola, {usuario.nombre}</h1>
      <p className="inicio__bajada">
        Entró como <code>{usuario.rol}</code>.
      </p>
      <button className="inicio__salir" type="button" onClick={cerrarSesion}>
        Salir
      </button>
      {error && <p role="alert">{error}</p>}
    </main>
  );
}

import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { Layout } from './components/Layout.jsx';
import { RUTA_CAMBIAR_CONTRASENA, RutaProtegida } from './components/RutaProtegida.jsx';
import { SesionProvider, useSesion } from './components/Sesion.jsx';
import { CambiarContrasena } from './pages/CambiarContrasena.jsx';
import { Login } from './pages/Login.jsx';
import { SeccionVacia } from './pages/SeccionVacia.jsx';
import { seccionesDelRol } from './secciones.js';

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
            path="/*"
            element={
              <RutaProtegida>
                <SeccionesDelUsuario />
              </RutaProtegida>
            }
          />
        </Routes>
      </BrowserRouter>
    </SesionProvider>
  );
}

// Solo existen las rutas de las secciones de su rol: cualquier otra lo lleva a su inicio.
function SeccionesDelUsuario() {
  const { usuario } = useSesion();
  const secciones = seccionesDelRol(usuario.rol);

  return (
    <Routes>
      <Route element={<Layout />}>
        {secciones.map((seccion) => (
          <Route key={seccion.ruta} path={seccion.ruta} element={<SeccionVacia seccion={seccion} />} />
        ))}
        <Route path="*" element={<Navigate to={secciones[0].ruta} replace />} />
      </Route>
    </Routes>
  );
}

import { Navigate, useLocation } from 'react-router';
import { useSesion } from './Sesion.jsx';

export const RUTA_CAMBIAR_CONTRASENA = '/cambiar-contrasena';

// Muestra la pantalla solo con sesión; si no hay, manda al login y recuerda adónde iba.
// Con la contraseña provisoria, manda a cambiarla antes de mostrar cualquier otra pantalla.
// La seguridad real está en la API (responde 401 y 403): esto solo ordena la navegación.
export function RutaProtegida({ children }) {
  const { usuario } = useSesion();
  const location = useLocation();

  if (usuario === undefined) return null;
  if (usuario === null) {
    return <Navigate to="/login" replace state={{ desde: location.pathname }} />;
  }
  if (usuario.debeCambiarContrasena && location.pathname !== RUTA_CAMBIAR_CONTRASENA) {
    return <Navigate to={RUTA_CAMBIAR_CONTRASENA} replace />;
  }
  return children;
}

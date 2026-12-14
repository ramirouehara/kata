import { Navigate, useLocation } from 'react-router';
import { useSesion } from './Sesion.jsx';

// Muestra la pantalla solo con sesión; si no hay, manda al login y recuerda adónde iba.
// La seguridad real está en la API (responde 401): esto solo ordena la navegación.
export function RutaProtegida({ children }) {
  const { usuario } = useSesion();
  const location = useLocation();

  if (usuario === undefined) return null;
  if (usuario === null) {
    return <Navigate to="/login" replace state={{ desde: location.pathname }} />;
  }
  return children;
}

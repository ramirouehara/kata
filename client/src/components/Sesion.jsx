import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { pedirApi } from '../api.js';

const SesionContext = createContext(null);

// Guarda quién está usando la app y lo comparte con todas las pantallas.
// usuario es undefined mientras se consulta, null si no hay sesión, o los datos del usuario.
export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(undefined);

  // Al abrir la app, pregunta al servidor si la cookie de sesión sigue siendo válida.
  useEffect(() => {
    pedirApi('/auth/me')
      .then((datos) => setUsuario(datos.usuario))
      .catch(() => setUsuario(null));
  }, []);

  const entrar = useCallback(async (email, contrasena) => {
    const datos = await pedirApi('/auth/login', { method: 'POST', body: { email, contrasena } });
    setUsuario(datos.usuario);
  }, []);

  const salir = useCallback(async () => {
    await pedirApi('/auth/logout', { method: 'POST' });
    setUsuario(null);
  }, []);

  const valor = useMemo(() => ({ usuario, entrar, salir }), [usuario, entrar, salir]);
  return <SesionContext value={valor}>{children}</SesionContext>;
}

export function useSesion() {
  const sesion = useContext(SesionContext);
  if (!sesion) throw new Error('useSesion se usa dentro de SesionProvider.');
  return sesion;
}

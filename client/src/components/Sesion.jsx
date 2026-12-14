import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { avisarAlPerderLaSesion, pedirApi } from '../api.js';

const SesionContext = createContext(null);

// Guarda quién está usando la app y lo comparte con todas las pantallas.
// usuario es undefined mientras se consulta, null si no hay sesión, o los datos del usuario.
export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(undefined);

  // Si cualquier pedido a la API responde 401, la sesión se perdió: se vuelve al login.
  useEffect(() => {
    avisarAlPerderLaSesion(() => setUsuario(null));
    return () => avisarAlPerderLaSesion(() => {});
  }, []);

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
    try {
      await pedirApi('/auth/logout', { method: 'POST' });
    } catch (error) {
      // 401: la sesión ya había vencido, así que el usuario ya está afuera.
      if (error.status !== 401) throw error;
    }
    setUsuario(null);
  }, []);

  // Después del cambio, el servidor deja de pedirlo: se refleja sin volver a consultar /me.
  const cambiarContrasena = useCallback(async (contrasenaActual, contrasenaNueva) => {
    await pedirApi('/auth/contrasena', { method: 'PATCH', body: { contrasenaActual, contrasenaNueva } });
    setUsuario((actual) => ({ ...actual, debeCambiarContrasena: false }));
  }, []);

  const valor = useMemo(
    () => ({ usuario, entrar, salir, cambiarContrasena }),
    [usuario, entrar, salir, cambiarContrasena],
  );
  return <SesionContext value={valor}>{children}</SesionContext>;
}

export function useSesion() {
  const sesion = useContext(SesionContext);
  if (!sesion) throw new Error('useSesion se usa dentro de SesionProvider.');
  return sesion;
}

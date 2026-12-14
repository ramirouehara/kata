import { useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import { PantallaAcceso } from '../components/PantallaAcceso.jsx';
import { useSesion } from '../components/Sesion.jsx';

export function Login() {
  const { usuario, entrar } = useSesion();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [entrando, setEntrando] = useState(false);

  // Con sesión, vuelve a la pantalla que quería ver antes de que le pidieran entrar.
  if (usuario) {
    return <Navigate to={location.state?.desde ?? '/'} replace />;
  }

  async function enviar(evento) {
    evento.preventDefault();
    setError('');
    setEntrando(true);
    try {
      await entrar(email, contrasena);
    } catch (errorApi) {
      setError(errorApi.message);
      setEntrando(false);
    }
  }

  return (
    <PantallaAcceso titulo="Entrar a Kata" bajada="Use el email y la contraseña que le dio el equipo.">
      <form className="acceso__form" onSubmit={enviar} noValidate>
        <label className="acceso__campo">
          <span>Email</span>
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="acceso__campo">
          <span>Contraseña</span>
          <input
            type="password"
            autoComplete="current-password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            required
          />
        </label>

        {error && (
          <p className="acceso__error" role="alert">
            {error}
          </p>
        )}

        <button className="acceso__boton" type="submit" disabled={entrando}>
          {entrando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </PantallaAcceso>
  );
}

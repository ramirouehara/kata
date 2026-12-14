import { useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useSesion } from '../components/Sesion.jsx';
import './Login.css';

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
    <main className="login">
      <div className="login__carta" aria-hidden="true" />
      <section className="login__panel">
        <img className="login__isotipo" src="/isotipo.svg" alt="" />
        <h1 className="login__titulo">Entrar a Kata</h1>
        <p className="login__bajada">Use el email y la contraseña que le dio el equipo.</p>

        <form className="login__form" onSubmit={enviar} noValidate>
          <label className="login__campo">
            <span>Email</span>
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label className="login__campo">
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
            <p className="login__error" role="alert">
              {error}
            </p>
          )}

          <button className="login__boton" type="submit" disabled={entrando}>
            {entrando ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
      </section>
    </main>
  );
}

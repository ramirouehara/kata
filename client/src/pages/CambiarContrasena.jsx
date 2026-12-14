import { useState } from 'react';
import { useNavigate } from 'react-router';
import { PantallaAcceso } from '../components/PantallaAcceso.jsx';
import { useSesion } from '../components/Sesion.jsx';

// Sirve para el primer ingreso con la contraseña provisoria y para cambiarla después.
// El largo mínimo lo valida la API: acá solo se revisa que las dos nuevas coincidan.
export function CambiarContrasena() {
  const { usuario, cambiarContrasena, salir } = useSesion();
  const navigate = useNavigate();
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [repetida, setRepetida] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const esProvisoria = usuario.debeCambiarContrasena;

  async function enviar(evento) {
    evento.preventDefault();
    setError('');
    if (nueva !== repetida) {
      setError('Las contraseñas nuevas no coinciden.');
      return;
    }
    setGuardando(true);
    try {
      await cambiarContrasena(actual, nueva);
      navigate('/', { replace: true });
    } catch (errorApi) {
      setError(errorApi.message);
      setGuardando(false);
    }
  }

  async function irse() {
    if (!esProvisoria) {
      navigate('/');
      return;
    }
    try {
      await salir();
    } catch (errorApi) {
      setError(errorApi.message);
    }
  }

  return (
    <PantallaAcceso
      titulo={esProvisoria ? 'Elija su contraseña' : 'Cambiar contraseña'}
      bajada={
        esProvisoria
          ? 'La contraseña que le dio el equipo es provisoria. Antes de seguir, elija una propia de al menos 8 caracteres.'
          : 'Elija una contraseña nueva de al menos 8 caracteres.'
      }
    >
      <form className="acceso__form" onSubmit={enviar} noValidate>
        <label className="acceso__campo">
          <span>{esProvisoria ? 'Contraseña provisoria' : 'Contraseña actual'}</span>
          <input
            type="password"
            autoComplete="current-password"
            value={actual}
            onChange={(e) => setActual(e.target.value)}
            required
          />
        </label>
        <label className="acceso__campo">
          <span>Contraseña nueva</span>
          <input
            type="password"
            autoComplete="new-password"
            value={nueva}
            onChange={(e) => setNueva(e.target.value)}
            required
          />
        </label>
        <label className="acceso__campo">
          <span>Repita la contraseña nueva</span>
          <input
            type="password"
            autoComplete="new-password"
            value={repetida}
            onChange={(e) => setRepetida(e.target.value)}
            required
          />
        </label>

        {error && (
          <p className="acceso__error" role="alert">
            {error}
          </p>
        )}

        <button className="acceso__boton" type="submit" disabled={guardando}>
          {guardando ? 'Guardando…' : 'Guardar contraseña'}
        </button>
        <button className="acceso__secundario" type="button" onClick={irse}>
          {esProvisoria ? 'Salir' : 'Volver'}
        </button>
      </form>
    </PantallaAcceso>
  );
}

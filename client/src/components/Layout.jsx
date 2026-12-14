import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import { seccionesDelRol } from '../secciones.js';
import { RUTA_CAMBIAR_CONTRASENA } from './RutaProtegida.jsx';
import { useSesion } from './Sesion.jsx';
import './Layout.css';

const NOMBRE_DEL_ROL = {
  ADMINISTRADOR: 'Administración',
  EQUIPO: 'Equipo',
  CLIENTE: 'Cliente',
};

// Marco de todas las pantallas con sesión: el menú según el rol y la salida.
export function Layout() {
  const { usuario, salir } = useSesion();
  const [error, setError] = useState('');

  async function cerrarSesion() {
    setError('');
    try {
      await salir();
    } catch (errorApi) {
      setError(errorApi.message);
    }
  }

  return (
    <div className="layout">
      <aside className="layout__lateral">
        <Link className="layout__marca" to="/">
          <img src="/isotipo.svg" alt="" />
          <span>Kata</span>
        </Link>

        <nav className="layout__menu" aria-label="Secciones">
          {seccionesDelRol(usuario.rol).map((seccion) => (
            <NavLink
              key={seccion.ruta}
              to={seccion.ruta}
              className={({ isActive }) => `layout__enlace${isActive ? ' layout__enlace--activo' : ''}`}
            >
              {seccion.nombre}
            </NavLink>
          ))}
        </nav>

        <div className="layout__usuario">
          <p className="layout__nombre">{usuario.nombre}</p>
          <p className="layout__rol">{NOMBRE_DEL_ROL[usuario.rol]}</p>
          <Link className="layout__accion" to={RUTA_CAMBIAR_CONTRASENA}>
            Cambiar contraseña
          </Link>
          <button className="layout__accion" type="button" onClick={cerrarSesion}>
            Salir
          </button>
          {error && (
            <p className="layout__error" role="alert">
              {error}
            </p>
          )}
        </div>
      </aside>

      <main className="layout__contenido">
        <Outlet />
      </main>
    </div>
  );
}

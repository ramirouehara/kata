import { buscarUsuarioActivo } from './auth.service.js';
import { puedeHacer } from './permisos.rules.js';
import { leerSesion } from './sesion.js';

export const NOMBRE_COOKIE_SESION = 'sesion';

// Deja pasar solo si la cookie de sesión es válida y el usuario sigue activo.
// El usuario se busca en la base en cada pedido: si lo dan de baja, pierde el acceso al instante.
// Si falta SESION_SECRETO, leerSesion tira un error y Express responde 500: nunca deja pasar.
export async function requiereSesion(req, res, next) {
  const idUsuario = leerSesion(req.cookies?.[NOMBRE_COOKIE_SESION], process.env.SESION_SECRETO, Date.now());
  const usuario = idUsuario && (await buscarUsuarioActivo(idUsuario));
  if (!usuario) {
    return res.status(401).json({ error: 'Sesión no válida' });
  }
  req.usuario = usuario;
  next();
}

// Va después de requiereSesion, en el resto de /api: con la contraseña provisoria
// solo se puede usar /api/auth (ver quién soy, cambiarla o salir).
export function requiereContrasenaDefinitiva(req, res, next) {
  if (req.usuario.debeCambiarContrasena) {
    return res.status(403).json({ error: 'Debe cambiar la contraseña provisoria' });
  }
  next();
}

// Va después de requiereSesion: responde 403 si el rol no puede hacer la acción (regla 1).
export function requierePermiso(accion) {
  return (req, res, next) => {
    if (!puedeHacer(req.usuario.rol, accion)) {
      return res.status(403).json({ error: 'Sin permiso para esta acción' });
    }
    next();
  };
}

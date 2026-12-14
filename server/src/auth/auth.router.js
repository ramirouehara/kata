import { Router } from 'express';
import {
  buscarUsuarioPorEmail,
  buscarHashDeContrasena,
  guardarContrasenaDefinitiva,
} from './auth.service.js';
import { hashearContrasena, verificarContrasena } from './contrasena.js';
import { crearHashFicticio } from './hashFicticio.js';
import { NOMBRE_COOKIE_SESION, requiereSesion } from './auth.middleware.js';
import { crearSesion, DURACION_SESION_MS } from './sesion.js';

const LARGO_MINIMO_CONTRASENA = 8;
const hashFicticio = crearHashFicticio(hashearContrasena);

// httpOnly: el JavaScript de la página no puede leerla.
// sameSite lax: el navegador no la manda en pedidos que otro sitio dispara por POST.
// secure: en producción solo viaja por HTTPS.
const OPCIONES_COOKIE = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

export const authRouter = Router();

// Única ruta de /api/auth sin sesión.
authRouter.post('/login', async (req, res) => {
  const { email, contrasena } = req.body ?? {};
  if (!esTextoConContenido(email) || !esTextoConContenido(contrasena)) {
    return res.status(400).json({ error: 'Email y contraseña son obligatorios' });
  }

  const usuario = await buscarUsuarioPorEmail(email.trim().toLowerCase());
  // Si el email no existe, se verifica igual contra un hash cualquiera: así la respuesta
  // tarda lo mismo y no revela qué emails tienen cuenta.
  const contrasenaCorrecta = await verificarContrasena(contrasena, usuario?.contrasenaHash ?? (await hashFicticio()));
  // Mismo mensaje para email inexistente, contraseña incorrecta o usuario dado de baja.
  if (!usuario || !contrasenaCorrecta || usuario.fechaBaja) {
    return res.status(401).json({ error: 'Email o contraseña incorrectos' });
  }

  const sesion = crearSesion(usuario.id, process.env.SESION_SECRETO, Date.now());
  res.cookie(NOMBRE_COOKIE_SESION, sesion, { ...OPCIONES_COOKIE, maxAge: DURACION_SESION_MS });
  const { contrasenaHash, fechaBaja, ...datosDeSesion } = usuario;
  res.json({ usuario: datosDeSesion });
});

authRouter.get('/me', requiereSesion, (req, res) => {
  res.json({ usuario: req.usuario });
});

authRouter.post('/logout', requiereSesion, (req, res) => {
  res.clearCookie(NOMBRE_COOKIE_SESION, OPCIONES_COOKIE);
  res.status(204).end();
});

// Sirve para el primer ingreso con la contraseña provisoria y para cambiarla después.
authRouter.patch('/contrasena', requiereSesion, async (req, res) => {
  const { contrasenaActual, contrasenaNueva } = req.body ?? {};
  if (!esTextoConContenido(contrasenaActual) || !esTextoConContenido(contrasenaNueva)) {
    return res.status(400).json({ error: 'Faltan la contraseña actual o la nueva' });
  }
  if (contrasenaNueva.length < LARGO_MINIMO_CONTRASENA) {
    return res
      .status(400)
      .json({ error: `La contraseña nueva debe tener al menos ${LARGO_MINIMO_CONTRASENA} caracteres` });
  }

  const hashActual = await buscarHashDeContrasena(req.usuario.id);
  if (!(await verificarContrasena(contrasenaActual, hashActual))) {
    return res.status(400).json({ error: 'La contraseña actual no es correcta' });
  }
  // Si se queda con la provisoria, la sigue conociendo el administrador que la entregó.
  if (contrasenaNueva === contrasenaActual) {
    return res.status(400).json({ error: 'La contraseña nueva debe ser distinta de la actual' });
  }

  await guardarContrasenaDefinitiva(req.usuario.id, await hashearContrasena(contrasenaNueva));
  res.status(204).end();
});

function esTextoConContenido(valor) {
  return typeof valor === 'string' && valor.length > 0;
}

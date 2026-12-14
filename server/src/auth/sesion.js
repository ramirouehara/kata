import { createHmac, timingSafeEqual } from 'node:crypto';

// La sesión vive en una cookie porque las funciones de Vercel no guardan estado.
// Su valor es "idUsuario.expira.firma": la firma (HMAC-SHA256 con SESION_SECRETO)
// impide que alguien cambie el usuario o estire el vencimiento sin conocer el secreto.
export const DURACION_SESION_MS = 7 * 24 * 60 * 60 * 1000;

const LARGO_MINIMO_SECRETO = 32;

export function crearSesion(idUsuario, secreto, ahoraMs) {
  validarSecreto(secreto);
  const datos = `${idUsuario}.${ahoraMs + DURACION_SESION_MS}`;
  return `${datos}.${firmar(datos, secreto)}`;
}

// Devuelve el id del usuario, o null si la sesión no es válida o venció.
export function leerSesion(valor, secreto, ahoraMs) {
  validarSecreto(secreto);
  if (typeof valor !== 'string') return null;

  const partes = valor.split('.');
  if (partes.length !== 3) return null;
  const [idUsuario, expira, firma] = partes;

  if (!firmasIguales(firma, firmar(`${idUsuario}.${expira}`, secreto))) return null;
  // Number.isFinite descarta "Infinity" y "NaN": una sesión sin vencimiento real no vale.
  const expiraMs = Number(expira);
  if (!Number.isFinite(expiraMs) || expiraMs <= ahoraMs) return null;
  return idUsuario;
}

function firmar(datos, secreto) {
  return createHmac('sha256', secreto).update(datos).digest('base64url');
}

// Compara en tiempo constante, para no dar pistas de cuántos caracteres coinciden.
function firmasIguales(recibida, esperada) {
  const a = Buffer.from(recibida);
  const b = Buffer.from(esperada);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Un secreto vacío o corto haría que cualquiera pudiera fabricar sesiones.
function validarSecreto(secreto) {
  if (typeof secreto !== 'string' || secreto.length < LARGO_MINIMO_SECRETO) {
    throw new Error(`SESION_SECRETO tiene que tener al menos ${LARGO_MINIMO_SECRETO} caracteres.`);
  }
}

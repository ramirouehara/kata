import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

// Parámetros recomendados por OWASP para scrypt: N = 2^17, r = 8, p = 1.
// Se guardan dentro del hash para poder subirlos más adelante sin romper los hashes viejos.
const COSTO = 2 ** 17;
const BLOQUE = 8;
const PARALELISMO = 1;
const LARGO_CLAVE = 64;
const LARGO_SAL = 16;
// scrypt usa 128 * N * r bytes (128 MB con estos valores); el límite por defecto de Node es 32 MB.
const MEMORIA_MAXIMA = 256 * 1024 * 1024;

function derivar(contrasena, sal, { costo, bloque, paralelismo }) {
  return scryptAsync(contrasena, sal, LARGO_CLAVE, {
    N: costo,
    r: bloque,
    p: paralelismo,
    maxmem: MEMORIA_MAXIMA,
  });
}

// Devuelve "scrypt$N$r$p$sal$hash", con la sal y el hash en base64.
export async function hashearContrasena(contrasena) {
  const sal = randomBytes(LARGO_SAL);
  const parametros = { costo: COSTO, bloque: BLOQUE, paralelismo: PARALELISMO };
  const hash = await derivar(contrasena, sal, parametros);

  return ['scrypt', COSTO, BLOQUE, PARALELISMO, sal.toString('base64'), hash.toString('base64')].join('$');
}

export async function verificarContrasena(contrasena, hashGuardado) {
  const partes = hashGuardado.split('$');
  if (partes.length !== 6 || partes[0] !== 'scrypt') return false;

  const [, costo, bloque, paralelismo, salBase64, hashBase64] = partes;
  const esperado = Buffer.from(hashBase64, 'base64');
  const obtenido = await derivar(contrasena, Buffer.from(salBase64, 'base64'), {
    costo: Number(costo),
    bloque: Number(bloque),
    paralelismo: Number(paralelismo),
  });

  // Compara en tiempo constante, para no revelar por cuánto se equivocó la contraseña.
  return esperado.length === obtenido.length && timingSafeEqual(esperado, obtenido);
}

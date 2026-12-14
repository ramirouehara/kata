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

// Límites para los parámetros que se leen de un hash guardado. Si los parámetros nuevos
// los superan, hay que subir estos límites; si no, verificarContrasena rechaza esos hashes.
// El mínimo (2^14, el valor por defecto de Node) es seguro porque todos los hashes de Kata
// se crean con COSTO: no hay hashes más débiles guardados.
const COSTO_MINIMO = 2 ** 14;
const COSTO_MAXIMO = 2 ** 18;
const BLOQUE_MAXIMO = 16;
const PARALELISMO_MAXIMO = 4;
// scrypt usa 128 * N * r bytes (128 MB con los parámetros actuales). Con este tope, un hash
// adulterado no puede pedir más memoria que esta.
const MEMORIA_MAXIMA = 256 * 1024 * 1024;

function derivar(contrasena, sal, { costo, bloque, paralelismo }) {
  return scryptAsync(contrasena, sal, LARGO_CLAVE, {
    N: costo,
    r: bloque,
    p: paralelismo,
    // El límite por defecto de Node (32 MB) no alcanza para N = 2^17. Node además necesita
    // un poco más que 128 * N * r: con el valor exacto rechaza los parámetros, por eso el MB extra.
    maxmem: MEMORIA_MAXIMA + 1024 * 1024,
  });
}

function sonParametrosValidos({ costo, bloque, paralelismo }) {
  return (
    Number.isInteger(costo) &&
    Number.isInteger(bloque) &&
    Number.isInteger(paralelismo) &&
    costo >= COSTO_MINIMO &&
    costo <= COSTO_MAXIMO &&
    // Potencia de 2: tiene un solo bit encendido. Se evalúa después de saber que es entero.
    (costo & (costo - 1)) === 0 &&
    bloque >= 1 &&
    bloque <= BLOQUE_MAXIMO &&
    paralelismo >= 1 &&
    paralelismo <= PARALELISMO_MAXIMO &&
    128 * costo * bloque <= MEMORIA_MAXIMA
  );
}

// Devuelve "scrypt$N$r$p$sal$hash", con la sal y el hash en base64.
export async function hashearContrasena(contrasena) {
  const sal = randomBytes(LARGO_SAL);
  const parametros = { costo: COSTO, bloque: BLOQUE, paralelismo: PARALELISMO };
  const hash = await derivar(contrasena, sal, parametros);

  return ['scrypt', COSTO, BLOQUE, PARALELISMO, sal.toString('base64'), hash.toString('base64')].join('$');
}

// Devuelve true si la contraseña coincide con el hash guardado. Ante un hash corrupto o
// con parámetros fuera de los límites devuelve false: nunca lanza un error.
export async function verificarContrasena(contrasena, hashGuardado) {
  if (typeof hashGuardado !== 'string') return false;

  const partes = hashGuardado.split('$');
  if (partes.length !== 6 || partes[0] !== 'scrypt') return false;

  const [, costo, bloque, paralelismo, salBase64, hashBase64] = partes;
  const parametros = { costo: Number(costo), bloque: Number(bloque), paralelismo: Number(paralelismo) };
  if (!sonParametrosValidos(parametros)) return false;

  const esperado = Buffer.from(hashBase64, 'base64');
  if (esperado.length !== LARGO_CLAVE) return false;

  const obtenido = await derivar(contrasena, Buffer.from(salBase64, 'base64'), parametros);

  // Compara en tiempo constante, para no revelar por cuánto se equivocó la contraseña.
  return timingSafeEqual(esperado, obtenido);
}

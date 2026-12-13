import { randomBytes, scryptSync } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { hashearContrasena, verificarContrasena } from './contrasena.js';

describe('hashearContrasena', () => {
  it('no guarda la contraseña en texto plano', async () => {
    const hash = await hashearContrasena('provisoria-123');

    expect(hash).not.toContain('provisoria-123');
    expect(hash.startsWith('scrypt$')).toBe(true);
  });

  it('da un hash distinto cada vez, aunque la contraseña sea la misma', async () => {
    const primero = await hashearContrasena('provisoria-123');
    const segundo = await hashearContrasena('provisoria-123');

    expect(primero).not.toBe(segundo);
  });
});

describe('verificarContrasena', () => {
  it('acepta la contraseña correcta', async () => {
    const hash = await hashearContrasena('provisoria-123');

    expect(await verificarContrasena('provisoria-123', hash)).toBe(true);
  });

  it('rechaza una contraseña incorrecta', async () => {
    const hash = await hashearContrasena('provisoria-123');

    expect(await verificarContrasena('provisoria-124', hash)).toBe(false);
  });

  it('rechaza un hash con formato desconocido', async () => {
    expect(await verificarContrasena('provisoria-123', 'texto-cualquiera')).toBe(false);
  });

  it('acepta un hash creado con otros parámetros de costo', async () => {
    // Simula un hash viejo, de cuando los parámetros eran más bajos.
    const sal = randomBytes(16);
    const hash = scryptSync('provisoria-123', sal, 64, { N: 2 ** 14, r: 8, p: 1 });
    const hashViejo = ['scrypt', 2 ** 14, 8, 1, sal.toString('base64'), hash.toString('base64')].join('$');

    expect(await verificarContrasena('provisoria-123', hashViejo)).toBe(true);
  });

  it('rechaza un hash truncado', async () => {
    const hash = await hashearContrasena('provisoria-123');

    expect(await verificarContrasena('provisoria-123', hash.slice(0, -10))).toBe(false);
  });

  // Un hash corrupto en la base no tiene que romper el login: la respuesta es "no coincide".
  it.each([
    ['nulo', null],
    ['indefinido', undefined],
    ['costo que no es número', 'scrypt$abc$8$1$c2Fs$aGFzaA=='],
    ['costo que no es potencia de 2', 'scrypt$100000$8$1$c2Fs$aGFzaA=='],
    ['costo cero', 'scrypt$0$8$1$c2Fs$aGFzaA=='],
    ['costo enorme', `scrypt$${2 ** 30}$8$1$c2Fs$aGFzaA==`],
    ['bloque cero', `scrypt$${2 ** 14}$0$1$c2Fs$aGFzaA==`],
    ['paralelismo decimal', `scrypt$${2 ** 14}$8$1.5$c2Fs$aGFzaA==`],
  ])('rechaza un hash con %s sin lanzar error', async (_caso, hashGuardado) => {
    expect(await verificarContrasena('provisoria-123', hashGuardado)).toBe(false);
  });
});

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
});

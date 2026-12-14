import { describe, it, expect } from 'vitest';
import { crearSesion, leerSesion, DURACION_SESION_MS } from './sesion.js';

const SECRETO = 'secreto-de-prueba-con-mas-de-32-caracteres';
const OTRO_SECRETO = 'otro-secreto-de-prueba-con-mas-de-32-caracteres';
const ID = '6f1c2b0e-8a4d-4c1e-9b7a-2d3e4f5a6b7c';
const AHORA = Date.UTC(2026, 11, 14, 12, 0, 0);

describe('sesión firmada', () => {
  it('lee el id del usuario de una sesión que creó con el mismo secreto', () => {
    const valor = crearSesion(ID, SECRETO, AHORA);

    expect(leerSesion(valor, SECRETO, AHORA)).toBe(ID);
  });

  it('sigue vigente un instante antes de vencer', () => {
    const valor = crearSesion(ID, SECRETO, AHORA);

    expect(leerSesion(valor, SECRETO, AHORA + DURACION_SESION_MS - 1)).toBe(ID);
  });

  it('rechaza una sesión vencida', () => {
    const valor = crearSesion(ID, SECRETO, AHORA);

    expect(leerSesion(valor, SECRETO, AHORA + DURACION_SESION_MS)).toBeNull();
  });

  it('rechaza una sesión a la que le cambiaron el usuario', () => {
    const [, expira, firma] = crearSesion(ID, SECRETO, AHORA).split('.');
    const alterada = ['otro-usuario', expira, firma].join('.');

    expect(leerSesion(alterada, SECRETO, AHORA)).toBeNull();
  });

  it('rechaza una sesión a la que le estiraron el vencimiento', () => {
    const [id, expira, firma] = crearSesion(ID, SECRETO, AHORA).split('.');
    const alterada = [id, String(Number(expira) + DURACION_SESION_MS), firma].join('.');

    expect(leerSesion(alterada, SECRETO, AHORA + DURACION_SESION_MS)).toBeNull();
  });

  it('rechaza una sesión que no vence nunca', () => {
    const valor = crearSesion(ID, SECRETO, Infinity);

    expect(leerSesion(valor, SECRETO, AHORA)).toBeNull();
  });

  it('rechaza una sesión firmada con otro secreto', () => {
    const valor = crearSesion(ID, OTRO_SECRETO, AHORA);

    expect(leerSesion(valor, SECRETO, AHORA)).toBeNull();
  });

  it.each([undefined, '', 'sin-puntos', 'a.b', 'a.b.c.d', `${ID}.no-es-numero.firma`])(
    'rechaza un valor mal formado: %s',
    (valor) => {
      expect(leerSesion(valor, SECRETO, AHORA)).toBeNull();
    },
  );

  it('no acepta un secreto corto', () => {
    expect(() => crearSesion(ID, 'corto', AHORA)).toThrow('SESION_SECRETO');
    expect(() => leerSesion('a.b.c', 'corto', AHORA)).toThrow('SESION_SECRETO');
  });
});

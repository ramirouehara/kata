import { describe, it, expect } from 'vitest';
import { debeCorrerSeedEnBuild, usuariosAjenosAlSeed } from './seed.rules.js';

const IDS_DEL_SEED = ['seed-1', 'seed-2'];

describe('usuariosAjenosAlSeed', () => {
  it('no encuentra ninguno en una base vacía', () => {
    expect(usuariosAjenosAlSeed([], IDS_DEL_SEED)).toEqual([]);
  });

  it('no encuentra ninguno si la base solo tiene usuarios del seed', () => {
    expect(usuariosAjenosAlSeed(['seed-2', 'seed-1'], IDS_DEL_SEED)).toEqual([]);
  });

  it('devuelve los usuarios que no creó el seed', () => {
    expect(usuariosAjenosAlSeed(['seed-1', 'real-1', 'real-2'], IDS_DEL_SEED)).toEqual(['real-1', 'real-2']);
  });
});

describe('debeCorrerSeedEnBuild', () => {
  it('corre en un preview de Vercel', () => {
    expect(debeCorrerSeedEnBuild('preview')).toBe(true);
  });

  it('no corre en producción', () => {
    expect(debeCorrerSeedEnBuild('production')).toBe(false);
  });

  it('no corre con vercel dev', () => {
    expect(debeCorrerSeedEnBuild('development')).toBe(false);
  });

  it('no corre fuera de Vercel, donde no existe VERCEL_ENV', () => {
    expect(debeCorrerSeedEnBuild(undefined)).toBe(false);
  });
});

import { describe, it, expect } from 'vitest';

// Prueba la cadena real de imports (cliente generado por Prisma incluido), sin conectarse a la base.
// Si falta correr `prisma generate`, este test falla antes que el despliegue.
describe('cliente de Prisma', () => {
  it('se puede importar y expone las consultas', async () => {
    const { prisma } = await import('./prisma.js');

    expect(typeof prisma.$queryRaw).toBe('function');
  });
});

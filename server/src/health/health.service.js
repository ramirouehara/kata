import { prisma } from '../db/prisma.js';

// Hace la consulta más simple posible: si responde, la base está disponible.
export async function verificarBaseDeDatos() {
  await prisma.$queryRaw`SELECT 1`;
}

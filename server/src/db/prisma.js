import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '../generated/prisma/client.ts';

// Un único cliente para toda la API. Usa el pooler de Neon (DATABASE_URL),
// pensado para funciones que abren muchas conexiones cortas.
const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });

export const prisma = new PrismaClient({ adapter });

import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

// Prisma no lee el .env solo. En desarrollo se carga el de la raíz del repositorio;
// en Vercel las variables ya vienen cargadas por la plataforma.
const envFile = new URL('../.env', import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(envFile);

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    // Datos de demostración: `npm run seed --workspace server` (HT03).
    seed: 'node --env-file-if-exists=../.env prisma/seed.js',
  },
  datasource: {
    // Las migraciones (HT03) necesitan la conexión directa, sin el pooler.
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL,
  },
});

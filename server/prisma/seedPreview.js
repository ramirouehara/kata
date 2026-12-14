// Paso del build de Vercel (HT05): carga los datos de demostración solo en los previews.
// Se corre con `npm run seed:preview --workspace server`.
//
// En producción y en desarrollo avisa y termina sin error. En un preview corre el seed de
// siempre (seed.js): si falla, por ejemplo porque falta SEED_CONTRASENA, el build falla.

import { debeCorrerSeedEnBuild } from './seed.rules.js';

const vercelEnv = process.env.VERCEL_ENV;

if (debeCorrerSeedEnBuild(vercelEnv)) {
  console.log('Preview de Vercel: cargando los datos de demostración.');
  // seed.js se ejecuta al importarlo.
  await import('./seed.js');
} else {
  console.log(`Seed omitido: VERCEL_ENV es "${vercelEnv ?? 'sin definir'}" y solo corre en preview.`);
}

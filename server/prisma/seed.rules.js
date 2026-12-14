// Reglas puras del seed, sin base de datos, para poder probarlas con tests.

// Devuelve los ids de usuarios de la base que el seed no creó.
// Si hay alguno, la base tiene datos reales y el seed no debe correr.
export function usuariosAjenosAlSeed(idsEnBase, idsDelSeed) {
  const delSeed = new Set(idsDelSeed);
  return idsEnBase.filter((idUsuario) => !delSeed.has(idUsuario));
}

// Decide si el build de Vercel debe cargar los datos de demostración.
// Solo en los previews: producción tiene datos reales y en desarrollo el seed se corre a mano.
export function debeCorrerSeedEnBuild(vercelEnv) {
  return vercelEnv === 'preview';
}

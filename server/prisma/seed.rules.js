// Reglas puras del seed, sin base de datos, para poder probarlas con tests.

// Devuelve los ids de usuarios de la base que el seed no creó.
// Si hay alguno, la base tiene datos reales y el seed no debe correr.
export function usuariosAjenosAlSeed(idsEnBase, idsDelSeed) {
  const delSeed = new Set(idsDelSeed);
  return idsEnBase.filter((idUsuario) => !delSeed.has(idUsuario));
}

// Hash de una contraseña que no es de nadie. El login lo usa cuando el email no existe,
// para tardar lo mismo que con un email real. Se calcula una sola vez y se reutiliza.
export function crearHashFicticio(hashear) {
  let pendiente;
  return function hashFicticio() {
    pendiente ??= hashear('contrasena-de-un-usuario-que-no-existe').catch((error) => {
      // Si falla, no se guarda el error: el próximo pedido lo vuelve a intentar.
      pendiente = undefined;
      throw error;
    });
    return pendiente;
  };
}

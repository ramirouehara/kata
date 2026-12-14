import { prisma } from '../db/prisma.js';

// Datos del usuario que la API necesita en cada pedido. Nunca incluye el hash de la contraseña.
const DATOS_DE_SESION = {
  id: true,
  nombre: true,
  email: true,
  rol: true,
  clienteId: true,
  debeCambiarContrasena: true,
};

// Devuelve el usuario si existe y no está dado de baja; si no, null.
export function buscarUsuarioActivo(idUsuario) {
  return prisma.usuario.findFirst({
    where: { id: idUsuario, fechaBaja: null },
    select: DATOS_DE_SESION,
  });
}

// Para el login: además de los datos de sesión trae el hash y la fecha de baja,
// que el router necesita para decidir si deja entrar.
export function buscarUsuarioPorEmail(email) {
  return prisma.usuario.findUnique({
    where: { email },
    select: { ...DATOS_DE_SESION, contrasenaHash: true, fechaBaja: true },
  });
}

export async function buscarHashDeContrasena(idUsuario) {
  const usuario = await prisma.usuario.findUnique({
    where: { id: idUsuario },
    select: { contrasenaHash: true },
  });
  return usuario?.contrasenaHash ?? null;
}

// Guarda la contraseña nueva y deja de pedir el cambio.
export async function guardarContrasenaDefinitiva(idUsuario, contrasenaHash) {
  await prisma.usuario.update({
    where: { id: idUsuario },
    data: { contrasenaHash, debeCambiarContrasena: false },
  });
}

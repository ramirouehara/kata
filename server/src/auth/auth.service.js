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

// Regla 1 del modelo de dominio: qué roles pueden hacer cada acción.
// Solo decide por rol; qué proyectos ve cada uno se resuelve en la HU05.
const PERMISOS = {
  verProyectos: ['CLIENTE', 'EQUIPO', 'ADMINISTRADOR'],
  descargarVersiones: ['CLIENTE', 'EQUIPO', 'ADMINISTRADOR'],
  comentarCorrecciones: ['CLIENTE', 'EQUIPO', 'ADMINISTRADOR'],
  resolverCorrecciones: ['EQUIPO', 'ADMINISTRADOR'],
  aprobarVersion: ['CLIENTE'],
  gestionarPublicaciones: ['CLIENTE', 'EQUIPO', 'ADMINISTRADOR'],
  subirVersiones: ['EQUIPO', 'ADMINISTRADOR'],
  gestionarPiezasYProyectos: ['EQUIPO', 'ADMINISTRADOR'],
  administrar: ['ADMINISTRADOR'],
};

// Lo que no está en la tabla queda prohibido.
export function puedeHacer(rol, accion) {
  if (!Object.hasOwn(PERMISOS, accion)) return false;
  return PERMISOS[accion].includes(rol);
}

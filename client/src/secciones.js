// Secciones del menú y qué roles las ven (HU01). El menú es solo navegación:
// lo que cada rol puede hacer lo decide la API con la regla de permisos.
// La primera sección que ve cada rol es su pantalla de inicio.
export const SECCIONES = [
  {
    ruta: '/calendario',
    nombre: 'Calendario',
    descripcion: 'Las publicaciones programadas aparecerán aquí.',
    roles: ['ADMINISTRADOR', 'EQUIPO'],
  },
  {
    ruta: '/proyectos',
    nombre: 'Proyectos',
    descripcion: 'Los proyectos y sus piezas aparecerán aquí.',
    roles: ['ADMINISTRADOR', 'EQUIPO'],
  },
  {
    ruta: '/clientes',
    nombre: 'Clientes y cuentas',
    descripcion: 'Los clientes y sus cuentas de redes aparecerán aquí.',
    roles: ['ADMINISTRADOR'],
  },
  {
    ruta: '/usuarios',
    nombre: 'Usuarios',
    descripcion: 'Las personas del equipo y de cada cliente aparecerán aquí.',
    roles: ['ADMINISTRADOR'],
  },
  {
    ruta: '/inicio',
    nombre: 'Inicio',
    descripcion: 'Sus proyectos y las versiones para revisar aparecerán aquí.',
    roles: ['CLIENTE'],
  },
];

export function seccionesDelRol(rol) {
  return SECCIONES.filter((seccion) => seccion.roles.includes(rol));
}

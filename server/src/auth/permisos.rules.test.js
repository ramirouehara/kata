import { describe, it, expect } from 'vitest';
import { puedeHacer } from './permisos.rules.js';

// Regla 1 del modelo de dominio: qué acción puede hacer cada rol.
// Acá se decide solo por rol. Qué proyectos ve cada uno (los suyos o los asignados)
// se resuelve en la HU05.
const TABLA = {
  verProyectos: { CLIENTE: true, EQUIPO: true, ADMINISTRADOR: true },
  descargarVersiones: { CLIENTE: true, EQUIPO: true, ADMINISTRADOR: true },
  comentarCorrecciones: { CLIENTE: true, EQUIPO: true, ADMINISTRADOR: true },
  resolverCorrecciones: { CLIENTE: false, EQUIPO: true, ADMINISTRADOR: true },
  aprobarVersion: { CLIENTE: true, EQUIPO: false, ADMINISTRADOR: false },
  gestionarPublicaciones: { CLIENTE: true, EQUIPO: true, ADMINISTRADOR: true },
  subirVersiones: { CLIENTE: false, EQUIPO: true, ADMINISTRADOR: true },
  gestionarPiezasYProyectos: { CLIENTE: false, EQUIPO: true, ADMINISTRADOR: true },
  administrar: { CLIENTE: false, EQUIPO: false, ADMINISTRADOR: true },
};

describe('puedeHacer', () => {
  for (const [accion, porRol] of Object.entries(TABLA)) {
    for (const [rol, esperado] of Object.entries(porRol)) {
      it(`${rol} ${esperado ? 'puede' : 'no puede'} ${accion}`, () => {
        expect(puedeHacer(rol, accion)).toBe(esperado);
      });
    }
  }

  it('niega una acción que no está en la tabla', () => {
    expect(puedeHacer('ADMINISTRADOR', 'borrarTodo')).toBe(false);
  });

  it('niega un rol que no existe', () => {
    expect(puedeHacer('INVITADO', 'verProyectos')).toBe(false);
  });
});

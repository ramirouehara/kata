import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import express from 'express';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { app } from '../app.js';
import { requiereSesion, requierePermiso } from './auth.middleware.js';
import { buscarUsuarioActivo } from './auth.service.js';
import { crearSesion } from './sesion.js';

// La base se simula: acá se prueba qué responde la API según la sesión.
vi.mock('./auth.service.js', () => ({
  buscarUsuarioActivo: vi.fn(),
}));

const SECRETO = 'secreto-de-prueba-con-mas-de-32-caracteres';
const ID = '6f1c2b0e-8a4d-4c1e-9b7a-2d3e4f5a6b7c';

function usuario(rol) {
  return { id: ID, nombre: 'Usuario de prueba', email: 'prueba@kata.test', rol, clienteId: null, debeCambiarContrasena: false };
}

function cookieDeSesion(secreto = SECRETO) {
  return `sesion=${crearSesion(ID, secreto, Date.now())}`;
}

// Una ruta de administrador de prueba, protegida igual que las reales.
const appDePrueba = express();
appDePrueba.use(cookieParser());
appDePrueba.get('/solo-admin', requiereSesion, requierePermiso('administrar'), (req, res) => {
  res.json({ usuario: req.usuario });
});

beforeEach(() => {
  vi.stubEnv('SESION_SECRETO', SECRETO);
  vi.mocked(buscarUsuarioActivo).mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('sin sesión', () => {
  it('cualquier ruta de /api responde 401', async () => {
    const response = await request(app).get('/api/proyectos');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: 'Sesión no válida' });
  });

  it('una cookie alterada responde 401', async () => {
    const response = await request(appDePrueba).get('/solo-admin').set('Cookie', 'sesion=otro-usuario.1.firma');

    expect(response.status).toBe(401);
    expect(buscarUsuarioActivo).not.toHaveBeenCalled();
  });

  it('una cookie firmada con otro secreto responde 401', async () => {
    const response = await request(appDePrueba)
      .get('/solo-admin')
      .set('Cookie', cookieDeSesion('otro-secreto-de-prueba-con-mas-de-32-caracteres'));

    expect(response.status).toBe(401);
  });

  it('un usuario dado de baja responde 401', async () => {
    vi.mocked(buscarUsuarioActivo).mockResolvedValue(null);

    const response = await request(appDePrueba).get('/solo-admin').set('Cookie', cookieDeSesion());

    expect(response.status).toBe(401);
    expect(buscarUsuarioActivo).toHaveBeenCalledWith(ID);
  });
});

describe('con sesión', () => {
  it('el administrador entra a una ruta de administrador', async () => {
    vi.mocked(buscarUsuarioActivo).mockResolvedValue(usuario('ADMINISTRADOR'));

    const response = await request(appDePrueba).get('/solo-admin').set('Cookie', cookieDeSesion());

    expect(response.status).toBe(200);
    expect(response.body.usuario).toEqual(usuario('ADMINISTRADOR'));
  });

  it.each(['EQUIPO', 'CLIENTE'])('%s recibe 403 en una ruta de administrador', async (rol) => {
    vi.mocked(buscarUsuarioActivo).mockResolvedValue(usuario(rol));

    const response = await request(appDePrueba).get('/solo-admin').set('Cookie', cookieDeSesion());

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ error: 'Sin permiso para esta acción' });
  });
});

describe('configuración', () => {
  it('sin SESION_SECRETO responde 500 en lugar de dejar pasar', async () => {
    vi.stubEnv('SESION_SECRETO', '');
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const response = await request(appDePrueba).get('/solo-admin').set('Cookie', cookieDeSesion());

    expect(response.status).toBe(500);
    expect(buscarUsuarioActivo).not.toHaveBeenCalled();
  });
});

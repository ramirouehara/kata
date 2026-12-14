import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import {
  buscarUsuarioActivo,
  buscarUsuarioPorEmail,
  buscarHashDeContrasena,
  guardarContrasenaDefinitiva,
} from './auth.service.js';
import { hashearContrasena, verificarContrasena } from './contrasena.js';
import { crearSesion, leerSesion } from './sesion.js';

// La base y scrypt se simulan: acá se prueban las respuestas HTTP.
vi.mock('./auth.service.js', () => ({
  buscarUsuarioActivo: vi.fn(),
  buscarUsuarioPorEmail: vi.fn(),
  buscarHashDeContrasena: vi.fn(),
  guardarContrasenaDefinitiva: vi.fn(),
}));

// Hash simulado: "hash:<contraseña>".
vi.mock('./contrasena.js', () => ({
  hashearContrasena: vi.fn(async (contrasena) => `hash:${contrasena}`),
  verificarContrasena: vi.fn(async (contrasena, hash) => hash === `hash:${contrasena}`),
}));

const SECRETO = 'secreto-de-prueba-con-mas-de-32-caracteres';
const ID = '6f1c2b0e-8a4d-4c1e-9b7a-2d3e4f5a6b7c';

function usuario(cambios = {}) {
  return {
    id: ID,
    nombre: 'Administración Kata',
    email: 'admin@kata.test',
    rol: 'ADMINISTRADOR',
    clienteId: null,
    debeCambiarContrasena: false,
    ...cambios,
  };
}

function usuarioConHash(cambios = {}) {
  return { ...usuario(cambios), contrasenaHash: 'hash:correcta', fechaBaja: null, ...cambios };
}

function cookieDeSesion() {
  return `sesion=${crearSesion(ID, SECRETO, Date.now())}`;
}

function valorDeLaCookie(response) {
  const cookie = response.headers['set-cookie']?.find((c) => c.startsWith('sesion='));
  return cookie?.match(/^sesion=([^;]*)/)[1];
}

beforeEach(() => {
  vi.stubEnv('SESION_SECRETO', SECRETO);
  vi.mocked(buscarUsuarioActivo).mockReset();
  vi.mocked(buscarUsuarioPorEmail).mockReset();
  vi.mocked(buscarHashDeContrasena).mockReset();
  vi.mocked(guardarContrasenaDefinitiva).mockReset();
  vi.mocked(verificarContrasena).mockClear();
  vi.mocked(hashearContrasena).mockClear();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('POST /api/auth/login', () => {
  it('con email y contraseña correctos deja entrar y crea la sesión', async () => {
    vi.mocked(buscarUsuarioPorEmail).mockResolvedValue(usuarioConHash());

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@kata.test', contrasena: 'correcta' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ usuario: usuario() });
    expect(leerSesion(valorDeLaCookie(response), SECRETO, Date.now())).toBe(ID);
    const cookie = response.headers['set-cookie'][0];
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');
  });

  it('busca el email sin espacios y en minúsculas', async () => {
    vi.mocked(buscarUsuarioPorEmail).mockResolvedValue(usuarioConHash());

    await request(app).post('/api/auth/login').send({ email: '  Admin@Kata.TEST ', contrasena: 'correcta' });

    expect(buscarUsuarioPorEmail).toHaveBeenCalledWith('admin@kata.test');
  });

  it('con la contraseña incorrecta responde "Email o contraseña incorrectos"', async () => {
    vi.mocked(buscarUsuarioPorEmail).mockResolvedValue(usuarioConHash());

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@kata.test', contrasena: 'incorrecta' });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: 'Email o contraseña incorrectos' });
    expect(valorDeLaCookie(response)).toBeUndefined();
  });

  it('con un email que no existe responde lo mismo y verifica igual una contraseña', async () => {
    vi.mocked(buscarUsuarioPorEmail).mockResolvedValue(null);

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nadie@kata.test', contrasena: 'correcta' });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: 'Email o contraseña incorrectos' });
    // Tarda lo mismo que con un email que existe: no revela qué emails tienen cuenta.
    expect(verificarContrasena).toHaveBeenCalled();
  });

  it('un usuario dado de baja no entra aunque la contraseña sea correcta', async () => {
    vi.mocked(buscarUsuarioPorEmail).mockResolvedValue(usuarioConHash({ fechaBaja: new Date('2026-12-01T00:00:00Z') }));

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@kata.test', contrasena: 'correcta' });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: 'Email o contraseña incorrectos' });
    expect(valorDeLaCookie(response)).toBeUndefined();
  });

  it('con la contraseña provisoria entra y avisa que debe cambiarla', async () => {
    vi.mocked(buscarUsuarioPorEmail).mockResolvedValue(usuarioConHash({ debeCambiarContrasena: true }));

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@kata.test', contrasena: 'correcta' });

    expect(response.status).toBe(200);
    expect(response.body.usuario.debeCambiarContrasena).toBe(true);
  });

  it.each([
    ['sin datos', {}],
    ['sin contraseña', { email: 'admin@kata.test' }],
    ['con la contraseña vacía', { email: 'admin@kata.test', contrasena: '' }],
    ['con un email que no es texto', { email: 1, contrasena: 'correcta' }],
    ['con una contraseña que no es texto', { email: 'admin@kata.test', contrasena: { a: 1 } }],
  ])('%s responde 400', async (_caso, body) => {
    const response = await request(app).post('/api/auth/login').send(body);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'Email y contraseña son obligatorios' });
    expect(buscarUsuarioPorEmail).not.toHaveBeenCalled();
  });
});

describe('GET /api/auth/me', () => {
  it('devuelve el usuario de la sesión', async () => {
    vi.mocked(buscarUsuarioActivo).mockResolvedValue(usuario());

    const response = await request(app).get('/api/auth/me').set('Cookie', cookieDeSesion());

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ usuario: usuario() });
  });

  it('sin sesión responde 401', async () => {
    const response = await request(app).get('/api/auth/me');

    expect(response.status).toBe(401);
  });
});

describe('POST /api/auth/logout', () => {
  it('borra la cookie de sesión', async () => {
    vi.mocked(buscarUsuarioActivo).mockResolvedValue(usuario());

    const response = await request(app).post('/api/auth/logout').set('Cookie', cookieDeSesion());

    expect(response.status).toBe(204);
    expect(valorDeLaCookie(response)).toBe('');
  });

  it('sin sesión responde 401', async () => {
    const response = await request(app).post('/api/auth/logout');

    expect(response.status).toBe(401);
  });
});

describe('contraseña provisoria', () => {
  it('bloquea el resto de la API hasta que la cambie', async () => {
    vi.mocked(buscarUsuarioActivo).mockResolvedValue(usuario({ debeCambiarContrasena: true }));

    const response = await request(app).get('/api/proyectos').set('Cookie', cookieDeSesion());

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ error: 'Debe cambiar la contraseña provisoria' });
  });

  it('con la contraseña definitiva no bloquea', async () => {
    vi.mocked(buscarUsuarioActivo).mockResolvedValue(usuario());

    const response = await request(app).get('/api/proyectos').set('Cookie', cookieDeSesion());

    // La ruta todavía no existe: 404 muestra que el pedido pasó el control.
    expect(response.status).toBe(404);
  });
});

describe('PATCH /api/auth/contrasena', () => {
  beforeEach(() => {
    vi.mocked(buscarUsuarioActivo).mockResolvedValue(usuario({ debeCambiarContrasena: true }));
    vi.mocked(buscarHashDeContrasena).mockResolvedValue('hash:provisoria');
  });

  it('guarda la contraseña nueva y deja de pedir el cambio', async () => {
    const response = await request(app)
      .patch('/api/auth/contrasena')
      .set('Cookie', cookieDeSesion())
      .send({ contrasenaActual: 'provisoria', contrasenaNueva: 'nueva-segura' });

    expect(response.status).toBe(204);
    expect(guardarContrasenaDefinitiva).toHaveBeenCalledWith(ID, 'hash:nueva-segura');
  });

  it('con la contraseña actual incorrecta no cambia nada', async () => {
    const response = await request(app)
      .patch('/api/auth/contrasena')
      .set('Cookie', cookieDeSesion())
      .send({ contrasenaActual: 'otra', contrasenaNueva: 'nueva-segura' });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'La contraseña actual no es correcta' });
    expect(guardarContrasenaDefinitiva).not.toHaveBeenCalled();
  });

  it('rechaza una contraseña nueva de menos de 8 caracteres', async () => {
    const response = await request(app)
      .patch('/api/auth/contrasena')
      .set('Cookie', cookieDeSesion())
      .send({ contrasenaActual: 'provisoria', contrasenaNueva: 'corta' });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'La contraseña nueva debe tener al menos 8 caracteres' });
    expect(guardarContrasenaDefinitiva).not.toHaveBeenCalled();
  });

  it('rechaza una contraseña nueva igual a la actual', async () => {
    const response = await request(app)
      .patch('/api/auth/contrasena')
      .set('Cookie', cookieDeSesion())
      .send({ contrasenaActual: 'provisoria', contrasenaNueva: 'provisoria' });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'La contraseña nueva debe ser distinta de la actual' });
    expect(guardarContrasenaDefinitiva).not.toHaveBeenCalled();
  });

  it.each([
    ['sin datos', {}],
    ['sin la contraseña nueva', { contrasenaActual: 'provisoria' }],
    ['con valores que no son texto', { contrasenaActual: 1, contrasenaNueva: ['nueva-segura'] }],
  ])('%s responde 400', async (_caso, body) => {
    const response = await request(app).patch('/api/auth/contrasena').set('Cookie', cookieDeSesion()).send(body);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'Faltan la contraseña actual o la nueva' });
    expect(guardarContrasenaDefinitiva).not.toHaveBeenCalled();
  });

  it('sin sesión responde 401', async () => {
    const response = await request(app)
      .patch('/api/auth/contrasena')
      .send({ contrasenaActual: 'provisoria', contrasenaNueva: 'nueva-segura' });

    expect(response.status).toBe(401);
  });
});

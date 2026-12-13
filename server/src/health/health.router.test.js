import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import { verificarBaseDeDatos } from './health.service.js';

// La base real se prueba en el preview de Vercel; acá se simula para probar la respuesta HTTP.
vi.mock('./health.service.js', () => ({
  verificarBaseDeDatos: vi.fn(),
}));

describe('GET /api/health', () => {
  beforeEach(() => {
    vi.mocked(verificarBaseDeDatos).mockReset();
  });

  // Vuelve al reloj real aunque un test falle a mitad de camino.
  afterEach(() => {
    vi.useRealTimers();
  });

  it('responde 200 cuando la base de datos responde', async () => {
    vi.mocked(verificarBaseDeDatos).mockResolvedValue();

    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok', database: 'ok' });
  });

  it('responde 503 cuando la base de datos tarda más de 5 segundos', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    vi.mocked(verificarBaseDeDatos).mockReturnValue(new Promise(() => {}));

    const pedido = request(app).get('/api/health').then((response) => response);
    // Se adelanta el reloj recién cuando el pedido llegó al router y empezó a esperar.
    await vi.waitFor(() => expect(verificarBaseDeDatos).toHaveBeenCalled());
    await vi.advanceTimersByTimeAsync(5000);
    const response = await pedido;

    expect(response.status).toBe(503);
    expect(response.body).toEqual({ status: 'error', database: 'error' });
  });

  it('responde 503 cuando la base de datos no responde', async () => {
    vi.mocked(verificarBaseDeDatos).mockRejectedValue(new Error('sin conexión'));

    const response = await request(app).get('/api/health');

    expect(response.status).toBe(503);
    expect(response.body).toEqual({ status: 'error', database: 'error' });
  });
});

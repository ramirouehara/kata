import { Router } from 'express';
import { verificarBaseDeDatos } from './health.service.js';

const ESPERA_MAXIMA_MS = 5000;

export const healthRouter = Router();

healthRouter.get('/', async (req, res) => {
  try {
    await conLimiteDeTiempo(verificarBaseDeDatos(), ESPERA_MAXIMA_MS);
    res.json({ status: 'ok', database: 'ok' });
  } catch (error) {
    console.error('La base de datos no responde:', error.message);
    res.status(503).json({ status: 'error', database: 'error' });
  }
});

// Si la promesa no termina a tiempo, falla en lugar de dejar el pedido colgado.
function conLimiteDeTiempo(promesa, ms) {
  let temporizador;
  const limite = new Promise((_, reject) => {
    temporizador = setTimeout(() => reject(new Error(`Sin respuesta en ${ms} ms`)), ms);
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(temporizador));
}

import { Router } from 'express';
import { verificarBaseDeDatos } from './health.service.js';

export const healthRouter = Router();

healthRouter.get('/', async (req, res) => {
  try {
    await verificarBaseDeDatos();
    res.json({ status: 'ok', database: 'ok' });
  } catch (error) {
    console.error('La base de datos no responde:', error.message);
    res.status(503).json({ status: 'error', database: 'error' });
  }
});

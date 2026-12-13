import express from 'express';
import { healthRouter } from './health/health.router.js';

// La app se exporta sin levantar el servidor: así la usan los tests
// y, más adelante, la función de Vercel.
export const app = express();

app.use(express.json());
app.use('/api/health', healthRouter);

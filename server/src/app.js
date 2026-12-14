import express from 'express';
import cookieParser from 'cookie-parser';
import { requiereSesion } from './auth/auth.middleware.js';
import { healthRouter } from './health/health.router.js';

// La app se exporta sin levantar el servidor: así la usan los tests
// y, más adelante, la función de Vercel.
export const app = express();

app.use(express.json());
app.use(cookieParser());

// Rutas públicas: van antes de requiereSesion.
app.use('/api/health', healthRouter);

// Todo lo que sigue en /api necesita sesión.
app.use('/api', requiereSesion);

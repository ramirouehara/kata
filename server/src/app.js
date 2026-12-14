import express from 'express';
import cookieParser from 'cookie-parser';
import { requiereContrasenaDefinitiva, requiereSesion } from './auth/auth.middleware.js';
import { authRouter } from './auth/auth.router.js';
import { healthRouter } from './health/health.router.js';

// La app se exporta sin levantar el servidor: así la usan los tests
// y, más adelante, la función de Vercel.
export const app = express();

app.use(express.json());
app.use(cookieParser());

// Van antes del control general: health es pública y en /api/auth solo el login
// no pide sesión (las demás rutas de auth la piden una por una).
app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);

// Todo lo que sigue en /api necesita sesión y la contraseña definitiva.
app.use('/api', requiereSesion, requiereContrasenaDefinitiva);

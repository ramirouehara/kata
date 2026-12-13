// Punto de entrada de la API en Vercel: la app de Express corre como una función.
// vercel.json redirige todos los pedidos a /api/* hacia este archivo.
import { app } from '../server/src/app.js';

export default app;

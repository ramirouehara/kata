import { app } from './app.js';

// Solo para desarrollo local. En Vercel, Express corre como función y no usa este archivo.
const port = process.env.PORT ?? 3000;

app.listen(port, () => {
  console.log(`API escuchando en http://localhost:${port}/api`);
});

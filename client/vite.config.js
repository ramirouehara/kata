import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // En desarrollo, Vite reenvía los pedidos a /api al servidor Express local.
    // En Vercel no hace falta: la API y el sitio comparten el mismo dominio.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});

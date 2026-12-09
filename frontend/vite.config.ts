import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' permite servir os ficheiros estáticos a partir de qualquer caminho
// (ex.: dentro do .war do GlassFish em src/main/webapp).
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5173 },
  test: { environment: 'node' },
} as never);

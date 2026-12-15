import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' permite servir os ficheiros estáticos a partir de qualquer caminho
// (ex.: dentro do .war do GlassFish em src/main/webapp).
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    // Modo API em desenvolvimento: reencaminha /ecopontos para o GlassFish (evita CORS)
    proxy: { '/ecopontos': { target: 'http://localhost:8080', ws: true } },
  },
  test: { environment: 'node' },
} as never);

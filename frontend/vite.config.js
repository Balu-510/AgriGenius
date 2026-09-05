import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev-server proxy forwards /api requests to the Express backend so the
// frontend can call relative paths ("/api/auth/login") in both dev and prod.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});

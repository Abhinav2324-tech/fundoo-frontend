/*
 * Configures the Vite development build and React integration for the Fundoo
 * frontend.
 */
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Expose this value to the modules that import it.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react()],
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      proxy: {
        '/api': env.FUNDOO_API_PROXY || 'http://127.0.0.1:8080',
      },
    },
  };
});

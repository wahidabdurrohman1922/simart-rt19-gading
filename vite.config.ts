
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  const basePath = env.VITE_BASE_PATH || '/simart-rt19-gading/';

  return {
    plugins: [react()],
    base: basePath,

    build: {
      outDir: 'dist',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            charts: ['recharts'],
            supabase: ['@supabase/supabase-js'],
            pdf: ['html2canvas', 'jspdf'],
          },
        },
      },
    },
  };
});

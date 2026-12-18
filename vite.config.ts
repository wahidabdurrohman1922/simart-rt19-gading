import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Mendukung Custom Domain (.com / root '/') maupun GitHub Pages subpath ('/nama-repo/')
  const basePath = env.VITE_BASE_PATH || process.env.VITE_BASE_PATH || '/';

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

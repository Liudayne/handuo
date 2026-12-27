import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/firebase/firestore') || id.includes('@firebase/firestore')) {
            return 'firebase-firestore';
          }
          if (id.includes('node_modules/firebase/') || id.includes('@firebase/')) {
            return 'firebase-auth';
          }
          if (id.includes('node_modules/hanzi-writer')) {
            return 'hanzi-writer';
          }
          return undefined;
        }
      }
    }
  },
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': 'http://localhost:3456',
      '/ws': {
        target: 'ws://localhost:3456',
        ws: true
      }
    }
  }
});

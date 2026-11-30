import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [react()],
  server: { port: 5175, host: true },
  build: {
    // three.js is large; it is lazy-loaded only when the 3D explorer opens.
    chunkSizeWarningLimit: 1000,
    // Two apps from one codebase: Explore (index.html) and Resident (resident.html).
    rollupOptions: { input: { explore: resolve(__dirname, 'index.html'), resident: resolve(__dirname, 'resident.html') } },
  },
});

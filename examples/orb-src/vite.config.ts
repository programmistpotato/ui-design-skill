import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Built into ../orb so GitHub Pages can serve it without a build step.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { outDir: '../orb', emptyOutDir: true, chunkSizeWarningLimit: 1400 },
})

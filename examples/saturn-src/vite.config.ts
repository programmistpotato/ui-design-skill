import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Built into ../saturn so GitHub Pages can serve it without a build step.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { outDir: '../saturn', emptyOutDir: true, chunkSizeWarningLimit: 1400 },
})

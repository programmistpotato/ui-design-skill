import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Built into ../hospital so GitHub Pages can serve it without a build step.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { outDir: '../hospital', emptyOutDir: true, chunkSizeWarningLimit: 1400 },
})

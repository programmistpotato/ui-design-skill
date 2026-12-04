import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // three.js makes the lazily loaded scene chunk ~1.1 MB (~310 KB gzip); the page itself stays small.
  build: { chunkSizeWarningLimit: 1200 },
})

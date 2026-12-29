import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// a relative base: the same build works on GitHub Pages under /<repository>/
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { host: 'localhost', port: 2100, strictPort: true }
})

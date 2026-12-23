import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative asset paths so the build works on GitHub Pages under
  // either https://<user>.github.io/ or https://<user>.github.io/<repo>/
  base: './',
})

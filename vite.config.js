import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Windows bind mounts may not emit file events inside Docker/WSL2.
  server: {watch: {usePolling: process.env.CHOKIDAR_USEPOLLING==='true', interval: 300}},
})

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5210, proxy: { '/api': { target: process.env.API_TARGET ?? 'http://localhost:8003', changeOrigin: true, secure: true } } },
})

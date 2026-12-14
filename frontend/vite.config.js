import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 8008,
    proxy: {
      '/analyze': {
        target: 'http://127.0.0.1:5001',
        changeOrigin: true,
      },
      '/health': {
        target: 'http://127.0.0.1:5001',
        changeOrigin: true,
      },
    },
  },
})

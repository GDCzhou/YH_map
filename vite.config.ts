import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': '/src'
    }
  },
  server: {
    proxy: {
      '/api/comment': {
        target: 'https://router.gamersky.com/@/gsComment/comment',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/comment/, ''),
      }
    }
  }
})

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
        target: 'https://router.gamersky.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/comment/, '/@/gsComment/comment'),
        headers: {
          'origin': 'https://www.gamersky.com',
          'referer': 'https://www.gamersky.com/',
        }
      },
      '/img-proxy': {
        target: 'https://img1b.gamersky.com',
        changeOrigin: true,
        rewrite: (path) => {
          // /img-proxy/img1b.gamersky.com/users/... -> /users/...
          const match = path.match(/^\/img-proxy\/[^/]+\/(.+)/)
          return match ? `/${match[1]}` : path
        },
        headers: {
          'referer': 'https://www.gamersky.com/',
        }
      }
    }
  }
})

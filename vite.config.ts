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
      },
      '/bilibili-api': {
        target: 'https://api.bilibili.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/bilibili-api/, ''),
        headers: {
          'referer': 'https://www.bilibili.com/',
          'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        }
      },
      '/bilibili-img': {
        target: 'https://i1.hdslb.com',
        changeOrigin: true,
        rewrite: (path) => {
          // /bilibili-img/bfs/archive/... -> /bfs/archive/...
          const match = path.match(/^\/bilibili-img\/(.+)/)
          return match ? `/${match[1]}` : path
        },
        headers: {
          'referer': 'https://www.bilibili.com/',
          'accept': 'image/webp,image/apng,image/*,*/*;q=0.8',
          'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8',
          'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        }
      }
    }
  }
})

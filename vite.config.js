import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd, '')
  const CORE_API = env.CORE_API || 'http://localhost:8000/api/v1'
  return {
    plugins: [react()],
    server: {
      port: 3000,
      strictPort: true,
      proxy: {
        '/api': {
          target: CORE_API,
          changeOrigin: true,
        },
      },
    },
  }
})

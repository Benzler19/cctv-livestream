import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  optimizeDeps: {
    include: [
      '@emotion/react', 
      '@emotion/styled', 
      '@mui/material/Tooltip'
    ],
  },
  plugins: [react()],
  server: {
    proxy: {
      '/proxy': {
        target: 'http://localhost:6203',
        changeOrigin: true,
        secure: false,
      }
    }
  },
  react: {
      fastRefresh: true,
    },
})

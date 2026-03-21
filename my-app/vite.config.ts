import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  server: {
    port: 5173,
    strictPort: true, // This stops it from jumping to 5174, 5175, etc.
  },
  plugins: [react()],
  
})

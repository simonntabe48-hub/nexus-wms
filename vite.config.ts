import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    // This strictly forces Vite to only use ONE instance of React across all libraries
    dedupe: ['react', 'react-dom']
  }
})
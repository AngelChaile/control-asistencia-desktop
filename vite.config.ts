import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Esta línea es CRUCIAL para que Electron funcione correctamente
  base: './', 
})
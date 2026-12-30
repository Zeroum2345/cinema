import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base relativa: o site funciona em qualquer pasta de uma hospedagem estática
export default defineConfig({ base: './', plugins: [react()] })

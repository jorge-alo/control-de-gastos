import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),
  VitePWA({
    registerType: 'autoUpdate',
    manifest: {
      name: 'Control de Gastos Personales',
      short_name: 'Finanzas',
      description: 'Monitoreo de consumos en tiempo real',
      theme_color: '#007bff',
      background_color: '#ffffff',
      display: 'standalone', // 🔥 Hace que se abra a pantalla completa en el celular sin barra de navegador
      orientation: 'portrait', // Fuerza el modo vertical
      icons: [
        {
          src: 'pwa-192x192.png', // Ahora te explico qué pasa con estas imágenes
          sizes: '192x192',
          type: 'image/png'
        },
        {
          src: 'pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png'
        }
      ]
    }
  })
  ],

  base: './',
})

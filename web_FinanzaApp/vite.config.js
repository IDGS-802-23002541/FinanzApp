import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const BACKEND = process.env.VITE_BACKEND_URL ?? 'http://127.0.0.1:5000'

// Las rutas del panel (/admin, /carteras, /soporte…) se llaman igual que los
// prefijos de la API. Al recargar el navegador pide HTML y se sirve el SPA;
// las llamadas fetch piden JSON y siguen al backend.
function alNavegar(req) {
  if (req.headers.accept?.includes('text/html')) return '/index.html'
}

const api = () => ({
  target: BACKEND,
  changeOrigin: true,
  bypass: alNavegar,
})

// En desarrollo el front llama a rutas relativas y Vite las reenvía al backend,
// así el navegador no bloquea la petición por CORS.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'FinanzaApp',
        short_name: 'FinanzaApp',
        description: 'Aplicacion para organizar finanzas personales y colaborativas.',
        theme_color: '#173b45',
        background_color: '#c65d45',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: 'finanzapp-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'finanzapp-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'finanzapp-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Cachea automaticamente todo lo que Vite genera en el build (JS, CSS, HTML, imagenes)
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: './src/pruebas/setup.js',
    include: ['src/**/*.test.{js,jsx}'],
  },
  server: {
    proxy: {
      '/auth': api(),
      '/carteras': api(),
      '/reportes': api(),
      '/comentarios': api(),
      '/transacciones': api(),
      '/pagos-recurrentes': api(),
      '/soporte': api(),
      '/admin': api(),
    },
  },
  preview: {
    proxy: {
      '/auth': api(),
      '/carteras': api(),
      '/reportes': api(),
      '/comentarios': api(),
      '/transacciones': api(),
      '/pagos-recurrentes': api(),
      '/soporte': api(),
      '/admin': api(),
      '/notificaciones': api(),
    },
  },
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { DEFAULT_SITE_ORIGIN, PATH_REDIRECTS, PRERENDER_PATHS, SITE_ORIGIN } from './src/routes.js'

// Serve the same prerendered entry points in preview as on the production host.
const previewRoutes = {
  name: 'onecraft-preview-routes',
  configurePreviewServer(server) {
    server.middlewares.use((request, _response, next) => {
      const url = new URL(request.url, 'http://localhost')
      const pagePath = PATH_REDIRECTS[url.pathname] ?? url.pathname
      if (pagePath !== '/' && PRERENDER_PATHS.includes(pagePath)) {
        request.url = `${pagePath}/${url.search}`
      }
      next()
    })
  },
}

export default defineConfig({
  define: {
    'import.meta.env.VITE_ONECRAFT_SITE_ORIGIN': JSON.stringify(SITE_ORIGIN),
  },
  plugins: [
    react(),
    previewRoutes,
    {
      name: 'onecraft-site-metadata',
      transformIndexHtml: (html) => html.replaceAll(DEFAULT_SITE_ORIGIN, SITE_ORIGIN),
    },
  ],
})

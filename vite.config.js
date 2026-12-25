import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The public address, used for the canonical link and the share image. The
// deploy workflow sets it; this default keeps local builds working.
process.env.VITE_SITE_URL ||= 'https://thesakshamgoel.github.io/TSG-Site-3D/'

// The home page (index.html) is the React app. Each reel is its own page.
const PAGES = ['index', 'di', 'edit', 'cinematography', 'graphics', 'motion', 'all']

/**
 * Pages are entered through the slate, which must already be on screen in the
 * first frame a page paints. So the entry script holds the first paint, and
 * the home page's app (loaded by its small entry) is fetched alongside it.
 */
const paintAfterSlate = () => ({
  name: 'paint-after-slate',
  enforce: 'post',
  transformIndexHtml: {
    order: 'post',
    handler(html, ctx) {
      const out = html.replace(/<script type="module"/g, '<script type="module" blocking="render"')
      if (!ctx.bundle || !ctx.filename.endsWith('index.html')) return out
      const app = Object.values(ctx.bundle).find((c) => c.type === 'chunk' && c.facadeModuleId?.endsWith('/src/main.jsx'))
      if (!app) return out
      const base = process.env.VITE_BASE || '/'
      const js = [app.fileName, ...app.imports].map((f) => `<link rel="modulepreload" crossorigin href="${base}${f}">`)
      const css = [...(app.viteMetadata?.importedCss || [])].map((f) => `<link rel="stylesheet" crossorigin href="${base}${f}">`)
      return out.replace('</head>', `${[...css, ...js].join('\n')}\n</head>`)
    },
  },
})

// GitHub Pages serves a project site from /<repo>/, so the deploy workflow
// sets VITE_BASE. Locally and on a custom domain it stays '/'.
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  appType: 'mpa',
  plugins: [react(), paintAfterSlate()],
  server: { port: 5173, open: true },
  build: {
    chunkSizeWarningLimit: 1400,
    sourcemap: false,
    rollupOptions: {
      input: Object.fromEntries(PAGES.map((p) => [p, `${p}.html`])),
      output: {
        manualChunks: {
          motion: ['framer-motion'],
          // separate chunk: downloads in parallel and stays cached across deploys
          firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore'],
        },
      },
    },
  },
})

import { pathToFileURL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'resume-html',
      async transformIndexHtml(html, context) {
        const { render } = context.server
          ? await context.server.ssrLoadModule('/src/render.jsx')
          : await import(pathToFileURL('.ssr/render.js').href)
        return html.replace('<!--resume-->', () => render())
      },
      handleHotUpdate({ file, server }) {
        if (file.endsWith('.jsx') || file.endsWith('profile.js')) {
          server.ws.send({ type: 'full-reload' })
        }
      },
    },
  ],
})

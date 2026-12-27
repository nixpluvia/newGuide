import { renderGuide } from './guide-pages.js'
import jsInclude from './js-include.js'
import cssInclude from './css-include.js'
import { defineConfig } from 'vite'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve, sep } from 'node:path'

const root = resolve('pages')
const partials = resolve('include')

function expand(html, stack = []) {
  return html.replace(/@@include\(\s*(['"])(.*?)\1\s*\)/g, (_, quote, name) => {
    const file = resolve(name)
    if (!file.startsWith(partials + sep)) throw new Error('include 경로 오류: ' + name)
    if (stack.includes(file)) throw new Error('include 순환 참조: ' + name)
    return expand(readFileSync(file, 'utf8').trimEnd(), [...stack, file])
  })
}

export default defineConfig({
  root,
  base: './',
  publicDir: '../src',
  appType: 'mpa',
  plugins: [cssInclude, jsInclude, {
    name: 'html-include',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const depth = ctx.path.split('/').length - 2
        const prefix = ctx.server ? '' : depth ? Array(depth).fill('..').join('/') : '.'
        let page = renderGuide(expand(html), ctx.path)
        if (!ctx.server) {
          page = page.replace(/<(link|script|img|source|video|audio|iframe|input|object|embed|track)\b(?=[^>]*@@root\/)/gi, '$& vite-ignore')
        }
        return page.replaceAll('@@root/', prefix + '/')
      },
    },
    configureServer(server) {
      server.watcher.add(partials)
      const guide = resolve(root, 'guide') + sep
      const refresh = file => {
        if (file.startsWith(guide) && file.endsWith('.html')) server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', refresh).on('unlink', refresh)
    },
    handleHotUpdate({ file, server }) {
      if (file.startsWith(partials + sep) || file.startsWith(resolve(root, 'guide') + sep)) {
        server.ws.send({ type: 'full-reload' })
        return []
      }
    },
  }],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    copyPublicDir: false,
    rolldownOptions: {
      input: readdirSync(root, { recursive: true })
        .filter(name => name.endsWith('.html'))
        .map(name => resolve(root, name)),
    },
  },
})

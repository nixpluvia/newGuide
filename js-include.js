import { readFileSync, readdirSync, mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { resolve, dirname, relative, sep } from 'node:path'
import { tokenizer } from 'acorn'
import MagicString, { Bundle } from 'magic-string'

const src = resolve('src')
const js = resolve(src, 'js')
export const jsParts = resolve(js, '_include')
const libs = resolve(js, 'libs')

export function isJsSource(file) {
  return file.startsWith(js + sep) && file.endsWith('.js') &&
    !file.startsWith(libs + sep) && !file.startsWith(jsParts + sep)
}

export function compileJs(entry, dev = false) {
  const bundle = new Bundle({ separator: '' })

  function expand(file, stack) {
    if (stack.includes(file)) throw new Error('JS 순환 참조: ' + [...stack, file].join(' → '))
    const code = readFileSync(file, 'utf8')
    const filename = '/src/' + relative(src, file).split(sep).join('/')
    const source = new MagicString(code, { filename })
    let cursor = 0
    // 문자열이나 템플릿 리터럴 안의 지시문은 무시합니다.
    function onComment(block, text, start, end, loc) {
      if (block || code.slice(start - loc.column, start).trim()) return
      const match = /^\s*@@include\(\s*(['"])(.+?)\1\s*\);?\s*$/.exec(text)
      if (!match) return
      const child = resolve(dirname(file), match[2])
      if (!child.startsWith(jsParts + sep) || !child.endsWith('.js') || !existsSync(child)) {
        throw new Error(`${filename}:${loc.line} JS include 파일 확인 필요: ${match[2]}`)
      }
      if (cursor < start) bundle.addSource(source.snip(cursor, start))
      expand(child, [...stack, file])
      bundle.append('\n;')
      cursor = end
    }
    if (code.includes('@@include')) {
      const tokens = tokenizer(code, { ecmaVersion: 'latest', locations: true, onComment })
      while (tokens.getToken().type.label !== 'eof') {}
    }
    if (cursor < code.length) bundle.addSource(source.snip(cursor, code.length))
  }

  expand(entry, [])
  const output = bundle.toString()
  if (!dev) return output
  const map = bundle.generateMap({ hires: true, includeContent: true })
  return output + '\n//# sourceMappingURL=' + map.toUrl() + '\n'
}

export default {
  name: 'js-include',
  configureServer(server) {
    server.watcher.add(js)
    server.middlewares.use((req, res, next) => {
      const url = new URL(req.url, 'http://localhost')
      if (!url.pathname.startsWith('/js/')) return next()
      const file = resolve(src, '.' + decodeURIComponent(url.pathname))
      if (!isJsSource(file) || !existsSync(file)) return next()
      const code = compileJs(file, true)
      res.setHeader('Content-Type', 'text/javascript; charset=utf-8')
      res.setHeader('Cache-Control', 'no-store')
      res.end(code)
    })
  },
  handleHotUpdate({ file, server }) {
    if (isJsSource(file) || file.startsWith(jsParts + sep)) {
      server.ws.send({ type: 'full-reload' })
      return []
    }
  },
  writeBundle({ dir }) {
    for (const name of readdirSync(js, { recursive: true })) {
      const file = resolve(js, name)
      if (!isJsSource(file)) continue
      const dest = resolve(dir, 'js', name)
      mkdirSync(dirname(dest), { recursive: true })
      writeFileSync(dest, compileJs(file))
    }
  },
}

import { isJsSource, jsParts } from './js-include.js'
import { cpSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, relative, resolve, sep } from 'node:path'
import postcss from 'postcss'
import parse from 'postcss-value-parser'

const src = resolve('src')
const css = resolve(src, 'css')
const parts = resolve(css, '_include')

function compile(file, target = file, stack = []) {
  if (stack.includes(file)) throw new Error('CSS 순환 참조: ' + [...stack, file].join(' → '))
  const sheet = postcss.parse(readFileSync(file, 'utf8'), { from: file })

  // 조각 내부의 상대 경로는 최종 CSS 파일 위치를 기준으로 다시 계산합니다.
  function rebase(node) {
    const url = node?.value
    if (!url || /^(?:[a-z][\w+.-]*:|\/\/|#|\?|var\()/i.test(url)) return
    const [path] = url.split(/[?#]/)
    const absolute = path.startsWith('@@root/') || path.startsWith('/')
    const local = absolute ? resolve(src, path.replace(/^(?:@@root)?\//, '')) : resolve(dirname(file), path)
    if (absolute || file !== target) {
      node.value = relative(dirname(target), local).split(sep).join('/') + url.slice(path.length)
    }
    return local
  }

  sheet.walkDecls(decl => {
    if (!/url\(/i.test(decl.value)) return
    const value = parse(decl.value)
    value.walk(node => {
      if (node.type === 'function' && node.value.toLowerCase() === 'url') rebase(node.nodes[0])
    })
    decl.value = value.toString()
  })

  for (const rule of [...sheet.nodes]) {
    if (rule.type !== 'atrule') continue
    if (file !== target && rule.name.toLowerCase() === 'charset') rule.remove()
    if (rule.name.toLowerCase() !== 'import') continue
    const params = parse(rule.params)
    const [first, ...rest] = params.nodes
    const local = rebase(first.type === 'function' ? first.nodes[0] : first)
    if (!local?.startsWith(parts + sep) || !local.endsWith('.css')) {
      rule.params = params.toString()
      continue
    }
    const child = compile(local, target, [...stack, file])
    const media = parse.stringify(rest).trim()
    if (media) {
      const wrapper = postcss.atRule({ name: 'media', params: media })
      wrapper.append(child.nodes)
      rule.replaceWith(wrapper)
    } else {
      const nodes = [...child.nodes]
      const spacing = nodes.map(node => node.raws.before)
      rule.replaceWith(...nodes)
      nodes.forEach((node, i) => { node.raws.before = i ? spacing[i] : rule.raws.before })
    }
  }
  // 브라우저가 일반 @import를 무시하지 않도록 결합된 스타일보다 앞에 둡니다.
  if (file === target) {
    const firstStyle = sheet.nodes.find(node => node.type !== 'comment' &&
      !(node.type === 'atrule' && /^(charset|import)$/i.test(node.name)))
    if (firstStyle) {
      for (const node of sheet.nodes.slice(sheet.index(firstStyle) + 1)) {
        if (node.type === 'atrule' && node.name.toLowerCase() === 'import') {
          sheet.insertBefore(firstStyle, node.remove())
          firstStyle.raws.before ||= '\n'
        }
      }
    }
  }
  return sheet
}

export default {
  name: 'css-include',
  configureServer(server) {
    server.watcher.add(css)
    server.middlewares.use((req, res, next) => {
      const url = new URL(req.url, 'http://localhost')
      if (!url.pathname.startsWith('/css/') || !url.pathname.endsWith('.css')) return next()
      const file = resolve(src, '.' + decodeURIComponent(url.pathname))
      if (!file.startsWith(css + sep) || file.startsWith(parts + sep)) return next()
      const result = compile(file).toString()
      res.setHeader('Content-Type', 'text/css; charset=utf-8')
      res.end(result)
    })
  },
  handleHotUpdate({ file, server }) {
    if (file.startsWith(css + sep)) {
      server.ws.send({ type: 'full-reload' })
      return []
    }
  },
  writeBundle({ dir }) {
    cpSync(src, dir, { recursive: true, filter: path => path !== parts && path !== jsParts && !isJsSource(path) })
    for (const name of readdirSync(css, { recursive: true })) {
      const file = resolve(css, name)
      if (name.endsWith('.css') && !file.startsWith(parts + sep)) {
        writeFileSync(resolve(dir, 'css', name), compile(file).toString())
      }
    }
  },
}

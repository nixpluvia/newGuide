import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const folder = resolve('pages/guide')
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const icon = name => `<i data-icon="${escape(name)}"></i>`
const href = page => '@@root/guide/' + encodeURIComponent(page.file)

function catalog() {
  const pages = []
  for (const file of readdirSync(folder).filter(f => f.endsWith('.html'))) {
    const source = readFileSync(resolve(folder, file), 'utf8')
    const comment = source.match(/^\s*<!--([\s\S]*?)-->/)?.[1] || ''
    const meta = Object.fromEntries([...comment.matchAll(/^\s*@(title|name|group|order|icon)\s*:[ \t]*(.+)$/gm)]
      .map(([, key, value]) => [key, value.trim()]))
    if (!meta.title || !meta.group || !Number.isFinite(Number(meta.order))) {
      throw new Error(file + '의 상단 주석에 @title, @group, 숫자 @order를 지정하세요.')
    }
    pages.push({file, id:file.slice(0,-5), icon:'layers', name:'', ...meta})
  }
  return pages.sort((a,b) => a.order - b.order || a.file.localeCompare(b.file))
}

function menu(pages, current) {
  const groups = new Map()
  for (const p of pages) {
    if (p.id === 'start') continue
    if (!groups.has(p.group)) groups.set(p.group, [])
    const active = current === p
    const terms = escape([p.title,p.name,p.id,p.group].join(' '))
    groups.get(p.group).push(`<a href="${href(p)}" data-search="${terms}"${active?' aria-current="page"':''}>${icon(p.icon)}${escape(p.title)}${active?icon('chevron-right'):''}</a>`)
  }
  return [...groups].map(([group, links]) => `<section><h2>${escape(group)}</h2>${links.join('\n')}</section>`).join('\n')
}

export function renderGuide(html, path) {
  if (html.includes('@@guideIds')) {
    const ids = catalog().map(p => encodeURIComponent(p.id))
    return html.replace("'@@guideIds'", JSON.stringify(ids))
  }
  if (!html.includes('@@menu')) return html
  // 편집기에서는 일반 JS로 작성하고, 예시를 저장한 뒤 실행하도록 브라우저 실행을 보류합니다.
  html = html.replace(/<script\s+data-preview-js\s*>/g, '<script type="text/plain" data-preview-js>')
  const pages = catalog()
  const file = decodeURIComponent(path.split('/').pop())
  const index = pages.findIndex(p => p.file === file)
  if (index < 0) throw new Error('가이드 문서 확인 필요: ' + file)
  const current = pages[index], prev = pages[index-1], next = pages[index+1]
  const pagination = [
    prev && `<a href="${href(prev)}">${icon('arrow-left')}${escape(prev.title)}</a>`,
    next && `<a href="${href(next)}">${escape(next.title)}${icon('arrow-right')}</a>`
  ].filter(Boolean).join('')
  const fields = {title:escape(current.title), name:escape(current.name), group:escape(current.group), menu:menu(pages,current), pagination}
  return html.replace(/@@(title|name|group|menu|pagination)\b/g, (_, key) => fields[key])
}

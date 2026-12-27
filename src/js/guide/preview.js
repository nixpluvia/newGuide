// 원본 태그를 먼저 저장한 후 예시별 초기화 코드를 실행합니다.
function setupExamples({drawIcons, copy, palette}) {
  const template = document.querySelector('#example-card')
  const scripts = []

  function clean(value) {
    const lines = value.replace(/^\s*\n/, '').trimEnd().split('\n')
    const indent = Math.min(...lines.filter(line=>line.trim()).map(line=>line.search(/\S/)))
    return lines.map(line=>line.slice(indent)).join('\n')
  }

  function updateOption(select, sample) {
    const {target, attr, mode} = select.dataset
    const value = select.value
    const tag = select.selectedOptions[0]?.dataset.tag
    for(let el of sample.querySelectorAll(target)){
      if(tag && el.localName !== tag){
        const replacement = document.createElement(tag)
        for(const attribute of el.attributes) replacement.setAttribute(attribute.name,attribute.value)
        replacement.append(...el.childNodes)
        el.replaceWith(replacement)
        el = replacement
      }
      if(attr){
        if(value) el.setAttribute(attr,value)
        else el.removeAttribute(attr)
      } else if(mode === 'state'){
        el.readOnly = value === 'readonly'
        el.disabled = value === 'disabled'
      } else if(mode === 'ratio'){
        const widths = [Number(value), 12 - Number(value)]
        widths.forEach((width,i)=>{
          const column = el.children[i]
          column.className = column.className.replace(/\bcol-\d+\b/,'col-'+width)
        })
      }
    }
  }

  for(const block of document.querySelectorAll('.g-example')){
    const sample = block.querySelector('[data-preview]')
    const source = block.querySelector('[data-source]')
    const controls = block.querySelector('[data-controls]')
    const script = block.querySelector('[data-preview-js]')
    const js = clean(script?.textContent || '')
    const original = clean(source ? source.textContent : sample.innerHTML)
    const card = template.content.firstElementChild.cloneNode(true)
    const find = selector => card.querySelector(selector)
    drawIcons(card)
    block.append(card)
    if(source){
      source.remove()
      find('.g-controls').remove()
      find('.g-stage').remove()
    } else {
      sample.classList.add("g-sample")
      find('.g-stage').append(sample)
      if(controls){
        controls.classList.add('g-options')
        find('.g-options').replaceWith(controls)
      }
      if(sample.hasAttribute('data-palette')){
        sample.classList.add('wide')
        const usage = document.createElement('div')
        usage.className = 'g-color-example'
        usage.append(...sample.childNodes, sample.dataset.palette)
        palette(sample)
        sample.append(usage)
      }
    }

    let html = original
    let language = 'markup'
    function highlight() {
      const text = language === 'markup' ? html : js
      find('code').innerHTML = Prism.highlight(text, Prism.languages[language], language)
      find('pre > span').textContent = text.split('\n').map((_,i)=>i+1).join('\n')
      find('pre').scrollTo(0,0)
      find('.copy span').textContent = language === 'markup' ? '태그 복사' : 'JS 복사'
      card.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.lang === language)))
    }
    const selects = [...card.querySelectorAll('.g-options select')]
    function refresh() {
      sample.innerHTML = original
      for(const select of selects) updateOption(select,sample)
      html = sample.innerHTML
      highlight()
    }
    selects.forEach(select=>select.onchange=refresh)
    if(js){
      scripts.push({script,js})
      find('.full').onclick = () => copy(html+'\n<script>\n'+js.replace(/^/gm,'  ')+'\n</script>')
    } else {
      find('[data-lang="javascript"]').remove()
      find('.full').remove()
    }
    card.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{
      language = b.dataset.lang
      highlight()
    })
    find('.copy').onclick = () => copy(language === 'markup' ? html : js)
    if(sample) find('.reset').onclick = () => {
      if(js || sample.hasAttribute('data-palette')) return location.reload()
      selects.forEach(select=>select.selectedIndex=0)
      refresh()
    }
    if(selects.length) refresh()
    else highlight()
  }

  // 각 예시의 지역 변수는 격리하고 DOMContentLoaded 전에 이벤트를 등록합니다.
  for(const {script,js} of scripts){
    const executable = document.createElement('script')
    executable.textContent = '(() => {\n'+js+'\n})();'
    script.replaceWith(executable)
  }
}

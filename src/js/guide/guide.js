(() => {
  const $ = selector => document.querySelector(selector)
  const icon = name => `<svg class="g-icon" aria-hidden="true" viewBox="0 0 24 24">${guideIcons[name] || guideIcons.layers}</svg>`
  const drawIcons = root => root.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
  drawIcons(document)
  const search = $('#search')
  const nav = $('#navigation')
  if(!/Mac/.test(navigator.platform)) $('kbd').textContent='Ctrl K'
  const empty = document.createElement('p')
  empty.textContent = '검색 결과가 없습니다.'
  nav.append(empty)
  function navigation() {
    const term = search.value.trim().toLowerCase()
    for(const item of nav.querySelectorAll('a')){
      item.hidden = !item.dataset.search.toLowerCase().includes(term)
    }
    for(const section of nav.querySelectorAll('section')){
      section.hidden = !section.querySelector('a:not([hidden])')
    }
    empty.hidden = !!nav.querySelector('a:not([hidden])')
    nav.scrollTop=0
    const current = nav.querySelector('[aria-current]')
    if(current && current.offsetTop>nav.clientHeight-50) nav.scrollTop=current.offsetTop-nav.clientHeight/2
  }
  navigation()
  search.oninput=navigation
  const menu = open=>{
    document.body.classList.toggle('g-open',open)
    $('#menu').setAttribute('aria-expanded',String(open))
  }
  $('#menu').onclick=()=>{menu(true);search.focus()}
  $('#shade').onclick=()=>menu(false)
  document.addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault()
      if(matchMedia('(max-width: 820px)').matches) menu(true)
      search.focus();search.select()
    }
    if(e.key==='Escape'){
      if(search.value){search.value='';navigation()}
      if(document.body.classList.contains('g-open')) { menu(false); $('#menu').focus() }
    }
    if(e.key==='Enter'&&document.activeElement===search)nav.querySelector('a:not([hidden])')?.click()
  })
  const theme = dark=>{
    document.body.classList.toggle('g-dark',dark)
    $('#theme').innerHTML=icon(dark?'sun':'moon')
    $('#theme').setAttribute('aria-label',dark?'라이트 모드':'다크 모드')
  }
  try{theme(localStorage.getItem('guide-theme')==='dark')}catch{theme(false)}
  $('#theme').onclick=()=>{
    theme(!document.body.classList.contains('g-dark'))
    try{localStorage.setItem('guide-theme',document.body.classList.contains('g-dark')?'dark':'light')}catch{}
  }
  let timer
  async function copy(text) {
    try {await navigator.clipboard.writeText(text)}
    catch {
      const box=document.createElement('textarea')
      box.value=text
      document.body.append(box); box.select()
      const ok=document.execCommand('copy')
      box.remove()
      if(!ok) {window.prompt('코드를 직접 복사하세요.',text);return}
    }
    $('#notice').innerHTML=icon('check')+'클립보드에 복사했습니다.'
    $('#notice').classList.add('shown')
    clearTimeout(timer);timer=setTimeout(()=>$('#notice').classList.remove('shown'),1800)
  }
  function palette(parent){
    const style=getComputedStyle(document.documentElement)
    for(const family of ['lv1','lv2','lv3','gray']){
      const row=document.createElement('div')
      row.className='g-palette'
      row.innerHTML='<strong>'+family+'</strong>'
      for(const step of [5,10,20,30,40,50,60,70,80,90]){
        const name='--color-'+family+'-'+step
        const value=style.getPropertyValue(name).trim()
        if(!value)continue
        const chip=document.createElement('button')
        chip.innerHTML='<i></i>'+step+'<small>'+value+'</small>'
        chip.firstChild.style.backgroundColor=value
        chip.title=name+' 복사'
        chip.onclick=()=>copy(name)
        row.append(chip)
      }
      parent.append(row)
    }
  }
  setupExamples({drawIcons, copy, palette})
})()

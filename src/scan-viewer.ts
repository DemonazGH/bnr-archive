import { esc, t } from './archive'
import './un-scans.css'

type Scan = {
  number: string
  caption: string
  src: string
  credit: string
  width: number
  height: number
}

export function openViewer(group: Scan[], start: number) {
  const dialog = document.createElement('dialog')
  dialog.className = 'un-viewer'
  dialog.setAttribute('aria-labelledby', 'un-title')
  const close = t('Закрыць', 'Закрыть')
  dialog.innerHTML = `<div class="un-toolbar">
    <button type="button" class="un-prev" aria-label="${t('Папярэдняя старонка', 'Предыдущая страница')}">←</button>
    <span class="un-index"></span>
    <button type="button" class="un-next" aria-label="${t('Наступная старонка', 'Следующая страница')}">→</button>
    <button type="button" class="un-zoom"></button>
    <button type="button" class="un-close" aria-label="${close}" title="${close} (Esc)" autofocus>×</button>
  </div>
  <div class="un-stage" tabindex="0"><img alt="" draggable="false"></div>
  <div class="un-legend" aria-live="polite"></div>`
  const button = (selector: string) => dialog.querySelector<HTMLButtonElement>(selector)!
  const stage = dialog.querySelector<HTMLElement>('.un-stage')!
  const img = stage.querySelector('img')!
  const prev = button('.un-prev'), next = button('.un-next'), zoom = button('.un-zoom')
  prev.hidden = next.hidden = group.length === 1
  let current = start
  function resize(large: boolean) {
    stage.classList.toggle('un-large', large)
    zoom.textContent = large ? t('Уся старонка', 'Вся страница') : t('Павялічыць', 'Увеличить')
    stage.scrollTo(0, 0)
  }
  function show(n: number) {
    current = (n + group.length) % group.length
    const p = group[current]
    img.alt = p.caption
    img.src = p.src
    dialog.querySelector('.un-index')!.textContent = `${current + 1} / ${group.length}`
    dialog.querySelector('.un-legend')!.innerHTML = `
      <div id="un-title">${esc(p.number)} &nbsp; ${esc(p.caption)}</div>
      ${p.credit}
      <a class="un-full" href="${esc(p.src)}" target="_blank" rel="noopener noreferrer">${p.width} × ${p.height} ↗</a>`
    resize(false)
  }
  prev.onclick = () => show(current - 1)
  next.onclick = () => show(current + 1)
  button('.un-close').onclick = () => dialog.close()
  zoom.onclick = () => resize(!stage.classList.contains('un-large'))
  img.onclick = e => {
    if (stage.classList.contains('un-large')) return resize(false)
    if (!img.naturalWidth) return
    // Account for the margins around a portrait or landscape page in object-fit: contain.
    const scale = Math.min(img.width / img.naturalWidth, img.height / img.naturalHeight)
    const x = (e.offsetX - img.width / 2) / scale + img.naturalWidth / 2
    const y = (e.offsetY - img.height / 2) / scale + img.naturalHeight / 2
    resize(true)
    stage.scrollTo(x - stage.clientWidth / 2, y - stage.clientHeight / 2)
  }
  dialog.onkeydown = e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    if (stage.classList.contains('un-large') || e.altKey || group.length === 1) return
    e.preventDefault()
    show(current + (e.key === 'ArrowLeft' ? -1 : 1))
  }
  const exit = () => dialog.close()
  window.addEventListener('hashchange', exit)
  dialog.onclose = () => {
    window.removeEventListener('hashchange', exit)
    dialog.remove()
  }
  document.body.append(dialog)
  show(current)
  dialog.showModal()
}

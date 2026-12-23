import files from '../data/un-scans.json'
import { base, esc, t } from './archive'
import './un-scans.css'

const pages = files.flatMap(({ ref, url, pages }) =>
  pages.map(p => ({ ...p, ref, url, id: ref.toLowerCase().replaceAll('/', '-') + '-p' + p.page })),
)
type Page = (typeof pages)[number]
const caption = (p: Page) => esc(t(p.be, p.ru))
const image = (p: Page, small = false) => `${base}images/un-geneva/${p.id}${small ? '-sm' : ''}.webp`
const source = (p: Page) =>
  `<a class="un-source" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer"><span lang="en">United Nations Archives Geneva</span> · ${esc(p.ref)} ↗</a>`

export function unScans(...refs: string[]) {
  const selected = refs.flatMap(ref => pages.filter(p => p.ref === ref))
  if (!selected.length) return ''
  return `<div class="un-gallery" role="group" aria-label="${t('Старонкі спраў', 'Страницы дел')}">
    <div class="un-heading">${t('З архіва ААН у Жэневе', 'Из архива ООН в Женеве')}</div>
    <div class="un-grid">${selected.map(p => `<div class="un-item">
      <a class="un-open" data-scan="${p.id}" href="${image(p)}" aria-haspopup="dialog">
        <span class="un-leaf"><img loading="lazy" decoding="async" src="${image(p, true)}" width="${p.width}" height="${p.height}" alt="">
          <span class="un-number">PDF · ${p.page}</span>
        </span>
        <span class="un-caption">${caption(p)}</span>
      </a>
      ${source(p)}
    </div>`).join('')}</div>
  </div>`
}

// Match the printed shelfmark, even when the catalogue links to an entire series.
const available = new Set(files.map(f => f.ref))
export function scanRefs(refs: { label: string }[]) {
  const marks = refs.map(r => r.label.match(/\bR\d+\/\w+\/\d+\/\d+\b/)?.[0] ?? '')
  return [...new Set(marks.filter(ref => available.has(ref)))]
}

function openViewer(group: Page[], start: number) {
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
    img.alt = t(p.be, p.ru)
    img.src = image(p)
    dialog.querySelector('.un-index')!.textContent = `${current + 1} / ${group.length}`
    dialog.querySelector('.un-legend')!.innerHTML = `
      <div id="un-title">PDF · ${p.page} &nbsp; ${caption(p)}</div>
      ${source(p)}
      <a class="un-full" href="${image(p)}" target="_blank" rel="noopener noreferrer">${p.width} × ${p.height} ↗</a>`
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

// The League replaces the card in place. Keep the ordinary full-image link for modified clicks.
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return
  const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-scan]')
  if (!link || !('HTMLDialogElement' in window) || !HTMLDialogElement.prototype.showModal) return
  const links = [...link.closest('.un-gallery')!.querySelectorAll<HTMLAnchorElement>('a[data-scan]')]
  event.preventDefault()
  openViewer(links.map(a => pages.find(p => p.id === a.dataset.scan)!), links.indexOf(link))
})

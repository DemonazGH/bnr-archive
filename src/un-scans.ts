import files from '../data/un-scans.json'
import { base, esc, t } from './archive'
import { openViewer } from './scan-viewer'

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

// The League replaces the card in place. Keep the ordinary full-image link for modified clicks.
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return
  const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-scan]')
  if (!link || !('HTMLDialogElement' in window) || !HTMLDialogElement.prototype.showModal) return
  const links = [...link.closest('.un-gallery')!.querySelectorAll<HTMLAnchorElement>('a[data-scan]')]
  event.preventDefault()
  openViewer(links.map(a => {
    const p = pages.find(p => p.id === a.dataset.scan)!
    return {
      number: `PDF · ${p.page}`, caption: t(p.be, p.ru), src: image(p),
      credit: source(p), width: p.width, height: p.height,
    }
  }), links.indexOf(link))
})

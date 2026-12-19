import { base, esc, t } from './archive'

export type Page = {
  title: string[]
  shortTitle?: string[]
  description: string[]
  transcript: string
  source: string
  sourceName?: string[]
  image: string
  remote?: string
  credit: string
  rights: string[]
}

export const local = (value: string[]) => esc(t(value[0], value[1]))
export const external = (url: string, label: string) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} <span aria-hidden="true">↗</span></a>`

const isLocal = (page: Page) => page.image.startsWith('photos/')
const photo = (page: Page) => (isLocal(page) ? base + page.image : page.image || page.remote)
const controls = (total: number) => `
  <button type="button" data-prev aria-label="${t('Папярэдняя старонка', 'Предыдущая страница')}">←</button>
  <span class="pc-counter" aria-live="polite"><b></b> / ${total}</span>
  <button type="button" data-next aria-label="${t('Наступная старонка', 'Следующая страница')}">→</button>`

export function mountGallery(root: HTMLElement, id: string, pages: Page[], requested: number) {
  const panel = root.querySelector<HTMLElement>('.pc-gallery')!
  const caption = root.querySelector<HTMLElement>('.pc-caption')!
  const total = pages.length
  const images = pages.some(photo)
  const zoomLabel = t('Павялічыць', 'Увеличить')
  const navigation = total > 1 ? controls(total) : ''
  // Only preload the archive's own small facsimiles. Third-party images load one at a time.
  const previews =
    total > 1 && pages.every(isLocal)
      ? `<div class="pc-previews" role="group" aria-label="${t('Мініяцюры старонак', 'Миниатюры страниц')}">
        ${pages
          .map(
            (p) => `<button type="button" aria-label="${local(p.title)}" title="${local(p.title)}">
          <img alt="" src="${esc(base + p.image)}" fetchpriority="low" loading="lazy" decoding="async"></button>`,
          )
          .join('')}
      </div>`
      : ''
  const toolbar =
    total > 1
      ? `<div class="pc-toolbar">${navigation}
    <select aria-label="${t('Выбраць старонку', 'Выбрать страницу')}">${pages.map((p, i) => `<option value="${i}">${local(p.shortTitle ?? p.title)}</option>`).join('')}</select>
  </div>`
      : ''
  panel.innerHTML = `${toolbar}<div class="pc-stage">
    <button type="button" data-zoom aria-label="${zoomLabel}" hidden>
      <img referrerpolicy="no-referrer" alt="">
      <span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22M6 10H14M10 6V14"/></svg> ${zoomLabel}</span>
    </button>
    <div class="pc-reader" hidden></div>
  </div>
  ${previews}
  <div class="pc-credit"></div>
  <dialog aria-label="${t('Павялічаная выява', 'Увеличенное изображение')}">
    <div class="pc-tools">
      <div>${navigation}</div>
      <div><button type="button" data-minus aria-label="${t('Паменшыць', 'Уменьшить')}">−</button>
      <button type="button" data-fit title="${t('Упісаць у акно', 'Вписать в окно')}">100%</button>
      <button type="button" data-plus aria-label="${zoomLabel}">+</button></div>
      <button type="button" data-close autofocus aria-label="${t('Закрыць', 'Закрыть')}">×</button>
    </div>
    <div class="pc-viewport" tabindex="0"><img referrerpolicy="no-referrer" alt="" draggable="false"></div>
    <div class="pc-modal-title" aria-live="polite"></div>
  </dialog>`
  const get = <T extends HTMLElement = HTMLElement>(s: string) => panel.querySelector<T>(s)!
  const dialog = get<HTMLDialogElement>('dialog')
  const stage = get<HTMLButtonElement>('[data-zoom]')
  const small = get<HTMLImageElement>('[data-zoom] img')
  const large = get<HTMLImageElement>('dialog img')
  const viewport = get('.pc-viewport')
  const reader = get('.pc-reader')
  const select = get<HTMLSelectElement>('select')
  const thumbs = panel.querySelectorAll<HTMLButtonElement>('.pc-previews button')
  const zoomSteps = [1, 1.5, 2, 3, 4]
  let scale = 0
  let index = Number.isInteger(requested) && requested > 0 && requested <= total ? requested - 1 : 0

  function zoom(step: number) {
    const target = Math.max(0, Math.min(zoomSteps.length - 1, step))
    const ratio = zoomSteps[target] / zoomSteps[scale]
    scale = target
    const x = (viewport.scrollLeft + viewport.clientWidth / 2) * ratio - viewport.clientWidth / 2
    const y = (viewport.scrollTop + viewport.clientHeight / 2) * ratio - viewport.clientHeight / 2
    large.style.width = large.style.height = zoomSteps[target] * 100 + '%'
    viewport.classList.toggle('pc-enlarged', target > 0)
    get('[data-fit]').textContent = zoomSteps[target] * 100 + '%'
    get<HTMLButtonElement>('[data-minus]').disabled = !target
    get<HTMLButtonElement>('[data-plus]').disabled = target === zoomSteps.length - 1
    viewport.scrollTo(Math.max(0, x), Math.max(0, y))
  }
  function showLarge() {
    large.alt = small.alt
    large.src = small.src
    get('.pc-modal-title').textContent = small.alt
    zoom(0)
  }
  function display(next: number, update = false) {
    index = next
    const page = pages[index]
    const src = photo(page)
    const title = local(page.title)
    const transcription = page.transcript
      ? `<div class="pc-reading">
      <span>${t('Фрагменты запісаў', 'Фрагменты записей')}</span>
      <blockquote class="pc-transcript">${esc(page.transcript)}</blockquote>
    </div>`
      : ''
    const citation = external(
      page.source,
      page.sourceName ? local(page.sourceName) : src && !isLocal(page)
        ? t('Публікацыя', 'Публикация')
        : t('Адкрыць ілюстрацыю ў PDF', 'Открыть иллюстрацию в PDF'),
    )
    caption.innerHTML = `<h3>${title}</h3><p>${local(page.description)}</p>${src ? transcription : ''}`
    const file = src && !isLocal(page) ? ' · ' + external(src, 'Файл') : ''
    get('.pc-credit').innerHTML =
      `<div>${esc(page.credit)}${src ? ' · ' + citation + file : ''}</div>${local(page.rights)}`
    stage.hidden = !src
    reader.hidden = !!src
    if (src) {
      small.alt = t(page.title[0], page.title[1])
      small.onerror = () => {
        if (dialog.open) dialog.close()
        stage.hidden = true
        reader.hidden = false
        reader.innerHTML = `<p>${t('Выяву не ўдалося загрузіць.', 'Изображение не загрузилось.')}</p>${citation}`
      }
      small.src = src
      if (dialog.open) showLarge()
    } else {
      reader.innerHTML = `${transcription}<p>${citation}</p>`
    }
    if (select) select.selectedIndex = index
    thumbs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)))
    panel.querySelectorAll('.pc-counter b').forEach((el) => (el.textContent = String(index + 1)))
    if (update) {
      const hash = `passports?id=${id}&page=${index + 1}`
      history.replaceState(null, '', '#' + hash)
      document.querySelector('#proposal')?.setAttribute('href', '#contribute?ref=' + encodeURIComponent(hash))
    }
  }

  function turn(delta: number) {
    display((index + delta + total) % total, true)
  }
  if (select) select.onchange = () => display(select.selectedIndex, true)
  thumbs.forEach((b, i) => (b.onclick = () => display(i, true)))
  panel.querySelectorAll<HTMLButtonElement>('[data-next]').forEach((b) => (b.onclick = () => turn(1)))
  panel.querySelectorAll<HTMLButtonElement>('[data-prev]').forEach((b) => (b.onclick = () => turn(-1)))
  if (images)
    stage.onclick = () => {
      dialog.showModal()
      showLarge()
    }
  get('[data-close]').onclick = () => dialog.close()
  get('[data-fit]').onclick = () => zoom(0)
  get('[data-plus]').onclick = () => zoom(scale + 1)
  get('[data-minus]').onclick = () => zoom(scale - 1)
  // Keep native touch scrolling. Mouse users can drag an enlarged leaf.
  let x = 0,
    y = 0
  viewport.onpointerdown = (e) => {
    if (!scale || e.pointerType !== 'mouse' || e.button !== 0 || e.target !== large) return
    viewport.setPointerCapture(e.pointerId)
    x = e.clientX + viewport.scrollLeft
    y = e.clientY + viewport.scrollTop
  }
  viewport.onpointermove = (e) => {
    if (viewport.hasPointerCapture(e.pointerId) && e.pointerType === 'mouse')
      viewport.scrollTo(x - e.clientX, y - e.clientY)
  }
  panel.onkeydown = (e) => {
    if (e.target === select || e.ctrlKey || e.metaKey || e.altKey || (e.shiftKey && e.key !== '+')) return
    if (dialog.open && e.key === '+') zoom(scale + 1)
    else if (dialog.open && e.key === '-') zoom(scale - 1)
    else if (
      total > 1 &&
      (e.key === 'ArrowRight' || e.key === 'ArrowLeft') &&
      !(dialog.open && scale && e.target === viewport)
    )
      turn(e.key === 'ArrowRight' ? 1 : -1)
    else return
    e.preventDefault()
  }
  display(index)
  return {
    reveal(page: number) {
      display(page - 1, true)
      panel.scrollIntoView({ block: 'start' })
      panel.focus({ preventScroll: true })
    },
    destroy() {
      if (dialog.open) dialog.close()
    },
  }
}

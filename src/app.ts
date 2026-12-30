import { t, lang, setLanguage, eventById, personById, registry, legacy, type Language } from './archive'
import { reading, homeFeatures, prepareCorrection } from './reading'
import { attachSearch } from './search'
const get = (selector: string) => document.querySelector<HTMLElement>(selector)!
const home = get('#home'),
  view = get('#view'),
  menu = get('#menuToggle')
let previous = '',
  revision = 0,
  cleanup: (() => void) | void
const closeMenu = () => {
  menu.setAttribute('aria-expanded', 'false')
  get('#mainnav').classList.remove('open')
}
function translate(next: Language) {
  setLanguage(next)
  document.documentElement.lang = lang
  document.querySelectorAll<HTMLElement>('[data-ru]').forEach((node) => {
    node.dataset.be ??= node.textContent!
    node.textContent = node.dataset[lang]!
  })
  document
    .querySelectorAll<HTMLElement>('[data-lang]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)))
  get('#homeFeatures').innerHTML = homeFeatures()
}
function routeHeader(key: string) {
  const grouping = key.startsWith('event-')
    ? 'timeline'
    : key.startsWith('p-') || key === 'riga-photo' || key === 'cards' || key === 'rada-tickets'
      ? 'persons'
      : key.startsWith('source-')
        ? 'sources'
        : /^(r-|issue-|hymans|passport$|charters|lesson|prague-1919$|ladnov-1920$|finland-1919$|baltic-1919$|geneva-1921$|luzino-1920$|odesa-1919$|vilnia-1920$|telegram-1919$|belvedere-1919$|grodno-schools$|rada-1919$|bulletin-1919$|lurie$|centre-lithuania$|geneva-1923$|geneva-1920$|prague-1931$|hadleuski-1926$|memorial-1929$|vilna-1934$|prometheus-1936$|zacharka-(1928|1932)$)/.test(key)
          ? 'stories'
          : key === 'passport-issuance' || key === 'galewski'
            ? 'passports'
            : key === 'wanted'
              ? 'documents'
              : ['mail-1920','mail-riga','mail-kaunas'].includes(key) ? 'map' : key
  for (const a of document.querySelectorAll<HTMLAnchorElement>('#mainnav a')) {
    if (a.hash === '#' + grouping) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  }
  const actions = get('.pageActions')
  actions.hidden = ['home', 'contribute'].includes(key)
  for (const b of actions.querySelectorAll('button')) b.hidden = key === 'atlas'
  get('#proposal').setAttribute('href', '#contribute?ref=' + encodeURIComponent(location.hash.slice(1)))
}
async function route(keep = false) {
  const seq = ++revision
  cleanup?.()
  cleanup = undefined
  closeMenu()
  let [key, query] = (location.hash.slice(1) || 'home').split('?')
  const params = new URLSearchParams(query)
  if (/^e-\d+$/.test(key)) {
    const id = legacy[params.get('v') === '695d21d' ? '695d21d' : 'current'][key.slice(2)]
    if (id) {
      key = 'event-' + id
      history.replaceState(null, '', '#' + key)
    }
  }
  const same = previous === key
  const switching = !keep && !(same && ['atlas', 'map'].includes(key))
  previous = key
  const isHome = key === 'home'
  view.hidden = isHome
  home.hidden = !isHome
  if (!isHome) {
    const event = eventById.get(key.slice(6)),
      p = personById.get(key.slice(2))
    if (key === 'prague-1919' || key === 'ladnov-1920') {
      const { renderDiplomacy } = await import('./diplomacy')
      if (seq !== revision) return
      renderDiplomacy(view, key, params)
    } else if (key === 'finland-1919') {
      const { renderFinland } = await import('./finland')
      if (seq !== revision) return
      renderFinland(view, params)
    } else if (key === 'baltic-1919') {
      const { renderBaltic } = await import('./baltic')
      if (seq !== revision) return
      renderBaltic(view, params)
    } else if (key === 'geneva-1921') {
      const { renderGeneva1921 } = await import('./geneva-1921')
      if (seq !== revision) return
      renderGeneva1921(view, params)
    } else if (key === 'luzino-1920') {
      const { renderLuzino } = await import('./luzino')
      if (seq !== revision) return
      renderLuzino(view, params)
    } else if (key === 'odesa-1919') {
      const { renderOdesa } = await import('./odesa')
      if (seq !== revision) return
      renderOdesa(view, params)
    } else if (key === 'vilnia-1920') {
      const { renderVilnia } = await import('./vilnia-1920')
      if (seq !== revision) return
      cleanup = renderVilnia(view, params)
    } else if (key === 'grodno-schools') {
      const { renderGrodnoSchools } = await import('./grodno-schools')
      if (seq !== revision) return
      renderGrodnoSchools(view, params)
    } else if (key === 'belvedere-1919') {
      const { renderBelvedere } = await import('./belvedere')
      if (seq !== revision) return
      renderBelvedere(view, params)
    } else if (key === 'telegram-1919') {
      const { renderTelegram } = await import('./telegram')
      if (seq !== revision) return
      renderTelegram(view, params)
    } else if (key === 'rada-1919') {
      const { renderDecember } = await import('./december')
      if (seq !== revision) return
      renderDecember(view, params)
    } else if (key === 'bulletin-1919') {
      const { renderBulletin } = await import('./bulletin')
      if (seq !== revision) return
      renderBulletin(view, params)
    } else if (key === 'rada-tickets') {
      const { radaTickets } = await import('./rada-tickets')
      if (seq !== revision) return
      view.innerHTML = radaTickets(params)
    } else if (key === 'cards') {
      const { renderCards } = await import('./visiting-cards')
      if (seq !== revision) return
      renderCards(view, params)
    } else if (key === 'riga-photo') {
      const { renderRiga } = await import('./na-chuzhyne')
      if (seq !== revision) return
      renderRiga(view, params)
    } else if (key === 'atlas') {
      const { renderAtlas } = await import('./atlas')
      if (seq !== revision) return
      cleanup = renderAtlas(view, lang, params)
    } else if (key === 'mail-kaunas') {
      const { renderKaunasMail } = await import('./mail-kaunas')
      if (seq !== revision) return
      cleanup = renderKaunasMail(view, params)
    } else if (key === 'mail-riga') {
      const { renderRigaMail } = await import('./mail-riga')
      if (seq !== revision) return
      cleanup = renderRigaMail(view, params)
    } else if (key === 'mail-1920') {
      const { renderMail } = await import('./mail-1920')
      if (seq !== revision) return
      cleanup = renderMail(view, params)
    } else if (key === 'map') {
      if (!same) view.innerHTML = '<p role="status">' + t('Загрузка карты…', 'Загрузка карты…') + '</p>'
      const { renderMap } = await import('./map')
      if (seq !== revision) return
      cleanup = renderMap(view, lang, params)
    } else if (key === 'documents' || key === 'wanted') {
      const { renderDocuments } = await import('./documents')
      if (seq !== revision) return
      renderDocuments(view, key, params)
    } else if (key === 'league') {
      const { renderLeague } = await import('./league')
      if (seq !== revision) return
      cleanup = renderLeague(view, params)
    } else if (key === 'lurie') {
      const { renderLurie } = await import('./lurie')
      if (seq !== revision) return
      cleanup = renderLurie(view)
    } else if (key === 'centre-lithuania') {
      const { renderCentre } = await import('./centre')
      if (seq !== revision) return
      cleanup = renderCentre(view, params)
    } else if (key === 'prometheus-1936') {
      const { prometheus } = await import('./prometheus')
      if (seq !== revision) return
      view.innerHTML = prometheus()
    } else if (key === 'hadleuski-1926') {
      const { renderHadleuski } = await import('./hadleuski')
      if (seq !== revision) return
      cleanup = renderHadleuski(view)
    } else if (key === 'memorial-1929') {
      const { renderMemorial } = await import('./memorial')
      if (seq !== revision) return
      cleanup = renderMemorial(view)
    } else if (key === 'vilna-1934') {
      const { vilna } = await import('./vilna')
      if (seq !== revision) return
      view.innerHTML = vilna()
    } else if (key === 'prague-1931') {
      const { prague } = await import('./prague')
      if (seq !== revision) return
      view.innerHTML = prague()
    } else if (key === 'geneva-1920') {
      const { renderGeneva1920 } = await import('./geneva-1920')
      if (seq !== revision) return
      cleanup = renderGeneva1920(view, params)
    } else if (key === 'geneva-1923') {
      const { renderGeneva } = await import('./geneva')
      if (seq !== revision) return
      renderGeneva(view, params)
    } else if (key === 'zacharka-1928') {
      const { renderLugano } = await import('./lugano')
      if (seq !== revision) return
      renderLugano(view)
    } else if (key === 'zacharka-1932') {
      const { renderZacharka } = await import('./zacharka')
      if (seq !== revision) return
      renderZacharka(view)
    } else if (key === 'galewski') {
      const { galewski } = await import('./galewski')
      if (seq !== revision) return
      view.innerHTML = galewski()
    } else if (key === 'passport-issuance') {
      const { issuance } = await import('./passport-issuance')
      if (seq !== revision) return
      view.innerHTML = issuance(params.get('id'))
    } else if (key === 'passports') {
      const { renderPassports } = await import('./passports')
      if (seq !== revision) return
      // Read after the lazy import so a language change keeps even the latest keystroke.
      const query = keep && same ? view.querySelector<HTMLInputElement>('#pc-name')?.value : undefined
      cleanup = renderPassports(view, params, query)
    } else if (key === 'passport' || key === 'hymans') {
      const stories = await import('./stories')
      if (seq !== revision) return
      view.innerHTML = stories[key]()
      if (key === 'passport') {
        const image = view.querySelector<HTMLImageElement>('.libin-cover img')!
        const unavailable = () => {
          image.closest('figure')!.hidden = true
          image.closest('article')!.classList.add('no-cover')
        }
        image.addEventListener('error', unavailable, { once: true })
        if (image.complete && !image.naturalWidth) unavailable()
      }
    } else if (/^(timeline$|persons$|sources$|source-|event-|p-)/.test(key)) {
      const { renderPeople, profile, timeline, eventPage, sourcesPage, sourcePage } = await import(
        './catalog'
      )
      if (seq !== revision) return
      if (key === 'timeline') timeline(view, params)
      else if (key === 'persons') renderPeople(view, params)
      else if (key === 'sources') sourcesPage(view, params)
      else if (key.startsWith('source-') && Object.hasOwn(registry, key.slice(7)))
        view.innerHTML = sourcePage(key.slice(7))
      else if (key.startsWith('event-') && event) view.innerHTML = eventPage(event)
      else if (key.startsWith('p-') && p) {
        view.innerHTML = profile(p)
        if (p.id === 'P074') {
          const { mountKord } = await import('./kord')
          if (seq !== revision) return
          mountKord(view)
        }
      }
      else view.innerHTML = reading(key, params)
    } else view.innerHTML = reading(key, params)
  }
  routeHeader(key)
  const brand = t('БНР · Лічбавы архіў', 'БНР · Цифровой архив')
  const title = view.querySelector('h1')?.textContent
  document.title = isHome || !title ? brand : title + ' — ' + brand
  const record =
    !keep && ((key === 'prague-1919' && params.has('city')) || (key === 'ladnov-1920' && params.has('source'))) ? get('#dp-choice')
    : key === 'grodno-schools' && !keep && params.has('place') ? get('#gs-atlas')
    : key === 'belvedere-1919' && !keep && params.has('place') ? get('#bv-schools')
    : key === 'belvedere-1919' && !keep && params.has('topic') ? get('#bv-compare')
    : key === 'telegram-1919' && !keep && params.has('compare') && params.get('part') !== 'timeline' ? get('#tg-compare')
    : key === 'telegram-1919' && !keep && params.has('day') ? get('#tg-timeline')
    : key === 'finland-1919' && !keep && params.has('doc') ? get('#fi-docs')
    : key === 'baltic-1919' && !keep && params.has('step') ? get('#bt-map')
    : key === 'geneva-1921' && !keep && params.has('doc') ? get('#gv-docs')
    : key === 'luzino-1920' && !keep && (params.has('stop') || params.has('doc'))
      ? get([...params.keys()].at(-1) === 'stop' ? '#lz-route' : '#lz-letters')
    : key === 'odesa-1919' && !keep && params.has('stop') ? get('#od-map')
    : key === 'vilnia-1920' && !keep && params.has('node') ? view.querySelector<HTMLElement>('.vn-plot [aria-pressed=true]')
    : key === 'bulletin-1919' && !keep && params.has('person') ? get('.bu-focus')
    : key === 'passport' && params.get('document') === 'libin' ? get('#libin')
    : key === 'zacharka-1932' && params.get('part') === 'form-a' ? get('#z-form-a')
    : key === 'centre-lithuania' && !keep && params.has('part') ? document.getElementById('centre-' + params.get('part'))
    : key === 'prometheus-1936' && !keep && params.has('part') ? document.getElementById('prom-' + params.get('part'))
    : key === 'hadleuski-1926' && !keep && params.has('part') ? document.getElementById('hd-' + params.get('part'))
    : key === 'memorial-1929' && !keep && params.has('part') ? document.getElementById('mem-' + params.get('part'))
    : key === 'vilna-1934' && params.has('part') ? document.getElementById('vilna-' + params.get('part'))
    : key === 'prague-1931' && params.has('part') ? document.getElementById('prague-' + params.get('part'))
    // A language switch redraws the story in place, so only a fresh visit jumps to the chosen day.
    : key === 'geneva-1920' && !keep && ['meeting', 'ballot', 'trail'].includes(params.get('part') ?? '') ? get(`#g20-${params.get('part')}-title`)
    : key === 'geneva-1920' && !keep && params.has('step')
      ? get(window.matchMedia('(max-width: 900px)').matches ? '#g20-day-title' : '#g20-chrono-title')
    : key === 'passports' && !keep && params.has('compare') ? view.querySelector<HTMLElement>('.pc-comparison')
    : key === 'passports' && params.has('stop') ? view.querySelector<HTMLElement>('.pc-geo:has(.pm-journey)')
    : key === 'passport-issuance' && params.has('id') ? view.querySelector<HTMLElement>('.pi-current')
    : null
  if (record) {
    record.scrollIntoView({ block: 'start' })
    if (!keep) (record.querySelector<HTMLElement>('.pi-entry h2 a') ?? record).focus({ preventScroll: true })
  } else if (switching) {
    window.scrollTo(0, 0)
    if (seq > 1) get('#content').focus({ preventScroll: true })
  }
}
menu.onclick = () => {
  const next = menu.getAttribute('aria-expanded') !== 'true'
  menu.setAttribute('aria-expanded', String(next))
  get('#mainnav').classList.toggle('open', next)
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu()
    menu.focus()
  }
})
get('#showFaces').onclick = () => {
  const on = get('#captions').hidden
  get('#captions').hidden = !on
  get('#showFaces').setAttribute('aria-pressed', String(on))
  get('.shot').classList.toggle('identified', on)
}
get('.skip').onclick = (e) => {
  e.preventDefault()
  get('#content').focus()
}
document.addEventListener('submit', (e) => {
  const form = e.target as HTMLFormElement
  if (form.id === 'correction') {
    e.preventDefault()
    prepareCorrection(form)
  }
})
document.addEventListener('input', (e) => {
  if ((e.target as HTMLElement).closest('#correction')) get('#draft').hidden = true
})
let toast = 0
document.addEventListener('click', async (e) => {
  const target = e.target as HTMLElement
  if (!target.closest('#menuToggle')) closeMenu()
  const toggle = target.closest<HTMLElement>('[data-lang]')
  if (toggle && toggle.dataset.lang !== lang) {
    translate(toggle.dataset.lang as Language)
    try {
      localStorage.setItem('bnr-lang', lang)
    } catch {}
    void route(true)
  }
  if (target.closest('.print')) window.print()
  const copy = target.closest<HTMLElement>('.copy')
  if (copy) {
    const text =
      (copy.dataset.cite
        ? copy.dataset.cite + ' — ' + t('БНР · Лічбавы архіў', 'БНР · Цифровой архив') + ' · '
        : '') + location.href
    try {
      await navigator.clipboard.writeText(text)
      get('#feedback').textContent = t('Скапіявана', 'Скопировано')
      window.clearTimeout(toast)
      toast = window.setTimeout(() => (get('#feedback').textContent = ''), 2500)
    } catch {
      window.prompt(t('Скапіяваць', 'Скопировать'), text)
    }
  }
})
let initial: Language = 'be'
try {
  if (localStorage.getItem('bnr-lang') === 'ru') initial = 'ru'
} catch {}
translate(initial)
attachSearch()
window.addEventListener('hashchange', () => void route())
void route()

import data from '../data/geneva-1920.json'
import { base, esc, t } from './archive'
import { unScans } from './un-scans'
import './geneva-1920.css'

type Pair = string[]
type Step = (typeof data.steps)[number]
type Kind = keyof typeof data.kinds

const show = (v: Pair) => esc(t(v[0], v[1]))
const route = '#geneva-1920'
const day = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`
const fullDate = (iso: string) => {
  const n = Number(iso.slice(8, 10))
  return t(`${n} снежня 1920`, `${n} декабря 1920`)
}
const external = (url: string, label: string) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`
const kind = (k: string) => data.kinds[k as Kind]
const badge = (k: string) =>
  `<span class="g20-kind" data-kind="${k}"><i aria-hidden="true">${kind(k).mark}</i>${show(kind(k).label)}</span>`
const phase = (id: string) => data.phases.find((p) => p.id === id)!
// In-page jumps keep a real address, so they still work when opened in a new tab.
const jump = (n: number, label: string, cls = 'textlink') =>
  `<a class="${cls}" href="${route}?step=${n}" data-go="${n}">${label}</a>`
// Sections that a link can open directly: #geneva-1920?step=N&part=meeting
const PARTS = ['meeting', 'ballot', 'trail'] as const
const section = (n: number, part: (typeof PARTS)[number], label: string) =>
  `<a href="${route}?step=${n}&amp;part=${part}" data-part="${part}">${label}</a>`
// Narrow screens: the chosen day sits below the date grid, so a jump goes to the day itself.
const narrow = () => window.matchMedia('(max-width: 900px)').matches
const MEETING = 6,
  REPLY = 7,
  LAST = data.steps.length

function head() {
  const f = data.figure
  return `<header class="g20-head">
    <div>
      <p class="eyebrow"><span class="rule"></span>${t('Дыпламатыя БНР', 'Дипломатия БНР')} · ${t('8–30 снежня 1920', '8–30 декабря 1920')}</p>
      <h1>${show(data.title)}</h1>
      <p class="lede">${show(data.lead)}</p>
      ${data.intro.map((p) => `<p>${show(p)}</p>`).join('')}
      <nav class="g20-jump" aria-label="${t('Раздзелы гісторыі', 'Разделы истории')}">
        ${jump(MEETING, t('Размова 16 снежня', 'Разговор 16 декабря') + ' ↓', 'primary')}
        ${jump(REPLY, t('Адказ дэлегацыі 18 снежня', 'Ответ делегации 18 декабря') + ' ↓')}
        ${jump(LAST, t('Шлях папер да 30 снежня', 'Путь бумаг до 30 декабря') + ' ↓')}
      </nav>
    </div>
    <figure class="g20-passport">
      <a href="#passports?id=lastouski&amp;page=${f.page}" aria-label="${t('Адкрыць старонку ў пашпарце № 101', 'Открыть страницу в паспорте № 101')}">
        <img src="${esc(base + f.image)}" width="${f.width}" height="${f.height}" alt="${show(f.alt)}" loading="lazy" decoding="async">
      </a>
      <figcaption>
        <p>${show(f.caption)}</p>
        <small>${esc(f.credit)}</small>
        <span>
          <a class="textlink" href="#passports?id=lastouski&amp;page=${f.page}">${t('Пашпарт № 101 у калекцыі', 'Паспорт № 101 в коллекции')} →</a>
          ${external('https://eais.archyvai.lt/repo-ext/view/313419638', t('Арыгінал у EAIS', 'Оригинал в EAIS'))}
        </span>
      </figcaption>
    </figure>
  </header>`
}

function picker() {
  const steps = data.steps.map((s, i) => ({ s, n: i + 1 }))
  return `<div class="g20-phases">${data.phases
    .map(
      (p) => `<div class="g20-phase" data-phase="${p.id}" role="group" aria-labelledby="g20-phase-${p.id}">
      <h3 id="g20-phase-${p.id}">${show(p.title)}</h3>
      <div class="g20-steps">${steps
        .filter(({ s }) => s.phase === p.id)
        .map(
          ({ s, n }) => `<button type="button" data-step="${n}" aria-controls="g20-current"
            aria-label="${n}. ${esc(fullDate(s.date))} · ${show(s.label)} · ${show(kind(s.kind).label)}">
            <time datetime="${s.date}">${day(s.date)}</time><span>${show(s.label)}</span>
            <i aria-hidden="true">${kind(s.kind).mark}</i></button>`,
        )
        .join('')}</div>
    </div>`,
    )
    .join('')}</div>`
}

function detail(s: Step, n: number) {
  const listed = s.kind === 'list'
  const extra =
    n === MEETING
      ? section(n, 'meeting', t('Параўнаць два запісы размовы', 'Сравнить две записи разговора') + ' ↓')
      : n === REPLY
        ? section(n, 'ballot', t('Параўнаць варыянты галасавання', 'Сравнить варианты голосования') + ' ↓')
        : s.phase === 'paper'
          ? section(n, 'trail', t('Увесь шлях папер спісам', 'Весь путь бумаг списком') + ' ↓')
          : ''
  return `<article class="g20-day" data-kind="${s.kind}" aria-labelledby="g20-day-title">
    <p class="eyebrow"><time datetime="${s.date}">${esc(fullDate(s.date))}</time> · ${show(phase(s.phase).title)}</p>
    <h3 id="g20-day-title" tabindex="-1">${show(s.label)}</h3>
    <dl class="g20-facts">
      <div><dt>${t('Месца', 'Место')}</dt><dd>${show(s.place)}</dd></div>
      <div><dt>${listed ? t('Паводле спіса', 'По списку') : t('Удзельнікі', 'Участники')}</dt><dd>${show(s.people)}</dd></div>
      <div class="g20-wide"><dt>${t('Што адбылося', 'Что произошло')}</dt><dd>${show(s.text)}</dd></div>
      <div class="g20-wide"><dt>${t('Падстава', 'Основание')}</dt><dd>${badge(s.kind)} ${show(s.basis)}</dd></div>
    </dl>
    <div class="g20-refs">${s.refs.map((r) => external(r.url, r.label)).join('')}</div>
    ${
      s.links.length || extra
        ? `<div class="g20-links">${s.links.map((l) => `<a href="${esc(l.href)}">${show(l.label)} →</a>`).join('')}${extra}</div>`
        : ''
    }
  </article>`
}

function chronology() {
  return `<section class="g20-chrono" id="g20-chrono" aria-labelledby="g20-chrono-title">
    <h2 id="g20-chrono-title" tabindex="-1">${t('Дзень за днём', 'День за днём')}</h2>
    <p class="g20-hint">${t(
      'Выберы дату. Стрэлкі на клавіятуры пераключаюць дні. Знак побач з датай паказвае, на чым трымаецца звестка.',
      'Выбери дату. Стрелки на клавиатуре переключают дни. Знак рядом с датой показывает, на чём держится сведение.',
    )}</p>
    <ul class="g20-legend" aria-label="${t('Віды падстаў', 'Виды оснований')}">${Object.keys(data.kinds)
      .map((k) => `<li>${badge(k)}</li>`)
      .join('')}</ul>
    ${picker()}
    <div id="g20-current" class="g20-current" aria-live="polite" aria-atomic="true"></div>
    <div class="g20-controls">
      <button type="button" data-prev>← ${t('Папярэдні дзень', 'Предыдущий день')}</button>
      <span></span>
      <button type="button" data-next>${t('Наступны дзень', 'Следующий день')} →</button>
    </div>
    <details class="g20-all">
      <summary>${t('Усе даты адным спісам', 'Все даты одним списком')}</summary>
      <ol>${data.steps
        .map(
          (s, i) => `<li><a href="${route}?step=${i + 1}" data-go="${i + 1}"><time datetime="${s.date}">${day(s.date)}</time> ${show(s.label)}</a>
          <span>${show(s.place)} · ${show(kind(s.kind).label)}</span><p>${show(s.text)}</p></li>`,
        )
        .join('')}</ol>
    </details>
  </section>`
}

function meeting() {
  const m = data.meeting
  const list = (title: string, items: Pair[], mark: string) =>
    `<div><h3><i aria-hidden="true">${mark}</i> ${title}</h3><ul>${items.map((p) => `<li>${show(p)}</li>`).join('')}</ul></div>`
  return `<section class="g20-meeting" id="g20-meeting" aria-labelledby="g20-meeting-title">
    <p class="eyebrow">16.12.1920 · ${t('Жэнева', 'Женева')}</p>
    <h2 id="g20-meeting-title" tabindex="-1">${show(m.title)}</h2>
    <div class="g20-pair">${m.sources
      .map(
        (src) => `<article class="g20-source" data-source="${src.id}">
        <h3>${show(src.title)}</h3>
        <p class="g20-code">${external(src.url, src.code)}</p>
        ${src.quotes
          .map((q) => {
            const translation = t(q.translation[0], q.translation[1])
            return `<blockquote lang="${src.lang}"><p>«${esc(q.original)}»</p></blockquote>
              ${translation ? `<p class="g20-translation"><span>${t('Пераклад', 'Перевод')}:</span> ${esc(translation)}</p>` : ''}`
          })
          .join('')}
        <p class="g20-note">${show(src.note)}</p>
        ${src.id === 'diary' ? `<p class="g20-who">${show(m.who)}</p>` : ''}
      </article>`,
      )
      .join('')}</div>
    <div class="g20-compare">
      ${list(t('Пацвярджаюць абодва запісы', 'Подтверждают обе записи'), m.both, '⇄')}
      ${list(t('Толькі ў нататках Ластоўскага', 'Только в заметках Ластовского'), m.diaryOnly, '✎')}
      ${list(t('Толькі ў запісе Сакратарыята', 'Только в записи Секретариата'), m.secretariatOnly, '§')}
    </div>
    ${jump(REPLY, t('Што дэлегацыя адказала 18 снежня', 'Что делегация ответила 18 декабря') + ' →', 'primary')}
  </section>`
}

function ballot() {
  const b = data.ballot
  const side = (x: typeof b.delegation | typeof b.secretariat, id: string, label: string) => `<article class="g20-option" data-side="${id}">
      <h3>${show(x.title)}</h3>
      <p class="g20-code">${external(x.url, x.code)}</p>
      <p class="g20-options-label">${label}</p>
      <ol class="g20-options">${x.options.map((o) => `<li>${show(o)}</li>`).join('')}</ol>
      <blockquote lang="fr"><p>«${esc(x.original)}»</p></blockquote>
      <p class="g20-translation"><span>${t('Пераклад', 'Перевод')}:</span> ${show(x.translation)}</p>
      <ul>${x.details.map((p) => `<li>${show(p)}</li>`).join('')}</ul>
      ${
        x.reservations.length
          ? `<h4>${t('Агаворкі дэлегацыі', 'Оговорки делегации')}</h4><ul class="g20-reservations">${x.reservations
              .map((p) => `<li>${show(p)}</li>`)
              .join('')}</ul>`
          : ''
      }
    </article>`
  return `<section class="g20-ballot" id="g20-ballot" aria-labelledby="g20-ballot-title">
    <p class="eyebrow">18.12 · 21.12.1920</p>
    <h2 id="g20-ballot-title" tabindex="-1">${show(b.title)}</h2>
    <div class="g20-pair">
      ${side(b.delegation, 'delegation', t('Дзве асобныя карткі', 'Две отдельные карточки'))}
      ${side(b.secretariat, 'secretariat', t('Тры адказы для абмеркавання', 'Три ответа для обсуждения'))}
    </div>
    <p class="g20-result">${show(b.result)}</p>
  </section>`
}

function trail() {
  const tr = data.trail
  return `<section class="g20-trail" id="g20-trail" aria-labelledby="g20-trail-title">
    <p class="eyebrow">16–30.12.1920</p>
    <h2 id="g20-trail-title" tabindex="-1">${show(tr.title)}</h2>
    <ol class="g20-route">${tr.rows
      .map(
        (r) => `<li><time datetime="${r.date}">${day(r.date)}</time>
        <div><p><strong>${show(r.from)}</strong> <span aria-hidden="true">→</span><span class="g20-sr">${t('каму', 'кому')}:</span> <strong>${show(r.to)}</strong></p>
        <p>${show(r.action)}</p><small>${esc(r.ref)}</small></div></li>`,
      )
      .join('')}</ol>
    <dl class="g20-distribution">
      <div><dt>${t('Дэлегацыя прасіла разаслаць', 'Делегация просила разослать')}</dt><dd>${show(tr.asked)}</dd></div>
      <div><dt>${t('Адказ Сакратарыята 24 снежня абяцаў', 'Ответ Секретариата 24 декабря обещал')}</dt><dd>${show(tr.promised)}</dd></div>
      <div><dt>${t('Паведамленне 30 снежня адрасавана', 'Сообщение 30 декабря адресовано')}</dt><dd>${show(tr.sent)}</dd></div>
      <div><dt>${t('Копіі', 'Копии')}</dt><dd>${show(tr.copies)}</dd></div>
    </dl>
    <h3>${t('Што стала з дакументамі', 'Что стало с документами')}</h3>
    <p class="g20-conclusion">${show(data.conclusion)}</p>
  </section>`
}

function sources() {
  return `<section class="g20-sources" aria-labelledby="g20-sources-title">
    <div>
      <h2 id="g20-sources-title" tabindex="-1">${t('Крыніцы', 'Источники')}</h2>
      <ul>${data.sources.map((s) => `<li>${external(s.url, t(s.label[0], s.label[1]))}</li>`).join('')}</ul>
    </div>
    <div>${data.notes.map((n) => `<h3>${show(n.title)}</h3><p>${show(n.text)}</p>`).join('')}</div>
  </section>`
}

export function renderGeneva1920(view: HTMLElement, params: URLSearchParams): () => void {
  const requested = Number(params.get('step'))
  let index = Number.isInteger(requested) && requested >= 1 && requested <= LAST ? requested - 1 : 0
  view.innerHTML = `<article class="g20">
    <a class="back" href="#league">← ${t('БНР і Ліга Нацый', 'БНР и Лига Наций')}</a>
    ${head()}${chronology()}${meeting()}${ballot()}${trail()}
    ${unScans('R586/11/9659/9659', 'R586/11/9682/9659')}
    ${sources()}
    <footer class="g20-foot">
      <a class="textlink" href="#event-E060">${t('Храналогія', 'Хронология')} · E060 →</a>
      <a class="textlink" href="#league?id=mediation">${t('Ліга Нацый · 16 снежня', 'Лига Наций · 16 декабря')} →</a>
      <a class="textlink" href="#league?id=ballot">${t('Ліга Нацый · 18 снежня', 'Лига Наций · 18 декабря')} →</a>
      <a class="textlink" href="#passports?id=lastouski&amp;stop=14">${t('Пашпарт № 101 · Жэнева', 'Паспорт № 101 · Женева')} →</a>
    </footer>
  </article>`
  const buttons = [...view.querySelectorAll<HTMLButtonElement>('[data-step]')]
  const current = view.querySelector<HTMLElement>('#g20-current')!
  const prev = view.querySelector<HTMLButtonElement>('[data-prev]')!
  const next = view.querySelector<HTMLButtonElement>('[data-next]')!
  const counter = view.querySelector<HTMLElement>('.g20-controls span')!

  function select(n: number, update = true) {
    index = Math.max(0, Math.min(LAST - 1, n))
    buttons.forEach((b, i) => {
      if (i === index) b.setAttribute('aria-current', 'step')
      else b.removeAttribute('aria-current')
      b.tabIndex = i === index ? 0 : -1
    })
    current.innerHTML = detail(data.steps[index], index + 1)
    prev.disabled = index === 0
    next.disabled = index === LAST - 1
    counter.textContent = `${index + 1} ${t('з', 'из')} ${LAST}`
    if (!update) return
    const hash = `${route}?step=${index + 1}`
    history.replaceState(null, '', hash)
    document.querySelector('#proposal')?.setAttribute('href', '#contribute?ref=' + encodeURIComponent(hash.slice(1)))
  }
  // Bring the chosen day into view below the fixed header: on a phone the day itself,
  // on a wide screen the date grid, with the day under it.
  function reveal() {
    if (narrow()) return view.querySelector<HTMLElement>('#g20-day-title')!.scrollIntoView({ block: 'start' })
    const box = view.querySelector<HTMLElement>('.g20-phases')!
    const top = box.getBoundingClientRect().top
    if (top < 0 || top > window.innerHeight * 0.6) box.scrollIntoView({ block: 'start' })
  }
  // A tap on a phone puts the chosen day's heading under the fixed menu. A click made with the
  // keyboard (detail 0) leaves focus and scrolling alone, so arrow-key navigation stays put.
  function showDay(event: MouseEvent) {
    if (event.detail > 0 && narrow()) view.querySelector<HTMLElement>('#g20-day-title')!.scrollIntoView({ block: 'start' })
  }
  buttons.forEach((b, i) => {
    b.onclick = (event) => {
      select(i)
      showDay(event)
    }
    b.onkeydown = (event) => {
      const moves: Record<string, number> = {
        ArrowLeft: i - 1,
        ArrowUp: i - 1,
        ArrowRight: i + 1,
        ArrowDown: i + 1,
        Home: 0,
        End: LAST - 1,
      }
      if (!(event.key in moves)) return
      event.preventDefault()
      select((moves[event.key] + LAST) % LAST)
      // Focus scrolls only as far as needed to keep the active date visible.
      buttons[index].focus()
    }
  })
  prev.onclick = (event) => {
    select(index - 1)
    showDay(event)
  }
  next.onclick = (event) => {
    select(index + 1)
    showDay(event)
  }
  // Bound to the story's own element, which the next render replaces, so handlers never pile up.
  const story = view.querySelector<HTMLElement>('article.g20')!
  const onClick = (event: MouseEvent) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-go], a[data-part]')
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    if (link.dataset.go) {
      select(Number(link.dataset.go) - 1)
      reveal()
      view.querySelector<HTMLElement>('#g20-day-title')!.focus({ preventScroll: true })
    } else {
      const heading = view.querySelector<HTMLElement>(`#g20-${link.dataset.part}-title`)!
      history.replaceState(null, '', link.getAttribute('href'))
      heading.scrollIntoView({ block: 'start' })
      heading.focus({ preventScroll: true })
    }
  }
  story.addEventListener('click', onClick)
  select(index, false)
  return () => story.removeEventListener('click', onClick)
}

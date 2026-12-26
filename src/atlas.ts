import data from '../data/atlas.json'
import './atlas.css'

type Local = string[] // [be, ru] throughout the editorial file
type Episode = {
  id: string
  event: string | null
  date: Local
  title: Local
  roles: Record<string, Local | undefined>
  note: Local
  refs: string[]
}
type Era = { id: string; year: string; title: Local; people: string[]; initial: string; episodes: Episode[] }
const periods: Era[] = data.periods
const names: Record<string, Local> = data.names
const references: Record<string, { description: Local; links: string[] }> = data.references
const escape = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const href = (period: Era, id: string, pair = '') => {
  const params = new URLSearchParams({ era: period.id })
  params.set(period.people.includes(id) ? 'person' : 'episode', id)
  if (pair) params.set('with', pair)
  return '#atlas?' + params
}
const isCurrent = (active: boolean) => (active ? 'aria-current="true"' : '')
const personLink = (id: string, text: string) => `<a href="#p-${id}">${text}</a>`
const eventLink = (id: string, text: string) => `<a href="#event-${id}">${text}</a>`

// Draw only the connectors. Both ends are native links with visible role labels.
function connect(root: HTMLElement, era: Era, selected: string[], matches: Episode[]) {
  const svg = root.querySelector<SVGSVGElement>('.ba-lines')!
  const draw = () => {
    const frame = svg.getBoundingClientRect()
    if (!frame.width) return
    const points = new Map<string, { x: number; y: number; active: boolean }>()
    const paths: string[][] = [[], []]
    for (const node of root.querySelectorAll<HTMLElement>('[data-atlas-node]')) {
      const r = node.getBoundingClientRect()
      const id = node.dataset.atlasNode!
      const x = (era.people.includes(id) ? r.right + 4 : r.left - 4) - frame.left
      points.set(id, { x, y: r.top + r.height / 2 - frame.top, active: false })
    }
    for (const ep of era.episodes) {
      const end = points.get(ep.id)!
      for (const id of Object.keys(ep.roles)) {
        const start = points.get(id)!
        const live = matches.includes(ep) && (!selected.length || selected.includes(id))
        if (live) start.active = end.active = true
        const bend = (end.x - start.x) * 0.45
        paths[+live].push(
          `<path d="M${start.x} ${start.y} C${start.x + bend} ${start.y} ${end.x - bend} ${end.y} ${end.x} ${end.y}"/>`,
        )
      }
    }
    svg.innerHTML =
      paths.map((set, i) => `<g class="${i ? 'ba-lit' : 'ba-dim'}">${set.join('')}</g>`).join('') +
      Array.from(
        points.values(),
        (p) =>
          `<circle cx="${p.x}" cy="${p.y}" r="${p.active ? 3.5 : 2}" class="${p.active ? 'ba-lit' : 'ba-dim'}"/>`,
      ).join('')
  }
  const observer = new ResizeObserver(draw)
  observer.observe(svg)
  root.querySelectorAll('[data-atlas-node]').forEach((n) => observer.observe(n))
  draw()
  return () => observer.disconnect()
}

export function renderAtlas(root: HTMLElement, lang: 'be' | 'ru', params: URLSearchParams) {
  const t = (be: string, ru: string) => (lang === 'be' ? be : ru)
  const text = (value: Local) => escape(value[lang === 'be' ? 0 : 1])
  const name = (id: string) => text(names[id])
  const person = (id: string) => personLink(id, name(id))
  const personParam = params.get('person') || ''
  const episodeParam = params.get('episode') || ''
  const era =
    periods.find((p) => p.id === params.get('era')) ||
    periods.find((p) => p.people.includes(personParam) || p.episodes.some((e) => e.id === episodeParam)) ||
    periods[0]
  const chosen =
    era.episodes.find((e) => e.id === episodeParam)?.id ||
    (era.people.includes(personParam) ? personParam : era.initial)
  const primary = era.people.includes(chosen) ? chosen : ''
  const withParam = params.get('with') || ''
  const pair = primary && withParam !== primary && era.people.includes(withParam) ? withParam : ''
  const selected = [primary, pair].filter(Boolean)
  const matches = era.episodes.filter((ep) =>
    primary ? selected.every((p) => ep.roles[p]) : ep.id === chosen,
  )
  const current = primary ? null : matches[0]
  const leadership = params.get('view') === 'leadership'
  const lesson = params.get('view') === 'lesson'
  const address = new URL(location.href)
  address.hash = href(era, chosen, pair) + (leadership ? '&view=leadership' : lesson ? '&view=lesson' : '')
  const focusKey = root.contains(document.activeElement)
    ? (document.activeElement as HTMLElement).dataset.baFocus
    : null
  const modeName = t('Рада і ўрады', 'Рада и правительства')
  const graphName = t('Асобы і сувязі', 'Люди и связи')
  const eraLinks = periods
    .map((p) => {
      const same = p === era
      const id = same ? chosen : p.people.includes(primary) ? primary : p.initial
      return `<a href="${href(p, id, same ? pair : '')}" data-ba-focus="${p.id}" ${isCurrent(same)}>
      <b>${p.year}</b><span>${text(p.title)}</span></a>`
    })
    .join('')

  function renderPeople() {
    return era.people
      .map((id) => {
        const shared =
          primary && id !== primary ? era.episodes.filter((e) => e.roles[id] && e.roles[primary]).length : 0
        const role = current?.roles[id]
        const caption = role
          ? text(role)
          : shared && (!pair || pair === id)
            ? t('Агульных эпізодаў', 'Общих эпизодов') + ' · ' + shared
            : ''
        return `<a data-ba-focus="${id}" data-atlas-node="${id}" href="${href(era, id)}"
        ${isCurrent(id === primary)} class="ba-node ${role ? 'ba-linked' : id === pair ? 'ba-pair' : ''}">
        <strong>${name(id)}</strong>${caption ? `<small>${caption}</small>` : ''}</a>`
      })
      .join('')
  }

  function renderEpisodes() {
    return era.episodes
      .map((ep) => {
        const match = primary && matches.includes(ep)
        const role = match && !pair && ep.roles[primary]
        return `<a data-ba-focus="${ep.id}" data-atlas-node="${ep.id}" href="${href(era, ep.id)}"
        ${isCurrent(ep === current)} class="ba-node ${match ? 'ba-linked' : ''}">
        <small>${text(ep.date)}</small><strong>${text(ep.title)}</strong>
        ${role ? `<small>${text(role)}</small>` : ''}</a>`
      })
      .join('')
  }

  function renderControls() {
    const select = (kind: 'person' | 'with', caption: string, value: string) =>
      `<label>${caption}<select data-ba-focus="${kind}" name="${kind}">
        <option value="" ${kind === 'person' ? 'disabled' : ''}>${t('Выбраць асобу', 'Выбрать человека')}</option>
        ${era.people
          .filter((id) => kind === 'person' || id !== primary)
          .map((id) => `<option value="${id}" ${id === value ? 'selected' : ''}>${name(id)}</option>`)
          .join('')}
      </select></label>`
    return `<div class="ba-comparison">
      ${select('person', t('Асоба', 'Человек'), primary)}
      ${primary ? select('with', t('Параўнаць з', 'Сравнить с'), pair) : ''}
    </div>`
  }

  function sources(refs: string[]) {
    return `<details class="ba-evidence">
      <summary>${t('На чым грунтуецца запіс', 'На чём основана запись')}</summary>
      ${refs
        .map((ref) => {
          const item = references[ref]
          const links = item.links.map((link) =>
            link.startsWith('https://')
              ? `<a href="${escape(link)}" target="_blank" rel="noopener noreferrer">${t('Публікацыя', 'Публикация')} ↗</a>`
              : `<a href="#source-${link}">${link}</a>`,
          )
          return `<p>${text(item.description)} ${links.join(' · ')}</p>`
        })
        .join('')}
    </details>`
  }

  function connection() {
    const c = data.connections[0]
    return `<div class="ba-citation">
      ${eventLink(c.from, '23.08.1923')} <span aria-hidden="true">→</span> ${eventLink(c.to, '13.12.1919')}
      <p>${text(c.text)}. <a href="#source-${c.source}">${c.source}, с. ${c.page}</a></p>
    </div>`
  }

  function panel() {
    const heading = current ? text(current.title) : selected.map(person).join(' · ')
    const labels = current ? Object.keys(current.roles) : selected
    const details = matches
      .map((ep) => {
        const list = labels.map((id) => `<li>${person(id)} — ${text(ep.roles[id]!)}</li>`).join('')
        return `<section class="ba-entry">
        ${!current ? `<h4><a href="${href(era, ep.id)}">${text(ep.title)}</a></h4>` : ''}
        <div class="ba-date">${text(ep.date)}</div>
        ${current ? `<p>${text(ep.note)}</p>` : ''}
        ${current || pair ? `<ul>${list}</ul>` : `<p>${text(ep.roles[primary]!)}</p>`}
        ${ep.event ? eventLink(ep.event, t('Запіс у храналогіі', 'Запись в хронологии')) : ''}
        ${ep.event === 'E041' ? ` · <a href="#rada-1919?day=14">${t('Склад дзвюх Радаў', 'Состав двух Рад')} →</a>` : ''}
        ${ep.id === 'hymans' ? ` · <a href="#hymans">${t('Дакументы', 'Документы')}</a>` : ''}
        ${ep.id === 'zacharka-memorandum' ? ` · <a href="#zacharka-1932">${t('Мемарандум і карта', 'Меморандум и карта')}</a>` : ''}
        ${ep.id === 'cabinet' ? connection() : ''}
        ${sources(ep.refs)}</section>`
      })
      .join('')
    return `<div class="ba-file">
      <h3 aria-live="polite">${heading}</h3>
      ${
        details ||
        `<p>${t(
          'У гэтай падборцы няма агульных запісаў. Гэта не выключае іншых кантактаў.',
          'В этой подборке нет общих записей. Это не исключает других контактов.',
        )}</p>`
      }
    </div>`
  }

  function worksheet() {
    const topic = current ? text(current.title) : selected.map(person).join(' · ')
    const question = !matches.length
      ? t(
          'Чаму адсутнасць агульнага запісу яшчэ не даказвае, што гэтыя людзі не сустракаліся? Які дакумент дапамог бы гэта праверыць?',
          'Почему отсутствие общей записи ещё не доказывает, что эти люди не встречались? Какой документ помог бы это проверить?',
        )
      : pair
        ? t(
            'Параўнай ролі абодвух людзей у адным эпізодзе. Якая крыніца пацвярджае ўдзел кожнага з іх?',
            'Сравни роли двух людей в одном эпизоде. Какой источник подтверждает участие каждого из них?',
          )
        : t(
            'Выберы адзін эпізод. Хто і што зрабіў? Прывядзі вытрымку з крыніцы і назаві пытанне, на якое яна не дае адказу.',
            'Выбери один эпизод. Кто и что сделал? Приведи выдержку из источника и назови вопрос, на который он не даёт ответа.',
          )
    // When the pair has no intersection, give one separate record per person.
    const readings = matches.length ? matches : selected.map((id) => era.episodes.find((e) => e.roles[id])!)
    const keys = [...new Set(readings.flatMap((e) => e.refs))]
    const rows = readings
      .map((ep, i) => {
        const citation = ep.refs.map((key) => keys.indexOf(key) + 1).join(', ')
        const owner = matches.length ? '' : name(selected[i]) + ' · '
        return `<li>${owner}${text(ep.date)} · <a href="${href(era, ep.id)}">${text(ep.title)}</a> [${citation}]</li>`
      })
      .join('')
    const bibliography = keys
      .map((key) => {
        const ref = references[key]
        const links = ref.links.map((link) =>
          link.startsWith('https://')
            ? `<a href="${escape(link)}" target="_blank" rel="noopener noreferrer">${new URL(link).hostname} ↗</a>`
            : `<a href="#source-${link}">${link}</a>`,
        )
        return `<li>${text(ref.description)} ${links.join(' · ')}</li>`
      })
      .join('')
    return `<section class="ba-lesson">
      <p class="ba-label">${t('Для ўрока', 'Для урока')} · ${era.year}</p>
      <h2>${topic}</h2>
      <p class="ba-question">${question}</p>
      <ul>${rows}</ul>
      <div class="ba-write" aria-hidden="true"></div>
      <h3>${t('Крыніцы', 'Источники')}</h3>
      <ol>${bibliography}</ol>
      <p class="ba-credit">${t('БНР · Лічбавы архіў', 'БНР · Цифровой архив')} · ${graphName} · ${era.year} · ${topic}<br>${escape(address.href)}</p>
    </section>`
  }

  function renderLeadership() {
    const heads = [
      t('Дата', 'Дата'),
      t('Рада і старшыня', 'Рада и председатель'),
      t('Кіраўнікі ўрадаў', 'Главы правительств'),
      t('Што змянілася', 'Что изменилось'),
    ]
    const records = data.leadership
      .map((row) => {
        const group = row.branch ? `<b>${text(row.branch)}</b>` : ''
        const persons = row.rada.map(person).join('')
        const cells = [group + persons, row.cabinet.map(person).join(' / ') || '—', text(row.info)]
        return `<tr class="${row.branch ? 'ba-split' : ''}">
        <th scope="row">${eventLink(row.event, text(row.date))}</th>
        ${cells.map((v, i) => `<td><span class="ba-field">${heads[i + 1]}</span>${v}</td>`).join('')}
      </tr>`
      })
      .join('')
    return `<p class="ba-note">${t(
      'Зрэзы на асобныя даты. Два радкі за снежань 1919 года паказваюць паралельныя галіны пасля расколу. Працяжнік азначае, што кіраўнік урада ў падборцы не названы.',
      'Состав на отдельные даты. Две строки за декабрь 1919 года показывают параллельные ветви после раскола. Прочерк означает, что глава правительства в подборке не указан.',
    )}</p>
      <a class="textlink" href="#rada-1919">${t('Снежань 1919 · параўнаць два ўрады', 'Декабрь 1919 · сравнить два правительства')} →</a>
      <table class="ba-offices">
        <caption>${modeName} · 1918–1947</caption>
        <thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
        <tbody>${records}</tbody>
      </table>
      ${connection()}
      <p class="ba-note">${t('Парадак прызначэння ўрада', 'Порядок назначения правительства')} · <a href="#source-S02">S02</a>.
      ${t('Старшыні Рады', 'Председатели Рады')} · <a href="#source-S06">S06</a>.
      ${t('Кабінеты', 'Кабинеты')} · <a href="#source-S07">S07</a>, <a href="#source-S08">S08</a>.
      ${t('Даты вядуць да запісаў храналогіі з ацэнкамі дакладнасці.', 'Даты ведут к записям хронологии с оценками достоверности.')}</p>`
  }

  root.innerHTML = `<div class="ba-atlas">
    <div class="ba-heading">
      <h1>${t('Хто кіраваў БНР?', 'Кто руководил БНР?')}</h1>
      <div class="ba-views">
        <a href="${href(era, chosen, pair)}" data-ba-focus="network" ${isCurrent(!leadership && !lesson)}>${graphName}</a>
        <a href="${href(era, chosen, pair)}&view=leadership" data-ba-focus="leadership" ${isCurrent(leadership)}>${modeName}</a>
        <a href="${href(era, chosen, pair)}&view=lesson" data-ba-focus="lesson" ${isCurrent(lesson)}>${t('Для ўрока', 'Для урока')}</a>
      </div>
    </div>
    ${
      lesson
        ? worksheet()
        : leadership
          ? renderLeadership()
          : `
      <div class="ba-periods">${eraLinks}</div>
      <div class="ba-layout">
        <section>
          <h2 class="ba-label">${graphName} · ${era.year}</h2>
          ${renderControls()}
          <div class="ba-legend"><span>${t('Асобы', 'Люди')}</span><span>${t('Органы і падзеі', 'Органы и события')}</span></div>
          <div class="ba-diagram">
            <div class="ba-actors">${renderPeople()}</div>
            <svg class="ba-lines" aria-hidden="true" focusable="false"></svg>
            <div class="ba-episodes">${renderEpisodes()}</div>
          </div>
          <p class="ba-note">${t(
            'Выберы імя або падзею. Лініі паказваюць ролі ў асобных запісах. Згадка ў дакуменце не сведчыць пра асабісты кантакт.',
            'Выбери имя или событие. Линии показывают роли в отдельных записях. Упоминание в документе не доказывает личного контакта.',
          )}</p>
        </section>
        <section class="ba-detail"><h2 class="ba-label">${t('Ролі і крыніцы', 'Роли и источники')}</h2>${panel()}</section>
      </div>`
    }
    <div class="ba-actions">
      ${lesson ? `<a class="ba-save" download="bnr-${era.id}-${chosen}${pair ? '-' + pair : ''}-${lang}.txt">${t('Захаваць заданне', 'Сохранить задание')} (.txt)</a>` : ''}
      <button type="button" class="ba-share">${t('Скапіяваць спасылку', 'Скопировать ссылку')}</button>
      <button type="button" class="ba-paper">${t('Друк', 'Печать')}</button>
      <span class="ba-status" role="status"></span>
    </div>
  </div>`
  root.querySelectorAll<HTMLSelectElement>('.ba-comparison select').forEach((field) => {
    field.addEventListener('change', () => {
      location.hash = field.name === 'person' ? href(era, field.value) : href(era, primary, field.value)
    })
  })
  const status = root.querySelector<HTMLElement>('.ba-status')!
  if (lesson) {
    const sheet = root.querySelector<HTMLElement>('.ba-lesson')!
    const title = root.querySelector('h1')!.textContent
    const readingList = [...sheet.querySelectorAll('ol li')].map((item, i) => {
      const urls = [...item.querySelectorAll('a')].map((a) => a.href).join('\n')
      return `[${i + 1}] ${item.textContent}\n${urls}`
    })
    const lines = [...sheet.querySelectorAll('p,h2,ul li,h3')].map((item) =>
      item.tagName === 'H3' ? [item.textContent, ...readingList].join('\n') : (item as HTMLElement).innerText,
    )
    root.querySelector<HTMLAnchorElement>('.ba-save')!.href =
      'data:text/plain;charset=utf-8,' + encodeURIComponent([title, ...lines].join('\n\n'))
  }
  root.querySelector('.ba-paper')!.addEventListener('click', () => window.print())
  root.querySelector('.ba-share')!.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address.href)
      status.textContent = t('Спасылка скапіявана', 'Ссылка скопирована')
    } catch {
      status.textContent = address.href
    }
  })
  if (focusKey)
    root
      .querySelector<HTMLElement>(`[data-ba-focus="${CSS.escape(focusKey)}"]`)
      ?.focus({ preventScroll: true })
  if (!leadership && !lesson) return connect(root, era, selected, matches)
}

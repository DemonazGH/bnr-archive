import { esc, lang, normalize, t } from './archive'
import { local } from './passport-gallery'
import { numberLabel, passportComparison, passportIndex } from './passport-index'
import { mountIssueMap } from './passport-map'
import collection from '../data/passport-collection.json'

type RecordData = (typeof collection.records)[number]
const kinds: Record<string, [string, string]> = {
  civil: ['Агульнаграмадзянскія', 'Общегражданские'],
  diplomatic: ['Дыпламатычныя', 'Дипломатические'],
  unknown: ['Тып пашпарта не ўстаноўлены', 'Тип паспорта не установлен'],
}
const title = (kind: string) => t(...kinds[kind])

export function mountPassportCatalogue(root: HTMLDetailsElement, active: RecordData, query: string) {
  const unknown = t('Месца не ўдакладненае', 'Место не уточнено')
  const rows = collection.records.map((record) => {
    const issue = record.places.find((p) => p.role === 'issue')
    const city = issue ? t(issue.label[0], issue.label[1]) : unknown
    const index = passportIndex.find((p) => p.id === record.id)
    const number = record.number || record.probableNumber || ''
    const terms = normalize([...record.name, number, ...record.office, ...kinds[record.kind], index?.keywords].join(' '))
    return { record, city, issue, terms, number }
  })
  // Keep the archival year separate from the date of issue (e.g. a signature or extension).
  const cities = [...new Set(rows.map((row) => row.city))]
    .sort((a, b) => Number(a === unknown) - Number(b === unknown) || a.localeCompare(b, lang))
  const points = cities.flatMap((label) => {
    const issue = rows.find((row) => row.city === label)?.issue
    return issue ? [{ label, lon: issue.point[0], lat: issue.point[1] }] : []
  })
  const choose = t('Выбраць пашпарт', 'Выбрать паспорт')
  const cityLabel = t('Месца выдачы', 'Место выдачи')
  const mapLabel = t('Карта выдачы', 'Карта выдачи')
  const current = rows.find((row) => row.record === active)!
  root.innerHTML = `<summary>
    <span>${choose}</span>
    <span class="pc-trail">${title(active.kind)} · ${esc(current.city)} · ${local(active.short)}${numberLabel(active) ? ' · ' + esc(numberLabel(active)) : ''}</span>
  </summary>
  <search class="pc-filters" aria-label="${choose}">
    <div><label for="pc-name">${t('Імя ці нумар пашпарта', 'Имя или номер паспорта')}</label>
      <input id="pc-name" type="search" placeholder="${t('Напрыклад, Заяц', 'Например, Заяц')}"></div>
    <div><label for="pc-city">${cityLabel}</label>
      <select id="pc-city"><option value="">${t('Усе месцы', 'Все места')}</option>
      ${cities.map((city) => `<option value="${esc(city)}">${esc(city)}</option>`).join('')}</select></div>
    <button type="button" aria-expanded="false" aria-controls="pc-locations">${mapLabel}</button>
    <button type="button" class="textlink" data-reset>${t('Скінуць', 'Сбросить')}</button>
  </search>
  <div id="pc-locations" class="pm-widget" hidden>
    <div class="pm-map" role="group" aria-label="${mapLabel}"></div>
    <div class="pm-note">${t('Націсні на горад, каб адабраць пашпарты па месцы выдачы.', 'Нажми на город, чтобы отобрать паспорта по месту выдачи.')}
      · <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a></div>
  </div>
  <div class="pc-found" role="status"></div>
  <a hidden class="textlink pc-mention" href="#${esc(passportComparison.route)}">${t('Параўнаць запісы', 'Сравнить записи')} · ${esc(t(...passportComparison.title))}</a>
  <nav class="pc-groups" aria-label="${choose}"></nav>`
  const input = root.querySelector<HTMLInputElement>('#pc-name')!
  input.value = query
  const select = root.querySelector<HTMLSelectElement>('#pc-city')!
  const panel = root.querySelector<HTMLElement>('#pc-locations')!
  const toggle = root.querySelector<HTMLButtonElement>('[aria-controls="pc-locations"]')!
  const list = root.querySelector<HTMLElement>('nav')!
  const status = root.querySelector<HTMLElement>('[role="status"]')!
  const mention = root.querySelector<HTMLAnchorElement>('.pc-mention')!
  const keywords = normalize(passportComparison.keywords).split(' ')
  const reset = root.querySelector<HTMLButtonElement>('[data-reset]')!
  const map = mountIssueMap(panel.querySelector<HTMLElement>('.pm-map')!, points, (label) => {
    select.value = label === select.value ? '' : label
    filter()
  })
  function link(r: RecordData) {
    const date = r.issued?.length === 4 ? local(r.year) : local(r.date)
    return `<li><a href="#passports?id=${r.id}" ${r === active ? 'aria-current="page"' : ''}>
      <span>${local(r.name)}${numberLabel(r) ? ` <small>${esc(numberLabel(r))}</small>` : ''}</span>
      ${r.issued ? `<time datetime="${r.issued}">${date}</time>` : `<small class="pc-undated">${date}</small>`}
    </a></li>`
  }
  function filter() {
    // The Prague register punctuates both parts of the passport number, e.g. 10./168.
    const terms = normalize(input.value).replace(/№\s*/g, '№')
      .replace(/(\d+)\.?\/(\d+)\.?/g, '$1/$2').split(/\s+/)
    const matchesTerm = (row: typeof rows[number], part: string) => {
      if (part === '№') return Boolean(row.number)
      if (part.startsWith('№')) return row.number === part.slice(1)
      if (/^[\d/]+$/.test(part) && !/^19\d{2}$/.test(part)) return row.number.includes(part)
      return row.terms.includes(part)
    }
    const matches = rows.filter((row) =>
      (!select.value || select.value === row.city) && terms.every((part) => matchesTerm(row, part)),
    )
    map.select(select.value)
    // Keep references separate from the numbered BNR passports and the issue map.
    mention.hidden = !!select.value || terms[0].length < 2 || !terms.every((term) =>
      term.startsWith('№') || /^\d+$/.test(term)
        ? passportComparison.numbers.some((n) => n === term.replace('№', ''))
        : keywords.some((word) => word.startsWith(term)))
    status.textContent = matches.length
      ? t('Знойдзена', 'Найдено') + ' · ' + matches.length + ' / ' + rows.length
      : !mention.hidden ? t('Згадка ў дакументах', 'Упоминание в документах')
      : t('Нічога не знойдзена. Змяні запыт або скінь фільтры.', 'Ничего не найдено. Измени запрос или сбрось фильтры.')
    list.innerHTML = Object.keys(kinds).map((kind) => {
      const group = matches.filter((row) => row.record.kind === kind)
      if (!group.length) return ''
      const places = cities.map((city) => {
        const records = group.filter((row) => row.city === city).map((row) => row.record)
          .sort((a, b) => (a.issued ?? '9999').localeCompare(b.issued ?? '9999'))
        return records.length ? `<div class="pc-city"><h3>${esc(city)}</h3>
          <ul>${records.map(link).join('')}</ul></div>` : ''
      })
      return `<section data-kind="${kind}"><h2>${title(kind)} <small>${group.length}</small></h2>
        ${places.join('')}</section>`
    }).join('')
  }
  toggle.onclick = () => {
    panel.hidden = !panel.hidden
    toggle.setAttribute('aria-expanded', String(!panel.hidden))
  }
  reset.onclick = () => {
    input.value = select.value = ''
    filter()
    input.focus()
  }
  select.onchange = filter
  input.oninput = filter
  list.onclick = (event) => {
    if (event.target instanceof Element && event.target.closest('a[aria-current]')) root.open = false
  }
  filter()
  return map.destroy
}

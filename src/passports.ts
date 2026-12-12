import { esc, t, lang, name, personById } from './archive'
import { passportIndex } from './passport-index'
import { renderPassportMap } from './passport-map'
import { external, local, mountGallery, type Page } from './passport-gallery'
import collection from '../data/passport-collection.json'
import commons from '../data/passport-commons.json'
import './passports.css'

type RecordData = (typeof collection.records)[number]
const route = (id: string) => '#passports?id=' + id
const pagesFor = (record: RecordData): Page[] =>
  Object.hasOwn(commons, record.id) ? commons[record.id as keyof typeof commons] : record.pages

function linksFor(record: RecordData) {
  const person = record.person && personById.get(record.person)
  const relative = collection.records.find((r) => r.id === record.relative)
  const links = passportIndex.find((p) => p.id === record.id)?.links || []
  const source = links.find((id) => id.startsWith('S'))
  const event = links.find((id) => id.startsWith('E'))
  return [
    person && `<a href="#p-${person.id}">${esc(name(person))}</a> · ${local(record.role)}`,
    relative &&
      record.relation &&
      `${local(record.relation)} · <a href="${route(relative.id)}">${local(relative.name)}</a>`,
    event && `<a href="#event-${event}">${t('Падзея ў храналогіі', 'Событие в хронологии')} · ${event}</a>`,
    source && `<a href="#source-${source}">${t('Крыніца ў архіве', 'Источник в архиве')} · ${source}</a>`,
  ]
    .filter(Boolean)
    .map((item) => `<div>${item}</div>`)
    .join('')
}

export function renderPassports(root: HTMLElement, params: URLSearchParams) {
  const records = collection.records
  const record = records.find((r) => r.id === params.get('id')) || records[0]
  const pages = pagesFor(record)
  const citation = external(
    lang === 'ru' && record.altSource ? record.altSource : record.source,
    local(record.sourceName),
  )
  const extra = record.more && record.moreName ? external(record.more, local(record.moreName)) : ''
  const libin = record.id === 'libin'
  const picker = t('Выбраць пашпарт', 'Выбрать паспорт')
  const description = t('Апісанне', 'Описание')
  const type = !pages.length
    ? description
    : pages[0].image || pages[0].remote
      ? t('Фота', 'Фото') + ' · ' + pages.length
      : t('Расшыфроўкі', 'Расшифровки') + ' · ' + pages.length
  root.innerHTML = `<section class="pc">
    <div class="pc-heading">
      <div>
        <div class="eyebrow"><span class="rule"></span>${t('Лічбавая калекцыя', 'Цифровая коллекция')} · ${records.length} ${t('дакументаў', 'документов')}</div>
        <h1>${t('Пашпарты БНР', 'Паспорта БНР')}</h1>
      </div>
      <a class="textlink" href="#passport">${t('Як выдавалі пашпарты', 'Как выдавали паспорта')} →</a>
    </div>
    <nav class="pc-tabs" aria-label="${picker}">
      ${records.map((r) => `<a href="${route(r.id)}" ${r === record ? 'aria-current="page"' : ''}><span>${local(r.short)}</span><small>${local(r.year)}</small></a>`).join('')}
    </nav>
    <select class="pc-picker" aria-label="${picker}">
      ${records.map((r) => `<option value="${r.id}" ${r === record ? 'selected' : ''}>${local(r.name)} · ${local(r.year)}</option>`).join('')}
    </select>
    <article class="pc-record ${pages.length ? '' : 'pc-text'}">
      <div class="pc-details">
        <div class="pc-type">${record.number ? `<b>№ ${esc(record.number)}</b>` : ''} ${type}</div>
        <h2>${local(record.name)}</h2>
        <div class="pc-meta">${local(record.date)} · ${local(record.office)}</div>
        <p>${local(record.summary)}${libin ? ` ${t('Кадры з відэа', 'Кадры из видео')} ${extra} ${t('апублікавала', 'опубликовала')} ${citation}.` : ''}</p>
      </div>
      ${
        pages.length
          ? `<div class="pc-gallery" tabindex="-1" role="group" aria-label="${local(record.name)}"></div>
        <div class="pc-caption" aria-live="polite" aria-atomic="true"></div>`
          : `
        <aside class="pc-note"><h3>${t('Пра выяву', 'О снимке')}</h3>
          <p>${local(record.notice!)}</p>${citation}
        </aside>`
      }
    </article>
    <div class="pc-provenance">
      <div><h3>${t('Захоўванне і крыніцы', 'Хранение и источники')}</h3>
        <div>${local(record.holding)}</div><div>${citation}${extra ? ' · ' + extra : ''}</div>
      </div>
      <div><h3>${t('У лічбавым архіве', 'В цифровом архиве')}</h3>
          <a href="#documents?id=passport-${record.id}">${t('Запіс у агульным каталогу','Запись в общем каталоге')} →</a>
          <a href="#wanted?section=passports">${t('Шукаем пашпарты','Ищем паспорта')} →</a>
        ${linksFor(record) || `<a href="#passport">${t('Выдача і прызнанне пашпартоў БНР', 'Выдача и признание паспортов БНР')}</a>`}
        <button type="button" class="copy textlink" data-cite="${local(record.name)} · ${local(record.date)}">${t('Скапіяваць спасылку', 'Скопировать ссылку')}</button>
      </div>
    </div>
    ${
      record.places.length
        ? `<section class="pc-geo">
      <h2>${t('Месцы ў дакуменце', 'Места в документе')}</h2>
      <div class="pc-map"></div>
    </section>`
        : ''
    }
  </section>`
  const pickerSelect = root.querySelector<HTMLSelectElement>('.pc-picker')!
  pickerSelect.onchange = () => (location.hash = route(pickerSelect.value))
  const gallery = pages.length ? mountGallery(root, record.id, pages, Number(params.get('page'))) : null
  const map = root.querySelector<HTMLElement>('.pc-map')
  const destroyMap =
    map &&
    renderPassportMap(
      map,
      lang,
      record.places.map((p) => ({
        label: t(p.label[0], p.label[1]),
        detail: t(p.detail[0], p.detail[1]),
        lon: p.point[0],
        lat: p.point[1],
        role: p.role as Parameters<typeof renderPassportMap>[2][number]['role'],
        url: p.url,
        reveal: 'page' in p && gallery ? () => gallery.reveal(p.page) : undefined,
      })),
    )
  return () => {
    gallery?.destroy()
    destroyMap?.()
  }
}

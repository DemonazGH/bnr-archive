import { base, esc, t, lang, name, personById } from './archive'
import { numberLabel, passportComparison, passportIndex } from './passport-index'
import { mountPassportCatalogue } from './passport-catalogue'
import { renderPassportMap } from './passport-map'
import { external, local, mountGallery, type Page } from './passport-gallery'
import { openViewer } from './scan-viewer'
import collection from '../data/passport-collection.json'
import commons from '../data/passport-commons.json'
import './passports.css'

type RecordData = (typeof collection.records)[number]
const route = (id: string) => '#passports?id=' + id
const pagesFor = (record: RecordData): Page[] =>
  Object.hasOwn(commons, record.id) ? commons[record.id as keyof typeof commons] : record.pages

function linksFor(record: RecordData) {
  const person = record.person && personById.get(record.person)
  const signer = record.signer && personById.get(record.signer)
  const relative = collection.records.find((r) => r.id === record.relative)
  const links = passportIndex.find((p) => p.id === record.id)?.links || []
  const sources = links.filter((id) => id.startsWith('S'))
  const event = links.find((id) => id.startsWith('E'))
  return [
    person && `<a href="#p-${person.id}">${esc(name(person))}</a> · ${local(record.role)}`,
    record.id === 'mamonka' && `<a href="#luzino-1920">${t('Зніклыя сто тысяч марак', 'Пропавшие сто тысяч марок')}</a> · 1920-03`,
    signer && `<a href="#p-${signer.id}">${esc(name(signer))}</a> · ${t('Падпісаў пашпарт', 'Подписал паспорт')}`,
    relative &&
      record.relation &&
      `${local(record.relation)} · <a href="${route(relative.id)}">${local(relative.name)}</a>`,
    event && `<a href="#event-${event}">${t('Падзея ў храналогіі', 'Событие в хронологии')} · ${event}</a>`,
    ...sources.map((id) => `<a href="#source-${id}">${t('Крыніца ў архіве', 'Источник в архиве')} · ${id}</a>`),
  ]
    .filter(Boolean)
    .map((item) => `<div>${item}</div>`)
    .join('')
}

// The passport readings come from the register. The letter supplies the visa
// numbers, including the last digit obscured by a punched hole in row six.
function pragueRegister(record: RecordData) {
  if (!record.pragueVisa) return ''
  const rows = collection.records.filter(r => r.pragueVisa).sort((a, b) => a.pragueVisa!.row - b.pragueVisa!.row)
  const frame = (n: string, width: number, label: string) => external(
    'https://eais.archyvai.lt/iiif/2/100%2F263324%2F346025%2F340754970%2F452680782%2FPREVIEW_COPY%2F2%2FLCVA_383_8_847_'
      + n + '.jp2/full/' + width + ',/0/default.jpg',
    label,
  )
  return `<section class="pc-register" aria-labelledby="pc-register-title">
    <div class="eyebrow"><span>${t('Прага · Ведамасць № 16', 'Прага · Ведомость № 16')}</span><span>1922-12-01 — 1922-12-15</span></div>
    <h2 id="pc-register-title">${t('Дзве візы на Каляды', 'Две визы на Рождество')}</h2>
    <p>${t('Язэп вучыўся ў Празе. Каб правесці Каляды ў Коўне, сужэнцы атрымалі літоўскія дыпламатычныя візы для паездкі туды і назад. Прадстаўніцтва выдала іх 1922-12-11 на месяц, да 1923-01-11.',
      'Иосиф учился в Праге. Чтобы провести Рождество в Ковно, супруги получили литовские дипломатические визы для поездки туда и обратно. Представительство выдало их 1922-12-11 на месяц, до 1923-01-11.')}</p>
    <table aria-labelledby="pc-register-title">
      <thead><tr><th scope="col">${t('Радок', 'Строка')}</th><th scope="col">${t('Імя ў ведамасці', 'Имя в ведомости')}</th>
        <th scope="col">${t('Пашпарт', 'Паспорт')}</th><th scope="col">${t('Віза', 'Виза')}</th></tr></thead>
      <tbody>${rows.map(r => {
        const v = r.pragueVisa!
        const holder = `<span lang="lt">${esc(v.holder)}</span>`
        return `<tr${r === record ? ' class="pc-current"' : ''}><td>${v.row}</td>
          <th scope="row">${r === record ? holder : `<a href="${route(r.id)}">${holder}</a>`}</th>
          <td>${esc(v.reading)}</td><td>${esc(v.visa)}</td></tr>`
      }).join('')}</tbody>
    </table>
    <p>${t('Нумары пашпартоў перададзены з кропкамі, як на арк. 82. Адтуліна ў паперы закрывае частку нумара візы Аляксандры. У лісце № 270 нумар 262 чытаецца цалкам.',
      'Номера паспортов переданы с точками, как на л. 82. Отверстие в бумаге закрывает часть номера визы Александры. В письме № 270 номер 262 читается полностью.')}</p>
    <p>${t('У адказе ад 1922-12-30 МЗС Літвы прасіла прадстаўніцтва ў Празе надалей узгадняць з міністэрствам выдачу віз уладальнікам дыпламатычных пашпартоў беларускага ўрада. Ці паехалі сужэнцы ў Коўна, з гэтых дакументаў невядома.',
      'В ответе от 1922-12-30 МИД Литвы попросил представительство в Праге впредь согласовывать с министерством выдачу виз владельцам дипломатических паспортов белорусского правительства. Состоялась ли поездка супругов в Ковно, из этих документов неизвестно.')}</p>
    <div class="pc-leaves-credit">${external('https://eais.archyvai.lt/repo-ext/view/340754970', 'LCVA 383/8/847')}
      ${frame('00087', 1800, t('Ведамасць, арк. 82', 'Ведомость, л. 82'))}
      ${frame('00072', 900, t('Ліст № 270, арк. 71', 'Письмо № 270, л. 71'))}
      ${frame('00071', 960, t('Адказ МЗС, арк. 70', 'Ответ МИД, л. 70'))}</div>
  </section>`
}

function renderComparison(record: RecordData) {
  if (!record.comparisonNote) return ''
  const entries = record.pages.map((page, i) => {
    const v = page.variant
    if (!v) return ''
    // The excerpts reference the gallery images. Positions are percentages of each source.
    const [x, y, width] = v.crop ?? [0, 0, 100]
    return `<button type="button" data-leaf="${i + 1}">
      <span class="pc-variant-source"><time>${v.date}</time>${local(v.label)}</span>
      <span class="pc-excerpt"><img alt="" src="${esc(base + page.image)}"
        style="width:${10000 / width}%;transform:translate(${-x}%,${-y}%)"></span>
      <span class="pc-reading-line"><b>№ ${esc(v.number)}</b> ${esc(v.name)}</span>
      <small>${esc(page.credit)}</small>
      <span class="textlink">${t('У галерэю', 'К снимку')} ↑</span>
    </button>`
  }).join('')
  return `<section class="pc-comparison" aria-labelledby="pc-comparison-title" tabindex="-1">
    <div class="eyebrow">${t('Другі пашпарт пры затрыманні Мамонькі', 'Второй паспорт при задержании Мамонько')}</div>
    <h2 id="pc-comparison-title">${local(record.noticeTitle!)}</h2>
    <p>${local(record.notice!)}</p>
    <div class="pc-variants">${entries}</div>
    <p>${local(record.comparisonNote)}</p>
  </section>`
}

// Leaves used to check a reference must not be counted or displayed as passport pages.
function mountArchiveLeaves(root: HTMLElement, record: RecordData, selected?: string) {
  const viewer = record.viewer
  if (!viewer || !record.more) return
  const { leaves, microfilm } = viewer
  const rights = external(viewer.rights, local(viewer.rightsLabel))
  const sources = [external(record.more, esc(viewer.credit)), external(microfilm.catalogue, esc(microfilm.credit))]
  const section = root.querySelector<HTMLElement>('.pc-leaves')!
  section.innerHTML = `
    <h2 id="pc-leaves-title">${local(viewer.title)}</h2>
    <p>${local(viewer.intro)}</p>
    <div class="pc-receipts" role="group" aria-label="${t('Выбраць распіску', 'Выбрать расписку')}">
      ${leaves.map(leaf => `<button type="button" value="${leaf.number}" aria-controls="pc-pair" aria-label="${t('Распіска', 'Расписка')} № ${leaf.number}">№ ${leaf.number}</button>`).join('')}
    </div>
    <div id="pc-pair" aria-live="polite" aria-atomic="true"></div>
    <p>${local(viewer.context)}</p>
    <p>${local(viewer.note)}</p>
    <div class="pc-leaves-credit">
      ${external(viewer.postcard, t('Паштоўка Ладнова', 'Открытка Ладнова') + ' · № 1356')} ·
      ${external(viewer.report, t('Справаздача Душэўскага', 'Отчёт Душевского') + ' · № 1726')} · ${rights}
    </div>`
  const buttons = section.querySelectorAll<HTMLButtonElement>('.pc-receipts button')
  const pair = section.querySelector<HTMLElement>('#pc-pair')!
  const show = (leaf: typeof leaves[number]) => {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(leaves[i] === leaf)))
    const { frame, folio, half } = leaf.pair
    const film = microfilm.frames[frame as keyof typeof microfilm.frames]
    // Both halves of 00182 open the same intact frame in the zoom viewer.
    const scans = [leaf, film].map((scan, i) => ({
      number: t(scan.label[0], scan.label[1]),
      caption: t(scan.caption[0], scan.caption[1]),
      src: base + scan.image,
      width: scan.width,
      height: scan.height,
      credit: sources[i] + ' · ' + rights,
    }))
    const position = half === 'top' ? t('уверсе', 'вверху') : t('унізе', 'внизу')
    const filmLabel = `${t('арк.', 'л.')} ${folio} · EAIS ${frame}${half ? ' · ' + position : ''}`
    pair.innerHTML = `
      <p><strong>№ ${leaf.number}</strong> · ${local(leaf.caption)}</p>
      <div class="pc-variants">${scans.map((scan, i) => `
        <div>
          <button type="button" aria-haspopup="dialog">
            <strong>${t('Справа', 'Дело')} ${i ? 40 : 46} · ${i ? filmLabel : esc(scan.number)}</strong>
            <span class="pc-proof${i && half ? ' pc-proof-' + half : ''}">
              <img src="${esc(scan.src)}" width="${scan.width}" height="${scan.height}" alt="" loading="lazy">
            </span>
            <span class="textlink">${i && half ? t('Адкрыць увесь кадр', 'Открыть весь кадр') : t('Павялічыць', 'Увеличить')} ↗</span>
          </button>
          <div class="pc-leaves-credit">${sources[i]}</div>
        </div>`).join('')}
      </div>
      <p class="pc-detail">${local(leaf.detail)}</p>`
    pair.querySelectorAll('button').forEach((button, i) => {
      button.onclick = () => openViewer(scans, i)
    })
  }
  buttons.forEach((button, i) => { button.onclick = () => show(leaves[i]) })
  show(leaves.find(leaf => leaf.number === Number(selected ?? 16)) ?? leaves[0])
}

export function renderPassports(root: HTMLElement, params: URLSearchParams, query = '') {
  const records = collection.records
  const record = records.find((r) => r.id === params.get('id')) || records[0]
  // Keep the same pair when the language or the map stop changes.
  const selected = root.querySelector<HTMLButtonElement>('.pc-receipts [aria-pressed="true"]')?.value
  const number = numberLabel(record)
  const pages = pagesFor(record)
  const comparison = renderComparison(record)
  const citation = external(
    lang === 'ru' && record.altSource ? record.altSource : record.source,
    local(record.sourceName),
  )
  const extra = record.more && record.moreName ? external(record.more, local(record.moreName)) : ''
  const noticeLink = record.noticeRef
    ? external(record.noticeRef.url, local(record.noticeRef.label))
    : record.noticeSource === 'more' ? extra : citation
  const libin = record.id === 'libin'
  const journey = record.places.some((p) => 'stop' in p)
  // The heading follows the stop dates, so a passport used over several years says so.
  const years = [...new Set(record.places.flatMap((p) => ('stop' in p ? [p.stop.date.slice(0, 4)] : [])))].sort()
  const period =
    years.length > 1
      ? t(`паездкі ${years[0]}–${years.at(-1)} гадоў`, `поездки ${years[0]}–${years.at(-1)} годов`)
      : t(`паездкі ў ${years[0]} годзе`, `поездки в ${years[0]} году`)
  const description = t('Апісанне', 'Описание')
  const type = !pages.length
    ? description
    : pages[0].image || pages[0].remote
      ? t('Фота', 'Фото') + ' · ' + pages.length
      : t('Расшыфроўкі', 'Расшифровки') + ' · ' + pages.length
  root.innerHTML = `<section class="pc">
    <div class="pc-heading">
      <div>
        <div class="eyebrow"><span class="rule"></span>${t('Лічбавая калекцыя', 'Цифровая коллекция')} · ${t('Дакументы', 'Документы')} · ${records.length}</div>
        <h1>${t('Пашпарты БНР', 'Паспорта БНР')}</h1>
      </div>
      <div class="pc-guides">
        <a class="textlink" href="#passport-issuance">${t('Як выдавалі пашпарты', 'Как выдавали паспорта')} →</a>
        <a class="textlink" href="#passport">${t('Агляд і геаграфія', 'Обзор и география')} →</a>
      </div>
    </div>
    <details class="pc-catalogue" ${params.has('id') ? '' : 'open'}></details>
    <article class="pc-record ${pages.length ? '' : 'pc-text'}">
      <div class="pc-details">
        <div class="pc-type">${number ? `<b>${esc(number)}</b>` : ''} ${type}</div>
        <h2>${local(record.name)}</h2>
        <div class="pc-meta">${local(record.date)} · ${local(record.office)}</div>
        <p>${local(record.summary)}${libin ? ` ${t('Кадры з відэа', 'Кадры из видео')} ${extra} ${t('апублікавала', 'опубликовала')} ${citation}.` : ''}</p>
        ${comparison ? `<a class="textlink pc-journey-link" href="#${esc(passportComparison.route)}">${t('Параўнаць нумары', 'Сравнить номера')} ↓</a>` : ''}
        ${journey ? `<a class="textlink pc-journey-link" href="${route(record.id)}&stop=1">${t('Маршрут па датах', 'Маршрут по датам')} ↓</a>` : ''}
      </div>
      ${
        pages.length
          ? `<div class="pc-gallery" tabindex="-1" role="group" aria-label="${local(record.name)}"></div>
        <div class="pc-caption" aria-live="polite" aria-atomic="true"></div>`
          : `
        <aside class="pc-note"><h3>${record.noticeTitle ? local(record.noticeTitle) : t('Пра выяву', 'О снимке')}</h3>
          <p>${local(record.notice!)}</p>${noticeLink}
        </aside>`
      }
    </article>
    ${pragueRegister(record)}
    ${comparison}
    ${record.viewer ? '<section class="pc-leaves" aria-labelledby="pc-leaves-title"></section>' : ''}
    <div class="pc-provenance">
      <div><h3>${t('Захоўванне і крыніцы', 'Хранение и источники')}</h3>
        <div>${local(record.holding)}</div><div>${citation}${extra ? ' · ' + extra : ''}</div>
        ${record.viewer ? `<div>${external(record.viewer.url, local(record.viewer.label))}</div>` : ''}
        ${record.viewer ? `<div>${external(record.viewer.microfilm.url, local(record.viewer.microfilm.label))}</div>` : ''}
        ${comparison && record.noticeRef ? `<div>${noticeLink}</div>` : ''}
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
        ? `<section class="pc-geo" tabindex="-1">
      <h2>${journey ? local(record.name) + ' · ' + period : t('Месцы ў дакуменце', 'Места в документе')}</h2>
      <div class="pc-map"></div>
    </section>`
        : ''
    }
  </section>`
  mountArchiveLeaves(root, record, selected)
  const catalogue = root.querySelector<HTMLDetailsElement>('.pc-catalogue')!
  const destroyCatalogue = mountPassportCatalogue(catalogue, record, query)
  if (record.id === 'klara' || !params.has('id')) {
    const related = record.id === 'klara' ? catalogue : catalogue.querySelector('.pc-found')!
    related.insertAdjacentHTML('afterend',
      `<a class="textlink" href="#galewski">${t('Друкарня Галеўскага і пашпарт Клары Заяц', 'Типография Галевского и паспорт Клары Заяц')} →</a>`)
  }
  const gallery = pages.length ? mountGallery(root, record.id, pages, Number(params.get('page'))) : null
  root.querySelectorAll<HTMLButtonElement>('.pc-variants [data-leaf]').forEach((button) => {
    button.onclick = () => gallery?.reveal(Number(button.dataset.leaf))
  })
  const map = root.querySelector<HTMLElement>('.pc-map')
  const revealPage = (page?: number) => page && gallery ? () => gallery.reveal(page) : undefined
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
        stop: 'stop' in p ? p.stop : undefined,
        reveal: 'page' in p ? revealPage(p.page) : undefined,
      })),
      journey ? { route: route(record.id), index: Number(params.get('stop')) - 1 } : undefined,
    )
  return () => {
    destroyCatalogue()
    gallery?.destroy()
    destroyMap?.()
  }
}

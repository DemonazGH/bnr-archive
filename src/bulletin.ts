import { base, esc, name, personById, sourceLink, t } from './archive'
import './bulletin.css'

// Vertical centres in the uncropped 1531 × 2100 facsimile. Keep the printed names
// separate from the modern, bilingual forms in the biographical register.
const entries = [
  ['P007', 850, 'П. Крэчэускі', 'Старшыня', 'Председатель'],
  ['P010', 911, 'В. Захарко', 'Намеснік старшыні', 'Заместитель председателя'],
  ['P014', 972, 'П. Бадунова', 'Намесніца старшыні', 'Заместитель председателя'],
  ['P072', 1034, 'Н. Козіч', 'Сакратар', 'Секретарь'],
  ['P055', 1095, 'Я. Мамонька', 'Сакратар', 'Секретарь'],
  ['P006', 1384, 'В. Ластоускі', 'Старшыня Рады міністраў', 'Председатель Совета министров'],
  ['P031', 1445, 'Е. Ладноу', 'Міністр замежных спраў', 'Министр иностранных дел'],
  ['P027', 1506, 'Е. Белевіч', 'Міністр фінансаў', 'Министр финансов'],
  ['P013', 1568, 'Т. Грыб', 'Міністр унутраных спраў і прапаганды', 'Министр внутренних дел и пропаганды'],
  ['P008', 1628, 'А. Цвікевіч', 'Міністр юстыцыі', 'Министр юстиции'],
  ['P017', 1690, 'К. Душэускі', 'Дзяржаўны пісар', 'Государственный писарь'],
  ['P012', 1751, 'Л. Заяц', 'Дзяржаўны кантралёр', 'Государственный контролёр'],
] as const
const image = base + 'photos/bulletin-1919.webp'
type Row = typeof entries[number]
const fullName = (id: string) => esc(name(personById.get(id)!))
const bio = () => t('Біяграфія', 'Биография')
const role = (row: Row) => t(row[3], row[4])
const groupName = (presidium: boolean) => presidium
  ? t('Прэзідыум Рады', 'Президиум Рады')
  : t('Рада Народных Міністраў', 'Совет народных министров')

function branch(rows: readonly Row[], presidium: boolean) {
  return `<section class="bu-branch">
    <h2>${groupName(presidium)}</h2>
    <ul>${rows.map(row => `<li>
      <button type="button" data-bu="${row[0]}" aria-pressed="false">
        <b>${fullName(row[0])}</b><span>${role(row)}</span>
      </button>
      <a href="#p-${row[0]}" aria-label="${bio()} · ${fullName(row[0])}" title="${bio()}">↗</a>
    </li>`).join('')}</ul>
  </section>`
}

function context() {
  return `<section class="bu-context">
    <h2>${t('Пра які ўрад ідзе гаворка?', 'О каком правительстве речь?')}</h2>
    <p>${t(
      'У снежні 1919 года Рада БНР раскалолася. Бюлетэнь перадае пазіцыю Народнай Рады, якая зацвердзіла ўрад Вацлава Ластоўскага. Найвышэйшая Рада падтрымала кабінет Антона Луцкевіча.',
      'В декабре 1919 года Рада БНР раскололась. Бюллетень передаёт позицию Народной Рады, которая утвердила правительство Вацлава Ластовского. Высшая Рада поддержала кабинет Антона Луцкевича.',
    )} <a href="#issue-3">${t('Чаму з’явіліся дзве Рады?', 'Почему появились две Рады?')} →</a></p>
    <div class="bu-wires">
      <div><span class="code">№ 1564 · 1919-12-14</span>
      <h3><a href="#p-P006">${t('Ластоўскі', 'Ластовский')}</a> ${t('і', 'и')} <a href="#p-P010">${t('Захарка', 'Захарко')}</a></h3>
      <p>${t('У тэлеграме дыпламатычным прадстаўніцтвам БНР абодва падпісанты пералічылі тых жа дванаццаць чалавек, што і бюлетэнь.', 'В телеграмме дипломатическим представительствам БНР оба автора перечислили тех же двенадцать человек, что и бюллетень.')} ${sourceLink('S198')}</p></div>
      <div><span class="code">№ 1565 · ${t('Дата няпэўная', 'Дата под вопросом')}</span>
      <h3><a href="#p-P004">${t('Антон Луцкевіч', 'Антон Луцкевич')}</a></h3>
      <p>${t('У тэксце тэлеграмы Браніславу Тарашкевічу Луцкевіч паведамляў, што ранейшы кабінет застаўся, а Рада перадала паўнамоцтвы пяці асобам. У выданні дата 14 снежня пазначаная пытальнікам.', 'В тексте телеграммы Брониславу Тарашкевичу Луцкевич сообщал, что прежний кабинет сохранился, а Рада передала полномочия пяти лицам. В издании дата 14 декабря отмечена вопросительным знаком.')} ${sourceLink('S198')}</p></div>
    </div>
    <p>${t('У звароце прэзідыума ад 17 снежня зноў згаданыя ўсе дванаццаць прозвішчаў. Звестак пра тое, калі кожны прыступіў да працы, бюлетэнь не дае.', 'В обращении президиума от 17 декабря вновь названы все двенадцать фамилий. Когда каждый приступил к работе, из бюллетеня неизвестно.')} ${sourceLink('S199')}</p>
    <div class="actions"><a class="textlink" href="#event-E041">${t('Раскол у храналогіі', 'Раскол в хронологии')} →</a>
    <a class="textlink" href="#atlas?era=1919&view=leadership">${t('Параўнаць дзве Рады', 'Сравнить две Рады')} →</a>
    <a class="textlink" href="#event-E060">${t('Тыя ж імёны ў Жэневе праз год', 'Те же имена в Женеве год спустя')} →</a></div>
  </section>`
}

export function renderBulletin(view: HTMLElement, params: URLSearchParams) {
  const title = t('Бюлетэнь № 1', 'Бюллетень № 1')
  view.innerHTML = `<article class="bu">
    <a class="back" href="#stories">← ${t('Сюжэты', 'Сюжеты')}</a>
    <header>
      <div class="eyebrow"><span class="rule"></span>${t('Інфармацыйнае бюро Рады БНР', 'Информационное бюро Рады БНР')} · 1919-12-14</div>
      <h1>${title}</h1>
      <p class="lede">${t('13 снежня 1919 года ў Мінску абралі прэзідыум Рады на чале з Пётрам Крачэўскім і зацвердзілі ўрад Вацлава Ластоўскага. Абодва спісы змешчаныя ў бюлетэні ад 14 снежня.', '13 декабря 1919 года в Минске избрали президиум Рады во главе с Петром Кречевским и утвердили правительство Вацлава Ластовского. Оба списка напечатаны в бюллетене от 14 декабря.')}</p>
    </header>
    <div class="bu-display">
      <figure>
        <div class="bu-sheet">
          <img width="1531" height="2100" src="${image}" alt="${title} · 1919-12-14 · ${t('Арыгінал спісаў прэзідыума і ўрада', 'Оригинал списков президиума и правительства')}">
          ${entries.map(([id,y,printed]) => `<button type="button" data-bu="${id}" style="top:${y/21}%" aria-label="${printed}" title="${fullName(id)}" aria-pressed="false"></button>`).join('')}
        </div>
        <figcaption><a class="textlink" href="${image}" target="_blank" rel="noopener">${t('Павялічыць аркуш', 'Увеличить лист')} ↗</a>
        <a class="textlink" href="https://mbc.cyfrowemazowsze.pl/dlibra/publication/15075/edition/12954" target="_blank" rel="noopener">MBC · akc.1754 ↗</a></figcaption>
        <small>Biblioteka Publiczna m.st. Warszawy · Mazowiecka Biblioteka Cyfrowa · ${t('Грамадскі набытак', 'Общественное достояние')} ${sourceLink('S197')}</small>
      </figure>
      <div class="bu-diagram">
        <p class="bu-hint">${t('Выберы імя на схеме ці радок на аркушы. Стрэлка ↗ адкрывае біяграфію.', 'Выбери имя на схеме или строку на листе. Стрелка ↗ открывает биографию.')}</p>
        <div class="bu-focus" tabindex="-1" role="status" aria-atomic="true"></div>
        <div class="bu-tree">${branch(entries.slice(0,5), true)}${branch(entries.slice(5), false)}</div>
      </div>
    </div>
    <p class="bu-note">${t('Унізе аркуша стаіць дазвол вайсковай цэнзуры № 5 ад 15 снежня. Сам бюлетэнь датаваны 14 снежня. Дакладны дзень друку з гэтых пазнак вызначыць нельга.', 'Внизу листа стоит разрешение военной цензуры № 5 от 15 декабря. Сам бюллетень датирован 14 декабря. Точный день печати по этим пометкам установить нельзя.')}</p>
    ${context()}
    <a class="primary" href="#rada-1919">${t('Параўнаць урады Луцкевіча і Ластоўскага', 'Сравнить правительства Луцкевича и Ластовского')} →</a>
    <a class="back" href="#documents?id=bulletin-1919">${t('Картка дакумента і крыніцы', 'Карточка документа и источники')} →</a>
  </article>`
  const info = view.querySelector<HTMLElement>('.bu-focus')!
  const controls = Array.from(view.querySelectorAll<HTMLButtonElement>('[data-bu]'))
  function select(row: Row, update: boolean) {
    const [id,y,printed] = row
    for (const b of controls) b.setAttribute('aria-pressed', String(b.dataset.bu === id))
    info.innerHTML = `<div class="bu-fragment" aria-hidden="true"><img src="${image}" style="transform:translateY(-${y/21}%)" alt=""></div>
      <div><span lang="be">${printed}</span><b>${fullName(id)}</b><small>${role(row)}</small></div>
      <a href="#p-${id}">${bio()} →</a>`
    if (update) history.replaceState(history.state, '', '#bulletin-1919?person=' + id)
  }
  for (const b of controls) b.onclick = () => {
    const row = entries.find(([id]) => id === b.dataset.bu)!
    select(row, true)
    if (b.closest('.bu-sheet') && matchMedia('(max-width: 880px)').matches) {
      info.scrollIntoView({block: 'start'})
    }
  }
  select(entries.find(([id]) => id === params.get('person')) ?? entries[5], false)
}

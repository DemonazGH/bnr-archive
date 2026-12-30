import d from '../data/geneva-1921.json'
import { esc, t } from './archive'
import './geneva-1921.css'

const line = (pair: string[]) => esc(t(pair[0], pair[1]))
const external = (url: string, label: string) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`
const item = (page: number, ref: string) => external(d.book + page, ref)

export function renderGeneva1921(view: HTMLElement, params: URLSearchParams) {
  const kaunas = t('Коўна', 'Ковно'), geneva = t('Жэнева', 'Женева')
  const last = t('Вацлаў Ластоўскі', 'Вацлав Ластовский')
  const batch = t('Яўген Бачынскі', 'Евгений Бачинский')
  const subject = t('Кірунак і змест', 'Направление и содержание')
  const direction = (record: typeof d.records[number]) =>
    record.id === 'address' ? t('Даручэнне', 'Поручение') :
    record.fromKovno ? kaunas + ' → ' + geneva : geneva + ' → ' + kaunas

  view.innerHTML = `<article class="gv">
    <a class="back" href="#stories">← ${t('Сюжэты', 'Сюжеты')}</a>
    <div class="eyebrow"><span class="rule"></span>${kaunas} · ${geneva} / 1921</div>
    <h1>${line(d.title)}</h1>
    <p class="lede">${line(d.intro)}</p>
    <section id="gv-docs">
      <h2>${t('Лісты ў абодва бакі', 'Письма в обе стороны')}</h2>
      <p class="gv-note">${t('Выберы радок, каб прачытаць пра дакумент. Пункцір пазначае ліст, вядомы толькі са згадкі, і даручэнне аб рассылцы.', 'Выбери строку, чтобы прочитать о документе. Пунктиром отмечены письмо, известное только по упоминанию, и поручение о рассылке.')}</p>
      <div class="gv-desk">
        <div class="gv-plot" role="group" aria-label="${subject}">
          <div class="gv-ends">
            <a href="#p-P006"><b>${kaunas}</b>${last} ↗</a>
            <a href="#p-P076"><b>${geneva}</b>${batch} ↗</a>
          </div>
          ${d.records.map(r => `<button type="button" class="gv-path" data-gv="${r.id}"
            aria-controls="gv-read" aria-label="${line(r.date)} · ${line(r.title)} · ${direction(r)}">
            <span>${line(r.date)}</span><strong>${line(r.title)}</strong>
            <i aria-hidden="true" class="${r.fromKovno ? 'gv-to-geneva' : 'gv-to-kovno'}"></i>
          </button>`).join('')}
        </div>
        <div id="gv-read" aria-live="polite" aria-atomic="true"></div>
      </div>
      <p>${line(d.timing)}</p>
    </section>
    <section>
      <h2>${t('Пакой на rue du Marché', 'Комната на rue du Marché')}</h2>
      <div class="gv-plan">
        <div><p>${line(d.plan)}</p><p>${line(d.space)}</p>
          <div class="gv-refs">${item(285,'№ 2806')} · ${external(d.guide, 'Evhen Batchinsky · 4–5')}</div>
        </div>
        <aside><b>500 CHF</b>${t('на месяц', 'в месяц')}
          <b>6 000 CHF</b>${t('на год', 'в год')}
          <p>${line(d.cost)}</p></aside>
      </div>
    </section>
    <section>
      <h2>${t('Адзін ліст, дзве версіі', 'Одно письмо, две версии')}</h2>
      <p>${line(d.territory)}</p>
      ${d.terms.map((row, i) => `<div class="gv-terms">
        <h3>${line(row.subject)}</h3>
        <div><small>${t('Рукапіс', 'Рукопись')} · ${i === 0 ? '241' : t('241 і адв.', '241 и об.')}</small>
          <q lang="be">${esc(row.original)}</q>${line(row.sense)}</div>
        <div><small>${t('Машынапіс', 'Машинопись')} · 82</small>
          <q lang="fr">${esc(row.fr)}</q>${line(row.translation)}</div>
      </div>`).join('')}
      <p class="gv-note">${line(d.variant)}</p>
      <div class="gv-refs">${item(284,'№ 2805')} · ${external(d.case1,'LCVA 582/1/43 · 00389–00392')} · ${external(d.case2,'LCVA 582/2/53 · 00093–00094, 00102')}</div>
    </section>
    <section>
      <h2>${t('На які кангрэс запрашалі беларусаў?', 'На какой конгресс приглашали белорусов?')}</h2>
      <p>${line(d.congress)}</p><p>${line(d.caution)}</p>
      <div class="gv-refs">${item(286,'№ 2809')} · ${external(d.report,'Esperanto Triumfonta · 1921-09-18 · 2')} · ${external(d.directory,'LONSEA · Bureau international')}</div>
    </section>
    <section>
      <h2>${t('Што было далей', 'Что было дальше')}</h2>
      <p>${line(d.after)}</p><p>${line(d.outcome)}</p>
      <div class="gv-refs">${item(286,'№ 2808')} · ${item(393,'№ 3009')} · ${item(470,'№ 3206')}</div>
      <p><a class="textlink" href="#p-P008">${t('Аляксандр Цвікевіч','Александр Цвикевич')} →</a></p>
    </section>
    <footer>
      <h3>${t('Як знайсці дакументы', 'Как найти документы')}</h3>
      <p>${t('Нумары дакументаў пададзены паводле выдання «Архівы БНР» (т. I, кн. 2, укладальнік Сяргей Шупа, 1998). Для пошуку ў EAIS пасля нумароў аркушаў пазначаны кадры. У выданні аркушы 76а і 108а пазначаны як 76 і 108.', 'Номера документов даны по изданию «Архівы БНР» (т. I, кн. 2, составитель Сергей Шупа, 1998). Для поиска в EAIS за номерами листов указаны кадры. В издании листы 76а и 108а обозначены как 76 и 108.')}</p>
      <div class="gv-refs">${external(d.case1,'LCVA 582/1/43 · 238–241 · 00387–00392')}<br>
      ${external(d.case2,'LCVA 582/2/53 · 76а, 82, 96, 108а · 00093–00094, 00102, 00117, 00135')}</div>
    </footer>
  </article>`

  const read = view.querySelector<HTMLElement>('#gv-read')!
  const buttons = view.querySelectorAll<HTMLButtonElement>('[data-gv]')
  function select(id: string | null, save: boolean) {
    const r = d.records.find(record => record.id === id) ?? d.records.find(record => record.id === 'plan')!
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.gv === r.id))
    read.innerHTML = `<strong>${line(r.date)} · ${direction(r)}</strong>
      <h3>${line(r.title)}</h3><p>${line(r.text)}</p><div class="gv-refs">${item(r.page, r.ref)}</div>`
    if (save) history.replaceState(null, '', '#geneva-1921?doc=' + r.id)
  }
  for (const button of buttons) button.onclick = () => select(button.dataset.gv!, true)
  select(params.get('doc'), false)
}

import { esc, name, personById, t } from './archive'
import { passportIndex, passportRoute, passportTitle } from './passport-index'
import { steps } from '../data/passport-issuance.json'
import './passport-issuance.css'

type Step = (typeof steps)[number]
const local = (pair: string[]) => esc(t(pair[0], pair[1]))
const href = (step: Step) => '#passport-issuance?id=' + step.id

function tariff(rates: NonNullable<Step['rates']>) {
  const max = Math.max(...rates.map((r) => r.marks))
  return `<figure class="pi-tariff">
    <figcaption>${t('Збор за шэсць месяцаў у марках', 'Сбор за шесть месяцев в марках')}</figcaption>
    <dl>${rates.map((r) => `<div style="--width:${(r.marks / max) * 100}%">
      <dt>${local(r.label)}</dt><dd>${r.marks}</dd>
    </div>`).join('')}</dl>
  </figure>`
}

function chapter(step: Step, current: boolean) {
  const passport = passportIndex.find((p) => p.id === step.passport)
  return `<li>
    <article id="${href(step).slice(1)}" aria-labelledby="pi-${step.id}" class="pi-entry${current ? ' pi-current' : ''}">
      <time datetime="${step.date}">${step.date}</time>
      <h2 id="pi-${step.id}"><a href="${href(step)}">${local(step.title)}</a></h2>
      <p>${local(step.body)}</p>
      ${step.rates ? tariff(step.rates) : ''}
      <a class="pi-source" href="${esc(step.url)}" target="_blank" rel="noopener noreferrer">Архівы БНР · ${esc(step.source)} ↗</a>
      <div class="pi-links">
        ${step.people.map((id) => `<a href="#p-${id}">${esc(name(personById.get(id)!))}</a>`).join('')}
        ${passport ? `<a href="#${passportRoute(passport)}">${t('Пашпарт', 'Паспорт')} · ${esc(passportTitle(passport))} →</a>` : ''}
      </div>
    </article>
  </li>`
}

export function issuance(id: string | null) {
  return `<article id="passport-issuance" class="pi">
    <div class="eyebrow"><span class="rule"></span><a href="#passports">${t('Калекцыя пашпартоў', 'Коллекция паспортов')}</a> · 1919–1922</div>
    <h1>${t('Як выдавалі пашпарты БНР', 'Как выдавали паспорта БНР')}</h1>
    <p class="lede">${t(
      'У Берліне замовілі 10 000 пашпартных кніжак. Хто мог выдаць пашпарт у Фінляндыі? Колькі за яго бралі ў Канстанцінопалі? Што запісвалі ў консульстве ў Коўне?',
      'В Берлине заказали 10 000 паспортных книжек. Кто мог выдать паспорт в Финляндии? Сколько за него брали в Константинополе? Что записывали в консульстве в Ковно?',
    )}</p>
    <div class="pi-layout">
      <nav aria-label="${t('Змест', 'Содержание')}">
        <details ${window.matchMedia('(min-width: 860px)').matches ? 'open' : ''}>
          <summary>${t('Дакументы', 'Документы')} · ${steps.length}</summary>
          <ol>${steps.map((s, i) => `<li><a href="${href(s)}" ${id === s.id ? 'aria-current="location"' : ''}>
            <span>${String(i + 1).padStart(2, '0')}</span>${local(s.title)}</a></li>`).join('')}</ol>
        </details>
        <p>${t(
          'Даты лістоў, пратаколаў і адзнак у пашпарце. Нумары дакументаў і старонкі пададзены паводле выдання «Архівы БНР».',
          'Даты писем, протоколов и отметок в паспорте. Номера документов и страницы приведены по изданию «Архівы БНР».',
        )}</p>
      </nav>
      <ol class="pi-trail">${steps.map((s) => chapter(s, s.id === id)).join('')}</ol>
    </div>
    <div class="actions">
      <a class="secondary" href="#passports">${t('Калекцыя пашпартоў', 'Коллекция паспортов')} →</a>
      <a class="textlink" href="#passport">${t('Дзе прызнавалі пашпарты БНР', 'Где признавали паспорта БНР')} →</a>
      <a class="textlink" href="#passport-issuance">↑ ${t('Да пачатку', 'К началу')}</a>
    </div>
  </article>`
}

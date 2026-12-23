import { esc, t } from './archive'
import { unScans } from './un-scans'
import './geneva.css'

const archive = 'https://archives.ungeneva.org/'
const hague =
  archive +
  'la-republique-blanche-ruthenienne-m-hammarskjold-greffier-de-la-cour-permanente-de-justice-la-haye-communique-avec-sa-reponse-copie-dune-lettre-en-date-du-2-juillet-du-president-de-la-rada-de-la-republique-blanche-ruthenienne-a-la-cour'
const rules =
  archive +
  'rules-for-the-secretary-generals-correspondence-official-rules-for-the-form-of-correspondence-choice-of-paper-and-a-list-of-the-correct-methods-of-addressing-diplomatic-representatives-whether-in-english-or-french-c-l-302'
const petitions = archive + 'republique-bielarusse-correspondance-et-documents-divers'

function chronology() {
  const rada = [t('Коўна', 'Ковно'), 'Рада БНР']
  const court = ['Гаага', t('Сакратар Палаты', 'Секретарь Палаты')]
  const geneva = t('Жэнева', 'Женева')
  const secretary = [geneva, t('Генеральны сакратар Лігі', 'Генеральный секретарь Лиги')]
  return [
    {
      date: '02.07.1923',
      label: t('Зварот Рады', 'Обращение Рады'),
      from: rada,
      to: ['Гаага', t('Палата міжнароднага правасуддзя', 'Палата международного правосудия')],
      title: t('Пратэст пасля працэсу ў Беластоку', 'Протест после процесса в Белостоке'),
      text: t(
        'Старшыня Рады БНР піша ў Сталую палату міжнароднага правасуддзя ў Гаазе. Паводле яго слоў, у Беластоку судзілі 45 беларусаў. Ён аспрэчвае прысуды і просіць Палату ўмяшацца.',
        'Председатель Рады БНР пишет в Постоянную палату международного правосудия в Гааге. По его словам, в Белостоке судили 45 белорусов. Он оспаривает приговоры и просит Палату вмешаться.',
      ),
      note: t(
        'У Жэневе захавалася копія з засведчаннем сакратара Палаты. Прозвішча аўтара перададзена са скажэннем, а пасада чытаецца выразна.',
        'В Женеве сохранилась копия, заверенная секретарём Палаты. Фамилия автора передана с искажением, а должность читается отчётливо.',
      ),
      pages: '8–9',
    },
    {
      date: '11.07.1923',
      label: t('Адказ Палаты', 'Ответ Палаты'),
      from: court,
      to: rada,
      title: t('Чаму Палата не ўзялася за справу', 'Почему Палата не взялась за дело'),
      text: t(
        'Сакратар Палаты тлумачыць, што яна разглядае спрэчкі паміж дзяржавамі і дае кансультацыйныя заключэнні на запыт Савета ці Асамблеі Лігі Нацый. Копію звароту ён накіраваў у Жэневу.',
        'Секретарь Палаты объясняет, что она рассматривает споры между государствами и даёт консультативные заключения по запросу Совета или Ассамблеи Лиги Наций. Копию обращения он направил в Женеву.',
      ),
      note: t(
        'Унізе старонкі сакратар пазначыў пасаду адрасата — старшыня Рады Беларускай Рэспублікі. Менавіта гэты радок прыцягне ўвагу супрацоўнікаў Лігі.',
        'Внизу страницы секретарь указал должность адресата — председатель Рады Белорусской Республики. Именно эта строка привлечёт внимание сотрудников Лиги.',
      ),
      pages: '7',
    },
    {
      date: '11–16.07.1923',
      label: t('Дзве копіі', 'Две копии'),
      from: court,
      to: secretary,
      title: t('Як ліст трапіў у Лігу Нацый', 'Как письмо попало в Лигу Наций'),
      text: t(
        'Да ліста № 3440 сакратар Палаты прыклаў дзве засведчаныя копіі — зварот ад 2 ліпеня і свой адказ. Абодва дакументы ён пераслаў генеральнаму сакратару Лігі Эрыку Друманду. Штамп на лісце датаваны 14 ліпеня.',
        'К письму № 3440 секретарь Палаты приложил две заверенные копии — обращение от 2 июля и свой ответ. Оба документа он переслал генеральному секретарю Лиги Эрику Друммонду. На письме стоит штамп от 14 июля.',
      ),
      note: t(
        '16 ліпеня Сакратарыят пацвердзіў сакратару Палаты атрыманне ліста з дадаткамі. Пра перагляд прысудаў у ім гаворкі няма.',
        '16 июля Секретариат подтвердил секретарю Палаты получение письма с приложениями. О пересмотре приговоров в этом ответе речи нет.',
      ),
      pages: '6, 5',
    },
    {
      date: '16.07.1923',
      label: t('Службовая запіска', 'Служебная записка'),
      from: [geneva, t('Секцыя меншасцяў', 'Секция меньшинств')],
      to: secretary,
      title: t('Што магла азначаць пасада ў адрасе', 'Что могла означать должность в адресе'),
      text: t(
        'Маёр Абрахам непакоіцца, што аўтар успрыме перасылку як запрашэнне звярнуцца ў Лігу яшчэ раз. Ёсць і іншая рызыка. Калі паўтарыць у адказе пасаду аўтара, прэса можа падаць гэта як прызнанне яго статусу.',
        'Майор Абрахам опасается, что автор воспримет пересылку как приглашение обратиться в Лигу ещё раз. Есть и другой риск. Если повторить в ответе должность автора, пресса может представить это как признание его статуса.',
      ),
      note: t(
        'Паводле запіскі, Палітычная секцыя ўжо адказвала падобным карэспандэнтам без згадкі пасады. Абрахам прапануе даць агульную інструкцыю.',
        'По словам Абрахама, Политическая секция уже отвечала таким корреспондентам без упоминания должности. Он предлагает разослать общую инструкцию.',
      ),
      pages: '2',
    },
    {
      date: '18.07.1923',
      label: t('Праект правіла', 'Проект правила'),
      from: [geneva, t('Сакратарыят Лігі', 'Секретариат Лиги')],
      to: [geneva, t('Прафесар Атоліка', 'Профессор Аттолико')],
      title: t('Ад аднаго ліста да агульнага правіла', 'От одного письма к общему правилу'),
      text: t(
        'Аўтар запіскі прафесару Атоліка спасылаецца на меркаванне Абрахама і прапануе дапоўніць правілы перапіскі. Паўтараць пасаду ў адказе варта толькі тады, калі паўнамоцтвы карэспандэнта не выклікаюць абгрунтаваных сумневаў.',
        'Автор записки профессору Аттолико ссылается на мнение Абрахама и предлагает дополнить правила переписки. Повторять должность в ответе стоит лишь тогда, когда полномочия корреспондента не вызывают обоснованных сомнений.',
      ),
      note: t(
        'Унізе аркуша ад рукі дапісаныя нумар цыркуляра 302 і спасылка на справу 40/13669/13669 X. У каталогу ААН яе можна знайсці па нумары 13669.',
        'Внизу листа от руки вписаны номер циркуляра 302 и ссылка на дело 40/13669/13669 X. В каталоге ООН его можно найти по номеру 13669.',
      ),
      pages: '3',
    },
    {
      date: '20–21.07.1923',
      label: t('Цыркуляр № 302', 'Циркуляр № 302'),
      from: [geneva, t('Б. Атоліка', 'Б. Аттолико')],
      to: [geneva, t('Супрацоўнікі Лігі', 'Сотрудники Лиги')],
      title: t('Інструкцыю разаслалі супрацоўнікам', 'Инструкцию разослали сотрудникам'),
      text: t(
        'Пад запіскай Б. Атоліка стаіць дата 20 ліпеня. На самім цыркуляры № 302 справа ўверсе — 21 ліпеня. У тэкст увайшло прапанаванае правіла пра тое, калі ў адказе можна паўтарыць названую аўтарам пасаду.',
        'Под запиской Б. Аттолико стоит дата 20 июля. На самом циркуляре № 302 вверху справа — 21 июля. В текст вошло предложенное правило о том, когда в ответе можно повторить указанную автором должность.',
      ),
      note: t(
        'Цыркуляр датычыць агульнай практыкі перапіскі. БНР у ім не згадваецца. Сувязь з беларускім зваротам прасочваецца па дзвюх папярэдніх запісках.',
        'Циркуляр касается общей практики переписки. БНР в нём не упоминается. Связь с белорусским обращением прослеживается по двум предыдущим запискам.',
      ),
      pages: '4',
    },
    {
      date: '05–09.03.1927',
      label: t('Ліст Крачэўскага', 'Письмо Кречевского'),
      from: ['Прага', t('Пётра Крачэўскі', 'Пётр Кречевский')],
      to: [geneva, t('Сакратарыят Лігі', 'Секретариат Лиги')],
      title: t('Праз чатыры гады ў адказе засталося прозвішча', 'Через четыре года в ответе осталась фамилия'),
      text: t(
        '5 сакавіка старшыня Рады БНР Пётра Крачэўскі піша пра рэпрэсіі і заклікае стварыць незалежную рэспубліку ў Заходняй Беларусі. 7 сакавіка супрацоўнік Лігі прапануе адказаць у трэцяй асобе без згадкі пасады. Менавіта так 9 сакавіка Сакратарыят пацвердзіў атрыманне звароту.',
        '5 марта председатель Рады БНР Пётр Кречевский пишет о репрессиях и призывает создать независимую республику в Западной Беларуси. 7 марта сотрудник Лиги предлагает ответить в третьем лице без упоминания должности. Именно так 9 марта Секретариат подтвердил получение обращения.',
      ),
      note: t(
        'Варта супаставіць подпіс на с. 5, запіску на с. 3 і адказ на с. 2. Такая практыка адпавядае цыркуляру 1923 года. Прамой спасылкі на яго ў запісцы няма.',
        'Можно сопоставить подпись на с. 5, записку на с. 3 и ответ на с. 2. Такая практика согласуется с циркуляром 1923 года. Прямой ссылки на него в записке нет.',
      ),
      pages: '4–5, 3, 2',
    },
  ]
}

type Step = ReturnType<typeof chronology>[number]

function route(step: Step, reply: boolean) {
  const place = ([city, office]: string[]) => `<div><strong>${city}</strong><span>${office}</span></div>`
  return `<figure class="gn-route">
    <figcaption>${reply ? t('Зварот і адказ', 'Обращение и ответ') : t('Шлях дакумента', 'Путь документа')} <b>${step.date}</b></figcaption>
    <svg viewBox="0 0 360 96" role="img" aria-label="${esc(step.from.join(', ') + (reply ? ' ↔ ' : ' → ') + step.to.join(', '))}">
      <path d="M66 79 Q180 -28 294 79" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="4 5"/>
      <path d="m295 80 -15 -5 7 -3 2 -7Z" fill="currentColor"/>
      ${reply ? '<path d="M288 86H72m8 -5 -8 5 8 5" fill="none" stroke="currentColor" stroke-width="1.6"/>' : ''}
      <g fill="#1b3438" stroke="currentColor" stroke-width="2">
        <circle cx="54" cy="85" r="9"/><circle cx="306" cy="85" r="9"/>
        <rect x="155" y="12" width="50" height="32" rx="1"/>
        <path d="m156 13 24 18 24 -18m-48 30 17 -17m31 17 -17 -17"/>
      </g>
      <g fill="currentColor"><circle cx="54" cy="85" r="3.5"/><circle cx="306" cy="85" r="3.5"/></g>
    </svg>
    <div class="gn-places">${place(step.from)}${place(step.to)}</div>
  </figure>`
}

function detail(step: Step, index: number) {
  const compare = index === 6
  const reference = (url: string, label: string) =>
    `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`
  return `<article class="gn-detail">
    <div>
      <p class="eyebrow">${step.date}</p>
      <h2>${step.title}</h2>
      <p>${step.text}</p>
      <p class="gn-note">${step.note}</p>
    </div>
    <aside>
      ${route(step, compare)}
      <div class="gn-refs">
        <strong>${t('Архіў ААН у Жэневе', 'Архив ООН в Женеве')}</strong>
        ${reference(compare ? petitions : hague, `R586/11/${compare ? '57851' : '29545'}/9659 · PDF, с. ${step.pages}`)}
        ${index === 4 || index === 5 ? reference(rules, 'R1588/40/13669/13669 · C.L. 302') : ''}
      </div>
    </aside>
  </article>`
}

export function renderGeneva(view: HTMLElement, params: URLSearchParams) {
  const steps = chronology()
  const requested = params.get('step') || ''
  let index = /^[1-7]$/.test(requested) ? Number(requested) - 1 : 0
  view.innerHTML = `<section class="gn-story">
    <header>
      <p class="eyebrow"><span class="rule"></span>${t('Дыпламатыя БНР', 'Дипломатия БНР')} · 1923–1927</p>
      <h1>${t('Чаму з адказу знікла пасада?', 'Почему из ответа исчезла должность?')}</h1>
      <p>${t(
        'У ліпені 1923 года старшыня Рады БНР напісаў у Гаагу пра суд у Беластоку. У Жэневе гэты ліст выклікаў спрэчку пра тое, як звяртацца да аўтара, каб звычайнае пацвярджэнне не палічылі прызнаннем яго паўнамоцтваў.',
        'В июле 1923 года председатель Рады БНР написал в Гаагу о суде в Белостоке. В Женеве письмо вызвало спор о том, как обратиться к автору, чтобы простое подтверждение не приняли за признание его полномочий.',
      )}</p>
    </header>
    <nav class="gn-steps" aria-label="${t('Храналогія перапіскі', 'Хронология переписки')}">
      ${steps.map((s, i) => `<button type="button" data-gn-step="${i + 1}" aria-controls="gn-current" aria-label="${i + 1}. ${s.date} · ${s.label}">
        <b>${i + 1}</b><span>${s.label}</span><small>${s.date}</small></button>`).join('')}
    </nav>
    <div id="gn-current" aria-live="polite" aria-atomic="true"></div>
    <div class="gn-controls">
      <button type="button" data-gn-prev>← Назад</button>
      <span></span><button type="button" data-gn-next></button>
    </div>
    ${unScans('R586/11/29545/9659', 'R1588/40/13669/13669', 'R586/11/57851/9659')}
    <footer>
      <a href="#league?id=hague">${t('Зварот у Гаагу', 'Обращение в Гаагу')} · 1923 →</a>
      <a href="#league?id=krechevsky-1927">${t('Ліст Пятра Крачэўскага', 'Письмо Петра Кречевского')} · 1927 →</a>
      <a href="#zacharka-1928">${t('Захарка і форма A', 'Захарка и форма A')} · 1928 →</a>
    </footer>
    <div class="printOnly">${steps.map((s, i) => `<article>
      <h2>${s.date} · ${s.title}</h2>
      <p>${s.from.join(', ')} ${i === 6 ? '↔' : '→'} ${s.to.join(', ')}</p>
      <p>${s.text}</p><p>${s.note}</p>
      <p>R586/11/${i === 6 ? '57851' : '29545'}/9659 · PDF, с. ${s.pages}</p>
    </article>`).join('')}</div>
  </section>`
  const buttons = [...view.querySelectorAll<HTMLButtonElement>('[data-gn-step]')]
  const prev = view.querySelector<HTMLButtonElement>('[data-gn-prev]')!
  const next = view.querySelector<HTMLButtonElement>('[data-gn-next]')!
  const current = view.querySelector<HTMLElement>('#gn-current')!

  function show(n: number, update = true) {
    index = n
    buttons.forEach((button, i) => {
      if (i === index) button.setAttribute('aria-current', 'step')
      else button.removeAttribute('aria-current')
    })
    current.innerHTML = detail(steps[index], index)
    prev.disabled = index === 0
    next.textContent = index === steps.length - 1 ? t('Да пачатку ↺', 'К началу ↺') : t('Далей →', 'Дальше →')
    view.querySelector('.gn-controls span')!.textContent = `${index + 1} ${t('з', 'из')} ${steps.length}`
    if (!update) return
    const hash = '#geneva-1923?step=' + (index + 1)
    history.replaceState(null, '', hash)
    document.querySelector('#proposal')?.setAttribute('href', '#contribute?ref=' + encodeURIComponent(hash.slice(1)))
    const nav = view.querySelector<HTMLElement>('.gn-steps')!
    if (nav.getBoundingClientRect().top < 80) nav.scrollIntoView({ block: 'start' })
  }
  buttons.forEach((button, i) => {
    button.onclick = () => show(i)
    button.onkeydown = (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      show((i + (event.key === 'ArrowLeft' ? -1 : 1) + steps.length) % steps.length)
      buttons[index].focus({ preventScroll: true })
    }
  })
  prev.onclick = () => show(Math.max(0, index - 1))
  next.onclick = () => show((index + 1) % steps.length)
  show(index, false)
}

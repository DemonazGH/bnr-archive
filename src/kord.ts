import { base, esc, t } from './archive'
import { credits } from './na-chuzhyne'
import { openViewer } from './scan-viewer'
import './kord.css'

export function mountKord(view: HTMLElement) {
  const root = view.querySelector<HTMLElement>('#kord')!
  const src = (file: string) => base + 'photos/kord/' + file + '.webp'
  const archive = (file: string, width: number, height: number, leaf: string, frame: number,
    title: string, caption: string, box: string) => {
    const postcard = file === 'postcard'
    const ref = postcard ? '582/1/45' : '582/2/40'
    const url = 'https://eais.archyvai.lt/repo-ext/view/' + (postcard ? '313419638' : '313460552')
    const number = `LCVA ${ref} · ${t('арк.', 'л.')} ${leaf}`
    const credit = `<a href="${url}" target="_blank" rel="noopener">Lietuvos centrinis valstybės archyvas ↗</a> · кадр ${frame}`
    return { src: src(file), width, height, number, title, caption, credit, box }
  }
  const docs = [
    archive('receipt',1119,719,'122',178,t('Аўтограф','Автограф'),
      t('Распіска № 11 ад 13 снежня 1919 года. Ініцыял у другім радку, подпіс унізе справа.',
        'Расписка № 11 от 13 декабря 1919 года. Инициал во второй строке, подпись внизу справа.'), '780 406 339 160'),
    archive('cards',1246,893,'120',176,t('Рахунак № 9','Счёт № 9'),
      t('Друкарня Lindbergs Tryckeri Aktiebolag. Візітоўкі для Gustav Korde, 4 снежня 1919 года.',
        'Типография Lindbergs Tryckeri Aktiebolag. Визитки для Gustav Korde, 4 декабря 1919 года.'), '405 187 449 212'),
    archive('ledger',613,745,'142',192,t('Выдаткі','Расходы'),
      t('Ведамасць Душэўскага. Візітоўкі для Корда ў радку № 9, сутачныя ў радках № 11 і 14.',
        'Ведомость Душевского. Визитки для Корда в строке № 9, суточные в строках № 11 и 14.'), '30 319 215 101'),
    archive('postcard',1642,1128,t('1b, адварот','1b, оборот'),8,t('Паштоўка','Открытка'),
      t('Гельсінгфорс, 8 снежня 1919 года. Подпіс Корда пад фіялетавым подпісам Оскара Каласа.',
        'Гельсингфорс, 8 декабря 1919 года. Подпись Корда под фиолетовой подписью Оскара Калласа.'), '75 398 657 310'),
    archive('adjutant',1567,1163,'125',181,t('Распіска № 14','Расписка № 14'),
      t('Ад’ютант надзвычайнага прадстаўніка. Сутачныя за 13–19 снежня 1919 года.',
        'Адъютант чрезвычайного представителя. Суточные за 13–19 декабря 1919 года.'), '166 585 1370 647'),
  ]
  const group = {
    src: src('group'), width: 866, height: 623, credit: credits(8),
    number: '«На чужыне» · 1920',
    caption: t('Клаўдзій Дуж-Душэўскі, капітан Корд і асабісты сакратар М. Ляховіч.',
      'Клавдий Дуж-Душевский, капитан Корд и личный секретарь М. Ляхович.'),
  }
  root.innerHTML = `<figure class="nc-portrait nc-wide">
    <button type="button" aria-label="${t('Павялічыць здымак','Увеличить фотографию')}">
      <img width="866" height="623" src="${group.src}" alt="${group.caption}">
    </button>
    <figcaption>${group.caption} ${t(
      'У подпісе да здымка парадак асоб не пазначаны. Верагодна, Корд — мужчына ў форме справа.',
      'В подписи к снимку порядок лиц не указан. Вероятно, Корд — мужчина в форме справа.')}
      ${group.credit}</figcaption></figure>
    <div class="kord-docs">${docs.map(d => `<button type="button" aria-haspopup="dialog">
      <svg viewBox="${d.box}" aria-hidden="true"><image href="${d.src}" width="${d.width}" height="${d.height}"/></svg>
      <strong>${esc(d.title)} ↗</strong><small>${esc(d.number)}</small></button>`).join('')}</div>
    <p class="nc-credit">${t('Адкрый фрагмент, каб прачытаць увесь аркуш.', 'Открой фрагмент, чтобы прочитать весь лист.')}
    Lietuvos centrinis valstybės archyvas · <a href="https://eais.archyvai.lt/repo-ext/view/313460552">582/2/40</a> ·
    <a href="https://eais.archyvai.lt/repo-ext/view/313419638">582/1/45</a></p>`
  root.querySelectorAll('button').forEach((button, i) => {
    button.onclick = () => openViewer([group, ...docs], i)
  })
}

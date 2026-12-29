import { esc, t } from './archive'

// Keep the map and timeline on the same passage, even for cities that share a story.
const stories: Record<string, [href: string, be: string, ru: string]> = {
  E025: ['#galewski', 'Місія і друкарня Галеўскага', 'Миссия и типография Галевского'],
  E070: ['#galewski', 'Хто друкаваў пашпарты БНР', 'Кто печатал паспорта БНР'],
  E037: ['#baltic-1919?step=helsinki', 'Што пісаў Душэўскі пра прызнанне БНР', 'Что писал Душевский о признании БНР'],
  E131: ['#odesa-1919', 'Консульства БНР у Адэсе', 'Консульство БНР в Одессе'],
  E132: ['#odesa-1919?stop=odesa', 'Шлях Сцяпана Некрашэвіча', 'Путь Степана Некрашевича'],
  E130: ['#prague-1919?city=prague', 'Прадстаўніцтва ў Празе', 'Представительство в Праге'],
  E044: ['#prague-1919?city=warsaw', 'Ліст з Варшавы ў Прагу', 'Письмо из Варшавы в Прагу'],
  E133: ['#lurie', 'Ісак Лур’е і беларускі лён', 'Исак Лурье и белорусский лён'],
  E129: ['#ladnov-1920', 'Вячэра ў Dumont', 'Ужин в Dumont'],
  E060: ['#geneva-1920?step=6', 'Паўтары гадзіны ў Лізе Нацый. Жэнева, 1920', 'Полтора часа в Лиге Наций. Женева, 1920'],
  E134: ['#geneva-1923?step=1', 'З Гаагі ў Жэневу. Пратэст Рады', 'Из Гааги в Женеву. Протест Рады'],
  E135: ['#geneva-1923?step=2', 'З Гаагі ў Жэневу. Адказ Палаты', 'Из Гааги в Женеву. Ответ Палаты'],
  E128: ['#zacharka-1928', 'Захарка і ліст у Лугана', 'Захарка и письмо в Лугано'],
  E127: ['#zacharka-1932', 'Мемарандум Захаркі і яго карта', 'Меморандум Захарки и его карта'],
}

export function eventStory(id: string, map = false) {
  const story = stories[id]
  if (!story) return ''
  const [href, be, ru] = story
  const heading = map ? `<span>${t('Чытаць артыкул', 'Читать статью')}</span>` : ''
  return `<a class="${map ? 'bm-story' : 'textlink'}" href="${esc(href)}">${heading}${esc(t(be, ru))} →</a>`
}

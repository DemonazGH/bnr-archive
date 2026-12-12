import { t } from './archive'

// Keep the full descriptions, scans and geography in the collection's lazy chunk.
// Each backlink identifies a specific record, including officials who signed a passport.
type Passport = {
  id: string
  holder: [string, string]
  number?: string
  keywords: string
  links: string[]
}

export const passportIndex: Passport[] = [
  {
    id: 'libin',
    holder: ['Куіна Лібіна', 'Куина Либина'],
    number: '734/540',
    keywords:
      'Kuina Libin Куіны Лібінай Куины Либиной Берлін Берлин Berlin Данцыг Данциг 1923 Бароўскі Боровский',
    links: ['P025', 'S56'],
  },
  {
    id: 'anton',
    holder: ['Антон Чарапук', 'Антон Чарапук'],
    keywords: 'Антон Черепук Антона Чарапука Anton Czarapuk Рэвель Ревель Revel Reval Талін Таллин 1920',
    links: [],
  },
  {
    id: 'klara',
    holder: ['Клара Заяц', 'Клара Заяц'],
    number: '1009',
    keywords: 'Клары Заяц Зайца Klara Zajac Clara Берлін Берлин Berlin 1920',
    links: [],
  },
  {
    id: 'leonard',
    holder: ['Леанард Заяц', 'Леонард Заяц'],
    keywords:
      'Леанарда Леонарда Лявон Зайца Leanard Leonard Lavon Zajac Мінск Минск 1920 дыпламатычны дипломатический',
    links: ['P012'],
  },
  {
    id: 'bialik',
    holder: ['Хаім Нахман Бялік і яго жонка', 'Хаим Нахман Бялик и его жена'],
    number: '61',
    keywords:
      'Хаіма Бяліка Хаима Бялика Chaim Haim Hayim Nachman Nahman Bialik Маня Menia Manya Канстанцінопаль Константинополь Стамбул 1921 Ермачэнка Ермаченко',
    links: ['P023', 'S124', 'E071'],
  },
  {
    id: 'janka',
    holder: ['Янка Чарапук', 'Янка Черепук'],
    keywords: 'Янка Чарапук-Змагар Черепук-Змагар Янкі Чарапука Янки Черепука Janka Yanka Czarapuk 1920',
    links: ['P030'],
  },
  {
    id: 'halavinski',
    holder: ['Аляксандр Галавінскі', 'Александр Головинский'],
    keywords:
      'Аляксандра Галавінскага Александра Головинского Aliaksandr Halavinski Гродна Гродно Hrodna 1919 дыпламатычны дипломатический',
    links: ['S134'],
  },
]

export const passportRoute = (p: Passport) => 'passports?id=' + p.id
export const passportTitle = (p: Passport) => t(...p.holder) + (p.number ? ' · № ' + p.number : '')

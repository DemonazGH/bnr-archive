import { lang, t, type Language } from './archive'

// Keep the full descriptions, scans and geography in the collection's lazy chunk.
// Each backlink identifies a specific record, including officials who signed a passport.
type Passport = {
  id: string
  holder: [string, string]
  number?: string
  probableNumber?: string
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
    id: 'luckevic',
    number: '43',
    holder: ['Антон Луцкевіч', 'Антон Луцкевич'],
    keywords:
      'Антона Луцкевіча Луцкевича Anton Luckievič Łuckiewicz Antoine Loutzkievitch Lutzkiewitsch Горадня Гродна Гродно Grodno 1919 Смоліч Смолич Берлін Берлин Прага Масарык Масарик Шандау Парыж Париж Делль Варшава Вільня Вильно маршрут LCVA 582/2/87 дыпламатычны дипломатический',
    links: ['P004', 'P009', 'S144', 'E027'],
  },
  {
    id: 'anton',
    number: '721',
    holder: ['Антон Чарапук', 'Антон Чарапук'],
    keywords: 'Антон Черепук Чэрэпук Tcherepuk Антона Чарапука Anton Czarapuk Рэвель Ревель Revel Reval Талін Таллин 1920',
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
    number: '516',
    holder: ['Янка Чарапук', 'Янка Черепук'],
    keywords: 'Янка Чарапук-Змагар Черепук-Змагар Янкі Чарапука Янки Черепука Janka Yanka Czarapuk 1920 1922 Ян Чэрэпук Коўна Ковно Каўнас Каунас Kovno',
    links: ['P030'],
  },
  {
    id: 'halavinski',
    number: '81',
    holder: ['Аляксандр Галавінскі', 'Александр Головинский'],
    keywords:
      'Аляксандра Галавінскага Александра Головинского Aliaksandr Halavinski Гродна Гродно Hrodna 1919 дыпламатычны дипломатический',
    links: ['S134'],
  },
  {
    id: 'halavinskaja',
    holder: ['Ганна Галавінская', 'Анна Головинская'],
    number: '508',
    keywords:
      'Ганны Галавінскай Анны Головинской Головінская Ганна Головинская Hanna Halavinskaja Anna Golovinskaya Магілёўшчына Могилёвщина 1891 1921 1924 1924-01-11 падаўжэнне продление LCVA 582/2/35 тып пашпарта не ўстаноўлены тип паспорта не установлен',
    links: ['S151'],
  },
  {
    id: 'tankel',
    holder: ['Сімон Танкель', 'Симон Танкель'],
    number: '220',
    keywords:
      'Сімона Танкеля Симона Танкеля Семён Семен Simon Tankel Semen Tankiel Semena Tankela Рыга Рига Riga Верманскі Верманский 1920 LVVA 2574/2/3',
    links: ['S240'],
  },
  {
    id: 'bogorad',
    holder: ['Хоне Багарад', 'Хоне Богорад'],
    keywords:
      'Хонэ Багарада Богорада Богорадъ Hone Bogorad Hone Bogorod Bogorods Bogorode Рыга Рига Riga 1892 1920 LVVA 2574/2/3',
    links: ['S240'],
  },
  {
    id: 'mamonka',
    holder: ['Язэп Мамонька', 'Иосиф Мамонько'],
    number: '102',
    keywords:
      'Язэп Мамонько Язеп Мамонка Язэпа Мамонькі Иосиф Мамонька Осип Мамонько Мамоньки Jazep Mamońka Józef Mamońko Mamonka Mamonko Juozas 1920 Езавітаў Езовитов LCVA 582/2/54 LVVA 2574/2/3 Мажэйкі Можейки дыпламатычны дипломатический Прага Praha Коўна Ковно Kaunas 1922 383/8/847',
    links: ['P055', 'S166', 'S241', 'S246'],
  },
  {
    id: 'mamonka-aleksandra',
    holder: ['Аляксандра Мамонька', 'Александра Мамонько'],
    probableNumber: '10/168',
    keywords:
      'Александра Мамонька Аляксандра Мамонка Александры Мамоньки Аляксандры Мамонькі Aleksandra Mamonko’ienė Mamonkienė Mamonka Mamonko Mamońko Прага Praha Коўна Ковно Каўнас Каунас Kaunas 1922 LCVA 383/8/847 10./168.',
    links: ['S246'],
  },
  {
    id: 'valkovich',
    holder: ['Аляксандр Вальковіч', 'Александр Валькович'],
    probableNumber: '725',
    keywords:
      'Валкович Валковіч Вальковіча Аляксандра Вальковича Александр Иванович Aleksander Walkowicz Valkovich Коўна Ковно Kaunas Kovno Літва Литва 1923 1923-01-13 LCVA 582/2/35',
    links: ['P057', 'S167'],
  },
  {
    id: 'valkovich-aleksandra',
    holder: ['Аляксандра Вальковіч', 'Александра Валькович'],
    probableNumber: '726',
    keywords:
      'Валкович Валковіч Аляксандры Александры Aleksandra Walkowicz Alexandra Valkovich Коўна Ковно Kaunas Kovno Літва Литва 1923 1923-01-13 LCVA 582/2/35',
    links: ['S167'],
  },
  {
    id: 'achramovic',
    holder: ['Васіль Ахрамовіч', 'Василий Ахрамович'],
    number: '126',
    keywords: 'Васіля Василия Ахрамовіча Ахрамовича Wasil Achramowitsch Берлін Берлин Berlin 1920',
    links: [],
  },
  {
    id: 'bernstein',
    holder: ['Самуэл Бэрнштэйн', 'Самуэль Бернштейн'],
    number: '428/234',
    keywords: 'Samuel Bernstein Самуіл Бернштэйн Самуил Берлін Берлин Berlin 1923 Мінск Минск Minsk',
    links: [],
  },
  {
    id: 'kreceuskaja',
    holder: ['Марыя Крэчэўская', 'Мария Кречевская'],
    number: '9/167',
    keywords: 'Марыі Крачэўская Кречевской Marie Коўна Ковно Каўнас Каунас Kowno 1922 Ластоўскі Ластовский',
    links: ['P006'],
  },
  {
    id: 'duseuski-19',
    holder: ['Клаўдзій Дуж-Душэўскі', 'Клавдий Дуж-Душевский'],
    number: '19',
    keywords: 'Кляўдуш Клаўдус Душэўскі Дуж-Душевского Duž-Dušeŭski Duz-Duszewski 1919 Луцкевіч Луцкевич',
    links: ['P017'],
  },
  {
    id: 'duseuski-474',
    holder: ['Клаўдзій Дуж-Душэўскі', 'Клавдий Дуж-Душевский'],
    number: '474',
    keywords: 'Кляўдуш Клаўдус Душэўскі Дуж-Душевского Duž-Dušeŭski Duz-Duszewski Рыга Рига Riga 1920',
    links: ['P017'],
  },
  {
    id: 'jakubiecki',
    holder: ['Андрэй Якубецкі', 'Андрей Якубецкий'],
    number: '52',
    keywords:
      'Андрэя Якубецкага Андрея Якубецкого Andrzej Jakubiecki Andrei Yakubetski Вільня Вильня Вільнюс Вильнюс Vilnius 1919 кур’ер курьер Гродзеншчына Гродненщина Берлін Берлин Berlin пратакол протокол Рада народных міністраў Коўна Ковно Kaunas Кашадары Кошедары Kaišiadorys Трокі Троки Тракай Trakai Варшава Warszawa прапіска регистрация маршрут LCVA 582/2/46 дыпламатычны дипломатический',
    links: ['P037', 'S141'],
  },
  {
    id: 'lastouski',
    number: '101',
    holder: ['Вацлаў Ластоўскі', 'Вацлав Ластовский'],
    keywords:
      'Вацлава Ластоўскага Ластовского Wacław Łastowski Vaclau Lastouski Venceslas Lastovsky Venceslav Lastovski Wenzeslaus Lastowski Власт Мінск Минск Менск Minsk 1919 1920 1921 Крэчэўскі Кречевский Захарка Захарко падаўжэнне продление Коўна Ковно Каўнас Каунас Kaunas Рыга Рига Riga Мажэйкі Мажейки Mažeikiai Прага Эйткунен Эйдткунен Вірбаліс Вирбалис Virbalis Мюнхен München Ліндаў Линдау Lindau Романсхорн Romanshorn Жэнева Женева Genève Genf Пілаў Пиллау Pillau Ліга Нацый Лига Наций маршрут LCVA 582/1/45 дыпламатычны дипломатический',
    links: ['P006', 'P007', 'P010', 'S142', 'E060'],
  },
  {
    id: 'lastouskaja',
    holder: ['Станіслава Кісель-Ластоўская', 'Станислава Кисель-Ластовская'],
    keywords:
      'Станіслава Ластоўская Станислава Ластовская Кісель-Корф Кисель-Корф Кісель-Корфф Корфф Ластоўская-Кісель Ластовская-Кисель Stase Kisiel Stasė Lastauskienė Stanislava Lastouskaja 1923 LCVA 582/1/49 582/1/43 582/2/35 дыпламатычны дипломатический',
    links: ['P064', 'S145', 'S149'],
  },
  {
    id: 'vasilkouski',
    holder: ['Алег Васількоўскі', 'Олег Васильковский'],
    number: '302',
    keywords: 'Алега Васількоўскага Олега Васильковского Карчак-Крыніца-Васількоўскі Корчак-Крыница-Васильковский Oleg Vasilkovsky Aleh Vasilkouski 1920',
    links: ['P053', 'S143', 'E051'],
  },
]

export const passportRoute = (p: Passport) => 'passports?id=' + p.id

// A passport mentioned alongside the holder's own, without an established issuer.
// Neither reading belongs to the holder or to the Kovno register entries.
export const passportComparison = {
  numbers: ['292', '212'],
  route: 'passports?id=mamonka&compare=valkovich',
  title: ['Вальковіч · № 292 ці № 212?', 'Валкович · № 292 или № 212?'],
  keywords: 'Валкович Валькович Вальковіч Валковіч Вальковіча Валковича Wolkowitz Volkovitz Valkovich 292/212 1920',
} as const

// The register identifies the entry. Only a separate reference confirms the passport number.
export function numberLabel(p: Pick<Passport, 'number' | 'probableNumber'>, language: Language = lang) {
  if (p.number) return '№ ' + p.number
  if (p.probableNumber) return (language === 'be' ? 'Верагодны № ' : 'Вероятный № ') + p.probableNumber
  return ''
}

export const passportTitle = (p: Passport) => [t(...p.holder), numberLabel(p)].filter(Boolean).join(' · ')

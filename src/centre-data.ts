// A row is an attestation of an office, not a row in a membership register.
// Preserve the spelling from the printed source alongside the display label.
type Pair = [string, string]
export const names = {
  duz: ['К. Дуж-Душэўскі', 'К. Дуж-Душевский'],
  barys: ['Васіль Барысовіч', 'Василий Борисович'],
  sirotka: ['І. Сіротка', 'И. Сиротка'],
  jas: ['Я. Ясінскі', 'Я. Ясинский'],
  karn: ['Э. Карняк', 'Э. Корняк'],
  ti: ['Т. Іваноўскі', 'Т. Ивановский'],
  vi: ['В. Іваноўскі', 'В. Ивановский'],
  sp33: ['М. Спірыдовічава', 'М. Спиридовичева'],
  sp38: ['М. Спірыдовіч', 'М. Спиридович'],
  adam: ['Адам Станкевіч', 'Адам Станкевич'],
  adolf: ['Адольф Клімовіч', 'Адольф Климович'],
  janka: ['Янка Шутовіч', 'Янка Шутович'],
  anton: ['Антон Матач', 'Антон Матач'],
  jozef: ['Józef Jasiński', 'Józef Jasiński'],
  gly: ['С. Глыкоўскі', 'С. Глыковский'],
  korol: ['С. Кароль', 'С. Король'],
} satisfies Record<string, Pair>

export const offices = {
  chair: ['Старшыня', 'Председатель'],
  acting: ['В. а. старшыні', 'И. о. председателя'],
  sec: ['Сакратар', 'Секретарь'],
  cash: ['Скарбнік', 'Казначей'],
  board: ['Член праўлення', 'Член правления'],
  candidate: ['Кандыдат у праўленне', 'Кандидат в правление'],
  audit: ['Рэвізійная камісія', 'Ревизионная комиссия'],
} satisfies Record<string, Pair>

export type Person = keyof typeof names
export type Post = keyof typeof offices
export type Entry = [person: Person, office: Post, printed: string]
export type Ref = [title: string, url: string]

const newspaper = 'https://files.knihi.com/Knihi/Pieryjodyka/mab.lt/Dauniejsyja/Vilnia/Krynica_tydniowaja_katalickaja_hazeta_Wilnia%2C_1919-1925.pdf.zip/163877-'
const press = (year: number, issue: number, page: number): Ref =>
  [`Krynica · ${year} · № ${issue} · с. ${page}`, `${newspaper}${year}-${issue}.pdf#page=${page}`]
const book = (page: number, notes: string): Ref => [
  `T. Błaszczak · с. ${page} · № ${notes}`, `https://pdf.kamunikat.org/download.php?item=48070-1.pdf#page=${page}`,
]
const archive = (label: string, id: number): Ref => [label, 'https://eais.archyvai.lt/repo-ext/view/' + id]

export const refs = {
  centre: archive('LCVA · F. 1091', 247222),
  kaunas: ['Беларуская Крыніца · 1933 · № 22 · с. 2', 'https://elibrary.mab.lt/items/d5cf1b75-c0f3-4112-8b40-33100518b4a7'],
  ballot: ['Беларускі Асяродак · 1933 · № 1 · с. 6', 'https://elibrary.mab.lt/server/api/core/bitstreams/a7547173-834f-4cb6-ac00-ac87bfdc6993/content#page=6'],
  kalosse: ['Калосьсе · 1938 · № 3 (16) · с. 191', 'https://www.jbc.bj.uj.edu.pl/Content/1024974/NDIGCZAS104072_1938_003.pdf?handler=pdf#page=63'],
  stats: book(289, '1239'),
  change: book(321, '1355–1356'),
  juneNote: book(323, '1368'),
  index: ['T. Błaszczak · с. 358 · Borysowicz Wasyl', 'https://pdf.kamunikat.org/download.php?item=48070-1.pdf#page=358'],
  election: press(1939, 7, 1),
  aims: press(1939, 11, 2),
  admission: press(1939, 11, 3),
  statute: press(1939, 11, 4),
  form: press(1939, 11, 6),
  wishes: press(1939, 12, 5),
  train: press(1940, 1, 2),
  count: press(1940, 11, 1),
  register: press(1940, 28, 3),
  memo: press(1940, 46, 3),
  june: press(1940, 52, 3),
  books: press(1940, 53, 1),
  file1: archive('1091/1/1', 437762811),
  list1: archive('1091/1 · PDF 4', 330990),
  list2: archive('1367/1 · PDF 197', 320999),
  file3: archive('401/2/385', 410578524),
  list3: archive('401/2 · PDF 25', 332034),
  file6: archive('LCVA · 1091/1/6', 437762773),
} satisfies Record<string, Ref>

export type Term = {
  year: number
  caption: Pair
  source: Ref
  entries: Entry[]
}

export const terms: Term[] = [
  {
    year: 1933, caption: ['Друк у снежні', 'Публикация в декабре'], source: refs.ballot,
    entries: [
      ['duz', 'chair', 'К. Душэўскі-Дуж'],
      ['barys', 'sec', 'В. Барысовіч'],
      ['sirotka', 'cash', 'І. Сіротка'],
      ['jas', 'candidate', 'Я. Ясінскі'],
      ['karn', 'candidate', 'Э. Карняк'],
      ['ti', 'audit', 'Т. Іваноўскі'],
      ['vi', 'audit', 'В. Іваноўскі'],
      ['sp33', 'audit', 'М. Спірыдовічава'],
    ],
  },
  {
    year: 1938, caption: ['Выбары 1937-12-30', 'Выборы 1937-12-30'], source: refs.kalosse,
    entries: [
      ['duz', 'chair', 'К. Душэўскі'],
      ['barys', 'sec', 'В. Барысовіч'],
      ['sirotka', 'cash', 'І. Сіротка'],
      ['jas', 'board', 'Я. Ясінскі'],
      ['sp38', 'board', 'М. Спірыдовіч'],
    ],
  },
  {
    year: 1939, caption: ['Лістапад · паводле кнігі', 'Ноябрь · по книге'], source: refs.change,
    entries: [
      ['adam', 'chair', 'A. Stankiewicz'],
      ['adolf', 'sec', 'A. Klimowicz'],
      ['janka', 'cash', 'Janka Szutowicz'],
      ['barys', 'board', 'W. Borysowicz'],
      ['anton', 'board', 'A. Matacz'],
      ['jozef', 'candidate', 'Józef Jasiński'],
      ['sirotka', 'audit', 'I. Sirotka'],
      ['gly', 'audit', 'S. Głykowski'],
      ['korol', 'audit', 'S. Korol'],
    ],
  },
  {
    year: 1940, caption: ['Часова з 1940-06-26', 'Временно с 1940-06-26'], source: refs.june,
    entries: [
      ['adolf', 'acting', 'Ad. Klimovič'],
      ['anton', 'sec', 'Ant. Matač'],
      ['janka', 'cash', 'J. Šutovič'],
      ['barys', 'board', 'Vasil Barysevič'],
      ['adam', 'board', 'Adam Stankievič'],
    ],
  },
]

import { readFile } from 'node:fs/promises'
import * as pagefind from 'pagefind'

const read = async (file) => JSON.parse(await readFile('data/' + file + '.json', 'utf8'))
const [persons, events, sources, essays, passport, hymans, collection, commons] = await Promise.all(
  [
    'persons',
    'events',
    'sources',
    'essays',
    'passport',
    'hymans',
    'passport-collection',
    'passport-commons',
  ].map(read),
)
const { index, errors } = await pagefind.createIndex()
if (!index) throw Error(errors.join(', '))
const content = (x) =>
  typeof x === 'object' && x !== null ? Object.values(x).map(content).join(' ') : String(x || '')
async function add(hash, body) {
  const result = await index.addCustomRecord({
    url: '/#' + hash,
    content: content(body),
    language: 'be',
    meta: { hash },
  })
  if (result.errors.length) throw Error(result.errors.join(', '))
}
try {
  const cards = await read('visiting-cards')
  await add('rada-tickets', 'Білеты сяброў Рады БНР Билеты членов Рады БНР Білет сябра Рады БНР Билет члена Рады БНР Аўсей Трахімаў Трафімаў Овсей Трохимов Евсей Трофимов 1919-11-12 LCVA 582/2/38 1476')
  await add('rada-tickets?kind=template', 'Макет дэпутацкага білета Макет депутатского билета 1918 Рада БНР LCVA 582/2/36 00017 0172')
  await add('rada-tickets?person=P001', 'Пасведчанне Язэпа Варонкі Удостоверение Воронко Рада БНР Язэп Варонка Joseph Woronko Bescheinigung 1918-04-08 172 LCVA 582/2/36 00030 0203')
  await add('cards', 'LCVA 582/1/71 Візітоўкі БНР Візітныя карткі Визитки БНР Визитные карточки')
  for (const owner of cards.people) {
    const groups = cards.groups.filter(g => g.owner === owner.id)
    const backs = cards.backs.filter(b => groups.some(g => g.leaves.includes(b.leaf)))
    await add('cards?leaf=' + groups[0].leaves[0], [owner, groups, backs])
  }
  await add('lurie', 'Ісак Лур’е Исак Лурье Исаак Лурье Генделиович Гендэліёвіч Lourié Lurie Езавітаў Езовитов Ластоўскі Ластовский Каган Жытлоўскі Житловский Капенгаген Копенгаген Коўна Ковно Данія Дания Børsen лён льна пресс-бюро прэс-бюро консульство гандлёвая палата торговая палата яўрэйства еврейство LCVA 582/2/54 582/1/58 582/2/58 P069')
  await add('mail-kaunas', await read('mail-kaunas'))
  await add('mail-riga', [await read('mail-riga'), 'Варшава Рыга Рига Коўна Ковно Каўнас Каунас Капенгаген Копенгаген Луцкевич Луцкевіч Ластоўскі Ластовский Лурье Лур’е Аўсянік Овсяник МЗС Даніі МИД Дании 1919 1920 1921'])
  await add('mail-1920', [await read('mail-1920'), 'Варшава Прага Берлин Берлін Рыга Рига Парыж Париж'])
  await add('prague-1919', [await read('prague-1919'), 'LCVA 582/2/30 Вершынін'])
  await add('ladnov-1920', [await read('ladnov-1920'), 'Archives privées 13'])
  await add('finland-1919', [await read('finland-1919'), 'XII 1042 Acton Donner'])
  await add('baltic-1919', [await read('baltic-1919'), 'LCVA 582/2/32 582/2/40'])
  await add('geneva-1921', await read('geneva-1921'))
  await add('luzino-1920', [await read('luzino-1920'), 'LCVA 582/2/54 Joseph Mamonko 100 000'])
  await add('odesa-1919', await read('odesa-1919'))
  await add('vilnia-1920', await read('vilnia-1920'))
  await add('grodno-schools', await read('grodno-schools'))
  await add('belvedere-1919', await read('belvedere-1919'))
  await add('telegram-1919', await read('telegram-1919'))
  await add('galewski', await read('galewski'))
  await add('rada-1919', ['Дзве Рады два ўрады Две Рады два правительства Раскол Найвышэйшая Высшая Народная Рада 1919 Луцкевіч Луцкевич Ластоўскі Ластовский',
    (await read('documents')).records.filter(r => ['supreme-1919','cabinet-1919'].includes(r.id))])
  await add('bulletin-1919', ['Бюлетэнь Бюллетень № 1 1919-12-13 1919-12-14 akc.1754 MBC 12954',
    (await read('documents')).records.find(r => r.id === 'bulletin-1919')])
  await add('centre-lithuania', [
    'Беларускі цэнтр у Літве. Ад Каўнаса да Вільні. Склад праўлення, выбары і рэгістрацыя сяброў.',
    'Белорусский центр в Литве. От Каунаса до Вильны. Состав правления, выборы и регистрация членов.',
    'Centr Biełaruskaha Ruchu ŭ Litvie Gudų veikimo centras Lietuvoje 1933 1938 1939 1940 LCVA 401/2/385 1367/1/1989 1091/1/1 1091/1/6',
    'Дуж-Душэўскі Барысовіч Сіротка Станкевіч Клімовіч Шутовіч Матач Дуж-Душевский Борисович Сиротка Станкевич Климович Шутович Матач',
  ])
  await add('prague-1931', await read('prague'))
  await add('geneva-1920', ['R586/11/9659/9659 R586/11/9682/9659 20/4/474', await read('geneva-1920')])
  await add('prometheus-1936', ['R3630/1/5028/2692/Jacket1 Прамэтэй Prométhée Prometeusz P052', await read('prometheus')])
  await add('hadleuski-1926', await read('hadleuski'))
  await add('memorial-1929', await read('memorial'))
  await add('vilna-1934', ['R3637/1/10502/10502/Jacket1 XXVI', await read('vilna')])
  await add('zacharka-1932', ['Мемарандум Захаркі Меморандум Захарки 1932 R1876/1A/39922/39922', await read('zacharka-passages')])
  for (const person of persons) await add('p-' + person.id, person)
  for (const event of events) await add('event-' + event.id, event)
  for (const [code, source] of Object.entries(sources)) await add('source-' + code, [code, source])
  for (const [key, doc] of Object.entries({ passport, hymans })) await add(key, doc)
  for (const { id, date, title, body, source, rates } of (await read('passport-issuance')).steps)
    await add('passport-issuance?id=' + id, [date, title, body, source, rates])
  for (const record of collection.records) {
    const hash = 'passports?id=' + record.id
    await add(hash, [
      record.name,
      record.number || record.probableNumber,
      record.summary,
      record.office,
      record.date,
      record.holding,
      record.places.map(({ label, detail, stop }) => [label, detail, stop?.date, stop?.evidence]),
    ])
    for (const [i, page] of (commons[record.id] ?? record.pages).entries()) {
      await add(hash + '&page=' + (i + 1), [record.name, page.title, page.transcript, page.description])
    }
  }
  for (const [key, en] of [
    ['resume', false],
    ['disp', true],
  ]) {
    const sections = (text) => text.split(en ? /^\d+\.\s+/m : /^### \d+\. /m).filter((x) => x.trim())
    const be = sections(essays[key + 'B'])
    for (const [i, ru] of sections(essays[key]).entries())
      await add((en ? 'issue-' : 'r-') + (i + 1), [be[i], ru])
  }
  const output = await index.writeFiles({ outputPath: 'dist/pagefind' })
  if (output.errors.length) throw Error(output.errors.join(', '))
  console.log('Pagefind · ' + output.outputPath)
} finally {
  await pagefind.close()
}

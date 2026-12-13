import records from '../data/events.json'
import profiles from '../data/persons.json'
import sources from '../data/sources.json'
import older from '../data/legacy.json'

export type Language = 'be' | 'ru'
export type DocumentRef = { label: string; url: string; note?: string[]; quoteBe?: string }
export const referenceTerms = (ref: DocumentRef) => [ref.label, ...(ref.note ?? []), ref.quoteBe]
export let lang: Language = 'be'
export function setLanguage(next: Language) {
  lang = next
}
export const t = (be: string, ru: string) => (lang === 'be' ? be : ru)
export const events = records
export const people = profiles
export const registry: Record<string, { t: string; l: string }> = sources
export const legacy: Record<string, Record<string, string>> = older
export type Person = (typeof profiles)[number]
export type Entry = (typeof records)[number]
export const personById = new Map(people.map((p) => [p.id, p]))
export const eventById = new Map(events.map((e) => [e.id, e]))
export const byYear = [...new Set(events.map((e) => e.y))].sort((a, b) => a - b)
export const name = (p: Person, l: Language = lang) =>
  (l === 'be' && p.фамилия_бел ? [p.имя_бел, p.фамилия_бел] : [p.имя_рус, p.фамилия_рус])
    .filter(Boolean)
    .join(' ')
export const field = (p: Person, key: string) => {
  const local = p.be as Partial<Record<string, string>>
  return String((lang === 'be' && local?.[key] != null ? local[key] : p[key as keyof Person]) ?? '')
}
export const esc = (x: unknown) =>
  String(x ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  )
export const normalize = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[’'ʼ]/g, '').trim()
export const excerpt = (s: string, len = 106) =>
  s.length > len ? s.slice(0, len).replace(/\s+\S*$/, '') + '…' : s
export const date = (e: Entry) => {
  const d = t(e.dB, e.d)
  return d + (/\b19\d\d\b/.test(d) ? '' : ' ' + e.y)
}
export const eventTitle = (e: Entry) => t(e.eB, e.e)
export const related = (pid: string) => events.filter((e) => e.mentions.some((m) => m.id === pid))
export const sourceCodes = (s: string) => Array.from(new Set(s.match(/\bS\d+[a-z]?\b/g) || []))
export const labels: Record<string, [string, string, string]> = {
  подтверждено: ['пацверджана', 'подтверждено', 'ok'],
  вероятно: ['верагодна', 'вероятно', 'may'],
  спорно: ['спрэчна', 'спорно', 'dis'],
  'не установлено': ['не ўстаноўлена', 'не установлено', 'unk'],
}
export const topics: Record<string, [string, string]> = {
  pol: ['Палітыка і Рада', 'Политика и Рада'],
  dip: ['Дыпламатыя', 'Дипломатия'],
  war: ['Вайна і войска', 'Война и армия'],
  emi: ['Эміграцыя', 'Эмиграция'],
  rep: ['Рэпрэсіі і гібель', 'Репрессии и гибель'],
}
export function badge(status: string) {
  const [be, ru, key] = labels[status] || labels['не установлено']
  return '<span class="b ' + key + '">' + t(be, ru) + '</span>'
}
export function sourceLink(code: string) {
  return registry[code] ? '<a href="#source-' + code + '" class="ref">' + code + '</a>' : esc(code)
}
const tags: Record<string, string> = {
  док: 'дак',
  сов: 'сав',
  эмигр: 'эміг',
  пол: 'пол',
  лит: 'літ',
  нем: 'ням',
  совр: 'суч',
  'справ.': 'давед.',
  справ: 'давед.',
  'пол/совр': 'пол/суч',
  'совр/пол': 'суч/пол',
}
const quoteRE = (s: string) => s.replace(/[.*+?^\x24{}()|[\]\\]/g, '\\$&')
// Exact occurrence labels are editorial metadata. Never infer identity from a surname stem.
export function inline(s: string, persons: Record<string, string> = {}) {
  const names = Object.keys(persons)
    .sort((a, b) => b.length - a.length)
    .map(quoteRE)
  const identity = names.length
    ? new RegExp('(?<![\\p{L}])(?:' + names.join('|') + ')(?![\\p{L}])', 'gu')
    : null
  function words(s: string) {
    if (!identity) return esc(s)
    let out = '',
      at = 0
    for (const hit of s.matchAll(identity)) {
      out +=
        esc(s.slice(at, hit.index)) +
        '<a class="pl" href="#p-' +
        esc(persons[hit[0]]) +
        '">' +
        esc(hit[0]) +
        '</a>'
      at = hit.index! + hit[0].length
    }
    return out + esc(s.slice(at))
  }
  function markup(x: string): string {
    if (x.startsWith('**')) return '<strong>' + inline(x.slice(2, -2), persons) + '</strong>'
    if (x.startsWith('*')) return '<em>' + inline(x.slice(1, -1), persons) + '</em>'
    if (x.startsWith('[')) {
      const parts = x
        .slice(1, -1)
        .split(';')
        .map((k) => k.trim())
      if (!parts.some((k) => Object.hasOwn(labels, k) || Object.hasOwn(tags, k) || /^S\d/.test(k)))
        return '[' + inline(x.slice(1, -1), persons) + ']'
      return (
        ' ' +
        parts
          .map((k) =>
            Object.hasOwn(labels, k)
              ? badge(k)
              : Object.hasOwn(tags, k)
                ? '<small class="mute">' + t(tags[k], k) + '</small>'
                : inline(k, persons),
          )
          .join(' ')
      )
    }
    if (x.startsWith('http')) {
      const url = x.replace(/[.,;]+$/, '')
      return (
        '<a class="pl" rel="noopener" target="_blank" href="' +
        esc(url) +
        '">' +
        esc(url) +
        '</a>' +
        esc(x.slice(url.length))
      )
    }
    return sourceLink(x)
  }
  const pattern = /\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\[\]\n]+\]|https?:\/\/[^\s<>]+|\bS\d+[a-z]?\b/g
  let result = '',
    at = 0
  for (const m of s.matchAll(pattern)) {
    result += words(s.slice(at, m.index)) + markup(m[0])
    at = m.index! + m[0].length
  }
  return result + words(s.slice(at))
}
export function prose(text: string, links: Record<string, string> = {}) {
  let list = false,
    out = ''
  for (const line of text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)) {
    if (line.startsWith('- ')) {
      if (!list) out += '<ul>'
      list = true
      out += '<li>' + inline(line.slice(2), links) + '</li>'
    } else {
      if (list) out += '</ul>'
      list = false
      out += line.startsWith('##')
        ? '<h3>' + inline(line.replace(/^#+ /, ''), links) + '</h3>'
        : '<p>' + inline(line, links) + '</p>'
    }
  }
  return out + (list ? '</ul>' : '')
}
export function row(e: Entry, full = false) {
  const text = inline(eventTitle(e), Object.fromEntries(e.mentions.map((m) => [m[lang], m.id])))
  return (
    '<article class="entry"><div class="date"><a href="#event-' +
    e.id +
    '">' +
    esc(date(e)) +
    '</a></div><div><div class="eventtext">' +
    text +
    '</div><div class="meta">' +
    inline(t(e.rB || e.r, e.r)) +
    ' <span>' +
    t(...topics[e.c]) +
    '</span></div><div class="meta">' +
    inline(e.s) +
    (sourceCodes(e.s).length
      ? ''
      : ' <span class="missing">' + t('Патрэбна крыніца', 'Требуется источник') + '</span>') +
    '</div></div>' +
    (full
      ? ''
      : '<a class="enter" aria-label="' +
        esc(t('Адкрыць падзею ', 'Открыть событие ') + date(e)) +
        '" href="#event-' +
        e.id +
        '">↗</a>') +
    '</article>'
  )
}
export const empty = () =>
  '<p class="empty">' +
  t('Нічога не знойдзена. Змяні запыт або фільтры.', 'Ничего не найдено. Измени запрос или фильтры.') +
  '</p>'
export const reply = (label: string) =>
  '<div class="actions"><button type="button" class="secondary copy" data-cite="' +
  esc(label) +
  '">' +
  t('Скапіяваць цытату', 'Скопировать цитату') +
  '</button><a class="textlink" href="#contribute?ref=' +
  encodeURIComponent(location.hash.slice(1)) +
  '">' +
  t('Прапанаваць удакладненне', 'Предложить уточнение') +
  ' ↗</a></div>'
export const navTitle = (title: string, meta: string) =>
  '<p class="eyebrow">' + esc(meta) + '</p><h1>' + esc(title) + '</h1>'
export const itemLink = (e: Entry) =>
  '<li><a href="#event-' + e.id + '"><b>' + esc(date(e)) + '</b> ' + esc(excerpt(eventTitle(e))) + '</a></li>'
export const base = import.meta.env.BASE_URL.replace(/\/?$/, '/')

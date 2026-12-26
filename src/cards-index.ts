import cards from '../data/visiting-cards.json'
import { t } from './archive'

export { cards }
export const cardFrame = (leaf: number) => leaf + 1 + cards.backs.filter(b => b.leaf < leaf).length
export const cardsTitle = () => t('Візітоўкі БНР', 'Визитки БНР')
export const tentative = () => t('Магчымая сувязь', 'Возможная связь')

export function visitingLink(id?: string) {
  const owner = cards.people.find(p => id && p.profile === id)
  if (id && !owner) return ''
  const leaves = cards.groups.filter(g => g.owner === owner?.id).flatMap(g => g.leaves)
  const title = owner ? t('Візітоўкі', 'Визитки') + ' · ' + leaves.length : cardsTitle()
  return `<a class="textlink vc-link" href="#cards${owner ? '?leaf=' + leaves[0] : ''}">
    ${id === 'P033' ? tentative() + ' · ' : ''}${title} <span>LCVA 582/1/71 →</span></a>`
}

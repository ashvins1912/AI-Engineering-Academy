import limits from './exampleLimits.json'
import type { Note } from './catalog'
import { reasoningFor } from '../data/lessonReasoning'
import illustrations from './comparisons.json'

const authored = new Map(Object.entries(illustrations))
export function comparisonFor(n: Note) {
  const card = reasoningFor(n.id)?.analogy
  if (card) return { example: card.scenario, limit: card.limits, label: 'Where the comparison stops' }
  const example = authored.get(n.group === 'Field game' ? n.link : n.id)
  if (example) return { ...example, label: 'Where the comparison stops' }
  const read = (heading: string) => n.blocks.find(([key]) => key === heading)?.[1] ?? ''
  const handbook = n.group === 'Handbook'
  return {
    example: read(handbook ? 'Indian Example' : 'Analogy'),
    limit: limits[n.id as keyof typeof limits],
    label: 'Where the comparison stops',
  }
}

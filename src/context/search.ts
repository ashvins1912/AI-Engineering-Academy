import { practiceText } from './fde'
import { GenericIntelligenceEngine } from './intelligence/GenericIntelligenceEngine'
import type { Note } from './catalog'
export function project(n: Note) {
  return {
    id: n.id,
    title: n.title,
    section: n.section,
    group: n.group,
    summary: n.summary,
    link: n.link,
    content:
      practiceText(n.id) +
      ' ' +
      n.blocks
        .map((b) => b[0] + ' ' + b[1].slice(0, 80))
        .join(' ')
        .slice(0, 550),
  }
}
type SearchItem = ReturnType<typeof project>
export function createSearch(notes: SearchItem[], prerequisites: [string, string][] = []) {
  const engine = new GenericIntelligenceEngine()
  engine.registerNodes(
    notes.map((n) => ({
      id: n.id,
      title: n.title,
      subtitle: n.section,
      domain: n.group,
      sourceLabel: n.group,
      summary: n.summary,
      tags: [n.id, n.section],
      content: n.content,
    })),
  )
  engine.registerEdges(
    notes
      .filter((n) => n.id !== n.link)
      .map((n) => ({
        source: n.id,
        target: n.link,
        bidirectional: true,
        relation: n.group.endsWith('game') ? 'practice_game' : 'deep_dive',
        weight: 3,
      })),
  )
  for (const [source, target] of prerequisites)
    engine.registerEdge({ source, target, relation: 'prerequisite', weight: 5 })
  return engine
}

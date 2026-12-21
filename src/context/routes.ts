import { curriculum } from '../data/curriculum'
import scratch from '../data/fromScratchCatalog.json'
import agentic from '../data/agenticCodingLessons.json'
import { prerequisiteGraph } from '../data/adaptiveLearning'
import cards from '../data/indianIntuitionLessons.json'

// Reader order comes from the published courses, never object keys or search rank.
export const paths = [
  curriculum.flatMap((stage) => stage.modules.flatMap((m) => m.lessons.map((l) => l.id))),
  scratch.phases.flatMap((p) => p.lessons.map((l) => 'fs:' + l.id)),
  agentic.map((l) => 'agentic:' + l.id),
]
export const nearby = new Map<string, { previous?: string; next?: string; prerequisites: string[] }>()
for (const path of paths)
  path.forEach((id, i) =>
    nearby.set(id, {
      previous: path[i - 1],
      next: path[i + 1],
      prerequisites: prerequisiteGraph[id] ?? [],
    }),
  )
export const sharedExamples = cards.map((c) => c.targets).filter((ids) => ids.length > 1)

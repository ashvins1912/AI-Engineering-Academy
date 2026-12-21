import { notes, byId } from './catalog'
import { fieldById } from './fde'
import { theory } from './theory'
import { nearby } from './routes'
import { createSearch, project } from './search'

export const prerequisites: [string, string][] = notes.flatMap((n) =>
  (fieldById.get(n.id)?.requires ?? nearby.get(n.id)?.prerequisites ?? []).map(
    (pre) => [n.id, pre] as [string, string],
  ),
)
export const explanations = new Map(notes.map((n) => [n.id, theory(n)]))
export const items = notes.map((n) => {
  const item = project(n)
  const depth = explanations.get(n.id)!
  item.content += ' ' + depth.idea.slice(0, 280) + ' ' + depth.trace.slice(0, 200)
  return item
})
export const plan = createSearch(items, prerequisites).learningPlan()
export const orderedNotes = [...plan.tracks.values()].flat().map((id) => byId.get(id)!)

export function bookmark(group: string) {
  try {
    const id = localStorage.getItem('academy.reading.' + group)
    if (id && byId.get(id)?.group === group) return id
  } catch {
    /* optional device storage */
  }
  return plan.tracks.get(group)![0]
}

export function resume(initial: string) {
  if (initial === 'resume-fde') return bookmark('FDE')
  if (initial) return initial
  try {
    const last = localStorage.getItem('academy.reading.last')
    if (last && byId.has(last)) return last
  } catch {
    /* use default */
  }
  return 'hub:python-data-model'
}

import { comparisonFor } from './comparison'
import { topicSubject } from './topicSubject'
import { subjects } from './subjects'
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
  item.content +=
    ' ' +
    [depth.idea, depth.why, depth.trace, depth.when, comparisonFor(n).example]
      .map((text) => text.slice(0, 160))
      .join(' ')
  return item
})
export const plan = createSearch(items, prerequisites).learningPlan()
export const orderedNotes = [...plan.tracks.values()].flat().map((id) => byId.get(id)!)

export const subjectTopics = new Map(
  subjects.map((s) => [s.key, orderedNotes.filter((n) => topicSubject(n) === s.key)] as const),
)
export const requestedSubject = (initial: string) => subjects.find((s) => initial === 'subject:' + s.key)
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
  if (requestedSubject(initial)) return resume('')
  if (initial === 'resume-fde') return bookmark('FDE')
  if (initial.startsWith('resume:') && plan.tracks.has(initial.slice(7))) return bookmark(initial.slice(7))
  if (initial) return initial
  try {
    const last = localStorage.getItem('academy.reading.last')
    if (last && byId.has(last)) return last
  } catch {
    /* use default */
  }
  return 'hub:python-data-model'
}

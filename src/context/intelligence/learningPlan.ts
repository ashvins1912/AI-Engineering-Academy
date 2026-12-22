import type { Evidence } from './skillPractice'
import type { KnowledgeEdge, KnowledgeNode } from './types'

type Attempts = Record<string, { passed: boolean; due: number; puzzle?: Evidence; lastPuzzle?: boolean }>

// Only authored prerequisites may change sequence. Semantic similarity is for discovery.
export function buildLearningPlan(nodes: KnowledgeNode[], edges: KnowledgeEdge[]) {
  const needs = new Map(nodes.map((n) => [n.id, new Set<string>()]))
  for (const edge of edges) {
    if (edge.relation !== 'prerequisite') continue
    if (!needs.has(edge.target) || !needs.has(edge.source)) throw Error('Unknown prerequisite ' + edge.target)
    needs.get(edge.source)!.add(edge.target)
  }
  const visiting = new Set<string>(),
    done = new Set<string>()
  const order: string[] = []
  function visit(id: string) {
    if (done.has(id)) return
    if (visiting.has(id)) throw Error('Prerequisite cycle at ' + id)
    visiting.add(id)
    for (const pre of needs.get(id)!) visit(pre)
    visiting.delete(id)
    done.add(id)
    order.push(id)
  }
  for (const n of nodes) visit(n.id)
  const domains = new Map(nodes.map((n) => [n.id, n.domain]))
  const tracks = new Map<string, string[]>()
  for (const id of order) {
    const group = domains.get(id)!
    if (!tracks.has(group)) tracks.set(group, [])
    tracks.get(group)!.push(id)
  }
  function guide(id: string, history: Attempts, now: number) {
    const track = tracks.get(domains.get(id)!)!
    const position = track.indexOf(id)
    const passed = track.filter((key) => history[key]?.passed).length
    const dependencies = new Set<string>()
    function collect(key: string) {
      for (const pre of needs.get(key)!) {
        if (dependencies.has(pre)) continue
        dependencies.add(pre)
        collect(pre)
      }
    }
    collect(id)
    const foundation = order.find((key) => dependencies.has(key) && !history[key]?.passed)
    const due = track
      .filter((key) => history[key]?.due <= now)
      .sort((a, b) => history[a].due - history[b].due)[0]
    const misconception = track.find(
      (key) =>
        history[key]?.lastPuzzle &&
        history[key].puzzle?.scores.some((s) => !s.pass && s.rating === 'Certain'),
    )
    const missed = track.find((key) => history[key] && !history[key].passed)
    const fresh = track.slice(position + 1).find((key) => !history[key]) ?? track.find((key) => !history[key])
    const suggestion =
      foundation ??
      (history[id] && !history[id].passed ? id : undefined) ??
      misconception ??
      due ??
      missed ??
      (!history[id] ? id : fresh)
    const reason = foundation
      ? 'Build this foundation first'
      : misconception && suggestion === misconception
        ? 'Recheck a confident mistake'
        : suggestion && history[suggestion]?.due <= now
          ? 'Review due'
          : suggestion && history[suggestion]
            ? 'Retry a missed round'
            : suggestion === id
              ? 'Try this topic’s game'
              : suggestion
                ? 'Continue with new material'
                : 'All topics have a passing round'
    return { track, position, passed, prerequisites: [...needs.get(id)!], suggestion, reason }
  }
  return { tracks, guide }
}

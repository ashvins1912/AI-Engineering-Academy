export const skills = ['Recognize', 'Apply', 'Challenge'] as const
export type Rating = 'Unsure' | 'Likely' | 'Certain'
export type Response = { pass: boolean; rating: Rating }
export type Evidence = { scores: Response[]; rounds: number; first: number; at: number }
export function validEvidence(value: Evidence | undefined): value is Evidence {
  return (
    !!value &&
    Number.isSafeInteger(value.rounds) &&
    value.rounds > 0 &&
    Number.isFinite(value.at) &&
    Number.isInteger(value.first) &&
    value.first >= 0 &&
    value.first <= skills.length &&
    Array.isArray(value.scores) &&
    value.scores.length === skills.length &&
    value.scores.every(
      (s) => s && typeof s.pass === 'boolean' && ['Unsure', 'Likely', 'Certain'].includes(s.rating),
    )
  )
}
export function observe(old: Evidence | undefined, scores: Response[], at: number): Evidence {
  const next = {
    scores,
    at,
    first: old?.first ?? scores.filter((s) => s.pass).length,
    rounds: (old?.rounds ?? 0) + 1,
  }
  if (!validEvidence(next)) throw Error('Expected a complete rated practice round')
  return next
}
// Confidence only changes review order. It cannot grant credit.
export function prioritize(evidence?: Evidence) {
  const order = skills.map((_, i) => i)
  if (!evidence) return order
  const priority = (i: number) => {
    const { pass, rating } = evidence.scores[i]
    return pass ? (rating === 'Unsure' ? 2 : 3) : rating === 'Certain' ? 0 : 1
  }
  return order.sort((a, b) => priority(a) - priority(b))
}

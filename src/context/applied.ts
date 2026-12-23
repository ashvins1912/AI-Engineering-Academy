import type { Note, Check } from './catalog'
import { explanations } from './pathway'

export function repair(n: Note, round: number) {
  const i = round % n.steps.length
  const replace = (i + 1) % n.steps.length
  const broken = n.steps.map((s, k) => (k === i ? n.steps[replace] : s))
  const depth = explanations.get(n.id)!
  return { task: depth.when, broken, index: i, restore: n.steps[i], verify: depth.verify }
}

// Confidence belongs to the fictional evaluator. Correctness follows the assigned lesson key.
export type Trial = {
  prompt: string
  candidate: string
  expected: string
  why: string
  valid: boolean
  confidence: number
}
export function trials(checks: Check[], shifted: boolean): Trial[] {
  return checks
    .flatMap((q, i) => {
      const expected = q.options[q.correct]
      const wrong = q.options[(q.correct + 1) % q.options.length]
      const pair = [expected, wrong].map((candidate, k) => ({
        prompt: q.prompt,
        candidate,
        expected,
        why: q.why,
        valid: k === 0,
        confidence: (shifted
          ? [
              [85, 90],
              [60, 45],
              [70, 65],
            ]
          : [
              [95, 30],
              [80, 55],
              [75, 85],
            ])[i][k],
      }))
      return i === 1 ? pair.reverse() : pair
    })
    .sort((a, b) => b.confidence - a.confidence)
}
export function evaluateTrials(rows: Trial[], threshold: number) {
  const accepted = rows.filter((row) => row.confidence >= threshold)
  const tp = accepted.filter((r) => r.valid).length
  const fp = accepted.length - tp
  const fn = rows.filter((r) => r.valid).length - tp
  return { tp, fp, fn, cost: fp * 3 + fn, precision: accepted.length ? tp / accepted.length : null }
}

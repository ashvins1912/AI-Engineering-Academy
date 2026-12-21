import type { StudioGuidance } from '../components/KnowledgeTransfer'
import type { Check } from './catalog'
export function match(prompt: string, correct: string, choices: string[], why: string): Check {
  const unique = [...new Set(choices)]
  const at = unique.indexOf(correct)
  const alternatives = unique
    .slice(at + 1)
    .concat(unique.slice(0, at))
    .filter((c) => c.trim() && c !== correct)
  return { prompt, options: [correct, ...alternatives.slice(0, 3)], correct: 0, why }
}
export function studioRound(id: string, studio: StudioGuidance) {
  if (studio.check) return { checks: [studio.check] }
  const parts = studio.trace
    .split(' → ')
    .map((s) => s.trim())
    .filter(Boolean)
  if (
    parts.length >= 2 &&
    new Set(parts).size === parts.length &&
    !id.startsWith('production:') &&
    !id.startsWith('harness:cases:')
  ) {
    return { steps: parts }
  }
  const choices = [studio.risk, studio.practice, studio.overview, studio.goal]
  return {
    checks: [
      match(
        'Which item is listed under the debugging step for this topic?',
        studio.risk,
        choices,
        studio.overview,
      ),
    ],
  }
}

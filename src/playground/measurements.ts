import { rows, tasks } from './training'
export const inputs = [...rows('support', 'holdout'), ...rows('support', 'challenge')]
export const N = 120
export type Report = {
  format: 'support-http-v1'
  runtime: 'node-cpu' | 'torch-container'
  model: string
  at: string
  concurrency: number
  elapsed: number
  requests: { ms: number; route: string }[]
}
export function summarize(r: Report) {
  if (
    !r ||
    r.format !== 'support-http-v1' ||
    !['node-cpu', 'torch-container'].includes(r.runtime) ||
    typeof r.model !== 'string' ||
    !/^[a-f0-9]{64}$/.test(r.model) ||
    typeof r.at !== 'string' ||
    new Date(r.at).toISOString() !== r.at ||
    ![1, 4].includes(r.concurrency) ||
    !Number.isFinite(r.elapsed) ||
    r.elapsed <= 0 ||
    !Array.isArray(r.requests) ||
    r.requests.length !== N
  )
    throw Error('Invalid benchmark format')
  const times: number[] = []
  let errors = 0,
    correct = 0,
    abstained = 0,
    challengeCorrect = 0
  const size = rows('support', 'holdout').length
  for (let i = 0; i < N; i++) {
    const { ms, route } = r.requests[i]
    if (
      !Number.isFinite(ms) ||
      ms < 0 ||
      ms > r.elapsed ||
      !['review', 'refund', 'delivery', 'error'].includes(route)
    )
      throw Error('Invalid sample')
    const idx = i % inputs.length
    if (route === 'error') {
      errors++
      continue
    }
    times.push(ms)
    if (route === 'review') abstained++
    if (route === tasks.support.labels[inputs[idx][1]]) {
      if (idx < size) correct++
      else challengeCorrect++
    }
  }
  if (r.requests.reduce((sum, s) => sum + s.ms, 0) > r.elapsed * r.concurrency + 1)
    throw Error('Inconsistent timings')
  times.sort((a, b) => a - b)
  const pct = (q: number) => times[Math.ceil(times.length * q) - 1]?.toFixed(2) ?? 'unavailable'
  return {
    p50: pct(0.5),
    p95: pct(0.95),
    rps: (((N - errors) * 1000) / r.elapsed).toFixed(1),
    errors,
    correct,
    abstained,
    challengeCorrect,
    holdoutTotal: (N * size) / inputs.length,
  }
}

import { systems } from './catalog'
import { simulate, skills, stages, domains } from './engine'
export type RecordBook = Record<string, { passed: boolean; due: number; picks: number[] }>
export const key = 'academy.playground.v1'
export function read(): RecordBook {
  const book: RecordBook = {}
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? '{}')
    for (const s of systems) {
      const row = data?.[s.id]
      if (!Array.isArray(row?.picks) || row.picks.length !== 7 || !Number.isFinite(row.due)) continue
      if (stages(s).every((opts, i) => Number.isInteger(row.picks[i]) && opts[row.picks[i]]))
        book[s.id] = { picks: row.picks, due: row.due, passed: simulate(s, row.picks).score === 100 }
    }
  } catch {
    /* Work in memory if storage is unavailable. */
  }
  return book
}
export function radar(book: RecordBook) {
  const totals = domains.map(() => ({ passed: 0, all: 0 }))
  for (const s of systems) {
    const row = book[s.id]
    if (!row) continue
    const r = simulate(s, row.picks)
    skills(s).forEach((d, i) => {
      const t = totals[domains.indexOf(d)]
      t.all++
      if (
        row.picks[i] > 0 &&
        !r.violations.some((v) => v.i === i) &&
        !r.tests.some((t) => !t.pass && t.i === i) &&
        !r.checks.some((c) => c[2] === i && !c[1])
      )
        t.passed++
    })
  }
  return totals
}

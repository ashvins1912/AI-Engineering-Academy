import { probeIds } from './probe'
import { createContext } from 'react'
import type { Note } from './catalog'

export type Round = 'decision' | 'sequence' | 'incident' | 'interview' | 'puzzle' | 'probe' | 'company'
export const roundNames: Record<Round, string> = {
  company: 'Company coding agent',
  probe: 'P.R.O.B.E. simulator',
  puzzle: 'Guided puzzle',
  decision: 'Decision game',
  sequence: 'Sequence game',
  incident: 'Incident game',
  interview: 'Interview cards',
}
export function rounds(n: Note) {
  const modes: Round[] = []
  if (n.checks.length) modes.push('decision')
  if (n.id.startsWith('incident:') && n.incident) modes.push('incident')
  if (n.group === 'Agent interviews') modes.push('interview')
  if (n.steps.length > 1) modes.push('sequence')
  modes.push('puzzle')
  if (probeIds.some((id) => id === n.id)) modes.push('probe')
  if (n.id === 'agentic:30') modes.push('company')
  return modes
}
export function studyURL(id: string, play?: Round) {
  return '?study=' + encodeURIComponent(id) + (play ? '&play=' + play : '')
}
export function roundFor(n: Note, requested: string | null) {
  const available = rounds(n)
  return available.find((r) => r === requested) ?? available[0]
}

export const StudyOrigin = createContext<{ lesson: string; url: string } | null>(null)

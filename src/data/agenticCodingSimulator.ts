export type ScenarioId = 'weather' | 'context' | 'team' | 'retry' | 'release' | 'events'
export type Controls = { approved: boolean; fault: boolean; budget: number }
export type Frame = { node: string; explanation: string; state: Record<string, unknown>; outcome: 'progress' | 'pass' | 'blocked' }
export const scenarios: { id: ScenarioId; title: string; faultLabel: string; approvalLabel: string; budgetLabel: string; lessonIds: string[] }[] = [
  { id: 'weather', title: 'Command → agent → skill → report', faultLabel: 'Invalid forecast unit', approvalLabel: 'Approve artifact write', budgetLabel: 'Verification attempts', lessonIds: ['02','03','09','10','11','12','13','14','15','16','17','27'] },
  { id: 'context', title: 'Context selection and compaction', faultLabel: 'Drop required contract from handoff', approvalLabel: 'Preserve authoritative source', budgetLabel: 'Context capacity (100-token units)', lessonIds: ['04','05','06','07','08','18','19'] },
  { id: 'team', title: 'Parallel agents and worktree ownership', faultLabel: 'Overlapping file ownership', approvalLabel: 'Approve integration', budgetLabel: 'Available work slots', lessonIds: ['20','21','23','24'] },
  { id: 'retry', title: 'RED → GREEN bounded repair loop', faultLabel: 'Persistent regression failure', approvalLabel: 'Approve scoped patch', budgetLabel: 'Maximum attempts', lessonIds: ['01','22','25','28'] },
  { id: 'release', title: 'CI evidence and release approval', faultLabel: 'Green checks belong to stale SHA', approvalLabel: 'Approve release', budgetLabel: 'Required checks', lessonIds: ['29','30'] },
  { id: 'events', title: 'Scheduled events and idempotency', faultLabel: 'All events use stale SHA', approvalLabel: 'Authorize notification', budgetLabel: 'Delivery limit', lessonIds: ['26'] }
]
export function simulate(id: ScenarioId, c: Controls): Frame[] {
  const budget = Math.min(5, Math.max(1, Number.isFinite(c.budget) ? Math.trunc(c.budget) : 1))
  const frames: Frame[] = []
  const add = (node: string, explanation: string, state: Record<string, unknown>, outcome: Frame['outcome'] = 'progress') => frames.push({node, explanation, state, outcome})
  if (id === 'weather') {
    add('Command', 'Validate the synthetic city request; no live weather call occurs.', { city: 'Bengaluru', source: 'fixture' })
    add('Agent / policy', 'Read access is allowed; the report requires explicit write approval.', { read: true, write: c.approved })
    if (!c.approved) { add('Denied', 'Stop before creating any artifact.', { artifacts: {} }, 'blocked'); return frames }
    const unit = c.fault ? 'K' : 'C'
    add('Fetcher skill', 'Inspect the typed response before rendering.', { temperature: 26, unit })
    if (unit !== 'C') { add('Validation', 'The fixture contract rejects this unit; no artifact is created.', { error: 'invalid_fixture', artifacts: {} }, 'blocked'); return frames }
    add('Renderer', 'Construct a candidate report in memory.', { candidate: 'Bengaluru: 26 C' })
    add('Verifier', 'Compare with the exact expected output before publishing.', { attempts: 1, budget, artifacts: { 'report.txt': 'Bengaluru: 26 C' } }, 'pass')
  } else if (id === 'context') {
    const capacity = budget * 100
    add('Sources', 'The authoritative contract costs 100 tokens; obsolete notes cost 200; test evidence costs 100.', { contract: 100, obsolete: 200, evidence: 100, capacity })
    const selected = c.approved && !c.fault ? ['contract','evidence'] : ['obsolete','evidence']
    const required = selected.includes('contract')
    const tokens = required ? 200 : 300
    add('Selection', 'Select a handoff and compute its illustrative token count.', { selected, tokens, capacity })
    if (tokens > capacity || !required) { add('Context gate', 'Missing contract or insufficient capacity: reload source or increase capacity.', { contractPresent: required, tokens, capacity }, 'blocked'); return frames }
    add('Verified handoff', 'The required contract and evidence fit. These token costs are fixed teaching values, not a tokenizer measurement.', { tokens, remaining: capacity - tokens }, 'pass')
  } else if (id === 'team') {
    const paths = c.fault ? ['backend/order.py','backend/order.py'] : ['backend/order.py','docs/order.md']
    add('Coordinator', 'Allocate two independent tasks to distinct worktrees.', { slots: budget, paths })
    const collision = new Set(paths).size !== paths.length
    add('Ownership gate', 'Compare assigned file paths before parallel execution.', { collision, enoughSlots: budget >= 2 })
    if (collision || budget < 2) { add('Blocked', 'Resolve shared ownership or allocate two slots; no integration occurs.', { integrated: false }, 'blocked'); return frames }
    add('Independent agents', 'Both synthetic task results are ready for review.', { results: ['backend candidate','documentation candidate'] })
    add('Integration', c.approved ? 'Approval permits simulated integration after review.' : 'Candidates remain isolated pending approval.', { integrated: c.approved }, c.approved ? 'pass' : 'blocked')
  } else if (id === 'retry') {
    add('Regression', 'The original synthetic assertion fails: record RED.', { status: 'RED', budget })
    if (!c.approved) { add('Policy', 'No patch is authorized.', { attempts: 0, patched: false }, 'blocked'); return frames }
    for (let attempt = 1; attempt <= budget; attempt++) {
      const passed = !c.fault && attempt >= 2
      add('Verifier', passed ? 'The original assertion passes on the second attempt.' : 'The original assertion still fails; retry only within the budget.', { attempt, status: passed ? 'GREEN' : 'RED' }, passed ? 'pass' : 'progress')
      if (passed) return frames
    }
    add('Budget exhausted', 'Stop unresolved; do not claim that the defect is fixed.', { attempts: budget, status: 'RED' }, 'blocked')
  } else if (id === 'release') {
    const candidate = 'candidate-B', evidence = c.fault ? 'candidate-A' : candidate
    add('Candidate', 'Bind all required checks to the exact candidate identifier.', { candidate, required: budget })
    add('CI evidence', 'Inspect synthetic successful checks and the SHA they belong to.', { evidence, successful: budget })
    if (candidate !== evidence) { add('SHA gate', 'Stale green checks cannot authorize this candidate.', { releasable: false }, 'blocked'); return frames }
    add('Approval', c.approved ? 'All synthetic checks match; release may be proposed.' : 'Human release approval is missing.', { releasable: c.approved, actualMerge: false }, c.approved ? 'pass' : 'blocked')
  } else {
    const events = ['red','green','green']
    const delivered = new Set<string>()
    add('Trigger', 'Receive three simulated CI observations for the current candidate B.', { events, candidate: 'B', budget })
    for (const status of events) {
      const sha = c.fault ? 'A' : 'B'
      const key = sha + ':' + status
      const send = c.approved && sha === 'B' && status === 'green' && !delivered.has(key) && delivered.size < budget
      if (send) delivered.add(key)
      add('Delivery gate', send ? 'First authorized fresh green event is accepted.' : 'Red, duplicate, stale or unauthorized event is skipped.', { key, send, delivered: delivered.size })
    }
    add('Summary', 'At most one synthetic green notification is emitted. No real notification is sent.', { delivered: delivered.size }, delivered.size === 1 ? 'pass' : 'blocked')
  }
  return frames
}

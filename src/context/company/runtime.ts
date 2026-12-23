// Deliberately closed simulation. No generated code, shell, network or credentials.
export const scenarios = {
  bug: 'Bug · free delivery at ₹500',
  feature: 'Feature · trim a gift note',
  digest: 'Schedule · weekday PR digest',
}
export const faults = {
  clean: 'Normal run',
  unknown: 'Unverified sender',
  secret: 'Sensitive input marker',
  checkout: 'Wrong repository',
  limit: 'Call budget exhausted',
  timeout: 'Command timed out',
  broken: 'Regression still fails',
  revoked: 'Access revoked',
  changed: 'Patch changed after approval',
  listing: 'PR listing unavailable',
  empty: 'No open PRs',
  destination: 'Unapproved destination',
}
export type Case = keyof typeof scenarios
export type Fault = keyof typeof faults
export type Decision = 'pending' | 'reject' | 'approve'
export type Run = { task: Case; fault: Fault; decision: Decision; user: 'Asha' | 'Dev' }
export const initial: Run = { task: 'bug', fault: 'clean', decision: 'pending', user: 'Asha' }
export function available(task: Case) {
  return (Object.keys(faults) as Fault[]).filter((f) =>
    task === 'digest'
      ? ['clean', 'listing', 'empty', 'destination', 'revoked'].includes(f)
      : !['listing', 'empty', 'destination'].includes(f),
  )
}
export function replay({ task, fault, decision, user }: Run) {
  if (!available(task).includes(fault)) throw Error('Invalid exercise')
  const trace: { step: number; action: string; detail: string; ms: number }[] = []
  let calls = 0,
    tools = 0,
    writes = 0,
    deliveries = 0
  function log(step: number, action: string, detail: string, ms = 1) {
    trace.push({ step, action, detail, ms })
  }
  function end(status: 'Stopped' | 'Paused' | 'Completed', step: number, detail: string) {
    log(step, status, detail)
    return { status, step, trace, calls, tools, writes, deliveries }
  }
  const stop = (i: number, why: string) => end('Stopped', i, why)
  if (task === 'digest') {
    log(9, 'Scheduler', '09:00 IST · Monday · service reader')
    if (fault === 'destination') return stop(9, 'Destination outside team list')
    if (fault === 'revoked') return stop(6, 'Service grant unavailable')
    tools++
    if (fault === 'listing') return stop(12, 'Listing failed. Count unknown.')
    log(6, 'List pull requests', fault === 'empty' ? '0 open' : '2 open', 18)
    const sent = new Set<string>()
    for (const attempt of [1, 2]) {
      const key = 'roundup/monday-0900/team'
      if (!sent.has(key)) {
        sent.add(key)
        deliveries++
        log(9, 'Deliver', 'Team channel · attempt ' + attempt, 6)
      } else log(9, 'Retry', 'Same occurrence suppressed')
    }
    return end('Completed', 9, 'One simulated digest')
  }
  if (fault === 'unknown') return stop(8, 'Missing trusted Slack identity')
  log(8, 'Slack event', user + ' · team/checkout/thread-17')
  if (fault === 'secret') return stop(5, 'Input blocked before generation')
  log(
    10,
    'Memory',
    'Project test suite · ' + user + ' prefers ' + (user === 'Asha' ? 'drafts' : 'review requests'),
  )
  log(4, 'Workspace', 'Isolated copy for this conversation')
  if (fault === 'checkout') return stop(5, 'Existing checkout does not match team/cart')
  log(5, 'Checkout', 'Verified team/cart · base A · preserve local edits')
  const budget = fault === 'limit' ? 0 : 2
  if (calls >= budget) return stop(1, 'No model calls left')
  calls++
  log(2, 'Classify', task === 'bug' ? 'Reproduce delivery fee error' : 'Load gift note skill', 14)
  if (task === 'feature') log(3, 'Skill', 'Check form, summary and help page')
  if (fault === 'timeout') return stop(4, 'Command exceeded its deadline')
  const bug = task === 'bug'
  const check = (patched: boolean) =>
    bug
      ? [499, 500, 501].map((total) => ((patched ? total >= 500 : total > 500) ? 0 : 40))
      : ['  Hi  ', '   ', 'OK'].map((note) => (patched ? note.trim() : note))
  const expected = bug ? [40, 0, 0] : ['Hi', '', 'OK']
  const before = check(false),
    after = check(fault !== 'broken')
  log(2, 'Failing fixture', 'Expected ' + JSON.stringify(expected) + ' · got ' + JSON.stringify(before), 4)
  log(3, 'Patch B', bug ? 'total > 500 → total >= 500' : 'note → note.trim()')
  log(11, 'Run three assertions', JSON.stringify(after), 7)
  if (JSON.stringify(after) !== JSON.stringify(expected)) return stop(11, 'Failed checks block review')
  log(7, 'Approval request', user + ' · team/cart · branch, push and open PR · patch B')
  if (decision === 'pending') return end('Paused', 7, 'Waiting for the reviewer')
  if (decision !== 'approve') return stop(7, 'Reviewer declined')
  log(7, 'Reviewer', 'Reviewer R approved patch B')
  if (fault === 'changed') return stop(7, 'Current patch C differs from B')
  if (fault === 'revoked') return stop(6, 'User grant expired. No service fallback.')
  for (const action of ['Create branch', 'Push files', 'Open PR']) {
    tools++
    writes++
    log(6, action, user + ' · patch B', 8)
  }
  deliveries++
  return end('Completed', 8, 'Replied in thread-17')
}

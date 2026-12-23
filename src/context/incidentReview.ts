import type { SystemCrisisScenario, SystemMitigation, SystemTestCase } from './simulation/types'

// Preserve scenario scoring. Explain what a selected control can actually establish.
const mitigations: Record<string, Partial<Pick<SystemMitigation, 'why' | 'shortEffect' | 'trapReason'>>> = {
  'fde-trap-open-egress': {
    trapReason:
      'Unrestricted egress violates this deployment policy. Use an approved private path and check the tenant policy independently.',
  },
  'queue-waiting-room': {
    shortEffect: 'Limits concurrent attempts to reserve seats.',
    why: 'A queue smooths bursts. Claim each seat with an atomic conditional write and reject a second claimant. Handle redelivery and retry aborted transactions safely.',
  },
  'pay-idempotency': {
    why: 'Store a stable key and request fingerprint for each payment intent. Reuse the key at the provider and reconcile unknown outcomes before retrying.',
  },
  'pay-trap-retry': {
    trapReason: 'Twenty immediate retries per failure can overload a recovering database.',
  },
  'pr-schema': {
    why: 'Validate required fields before enqueueing. A structurally valid order can still reference an unknown customer, so check business rules in the worker too.',
  },
  'upi-idemp': {
    shortEffect: 'Reserve a unique operation ID and return its stored state on replay.',
    why: 'Reuse the ID for repeated taps on one payment. A local uniqueness check cannot settle an uncertain remote debit. Reconcile pending transactions with the provider.',
  },
  'wa-inbox': {
    why: 'Persist messages before acknowledging receipt. Track sequence gaps and deduplicate replays per conversation. Recovery depends on retention and a consistent ordering rule.',
  },
  'llm-trap-big-ctx': {
    trapReason: 'An oversized context can exhaust available cache memory as concurrent sequences grow.',
  },
  'url-bloom': {
    shortEffect: 'Skip a lookup for a known absence when the filter is current.',
    why: 'A correctly maintained Bloom filter can rule out membership in its indexed set. If new keys are missing from that set, check the authoritative store. A positive result still needs a lookup.',
  },
  'url-cdn': { why: 'A cache hit can avoid an origin request. Test expiry, revocation and cold starts too.' },
  'url-trap-nocache': {
    why: 'Repeated misses can consume database connections faster than the pool releases them.',
  },
  'fde-acl-prefilter': {
    why: 'Restrict candidates before ranking. Stale group membership or an unscoped cache can still expose records. Recheck access before returning content.',
  },
  'fde-raw-bronze': {
    shortEffect: 'Keep permitted source bytes, delivery IDs and checksums.',
    why: 'Reprocessing needs retained inputs, versioned transforms and reference data. A checksum identifies bytes but two distinct orders can contain identical bytes.',
  },
  'fde-version-upsert': {
    shortEffect: 'Use ON CONFLICT DO UPDATE WHERE EXCLUDED.source_version > target.source_version.',
    why: 'Use a unique key and a strictly increasing per-key source version. Ignore identical replays and quarantine equal versions with different values. Handle downstream effects separately.',
  },
}
const tests: Record<
  string,
  Partial<Pick<SystemTestCase, 'name' | 'description' | 'passReason' | 'failReason'>>
> = {
  'td-4': {
    failReason: 'Control concurrent admission and enforce the reservation constraint in storage.',
    passReason:
      'Admission control selected. In a real test, race two requests for one seat and verify exactly one committed claim.',
  },
  'pc-2': {
    name: 'Duplicate payment protection',
    passReason:
      'The ledger is selected. Replay a request after a simulated timeout and verify the provider recorded one charge.',
  },
  'pc-4': {
    name: 'Simulated error rate at or below 2%',
    description: 'Keep simulated errors at or below 2%. Check pending payments separately.',
    passReason: 'The simulated error rate meets the target. Reconcile pending operations separately.',
  },
  'upi-1': {
    name: 'Repeated payment intent',
    passReason:
      'The guard is selected. Check that a duplicate returns the stored status even when settlement is pending.',
  },
  'upi-3': {
    passReason:
      'A reconciliation path is configured. Escalate unresolved differences instead of inferring success.',
  },
  'wa-2': {
    name: 'Recover offline messages',
    passReason:
      'The inbox is selected. Verify reconnects with duplicate messages, sequence gaps and expired history.',
  },
  'fde-rag-1': {
    passReason:
      'The access controls are selected. Test denied reads directly and after a permission change with a warm cache.',
  },
  'fde-rag-3': {
    passReason:
      'The simulated load meets this gate. Validate permissions and relevance separately before rollout.',
  },
  'fde-erp-2': {
    name: 'Replay-safe upserts',
    passReason: 'The version guard is selected. Test duplicates, late versions and equal-version conflicts.',
  },
  'fde-vpc-3': { description: 'Test the latency budget and rehearse reverting the canary.' },
  'fde-wh-2': {
    description: 'Test atomic deduplication per provider and delivery ID. Verify invoice effects separately.',
    passReason:
      'A delivery key can suppress a repeated event. Protect the invoice operation too when separate events describe the same action.',
  },
  'fde-wh-3': {
    passReason:
      'Simulated throughput and CPU meet the target. Reconcile issued invoices with the durable event log.',
  },
}
export function incidentReview(s: SystemCrisisScenario): SystemCrisisScenario {
  const controls = s.mitigations.filter((m) => !m.isTrap)
  const cost = controls.reduce((sum, m) => sum + m.cost, 0)
  const optimalSummary =
    'One passing configuration in this simulation uses ' +
    controls.map((m) => m.name).join(' + ') +
    ' (' +
    cost +
    '/' +
    s.budget +
    ' budget units). Validate the assumptions under real workloads before rollout.'
  return {
    ...s,
    optimalSummary,
    mitigations: s.mitigations.map((m) => ({ ...m, ...mitigations[m.id] })),
    testCases: s.testCases.map((t) => ({ ...t, ...tests[t.id] })),
  }
}

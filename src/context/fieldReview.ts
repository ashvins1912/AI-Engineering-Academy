import type { Note } from './catalog'

const cursor =
  'A unique tie-breaker orders equal timestamps within a stable snapshot. A late commit behind the saved cursor can still be missed. Use a consistent snapshot plus a change log, or overlap and reconcile subsequent reads.'
const why: Record<string, string> = {
  'field-exam': cursor,
  'hub:fde-messy-data-ingestion':
    'An authorized retained copy lets you reprocess input after a parser change. Verify checksums, retention, access and restore procedures. A raw copy does not prove every delivery arrived.',
  'hub:fde-cdc-idempotency-dq': cursor,
  'hub:fde-resilient-ux-offline':
    'A disabled button reduces double taps. Reuse the same key for retries of one intent and store the result atomically with the local change. Reconcile an external effect if its outcome is unknown.',
  'hub:fde-mcp-connector-patterns':
    'Delegated identity lets the service check user permissions and attribute actions. Validate the intended audience and enforce the caller’s current resource-level rights on each operation.',
  'hub:fde-iac-terraform-envs':
    'Separate state limits which objects a plan normally manages. Verify the account, provider permissions, backend key and shared dependencies before applying it.',
  'hub:fde-entity-resolution-fuzzy':
    'A merge history supports reversal only if the original records remain available. Undo the link and recalculate dependent reports before closing the incident.',
}
const blockChanges: Record<string, Record<string, string>> = {
  'hub:fde-messy-data-ingestion': {
    Why: 'A parser can accept a file while silently changing identifiers or dropping records. Preserve permitted evidence and reconcile both accepted and rejected rows.',
    Flow: 'Register delivery → Verify bytes → Parse under the declared schema → Quarantine invalid rows → Reconcile counts → Publish',
    Pitfalls:
      '1. Treating identical payloads as the same action. Two valid orders can have identical contents.\n2. Assuming delivery order or unlimited retries. Inspect the actual provider contract.',
  },
  'hub:fde-api-resilience-webhooks': {
    Why: 'A timeout leaves the sender uncertain about receipt. Delivery, retry and ordering policies vary by provider. Design for duplicates and gaps, and reconcile with the source when retries end.',
    Flow: 'Verify the provider signature and freshness → Commit a durable inbox entry → Acknowledge → Process with a business key → Reconcile failures',
  },
  'hub:fde-cdc-idempotency-dq': {
    Why: 'A feed can remain active while an entire partition is missing. Compare keys and control totals at the same source position before publishing a new snapshot.',
  },
  'hub:fde-contract-testing-shadow': {
    Why: 'Running a candidate against representative requests can reveal cases absent from unit tests. Keep customer responses on the current path, isolate candidate writes and monitor the added load.',
  },
  'hub:fde-acl-aware-retrieval': {
    Why: 'A generated answer can reveal restricted content even without showing citations. Check permissions before assembling model input and again when serving a cached or linked resource.',
    Tradeoffs:
      'Filtering restricts which records may be returned. Approximate search can return too few permitted matches. Test recall against exact search over the allowed subset. A stale permission index still requires a current authorization check.',
  },
  'hub:fde-entity-resolution-fuzzy': {
    Why: 'Names, domains and addresses can be shared. Use them to propose candidate pairs, then look for independent evidence before linking records.',
    Flow: 'Normalize while retaining originals → Generate candidates in the same tenant → Check conflicting identifiers → Rank for review → Record approved links',
    Tradeoffs:
      'Narrow candidate rules save comparisons but can exclude real matches. Measure missed pairs on labeled fixtures and audit approved merges.',
    Pitfalls:
      'Deleting the originals makes reversal difficult. A block containing all 500,000 records still needs 124,999,750,000 unordered pair comparisons.',
    Code: `Label — Candidate review policy
Language — ts
Code — // Scores and threshold are illustrative. This function never merges records.
export function classifyMatch(score: number, conflictingId: boolean, verifiedId: boolean) {
  if (conflictingId) return 'conflict';
  if (!Number.isFinite(score) || score < 0 || score > 1) return 'invalid';
  if (verifiedId || score >= 0.75) return 'review';
  return 'keep_separate';
}`,
  },
  'hub:fde-sql-rls-audit': {
    Code: `Label — approvals.sql
Language — sql
Code — -- Teaching fixture. Tenant IDs are text. Use a restricted, non-owner role.
-- The service verifies tenant membership, approver authority and actor identity.
-- Bind $1 and $3 from trusted identity context. One invoice per tenant and ID.
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY invoice_scope ON invoices
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), ''));

BEGIN;
SELECT set_config('app.tenant_id', $1, true);
WITH changed AS (
  UPDATE invoices SET status = 'APPROVED'
  WHERE tenant_id = $1 AND invoice_id = $2 AND status = 'PENDING'
  RETURNING tenant_id, invoice_id
)
INSERT INTO audit_events (tenant_id, actor_id, entity_id, action, payload)
SELECT tenant_id, $3, invoice_id, 'INVOICE_APPROVED',
       jsonb_build_object('before','PENDING','after','APPROVED','reason',$4::text)
FROM changed;
-- The application checks for one inserted row before COMMIT.
-- Otherwise roll back and investigate. Protect audit logs separately.
COMMIT;`,
  },
  'hub:fde-capstone-rollout': {
    Tradeoffs:
      'Early agreement on data contracts can reduce later rework. It cannot guarantee approval. Recheck access, performance and recovery evidence at each release gate.',
  },
}

const steps: Record<string, Record<number, string>> = {
  'hub:fde-rapid-prototype-48h': {
    2: 'Exercise the parser using synthetic nulls, malformed encodings and duplicates based on the agreed data contract.',
  },
  'hub:fde-contract-testing-shadow': {
    3: 'Cap shadow concurrency and timeouts. Measure live p99 and shed shadow traffic if the live path degrades.',
  },
  'hub:fde-interview-cases': {
    3: 'Choose checks relevant to the case. For retrieval, test authorized recall and unsupported answers. For actions, verify permissions, approval scope and retries.',
  },
  'hub:fde-exec-storytelling-roi': {
    2: 'Offer a scope or date trade-off when feasible. Refuse unsafe work and explain the constraint clearly.',
  },
  'hub:fde-messy-data-ingestion': {
    1: 'Check the data policy. When retention is permitted, protect the original delivery and record the expiry date and source.',
    2: 'Identify a delivery by tenant, provider and delivery ID. Use the file digest to detect changed bytes under a reused ID.',
  },
  'hub:fde-cdc-idempotency-dq': {
    1: 'For a stable snapshot, order and page by (updated_at, id). Capture later commits and deletes from the source change log.',
    2: 'For a per-key monotonic version, update only when the incoming version is newer. Quarantine conflicting payloads at the same version.',
    3: 'Compare expected keys, counts and totals at the same cut. An 18% loss passes a ±20% count band, so check missing partitions separately.',
    4: 'Show the last fully processed source position and its timestamp. A recent heartbeat alone does not prove completeness.',
  },
  'hub:fde-api-resilience-webhooks': {
    1: 'Use the provider’s specified verification method on the exact signed bytes. The example assumes a timestamp plus raw body signed with HMAC-SHA256.',
    2: 'Apply the configured clock-skew limit to the signed timestamp. A replay inside that window can still pass validation.',
    3: 'Commit a durable inbox row unique by tenant, provider and event ID. Enforce a separate business key when applying the effect.',
    4: 'Acknowledge durable receipt with a provider-supported success status. Process queued work with bounded retries and reconcile uncertain outcomes.',
  },
  'hub:fde-entity-resolution-fuzzy': {
    1: 'Generate pairs within a tenant using several blocking rules. Inspect large blocks and count known matches missed by every rule.',
    2: 'Preserve original names and identifiers. Check conflicting verified IDs before scoring normalized names.',
    3: 'Use a calibrated threshold to prioritize a human review queue. A shared domain or high name score alone cannot establish identity.',
  },
  'hub:fde-containers-k8s-helm': {
    4: 'Pin image digests and record the deployed configuration. Test rollback with the actual schema and dependencies. A digest fixes image identity only.',
  },
  'hub:fde-acl-aware-retrieval': {
    2: 'Constrain each search by tenant and allowed principals. Verify the returned candidates before building context, including results from fallback searches.',
    4: 'Revalidate access to every referenced source on a cache hit. Include tenant, rights and source versions in cache policy or bypass reuse.',
  },
}
function refine(id: string, key: string, text: string) {
  if (id === 'hub:fde-cdc-idempotency-dq' && key === 'Code')
    return text.replace('source_version >=', 'source_version >')
  if (id === 'hub:fde-messy-data-ingestion' && key === 'Code')
    return text.replace(
      'def make_idempotency_key',
      '# Diagnostic fingerprint of parsed values only. Use a delivery ID for deduplication.\ndef parsed_fingerprint',
    )
  if (id === 'hub:fde-api-resilience-webhooks' && key === 'Blueprint')
    return text
      .replace(
        /2\. Unique .*once\./,
        '2. A durable inbox rejects a duplicate delivery ID. Separate operation keys protect downstream effects.',
      )
      .replace(
        'Any customer webhook endpoint receiving payments, CRM changes, or ticket events.',
        'An example provider signing decimal Unix seconds, a dot and raw body bytes. Use the actual provider contract for other schemes.',
      )
  if (id === 'hub:fde-entity-resolution-fuzzy' && key === 'Blueprint')
    return text
      .replace('.toLowerCase()', ".normalize('NFKC').toLowerCase()")
      .replace('/[^a-z0-9]+/g', String.raw`/[^\p{L}\p{M}\p{N}]+/gu`)
      .replace(
        /Invariants — [\s\S]*?Code —/,
        'Invariants — Compare within a tenant and retain provenance. A score suggests review only.\nCode —',
      )
      .replace(
        /export function routeCandidate[\s\S]*/,
        `export function routeCandidate(aName: string, bName: string, conflict: boolean) {
  const a = normalizeName(aName), b = normalizeName(bName);
  if (conflict || !a || !b) return { action: 'manual_check' };
  const score = trigramJaccard(a, b);
  return { action: score >= 0.75 ? 'human_review' : 'keep_separate', score };
}`,
      )
  if (id === 'hub:fde-acl-aware-retrieval' && key === 'Blueprint')
    return text
      .replace(
        /3\. Refuses generation.*/,
        '3. Fusion ranks authorized candidates only. Verify each claim against current evidence before answering.',
      )
      .replace('query: str, min_rrf: float = 0.015', 'query: str')
      .replaceAll('"grounded": False', '"has_candidates": False')
      .replace('if not fused or fused[0]["rrf_score"] < min_rrf:', 'if not fused:')
      .replace('"grounded": True', '"has_candidates": True')
  return text
}
export function fieldReview(n: Note): Note {
  const { id } = n
  const ordered = n.steps.map((s, i) => steps[id]?.[i + 1] ?? s)
  return {
    ...n,
    steps: ordered,
    summary:
      id === 'hub:fde-acl-aware-retrieval'
        ? 'Restrict retrieval to authorized evidence and test every path that can expose a document, including caches and citations.'
        : n.summary,
    blocks: n.blocks.map(([key, text]) => [
      key,
      key === 'Practical Steps'
        ? ordered.map((s, i) => i + 1 + '. ' + s).join('\n')
        : (blockChanges[id]?.[key] ?? refine(id, key, text)),
    ]),
    checks: n.checks.map((q, i) => {
      if (i !== (id === 'field-exam' ? 5 : 0)) return q
      if (id === 'sim-entity-dup') {
        const action =
          'Recover the affected records from an isolated backup and require review before merging'
        return {
          ...q,
          options: q.options.map((o, j) =>
            j === q.correct
              ? action +
                ' — Reconcile later edits, appointments and an append-only history of approved links.'
              : o,
          ),
          why: q.why.replace(
            /Restore from PITR.*?\(trust/,
            action +
              ' → Verify both clinics and their appointments against original records. A similarity threshold alone cannot prove identity. (trust',
          ),
        }
      }
      const prompt =
        id === 'hub:fde-messy-data-ingestion'
          ? 'When policy permits retention, why preserve the original delivery before transformation?'
          : q.prompt
      return { ...q, prompt, why: why[id] ?? q.why }
    }),
  }
}

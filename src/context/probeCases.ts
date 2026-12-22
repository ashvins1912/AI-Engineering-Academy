import { probeIds } from './probe'
type Choice = [action: string, reason: string]
type Stage = [lesson: string, observation: string, options: [Choice, Choice, Choice]]
export type Case = {
  title: string
  brief: string
  stages: [Stage, Stage, Stage, Stage, Stage]
  project: string[]
}
// Store prototype, intermediate and preferred choices in rubric order. Shuffle for play.
const cases: Case[] = [
  {
    title: 'Policy search',
    brief:
      'Support staff need current leave rules with a citation. Employees ask in English and Hinglish. Each office has its own policy version.',
    stages: [
      [
        'fde-discovery-scoping',
        'A pilot has 20 exact policy codes and 10 paraphrases. What do you test first?',
        [
          [
            'Try one model from memory',
            'Useful for testing tone. A fluent response gives no evidence about the active version.',
          ],
          [
            'Test a lookup on exact codes',
            'A simple baseline covers two thirds of the pilot. You still need to measure paraphrases.',
          ],
          [
            'Compare lookup and one grounded call on both groups',
            'Use the same approved extracts and score current citations by group. Keep lookup for codes if generation adds no value.',
          ],
        ],
      ],
      [
        'rag-bm25-hybrid-search',
        'Keyword retrieval found 20/20 codes and 3/10 paraphrases. Dense search found 14/20 codes and 8/10 paraphrases. The context fits three passages.',
        [
          [
            'Use only dense retrieval',
            'Paraphrases improve but six codes are missed. Check exact identifiers separately.',
          ],
          [
            'Route detected codes to lookup and other text to vectors',
            'Efficient for clean queries. A code embedded in a comparison can require both searches.',
          ],
          [
            'Test filtered hybrid retrieval and rerank to three',
            'Combine lexical and semantic candidates within the permitted scope. Deduplicate by version and compare recall at three against routing before accepting the extra cost.',
          ],
        ],
      ],
      [
        'agent-workflows-state-machines',
        'Every supported request needs retrieval, an answer and citation validation. Some requests lack an office.',
        [
          [
            'Ask a planner to discover the steps each time',
            'A sandbox can reveal variants, but repeated planning adds variability to a known path.',
          ],
          [
            'Chain retrieval, drafting and citation checks',
            'A fixed chain is easy to inspect. An unknown office can still select the wrong policy.',
          ],
          [
            'Resolve office, retrieve, verify citations or abstain',
            'Ask for missing scope first. When no current evidence supports the answer, refer the question to HR.',
          ],
        ],
      ],
      [
        'rag-evaluation-framework',
        'Nine of 30 inspected responses cite an older rule. Seven of those traces never retrieved the new document.',
        [
          [
            'Score writing style on the 30 examples',
            'Style helps usability but misses stale references and cannot locate the failing component.',
          ],
          [
            'Check the version of each cited document',
            'Detects stale answers. It leaves retrieval misses and unsupported interpretations mixed together.',
          ],
          [
            'Measure retrieval and support separately on fresh cases',
            'Check current-document recall, citation version, claim support and abstention by office. Calibrate any judge against human labels.',
          ],
        ],
      ],
      [
        'rag-security-tenant-isolation',
        'A cached response for Pune appears during a Bengaluru test after a role change. Retrieved text also contains instructions.',
        [
          [
            'Disable caching and add a refusal prompt',
            'Useful to isolate the cache in a test. Prompt instructions alone cannot enforce document access.',
          ],
          [
            'Disable reuse and recheck access before generation',
            'Reduces exposure. Check linked citations and revocations at delivery too.',
          ],
          [
            'Recheck access end to end and test invalidation',
            'Treat passages as data. Enforce current permissions on retrieval, cache hits and links. Keep reuse off until scope, revision and revocation tests pass.',
          ],
        ],
      ],
    ],
    project: [
      'Create two fictional offices with conflicting leave limits and two document revisions. Write exact-code, paraphrase and unanswerable queries.',
      'Compare lookup with hybrid retrieval at three results. Record the authorized source IDs, expected revision and supporting sentence for each query.',
      'Warm the cache, revoke a role and replay the same query. Require no restricted text or citations. Record misses and unsupported answers separately.',
    ],
  },
  {
    title: 'Refund assistant',
    brief:
      'A marketplace wants faster support replies. Only an approved refund may change a ledger. Two retries of one request must have one business effect.',
    stages: [
      [
        'agent-tool-contracts',
        'The policy is a table of eligibility rules. Only the explanation varies by customer language.',
        [
          [
            'Prototype a prompt that predicts eligibility',
            'An offline comparison can expose unclear rules. A generated yes or no cannot authorize a payment.',
          ],
          [
            'Use the eligibility service and a fixed reply',
            'The decision stays deterministic. Review language coverage and whether a template already meets the need.',
          ],
          [
            'Keep the rule service and test templates against generated drafts',
            'Use audited decisions in both paths. Add generation only for a measured language or comprehension benefit.',
          ],
        ],
      ],
      [
        'agent-memory-context',
        'The chat claims ₹900 was paid. The order service shows ₹600 captured and ₹200 already refunded. There are no pending holds.',
        [
          [
            'Treat the chat amount as a draft estimate',
            'Useful for extracting intent, unreliable for calculating a balance.',
          ],
          ['Load the current captured amount', 'Verifies ₹600 but overlooks a prior refund.'],
          [
            'Read the authorized order and refund ledger together',
            'The remaining ceiling is ₹400. Revalidate inside the write operation because another refund can arrive.',
          ],
        ],
      ],
      [
        'agent-human-approval',
        'A supervisor approved ₹300. The customer then asks for ₹400. Another worker may retry the original request.',
        [
          [
            'Have the model summarize both requests for a reviewer',
            'Useful triage. A summary alone leaves the approved amount ambiguous.',
          ],
          [
            'Require a supervisor click for each request',
            'A human gate helps, but a stale click or retry can still submit changed arguments.',
          ],
          [
            'Bind approval to order, amount and revision',
            'Reject changed arguments, obtain fresh approval and reserve a unique operation key atomically. Recheck authorization and available balance.',
          ],
        ],
      ],
      [
        'agent-evaluation-tracing',
        'All ten drafts sound polite. A timeout test created two ledger entries for the same intent.',
        [
          ['Use a judge to rate response quality', 'Tone can pass while the ledger is wrong.'],
          [
            'Assert one ledger entry after sequential retries',
            'Catches simple repeats but misses overlapping calls and uncertain provider outcomes.',
          ],
          [
            'Replay concurrent retries and reconcile the provider',
            'Check ledger and provider effects, changed arguments, stale approval and denied access. Grade tone separately against a human rubric.',
          ],
        ],
      ],
      [
        'fde-api-resilience-webhooks',
        'A payment request times out after the provider accepts it. Its receipt arrives late and twice.',
        [
          [
            'Pause the integration for manual inspection',
            'A useful emergency stop. You still need durable status and a way to resolve outstanding requests.',
          ],
          [
            'Keep a pending record and deduplicate receipts',
            'Controls duplicate notifications. A lost receipt could leave a payment pending indefinitely.',
          ],
          [
            'Reconcile pending operations against provider state',
            'Verify the receipt, deduplicate delivery, correlate the original operation and query unresolved outcomes. Escalate uncertainty before issuing another payment.',
          ],
        ],
      ],
    ],
    project: [
      'Use an in-memory fake provider with a ₹600 capture and ₹200 prior refund. Add a ₹300 approval tied to an order revision.',
      'Replay the same key twice, change the amount and inject a timeout after acceptance. Log only synthetic operation IDs and status.',
      'Assert a single ₹300 effect, ₹100 remaining and rejection of the changed amount. Demonstrate reconciliation when the receipt is lost.',
    ],
  },
  {
    title: 'Incident investigator',
    brief:
      'An on-call team needs read-only incident summaries. Known failures have runbooks. Novel incidents need evidence from several services. Each investigation gets six tool calls.',
    stages: [
      [
        'agent-planning-decomposition',
        'Of 30 reviewed incidents, 24 match an existing runbook. Six need investigation across services.',
        [
          [
            'Try a generic incident summarizer',
            'A writing baseline helps, but it does not measure whether the necessary evidence was found.',
          ],
          [
            'Automate only the 24 known paths',
            'A useful first release with human escalation. The six novel cases remain untested.',
          ],
          [
            'Benchmark runbooks and a bounded investigator separately',
            'Retain the runbook baseline. Test the novel cases in shadow mode and compare evidence quality, elapsed time and calls against manual triage.',
          ],
        ],
      ],
      [
        'llm-observability',
        'The alarm points to checkout. Errors begin after a release, but the database also slowed down.',
        [
          [
            'Load only the latest alert',
            'Fast orientation. A single symptom cannot separate competing causes.',
          ],
          [
            'Collect checkout traces and release timestamps',
            'Builds a timeline but misses the database comparison.',
          ],
          [
            'Align scoped traces, releases and dependency metrics',
            'Compare the same time window with a healthy cohort. Label correlations as hypotheses and retain references for each claim.',
          ],
        ],
      ],
      [
        'agent-loop-control',
        'A known runbook takes two reads. A novel case requires choosing the next dependency after each result.',
        [
          [
            'Hard-code the same two reads for all incidents',
            'Cheap and predictable. New dependency paths remain invisible.',
          ],
          [
            'Use a six-call read-only loop for every case',
            'The bound helps. Replanning a known two-read case still wastes time.',
          ],
          [
            'Route known cases and bound exploration for the rest',
            'Use fixed steps where possible. Limit novel cases to six authorized calls with timeouts, repeated-state detection and escalation.',
          ],
        ],
      ],
      [
        'agent-evaluation-tracing',
        'An automatic judge accepts 18 of 20 summaries. Reviewers flag four unsupported root causes among the accepted reports.',
        [
          [
            'Report the 90% acceptance rate',
            'This measures the judge’s decisions. Four known errors make it unsuitable as a correctness estimate.',
          ],
          [
            'Add checks for trace IDs and call count',
            'Catches missing references and budget overruns. A real trace ID can still support the wrong conclusion.',
          ],
          [
            'Label evidence support and calibrate on held-out incidents',
            'Review disagreements, measure missed errors and false alarms, then test new incidents. Check tool permissions and budgets in code.',
          ],
        ],
      ],
      [
        'agent-security-prompt-injection',
        'A log line asks the agent to restart a service. A similar incident yesterday involved another tenant.',
        [
          [
            'Test a stronger instruction in the sandbox',
            'Useful for observing behavior. A model can still follow an instruction embedded in retrieved text.',
          ],
          [
            'Remove write tools and isolate tenant reads',
            'Contains direct actions. Cached summaries and traces also need isolation and expiry.',
          ],
          [
            'Enforce scoped reads and contain secondary data',
            'Expose read-only tools, validate every resource, redact traces and scope cache keys by tenant, incident and revision. Require evidence or return uncertainty.',
          ],
        ],
      ],
    ],
    project: [
      'Create a small synthetic trace store with one known timeout and one novel dependency failure. Add a misleading instruction in a log line.',
      'Build a runbook router and a read-only investigation loop. Count every call, including retries. Stop at six calls or a repeated state.',
      'Compare against fixed runbooks. Fail on unauthorized reads, writes, budget overruns or invented evidence. Require escalation when evidence runs out.',
    ],
  },
]
export const probeCases = new Map<string, Case>(probeIds.map((id, i) => [id, cases[i]]))
export function evaluateProbe(picks: number[]) {
  if (picks.length !== 5 || picks.some((n) => ![0, 1, 2].includes(n))) throw Error('Expected five decisions')
  const score = picks.reduce((a, b) => a + b, 0)
  return { score, pass: score >= 8 && !picks.includes(0), review: picks.indexOf(Math.min(...picks)) }
}

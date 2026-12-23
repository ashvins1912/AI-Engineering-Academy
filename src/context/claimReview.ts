import type { Note } from './catalog'

// Address the source field and its line, checking the phrase before replacing it.
// Imported snapshots stay intact. Changed source wording must be reconciled.
type Edit = [string, number, string, string]
const edits: Record<string, Edit[]> = {
  'phase-2-classical-ml': [
    [
      'Concepts',
      5,
      'Always benchmark',
      'Key Formula Or Rule — For tabular classification, compare a simple baseline with a tree ensemble using the same splits and metric. Choose a regression baseline for continuous targets.',
    ],
    [
      'Concepts',
      14,
      'smoke alarm',
      'Analogy — An alarm that never sounds is correct on every fire-free day. If one day in a thousand has a fire, accuracy is 99.9% and fire recall is zero.',
    ],
  ],
  'phase-3-deep-learning': [
    [
      'Data Flow',
      20,
      'optimizer.zero_grad',
      'Production Tip — Clear gradients at the start of an accumulation cycle. If clipping is needed, unscale mixed-precision gradients first, then clip the accumulated gradient before updating.',
    ],
  ],
  'ml-linear-regression': [
    [
      'Recap',
      1,
      'Always scale',
      '1. Scale inputs with different units when this improves optimization. Check outliers and fit the scaler on training data.',
    ],
  ],
  'ml-decision-tree': [
    [
      'Recap',
      1,
      'Always prune',
      '1. Compare depth limits and minimum leaf sizes during growth with cost-complexity pruning after growth. Use validation to choose.',
    ],
  ],
  'ml-svm': [
    [
      'Recap',
      2,
      'Always standardize',
      '2. Compare scaling choices on the training folds. Unequal units can dominate distances, while centering a sparse matrix can make it dense.',
    ],
  ],
  'ml-knn': [
    [
      'Recap',
      2,
      'Always scale',
      '2. Choose units to reflect meaningful distances. Fit a scaler on training features when incompatible units would dominate neighbour selection.',
    ],
  ],
  'ml-naive-bayes': [
    [
      'Method',
      4,
      'Laplace Smoothing',
      '4. For multinomial counts, add a positive pseudocount to each vocabulary entry and adjust the denominator. Unseen vocabulary items still require a defined unknown-token policy.',
    ],
    [
      'Recap',
      1,
      'Laplace',
      '1. Compute long products in log space. For count features tune additive smoothing. Gaussian Naive Bayes uses a different likelihood and variance handling.',
    ],
  ],
  'ml-kmeans': [
    [
      'Recap',
      1,
      'K-Means',
      '1. Try k-means++ and multiple starts. Choose units that reflect the intended distance before comparing assignments.',
    ],
  ],
  'llm-tokenization-training': [
    [
      'Interview',
      4,
      'FP32',
      'A — BF16 has eight exponent bits like FP32 but fewer precision bits. Its range reduces some overflow risks relative to FP16. Check finite losses and gradients because rounding and invalid operations can still break training.',
    ],
  ],
  'llm-finetuning-quantization': [
    [
      'Recap',
      2,
      'exact order',
      '2. Diagnose the error first. Test prompts for unclear instructions, retrieval for missing evidence and adaptation for a repeated behavioral gap. Compare on held-out examples.',
    ],
  ],
  'rag-end-to-end': [
    [
      'Method',
      3,
      '100% exact',
      '3. Keep passage IDs, versions and permissions with embeddings. Compare approximate indexes such as IVF or HNSW against an exhaustive scan under the same distance and access filter. Exact neighbour ranking cannot establish relevance.',
    ],
    [
      'Interview',
      4,
      'never cuts',
      'A — Overlap can preserve a sentence across a boundary, but a long dependency can still span several chunks. Test boundary queries and account for repeated tokens.',
    ],
  ],
  'spring-ai-complete': [
    [
      'Recap',
      1,
      'similarityThreshold',
      '1. Tune the similarity cutoff on labeled queries for the selected retriever. Inspect relevant misses, false matches and questions without an answer. Recalibrate after an embedding change.',
    ],
  ],
  'harness-orchestration-guardrails': [
    [
      'Recap',
      1,
      'irreversible',
      '1. Require explicit approval for high-impact actions according to the application policy. Bind approval to the exact arguments, enforce permissions and make retries safe.',
    ],
  ],
  'mod-07-rag-qa-advisor': [
    [
      'Why',
      1,
      'never seen',
      'Internal documents change. Retrieve the current authorized version and check that it supports the answer. Training history alone cannot establish confidentiality or freshness.',
    ],
  ],
  'fde-rapid-prototype-48h': [
    [
      'Why',
      1,
      'Figma',
      'A realistic slice can reveal parsing and workflow errors missing from a design mockup. Use synthetic fixtures with representative missing values, encodings and duplicates.',
    ],
  ],
  'fde-otel-slos-drift': [
    [
      'Tradeoffs',
      1,
      'sampling',
      '1. Choose sampling based on trace volume, error rarity, privacy and collector capacity. Tail sampling can prioritize slow or failed requests but spans may still be dropped.',
    ],
  ],
  'fde-feature-flags-rollouts': [
    [
      'Flow',
      1,
      'Instant',
      'Define safe defaults → Pilot a cohort → Compare guard metrics → Expand in stages → Rehearse disablement and measure propagation delay',
    ],
    [
      'Tradeoffs',
      2,
      'fail-closed',
      '2. An unavailable flag service must leave protected operations denied unless authorization succeeds. The safe boolean value depends on what the flag enables.',
    ],
  ],
  'field-exam': [
    [
      '48-Hour Vertical Slice Readiness',
      2,
      '50+',
      'Uses representative synthetic records, including malformed rows, duplicate keys, timeouts and unusual encodings. Use approved customer data only under applicable access and retention controls.',
    ],
  ],
}
export function reviewedClaims(n: Note): Note {
  const key = n.id.replace(/^hub:/, '')
  const patches = edits[key] ?? []
  const blocks = n.blocks.map(([heading, body]) => {
    let value = body
    for (const [field, line, marker, replacement] of patches) {
      if (heading !== field) continue
      const parts = value.split('\n')
      if (!parts[line - 1]?.includes(marker)) throw Error(n.id + ' changed ' + field + ' line ' + line)
      parts[line - 1] = replacement
      value = parts.join('\n')
    }
    if (key === 'ch-15-applied-planning')
      value = value.replace(
        'so progress is never lost',
        'to resume from the latest durable checkpoint and reconcile work completed after it',
      )
    if (key === 'ch-20-summary-interview')
      value = value.replace('Always report', 'For this interview case, consider')
    if (key === 'pat-linear-margin')
      value = value
        .replace('(never on bias `b`)', '(here we exclude the bias from the penalty)')
        .replace('prevent overfitting', 'reduce overfitting risk')
    if (key === 'fde-acl-aware-retrieval')
      value = value.replace(
        'so secret chunks never enter top-K or LLM context',
        'and recheck current access before assembling context',
      )
    return [heading, value]
  })
  for (const [heading] of patches)
    if (!blocks.some((b) => b[0] === heading)) throw Error('Missing reference ' + n.id + ' ' + heading)
  const summary =
    key === 'llm-inference-kvcache'
      ? 'A decoder can reuse stored keys and values for an unchanged prefix. Each new query still reads earlier states. Cache eviction, changed inputs or an incompatible model can require recomputation. Compare time to first token, time per generated token and memory at realistic lengths.'
      : n.summary
  const steps =
    key === 'pat-linear-margin'
      ? n.steps.map((s) =>
          s
            .replace('(never on bias `b`)', '(here we exclude the bias from the penalty)')
            .replace('prevent overfitting', 'reduce overfitting risk'),
        )
      : n.steps
  const checks = n.checks.map((q, i) => {
    if (key === 'phase-5-mlops' && i === 1)
      return {
        ...q,
        why: 'Healthy HTTP metrics can coexist with poor predictions. Check delayed labels and feature drift by cohort before attributing the regression to the model.',
      }
    if (key === 'weights' && i === 3)
      return {
        ...q,
        prompt: 'Where should you restrict the candidate set in permission-aware retrieval?',
        why: 'Filter using trusted permissions before ranking. Check cached answers and linked documents against current access too. No single filter covers every path.',
      }
    if (i !== 0) return q
    if (key === 'fde-enterprise-sso-rbac')
      return {
        ...q,
        prompt: 'Which control reduces cross-tenant exposure when the UI hides a record incorrectly?',
      }
    if (key === 'fde-live-incident-triage')
      return {
        ...q,
        prompt:
          'A new release caused an outage. You have a tested, safe rollback and no irreversible migration. Which action limits exposure first?',
      }
    if (key === 'fde-rapid-prototype-48h')
      return {
        ...q,
        prompt: 'Why include realistic edge cases in a two-day prototype?',
        options: q.options.map((v, j) =>
          j === q.correct ? 'To expose missing values, unusual encodings and workflow exceptions' : v,
        ),
        why: 'Synthetic edge cases can reproduce important failures without copying live customer records.',
      }
    if (key === 'fde-feature-flags-rollouts')
      return {
        ...q,
        prompt:
          'A true flag enables mandatory filtering. What should happen if the tenant configuration is missing?',
        options: q.options.map((v, j) =>
          j === q.correct ? 'Keep filtering enabled and deny access if permissions cannot be verified' : v,
        ),
      }
    return q
  })
  return { ...n, blocks, steps, summary, checks }
}

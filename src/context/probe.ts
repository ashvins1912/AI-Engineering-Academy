export const probeIds = [
  'hub:rag-pipeline',
  'hub:agent-tool-contracts',
  'hub:agent-evaluation-tracing',
] as const
export const filters = [
  [
    'Problem first',
    'Which user outcome matters? Compare a rule or lookup with one model call before adding components.',
  ],
  ['Retrieval & context', 'Inspect missing, stale and forbidden evidence separately from model errors.'],
  ['Orchestration', 'Which transitions are known? Where would a bounded choice of tools actually help?'],
  ['Benchmarks & evals', 'Look at traces, classify failures, then freeze a separate evaluation set.'],
  [
    'Edge cases & operations',
    'Which checks must the surrounding system enforce even when the model is wrong?',
  ],
] as const

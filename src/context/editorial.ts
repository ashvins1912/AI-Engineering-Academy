// The imported snapshot stays reproducible. Correct its learner-facing text before indexing or rendering.
export const edits: Record<string, Record<string, string>> = {
  'hub:pat-vectorization': {
    summary:
      'Vectorization expresses work on arrays rather than individual elements. An implementation may use SIMD to apply one instruction to several values. Lane count and throughput depend on the hardware, data type and operation.',
    Use: 'Try this when profiling shows repeated numerical work on arrays. Compare elapsed time and peak memory on realistic sizes, including data conversion.',
  },
  'hub:pat-transfer': {
    Use: 'Try a pretrained model when its inputs resemble your task and labels are scarce. Compare validation performance and cost against a small baseline before adopting it.',
  },
  'hub:pat-lora': {
    summary:
      'LoRA keeps a pretrained matrix W of size d × k fixed and learns an update (α/r)BA. The two factors have shapes d × r and r × k. They contain r(d+k) parameters instead of dk. For a 512 × 512 matrix and rank 8 that is 8,192 instead of 262,144. Actual memory savings and serving time depend on the rest of the model and how adapters are deployed.',
    Use: 'Try adapting a base model to a repeated task or writing style when full training is too costly. For strict JSON, validate the schema separately.',
  },
  'hub:pat-model-router': {
    Use: 'Consider routing when traffic includes recurring low-cost requests and more demanding cases. Estimate the mix from logs before setting routing thresholds.',
  },
  'hub:pat-canary-shadow': {
    summary:
      'Shadowing copies requests to a candidate without returning its answers. Isolate side effects and limit shared load. A canary then serves a small live cohort. Expand only when agreed error, quality and latency checks pass.',
    Avoid:
      'Avoid mirroring sensitive requests into an unapproved environment. Avoid live rollout without a way to stop exposure and reconcile affected work.',
  },
  'hub:pat-quantization': {
    Use: 'Try smaller weights when model storage or memory bandwidth is the bottleneck. Budget space for runtime buffers and the attention cache, then test quality on your workload.',
  },
  'hub:llm-self-attention': {
    summary:
      'Self-attention lets each token combine information from tokens it is allowed to see. A bidirectional encoder can use both sides. A causal decoder hides future positions.',
    Why: 'The meaning of “bank” depends on context. Training can compare many positions in parallel, but generating the next token still depends on the prefix already produced.',
    When: 'Use it when interactions between tokens matter. Apply a causal mask for next-token prediction and measure memory at the longest expected sequence length.',
  },
  'hub:harness-context-tools-memory': {
    When: 'Select relevant context when conversation history or tool results crowd out evidence, increase latency or exceed the available token budget.',
  },
  'hub:harness-orchestration-guardrails': {
    Why: 'An incorrect tool call can change real records. Use independent authorization, narrow permissions and human review for consequential actions. Test refusals, failures and recovery because controls can fail.',
  },
  'hub:harness-observability-eval': {
    summary:
      'Observability connects measurable events such as tool calls, durations, errors and cost to a request. Evaluation checks whether the result met its goal. Traces show instrumented events, not private model reasoning.',
  },
}

export function reviewed<T extends { id: string; summary: string; blocks: string[][] }>(n: T): T {
  const edit = edits[n.id]
  if (!edit) return n
  return {
    ...n,
    summary: edit.summary ?? n.summary,
    blocks: n.blocks.map(([heading, body]) => [heading, edit[heading] ?? body]),
  }
}

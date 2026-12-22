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

import comparisons from './comparisons.json'

const definitions: Record<string, string> = {
  'hub:mod-01-chatclient':
    'ChatClient builds a model request from instructions, user input and options. A ChatModel adapter sends it to a provider. Swapping adapters can change supported features, token limits and output.',
  'hub:mod-02-prompt-template':
    'A prompt template fills named slots before a model call. Keep application instructions separate from untrusted data. A system message guides the model but cannot enforce a permission check.',
  'hub:mod-03-structured-outputs':
    'A structured output converter maps a response into Java values. Check parsing, required fields, ranges and business rules separately. A valid record can still describe the wrong order.',
  'hub:mod-04-advisors':
    'Advisors intercept a request or response around a model call. Their order determines which information each one sees. Redact sensitive data before a logging advisor receives it.',
  'hub:mod-05-session-memory':
    'Conversation memory supplies relevant earlier messages to a later turn. Bind the conversation ID to an authorized user and tenant, then bound the history by time and token budget.',
  'hub:mod-06-embeddings-etl':
    'An ingestion pipeline reads documents, splits them into passages and stores embeddings with source IDs and access metadata. Refresh changed passages and remove obsolete versions.',
  'hub:mod-07-rag-qa-advisor':
    'A retrieval advisor searches for passages and adds selected evidence to a question. Check access and relevance before generation. Compare the answer to the cited passage and handle missing evidence.',
  'hub:mod-08-tool-calling':
    'A model can propose a function name and arguments. The application validates the request, checks permissions and runs approved code. Track the result so a retry can avoid repeating a side effect.',
  'hub:mod-09-mcp-protocol':
    'The Model Context Protocol defines how a client and server exchange capabilities and invoke tools. Agreeing on the message format leaves authorization and input checks to the systems handling the call.',
  'hub:mod-10-observability-eval':
    'Observability records events such as model calls, latency and failures. Evaluation compares outputs with expected behavior. A fast response can still cite the wrong document.',
}
for (const [id, summary] of Object.entries(definitions)) {
  edits[id] = { summary, Analogy: comparisons[id as keyof typeof comparisons].example }
}

const corrections: Record<string, [string, string][]> = {
  'hub:phase-4-genai-rag': [['(100% Free)', '(local compute and hosted API costs vary)']],
  'hub:mod-01-chatclient': [['100% local execution', 'local inference with a locally configured endpoint']],
  'hub:mod-02-prompt-template': [
    [
      'Policy adherence: 100% (system constraints enforced)',
      'Verify permissions independently before allowing any action.',
    ],
  ],
  'hub:mod-03-structured-outputs': [
    [
      'Verdict v = review.verdict(); // Enum guaranteed valid',
      'Verdict v = java.util.Objects.requireNonNull(review.verdict()); // Check business rules next.',
    ],
  ],
  'hub:mod-08-tool-calling': [
    [
      'All database credentials and SQL execution remained 100% inside the Spring Boot JVM.',
      'The application uses its database connection. The database executes SQL. Keep credentials out of model input.',
    ],
  ],
  'hub:llm-self-attention': [
    [
      '100% parallelizable on GPUs during training via matrix multiplication.',
      'Training can process many positions together within a layer. Autoregressive decoding still depends on earlier tokens.',
    ],
  ],
  'hub:harness-observability-eval': [
    ['100% deterministic unit tests', 'unit tests with fixed inputs and simulated dependencies'],
  ],
}

export function reviewed<T extends { id: string; summary: string; blocks: string[][] }>(n: T): T {
  const edit = edits[n.id] ?? (corrections[n.id] ? {} : undefined)
  if (!edit) return n
  const correct = (value: string) =>
    (corrections[n.id] ?? []).reduce((text, [before, after]) => text.replaceAll(before, after), value)
  return {
    ...n,
    summary: edit.summary ?? n.summary,
    blocks: n.blocks.map(([heading, body]) => [heading, correct(edit[heading] ?? body)]),
  }
}

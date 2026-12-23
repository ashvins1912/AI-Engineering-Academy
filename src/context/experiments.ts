import { extraLabs } from './numericalLabs'
// Fixed, explicit topic IDs keep experiments out of unrelated search matches.
export type Experiment = {
  ids: string
  settings?: number[]
  title: string
  prompt: string
  variable: string
  min: number
  max: number
  start: number
  run: (x: number) => { value: number; math: string; bars: number[]; labels: string[]; signed?: number[] }
  test: string
}
function result(value: number, math: string, bars: number[], labels: string[]) {
  return { value, math, bars, labels }
}
export const experiments: Experiment[] = [
  {
    ids: 'hub:gradient-descent fs:01-08',
    title: 'One gradient update',
    prompt: 'Minimize (w − 3)² from w = 1. Predict the new loss after one step.',
    variable: 'Learning rate in tenths',
    min: 1,
    max: 15,
    start: 5,
    run: (x) => {
      const w = 1 + (4 * x) / 10
      const loss = +((w - 3) ** 2).toFixed(2)
      return result(
        loss,
        `The slope at 1 is −4. The new weight is 1 + 4 × ${x / 10} = ${w}. Square its distance from 3.`,
        [4, loss],
        ['Before', 'After'],
      )
    },
    test: 'Try rates 0.5, 1 and 1.5. Why can moving against the gradient still increase loss?',
  },
  {
    ids: 'hub:linear-regression hub:ml-linear-regression fs:02-02 stage-2:linear-regression',
    title: 'A fitted line',
    prompt: 'Delivery minutes = 5 + 2 × distance in km. Predict minutes for this trip.',
    variable: 'Distance (km)',
    min: 0,
    max: 15,
    start: 4,
    run: (x) =>
      result(
        5 + 2 * x,
        `5 minutes of preparation + ${2 * x} minutes of travel. The slope adds two minutes per kilometre.`,
        [5, 2 * x],
        ['Fixed', 'Travel'],
      ),
    test: 'Try zero kilometres. Why does the estimate stay positive? How would traffic affect this model?',
  },
  {
    ids: 'fs:19-31 hub:rag-document-chunking hub:rag-chunking-context-design fs:19-64 fs:05-23 stage-5:chunking fs:11-07',
    title: 'Stride and coverage',
    prompt:
      'Ten tokens, window width four, no padding. Predict the count of full input windows for this stride.',
    variable: 'Stride',
    min: 1,
    max: 5,
    start: 2,
    run: (x) => {
      const starts = Array.from({ length: Math.floor(6 / x) + 1 }, (_, i) => i * x)
      return result(
        starts.length,
        `Start at ${starts.join(', ')}. A full window ends by index 9. For shifted targets the start must be at most 5. That leaves ${starts.filter((i) => i <= 5).length} training windows.`,
        Array.from({ length: 10 }, (_, i) => starts.filter((j) => j <= i && i < j + 4).length),
        Array.from({ length: 10 }, (_, i) => String(i)),
      )
    },
    test: 'Compare stride two with five. Find a repeated token and then a skipped token. Explain why the last input may lack a training target.',
  },
  {
    ids: 'hub:sys-attention-equation hub:transformer-attention hub:transformer-qkv-attention hub:sys-multihead-attention hub:llm-self-attention hub:pat-transformer hub:llm-flashattention-io fs:07-02 fs:07-03 fs:19-33 stage-4:attention stage-4:multihead fs:07-15 hub:transformer-position-mha-blocks',
    title: 'Causal attention',
    prompt:
      'One head, no padding. Each query can see itself and earlier positions. Predict how many query–key pairs are allowed in total.',
    variable: 'Tokens',
    min: 1,
    max: 10,
    start: 4,
    run: (x) =>
      result(
        (x * (x + 1)) / 2,
        `Add the visible keys in each row. ${x} × ${x + 1} ÷ 2 are allowed out of ${x * x} dense positions. A kernel may still compute masked scores.`,
        Array.from({ length: x }, (_, i) => i + 1),
        Array.from({ length: x }, (_, i) => 'Q' + (i + 1)),
      ),
    test: 'Double the sequence length. Which count grows fourfold? Compare a dense score matrix with the allowed pairs.',
  },
  {
    ids: 'hub:llm-kv-cache-paged-attention hub:prod-kv-speculative-distributed hub:llm-inference-kvcache fs:07-12 fs:17-04 fs:17-06 fs:17-11 hub:sys-prefill-decode-kv hub:sys-gpu-memory-accounting',
    title: 'KV cache budget',
    prompt:
      'One sequence has 32 layers, 8 KV heads and 128 values per head. Each value uses 2 bytes. Predict combined key and value memory in MiB.',
    variable: 'Blocks of 1,024 tokens',
    min: 1,
    max: 12,
    start: 2,
    run: (x) =>
      result(
        128 * x,
        `2 arrays × 32 layers × 8 heads × 128 values × 2 bytes × ${x * 1024} tokens ÷ 1,048,576 bytes per MiB. Excludes allocation overhead.`,
        [64 * x, 64 * x],
        ['Keys', 'Values'],
      ),
    test: 'Compare one and four blocks. What changes if two independent sequences share no prefix?',
  },
  {
    ids: 'hub:ft-lora-math hub:pat-lora hub:prod-lora-preference hub:ft-qlora-memory hub:llm-sft-lora-alignment fs:11-08 fs:08-08 hub:llm-finetuning-quantization hub:ft-huggingface-pipeline',
    title: 'Adapter size',
    prompt:
      'Freeze a 64 × 64 matrix. Add two trainable factors with no bias. Predict their total parameter count.',
    variable: 'Rank',
    min: 1,
    max: 40,
    start: 8,
    run: (x) =>
      result(
        128 * x,
        `The factors have shapes 64 × ${x} and ${x} × 64. Add their sizes. The base still occupies memory.`,
        [4096, 128 * x],
        ['Base', 'Adapter'],
      ),
    test: 'Find the rank where the factors together have as many parameters as the base matrix. Why can a high rank erase the saving?',
  },
  {
    ids: 'hub:rag-evaluation-framework fs:19-68 hub:metrics-calibration hub:prod-evaluation-rag hub:rag-advanced-eval',
    title: 'Precision versus recall',
    prompt:
      'There are eight relevant documents. Five distinct documents were returned. Predict precision as a percentage.',
    variable: 'Relevant hits',
    min: 0,
    max: 5,
    start: 3,
    run: (x) =>
      result(
        x * 20,
        `Precision is ${x}/5. Recall uses all eight relevant documents and equals ${(100 * x) / 8}%. Missed relevant documents are absent from the returned set.`,
        [x, 5 - x, 8 - x],
        ['Hits', 'Extra', 'Missed'],
      ),
    test: 'Return five hits. Explain why perfect precision can still leave three relevant documents unseen.',
  },
  {
    ids: 'hub:agent-production-architecture fs:16-22 fs:14-29 hub:fde-api-resilience-webhooks stage-9:serving hub:sys-capacity-design hub:ai-slo-cost-capacity',
    title: 'Queue under load',
    prompt:
      'Start empty. Each minute 120 tasks arrive, each worker can finish 25 and a downstream service caps completions at 110. Predict the backlog after three minutes.',
    variable: 'Workers',
    min: 1,
    max: 8,
    start: 4,
    run: (x) => {
      const capacity = Math.min(x * 25, 110)
      const gap = 120 - capacity
      return result(
        gap * 3,
        `Completions per minute = min(${x * 25}, 110) = ${capacity}. Each minute ${gap} more tasks wait.`,
        [gap, gap * 2, gap * 3],
        ['Min 1', 'Min 2', 'Min 3'],
      )
    },
    test: 'Compare five and eight workers. Identify which limit must change for the queue to drain.',
  },
  {
    ids: 'hub:slrag-idempotency-races hub:prod-backend-resilience hub:fde-cdc-idempotency-dq hub:fde-resilient-ux-offline incident:fde-webhook-replay-storm incident:upi-timeout-reconcile incident:db-primary-crash-checkout incident:fde-legacy-erp-sync',
    title: 'Replay a delivery',
    prompt:
      'Three distinct operations each arrive once plus the selected retries. An atomic unique key admits one local write per operation. Predict the number of suppressed duplicates.',
    variable: 'Retries per operation',
    min: 0,
    max: 6,
    start: 2,
    run: (x) =>
      result(
        3 * x,
        `The inbox receives ${3 * (1 + x)} deliveries and admits three local writes. The other ${3 * x} reuse stored keys. External effects need their own protection.`,
        [3 * (1 + x), 3, 3 * x],
        ['Received', 'Writes', 'Blocked'],
      ),
    test: 'Change retries to zero. What happens if a retry uses a fresh key or a worker fails after a remote write?',
  },
  {
    ids: 'hub:tokens-embeddings agentic:18 hub:harness-context-tools-memory hub:agent-memory-context hub:prod-async-rate-limits fs:11-11',
    title: 'Prompt budget',
    prompt:
      'A shared context holds 8,192 tokens. Instructions and history use 2,048. Reserve the selected space for output. Predict the remaining input budget in tokens.',
    variable: 'Output blocks of 512 tokens',
    min: 1,
    max: 12,
    start: 4,
    run: (x) =>
      result(
        6144 - x * 512,
        `8,192 − 2,048 − ${512 * x} tokens remain available for evidence, tools and formatting.`,
        [2048, x * 512, 6144 - x * 512],
        ['History', 'Output', 'Free'],
      ),
    test: 'Reserve twelve blocks. What would you shorten before adding a source passage?',
  },
]
export const labByTopic = new Map(
  [...experiments, ...extraLabs].flatMap((l) => l.ids.split(' ').map((id) => [id, l] as const)),
)

import { useEffect, useState } from 'react'
import { Pause, Play } from 'lucide-react'

type Id =
  | 'tokenization'
  | 'embeddings'
  | 'attention'
  | 'masking'
  | 'multihead'
  | 'block'
  | 'decoding'
  | 'engineering'

type Topic = {
  id: Id
  label: string
  title: string
  question: string
  options: string[]
  answer: number
  explanation: string
  evidence: string[]
}

const topics: Topic[] = [
  {
    id: 'tokenization',
    label: '01 · Tokens',
    title: 'Tokenization, BPE and vocabulary contracts',
    question: 'Why can token count differ from whitespace word count?',
    options: [
      'Subword tokens may split or merge word fragments',
      'Every word is always one token',
      'Token IDs are character offsets'
    ],
    answer: 0,
    explanation:
      'Subword tokenizers encode frequent pieces and byte/character fragments; token boundaries are not word boundaries.',
    evidence: [
      'Tokenize a sentence and inspect token IDs',
      'Test Unicode, punctuation and empty input',
      'Apply a max-token truncation policy',
      'Explain tokenizer/model vocabulary version compatibility'
    ]
  },
  {
    id: 'embeddings',
    label: '02 · Embeddings',
    title: 'Embedding lookup and positional information',
    question: 'What happens when the same token ID appears at two positions?',
    options: [
      'Token embedding is the same before position is added',
      'Token embedding changes randomly',
      'The token ID becomes the position ID'
    ],
    answer: 0,
    explanation:
      'The lookup row is shared; positional information differentiates the contextual input representation.',
    evidence: [
      'Look up a token vector by ID',
      'Add a position vector and compare two positions',
      'Track batch×sequence×hidden shape',
      'Explain padding and vocabulary mismatch'
    ]
  },
  {
    id: 'attention',
    label: '03 · Q/K/V',
    title: 'Scaled dot-product attention',
    question: 'Why scale QKᵀ by √dₖ?',
    options: [
      'To reduce score magnitude and softmax saturation',
      'To increase vocabulary size',
      'To normalize value vectors to unit length'
    ],
    answer: 0,
    explanation:
      'As key dimension grows, dot-product variance grows; scaling helps keep softmax gradients useful.',
    evidence: [
      'Calculate QKᵀ scores by hand',
      'Apply scale and stable softmax',
      'Multiply attention weights by V',
      'Verify weights sum to one'
    ]
  },
  {
    id: 'masking',
    label: '04 · Causal mask',
    title: 'Causal attention and autoregressive information flow',
    question: 'In a causal decoder, can position t attend to a future position?',
    options: [
      'Yes, during training only',
      'No, future positions must be masked',
      'Only if the future token is padding'
    ],
    answer: 1,
    explanation:
      'Causal masking prevents information from future tokens leaking into the current next-token prediction.',
    evidence: [
      'Build an upper-triangular causal mask',
      'Verify future attention weights are zero',
      'Distinguish causal and padding masks',
      'Explain shifted input/target alignment'
    ]
  },
  {
    id: 'multihead',
    label: '05 · Multi-head',
    title: 'Multi-head attention and projection shapes',
    question: 'If d_model=8 and there are 2 equal heads, what is each head dimension?',
    options: ['2', '4', '8'],
    answer: 1,
    explanation:
      'Each head receives d_model/num_heads=8/2=4 channels; concatenation restores width 8.',
    evidence: [
      'Split projected Q/K/V into heads',
      'Calculate one attention output per head',
      'Concatenate and apply output projection',
      'Test hidden-size/head-count divisibility'
    ]
  },
  {
    id: 'block',
    label: '06 · Transformer block',
    title: 'Residuals, normalization and feed-forward blocks',
    question: 'What does a residual connection provide?',
    options: [
      'A direct information/gradient path around a sublayer',
      'A replacement for attention',
      'A larger tokenizer vocabulary'
    ],
    answer: 0,
    explanation:
      'Residual addition preserves a shortcut path and helps optimization in deep stacks.',
    evidence: [
      'Trace attention sublayer and residual add',
      'Apply layer normalization with correct axis',
      'Trace MLP expansion and projection',
      'Explain pre-LN versus post-LN trade-offs'
    ]
  },
  {
    id: 'decoding',
    label: '07 · Decoding',
    title: 'Autoregressive decoding and sampling',
    question: 'What does increasing temperature usually do to the distribution?',
    options: ['Makes it sharper', 'Makes it flatter/more diverse', 'Changes model weights'],
    answer: 1,
    explanation:
      'Higher temperature softens logits before softmax; it changes sampling behavior, not model knowledge.',
    evidence: [
      'Compare greedy and temperature sampling',
      'Apply top-k and nucleus top-p filtering',
      'Test stop token and max-token conditions',
      'Explain prefill versus decode and KV cache reuse'
    ]
  },
  {
    id: 'engineering',
    label: '08 · LLM engineering',
    title: 'Fine-tuning, LoRA and inference engineering',
    question: 'What does LoRA train instead of updating all base-model weights?',
    options: [
      'Low-rank adapter matrices',
      'The tokenizer vocabulary only',
      'KV cache values permanently'
    ],
    answer: 0,
    explanation:
      'LoRA learns low-rank updates to selected weight matrices while base weights remain frozen.',
    evidence: [
      'Calculate full versus LoRA trainable parameter counts',
      'Design a leakage-safe SFT train/eval split',
      'Estimate KV-cache memory from model dimensions',
      'Define latency, throughput, cost and quality metrics'
    ]
  }
]

const NLP_SAMPLE_PROMPTS = [
  'AI systems learn quickly.',
  'Transformers process tokenization in parallel.',
  'Anthropic launched Claude in San Francisco.'
]

const CANDIDATE_WORDS = ['Paris', 'Lyon', 'France', 'London']

const softmax = (xs: number[]) => {
  const m = Math.max(...xs)
  const e = xs.map(x => Math.exp(x - m))
  const s = e.reduce((a, b) => a + b, 0)
  return e.map(x => x / s)
}
const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0)

export default function Stage4MasteryLabs({
  initialTopic = 'tokenization'
}: {
  initialTopic?: string
}) {
  const [active, setActive] = useState<Id>(() =>
    topics.some(t => t.id === initialTopic) ? (initialTopic as Id) : 'tokenization'
  )
  useEffect(() => {
    if (topics.some(t => t.id === initialTopic)) setActive(initialTopic as Id)
  }, [initialTopic])

  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [evidence, setEvidence] = useState<Record<string, string[]>>({})
  const [text, setText] = useState('AI systems learn quickly.')
  const [maxTokens, setMaxTokens] = useState(10)
  const [tokenId, setTokenId] = useState(5)
  const [position, setPosition] = useState(2)
  const [q1, setQ1] = useState(1)
  const [q2, setQ2] = useState(0)
  const [queryPos, setQueryPos] = useState(2)
  const [seqLen, setSeqLen] = useState(4)
  const [maskPlaying, setMaskPlaying] = useState(false)
  const [headDim, setHeadDim] = useState(4)
  const [residual, setResidual] = useState(true)
  const [temperature, setTemperature] = useState(0.8)
  const [topK, setTopK] = useState(3)
  const [topP, setTopP] = useState(0.9)
  const [rank, setRank] = useState(8)
  const [layers, setLayers] = useState(24)
  const [context, setContext] = useState(2048)

  // Live causal mask autoregressive query sweep
  useEffect(() => {
    if (!maskPlaying || active !== 'masking') return
    const timer = window.setInterval(() => {
      setQueryPos(prev => (prev + 1) % seqLen)
    }, 1100)
    return () => window.clearInterval(timer)
  }, [maskPlaying, active, seqLen])

  useEffect(() => {
    if (queryPos >= seqLen) setQueryPos(seqLen - 1)
  }, [seqLen, queryPos])

  const topic = topics.find(t => t.id === active)!
  const gatePassed = (t: Topic) =>
    Boolean(
      checked[t.id] &&
        answers[t.id] === t.answer &&
        (evidence[t.id]?.length ?? 0) === t.evidence.length
    )
  const gateCount = topics.filter(gatePassed).length

  const rawWords = text.trim() ? text.trim().split(/\s+/) : []
  const rawTokens = rawWords.flatMap(word =>
    word.length > 5 ? [word.slice(0, 3), '##' + word.slice(3)] : [word]
  )
  const tokens = rawTokens.slice(0, maxTokens)

  const tokenVector = [0.2 + tokenId * 0.01, 0.1 + tokenId * 0.005, 0.7 - tokenId * 0.01]
  const positionVector = [position * 0.02, position * 0.04, -position * 0.01]
  const combined = tokenVector.map((v, idx) => v + positionVector[idx])
  const ropeAngle = position * 0.45
  const ropeRotated = [
    tokenVector[0] * Math.cos(ropeAngle) - tokenVector[1] * Math.sin(ropeAngle),
    tokenVector[0] * Math.sin(ropeAngle) + tokenVector[1] * Math.cos(ropeAngle)
  ]

  const q = [q1, q2]
  const keys = [
    [1, 0],
    [0, 1],
    [0.5, 0.5]
  ]
  const keyLabels = ['Key 0 ("The")', 'Key 1 ("model")', 'Key 2 ("learns")']
  const values = [
    [2, 0],
    [0, 4],
    [1, 1]
  ]
  const scores = keys.map(k => dot(q, k) / Math.sqrt(2))
  const weights = softmax(scores)
  const attended = [0, 1].map(d => weights.reduce((s, w, idx) => s + w * values[idx][d], 0))

  const causal = Array.from({ length: seqLen }, (_, r) =>
    Array.from({ length: seqLen }, (_, c) => (c <= r ? 1 : 0))
  )
  const safeQueryPos = Math.min(queryPos, seqLen - 1)
  const rowMask = causal[safeQueryPos] ?? causal[causal.length - 1]
  const allowedScores = rowMask.map((v, idx) => (v ? 0.2 + idx * 0.15 : -1e9))
  const maskWeights = softmax(allowedScores)

  const head1 = softmax([0.7, 0.2, 0.1])
  const head2 = softmax([0.1, 0.3, 0.8])
  const headOut1 = [
    head1[0] * 1 + head1[1] * 0 + head1[2] * 0.5,
    head1[0] * 0 + head1[1] * 1 + head1[2] * 0.2
  ]
  const headOut2 = [
    head2[0] * 0.4 + head2[1] * 0.1 + head2[2] * 0.8,
    head2[0] * 0.2 + head2[1] * 0.9 + head2[2] * 0.3
  ]
  const merged = [...headOut1, ...headOut2]

  const blockInput = [0.2, 0.6, 0.4]
  const attn = [0.3, 0.1, 0.5]
  const after = blockInput.map((x, idx) => (residual ? x + attn[idx] : attn[idx]))
  const mean = after.reduce((a, b) => a + b, 0) / after.length
  const variance = after.reduce((s, x) => s + (x - mean) ** 2, 0) / after.length
  const normalized = after.map(x => (x - mean) / Math.sqrt(variance + 1e-5))

  const logits = [2.2, 1.1, 0.2, -0.8]
  const probs = softmax(logits.map(x => x / temperature))
  const sorted = probs.map((p, idx) => ({ p, idx, word: CANDIDATE_WORDS[idx] })).sort((a, b) => b.p - a.p)
  const topKSet = sorted.slice(0, topK)
  const topKSum = topKSet.reduce((s, x) => s + x.p, 0)
  const topKProbs = topKSet.map(x => ({ ...x, p: x.p / topKSum }))
  let cum = 0
  const nucleus = topKProbs.filter((x, idx) => {
    if (cum >= topP && idx > 0) return false
    cum += x.p
    return true
  })

  const adapterParams = rank * (4096 + 4096)
  const fullParams = 4096 * 4096
  const kvBytes = 2 * layers * context * 32 * 128 * 2
  const verify = () => setChecked(c => ({ ...c, [active]: true }))

  return (
    <section className="stage4-mastery" aria-label="Stage 4 transformer and LLM mastery labs">
      <header className="stage4-head">
        <div>
          <span className="eyebrow">STAGE 4 · TRANSFORMERS, NLP &amp; LLM INTERNALS</span>
          <h2>Eight transformer &amp; NLP mastery gates</h2>
          <p>
            Follow token IDs through subword tokenization, RoPE embeddings, scaled attention,
            animated causal masking, transformer blocks, decoding, and inference constraints.
          </p>
        </div>
        <div className="stage4-progress">
          <strong>{gateCount}/8</strong>
          <span>gates passed</span>
        </div>
      </header>
      <nav className="stage4-tabs" aria-label="Transformer topics">
        {topics.map(t => (
          <button
            key={t.id}
            className={active === t.id ? 'active' : ''}
            onClick={() => setActive(t.id)}
          >
            {t.label}
            {gatePassed(t) ? ' ✓' : ''}
          </button>
        ))}
      </nav>
      <div className="stage4-card">
        {active === 'tokenization' && (
          <div className="stage4-grid">
            <div className="stage4-panel">
              <h3>Interactive NLP subword tokenizer</h3>
              <div className="stage4-preset-pills">
                {NLP_SAMPLE_PROMPTS.map((sample, idx) => (
                  <button
                    key={sample}
                    type="button"
                    className={text === sample ? 'active' : ''}
                    onClick={() => setText(sample)}
                  >
                    Sample {idx + 1}
                  </button>
                ))}
              </div>
              <label className="stage4-text">
                Input text
                <textarea value={text} onChange={e => setText(e.target.value)} />
              </label>
              <Stage4Slider
                label="Maximum token count"
                value={maxTokens}
                min={1}
                max={20}
                step={1}
                onChange={setMaxTokens}
              />
              <div className="stage4-value">
                {rawWords.length} words → {tokens.length} subword tokens / limit {maxTokens}
              </div>
              <div className="stage4-token-row">
                {tokens.map((t, idx) => (
                  <span key={`${t}-${idx}`}>
                    {t}
                    <small>#{100 + idx}</small>
                  </span>
                ))}
              </div>
            </div>
            <div className="stage4-panel">
              <h3>Tokenizer contract &amp; subword expansion</h3>
              <p>
                Subword algorithms (BPE / WordPiece) split rare or long words into reusable pieces
                (marked with <code>##</code>). Token counts directly determine attention memory and
                API billing—never rely on whitespace word counts.
              </p>
              <div className="stage4-value">
                Expansion ratio = {(rawTokens.length / Math.max(1, rawWords.length)).toFixed(2)}×
                tok/word · Truncated = {rawTokens.length > maxTokens ? 'yes' : 'no'}
              </div>
            </div>
          </div>
        )}

        {active === 'embeddings' && (
          <div className="stage4-grid">
            <div className="stage4-panel">
              <h3>Embedding lookup + RoPE rotation</h3>
              <Stage4Slider
                label="Token ID"
                value={tokenId}
                min={0}
                max={15}
                step={1}
                onChange={setTokenId}
              />
              <Stage4Slider
                label="Position index"
                value={position}
                min={0}
                max={15}
                step={1}
                onChange={setPosition}
              />
              <div className="stage4-value">
                Token vector = [{tokenVector.map(x => x.toFixed(2)).join(', ')}]
              </div>
              <div className="stage4-value">
                Additive position = [{positionVector.map(x => x.toFixed(2)).join(', ')}]
              </div>
              <div className="stage4-value">
                Combined = [{combined.map(x => x.toFixed(2)).join(', ')}]
              </div>
            </div>
            <div className="stage4-panel">
              <h3>RoPE rotary angle &amp; shape contract</h3>
              <div className="stage4-value">
                RoPE θ={ropeAngle.toFixed(2)} rad → rotated (d₀,d₁) = [
                {ropeRotated.map(x => x.toFixed(3)).join(', ')}]
              </div>
              <p>
                Embedding table: (vocabulary, hidden). Lookup IDs: (batch, sequence) → (batch,
                sequence, hidden). Modern LLMs rotate Q/K pairs with RoPE so dot products depend on
                relative offset (m − n).
              </p>
              <div className="stage4-value">
                Lookup row {tokenId} · sequence position {position}
              </div>
            </div>
          </div>
        )}

        {active === 'attention' && (
          <div className="stage4-grid">
            <div className="stage4-panel">
              <h3>Scaled dot-product attention</h3>
              <Stage4Slider
                label="Query q₁"
                value={q1}
                min={-1}
                max={2}
                step={0.1}
                onChange={setQ1}
              />
              <Stage4Slider
                label="Query q₂"
                value={q2}
                min={-1}
                max={2}
                step={0.1}
                onChange={setQ2}
              />
              <div className="stage4-value">
                QKᵀ/√2 = [{scores.map(x => x.toFixed(3)).join(', ')}]
              </div>
              <div className="lcv-bar-list">
                {weights.map((w, idx) => (
                  <div className="lcv-bar-row" key={keyLabels[idx]}>
                    <div className="lcv-bar-meta">
                      <span>{keyLabels[idx]}</span>
                      <strong className="bc-tabular">{(w * 100).toFixed(1)}%</strong>
                    </div>
                    <progress className="lcv-progress tone-optimal" value={w} max={1} />
                  </div>
                ))}
              </div>
            </div>
            <div className="stage4-panel">
              <h3>Weighted values</h3>
              <div className="stage4-value">
                Attention output = [{attended.map(x => x.toFixed(3)).join(', ')}]
              </div>
              <p>
                Queries select; keys match against queries; values carry the content blended by the
                live softmax weights on the left.
              </p>
            </div>
          </div>
        )}

        {active === 'masking' && (
          <div className="stage4-grid">
            <div className="stage4-panel">
              <div className="stage-anim-head">
                <h3>Animated causal mask matrix</h3>
                <button
                  type="button"
                  className={`stage-anim-btn ${maskPlaying ? 'playing' : ''}`}
                  onClick={() => setMaskPlaying(p => !p)}
                >
                  {maskPlaying ? <Pause size={13} /> : <Play size={13} />}
                  <span>{maskPlaying ? 'Pause Sweep' : 'Animate Steps'}</span>
                </button>
              </div>
              <Stage4Slider
                label="Sequence length"
                value={seqLen}
                min={2}
                max={6}
                step={1}
                onChange={setSeqLen}
              />
              <Stage4Slider
                label="Query position"
                value={safeQueryPos}
                min={0}
                max={seqLen - 1}
                step={1}
                onChange={v => {
                  setMaskPlaying(false)
                  setQueryPos(v)
                }}
              />
              <div className="stage4-mask">
                {causal.map((row, r) => (
                  <div key={r} className={r === safeQueryPos ? 'active-row' : ''}>
                    {row.map((v, c) => (
                      <span key={c} className={v ? 'allowed' : 'blocked'}>
                        {v ? '✓' : '×'}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div className="stage4-panel">
              <h3>Attention weights at query t={safeQueryPos}</h3>
              <div className="stage4-value">
                Allowed keys = {rowMask.filter(Boolean).length} / {seqLen}
              </div>
              <div className="lcv-bar-list">
                {maskWeights.map((w, idx) => (
                  <div className="lcv-bar-row" key={idx}>
                    <div className="lcv-bar-meta">
                      <span>
                        Key pos {idx} {idx > safeQueryPos ? '(MASKED −∞)' : ''}
                      </span>
                      <strong className="bc-tabular">{(w * 100).toFixed(1)}%</strong>
                    </div>
                    <progress
                      className={`lcv-progress ${idx > safeQueryPos ? 'tone-breaking' : 'tone-optimal'}`}
                      value={w}
                      max={1}
                    />
                  </div>
                ))}
              </div>
              <p>
                Future keys receive −∞ logits before softmax so their probability is strictly 0.0%.
              </p>
            </div>
          </div>
        )}

        {active === 'multihead' && (
          <div className="stage4-grid">
            <div className="stage4-panel">
              <h3>Parallel attention heads</h3>
              <div className="stage4-row">
                <span>Head 1 (Local Syntax)</span>
                <strong>[{head1.map(x => x.toFixed(2)).join(', ')}]</strong>
              </div>
              <div className="stage4-row">
                <span>Head 2 (Global Context)</span>
                <strong>[{head2.map(x => x.toFixed(2)).join(', ')}]</strong>
              </div>
              <div className="stage4-value">
                Concatenated = [{merged.map(x => x.toFixed(3)).join(', ')}]
              </div>
            </div>
            <div className="stage4-panel">
              <h3>Projection dimensions</h3>
              <Stage4Slider
                label="Per-head dimension"
                value={headDim}
                min={1}
                max={8}
                step={1}
                onChange={setHeadDim}
              />
              <div className="stage4-value">
                2 heads × {headDim} = {2 * headDim} concatenated dimensions
              </div>
              <p>
                Output projection W_O maps concatenated head outputs back to d_model. Modern LLMs
                use Grouped-Query Attention to share K/V heads efficiently.
              </p>
            </div>
          </div>
        )}

        {active === 'block' && (
          <div className="stage4-grid">
            <div className="stage4-panel">
              <h3>Residual + LayerNorm</h3>
              <label className="stage4-check">
                <input
                  type="checkbox"
                  checked={residual}
                  onChange={e => setResidual(e.target.checked)}
                />{' '}
                Enable residual addition
              </label>
              <div className="stage4-value">Input = [{blockInput.join(', ')}]</div>
              <div className="stage4-value">
                After residual = [{after.map(x => x.toFixed(3)).join(', ')}]
              </div>
              <div className="stage4-value">
                LayerNorm = [{normalized.map(x => x.toFixed(3)).join(', ')}]
              </div>
            </div>
            <div className="stage4-panel">
              <h3>Feed-forward sublayer (SwiGLU / GELU)</h3>
              <p>
                Position-wise MLP expands hidden width (typically 3×–4×), applies GELU/SwiGLU, and
                projects back. Residual paths and Pre-RMSNorm keep deep 80+ layer stacks stable.
              </p>
              <div className="stage4-value">MLP shape: hidden → d_ff → hidden</div>
            </div>
          </div>
        )}

        {active === 'decoding' && (
          <div className="stage4-grid">
            <div className="stage4-panel">
              <h3>Temperature and top-k / top-p</h3>
              <Stage4Slider
                label="Temperature"
                value={temperature}
                min={0.2}
                max={2}
                step={0.1}
                onChange={setTemperature}
              />
              <Stage4Slider
                label="Top-k"
                value={topK}
                min={1}
                max={4}
                step={1}
                onChange={setTopK}
              />
              <Stage4Slider
                label="Nucleus top-p"
                value={topP}
                min={0.1}
                max={1}
                step={0.05}
                onChange={setTopP}
              />
              <div className="stage4-value">Retained candidates = {nucleus.length} / 4</div>
            </div>
            <div className="stage4-panel">
              <h3>Filtered next-token probabilities</h3>
              <div className="lcv-bar-list">
                {nucleus.map((t, rankIdx) => (
                  <div className="lcv-bar-row" key={t.idx}>
                    <div className="lcv-bar-meta">
                      <span>
                        &ldquo;{t.word}&rdquo; (tok #{t.idx})
                      </span>
                      <strong className="bc-tabular">{(t.p * 100).toFixed(1)}%</strong>
                    </div>
                    <progress
                      className={`lcv-progress ${rankIdx === 0 ? 'tone-optimal' : 'tone-tradeoff'}`}
                      value={t.p}
                      max={1}
                    />
                  </div>
                ))}
              </div>
              <p>
                Temperature rescales logit entropy without modifying model weights; Nucleus Top-P
                prunes low-probability tail words dynamically.
              </p>
            </div>
          </div>
        )}

        {active === 'engineering' && (
          <div className="stage4-grid">
            <div className="stage4-panel">
              <h3>LoRA parameter estimate</h3>
              <Stage4Slider
                label="LoRA rank r"
                value={rank}
                min={1}
                max={64}
                step={1}
                onChange={setRank}
              />
              <div className="stage4-value">
                Adapter params ≈ {adapterParams.toLocaleString()} (
                {((adapterParams / fullParams) * 100).toFixed(2)}% of base)
              </div>
              <div className="stage4-value">
                Full 4096×4096 matrix = {fullParams.toLocaleString()}
              </div>
              <p>
                LoRA learns low-rank matrices A and B while freezing the base projection; rank
                controls adapter capacity and trainable VRAM.
              </p>
            </div>
            <div className="stage4-panel">
              <h3>KV-cache memory estimate</h3>
              <Stage4Slider
                label="Transformer layers"
                value={layers}
                min={1}
                max={80}
                step={1}
                onChange={setLayers}
              />
              <Stage4Slider
                label="Context length"
                value={context}
                min={256}
                max={8192}
                step={256}
                onChange={setContext}
              />
              <div className="stage4-value">
                {(kvBytes / 1024 / 1024 / 1024).toFixed(2)} GiB (FP16 KV cache)
              </div>
              <p>
                Formula: 2 × layers × sequence × KV heads × head_dim × 2 bytes (32 KV heads, d=128,
                FP16).
              </p>
            </div>
          </div>
        )}

        <div className="stage4-assessment">
          <div>
            <span className="eyebrow">MASTERY CHECK</span>
            <h3>{topic.question}</h3>
          </div>
          <div className="stage4-options">
            {topic.options.map((o, idx) => (
              <label key={o}>
                <input
                  type="radio"
                  name={'stage4-' + active}
                  checked={answers[active] === idx}
                  onChange={() => {
                    setAnswers(a => ({ ...a, [active]: idx }))
                    setChecked(c => ({ ...c, [active]: false }))
                  }}
                />
                {o}
              </label>
            ))}
          </div>
          <div className="stage4-evidence">
            <strong>
              Required evidence ({(evidence[active] ?? []).length}/{topic.evidence.length})
            </strong>
            {topic.evidence.map(item => (
              <label key={item}>
                <input
                  type="checkbox"
                  checked={(evidence[active] ?? []).includes(item)}
                  onChange={e =>
                    setEvidence(all => ({
                      ...all,
                      [active]: e.target.checked
                        ? [...(all[active] ?? []), item]
                        : (all[active] ?? []).filter(x => x !== item)
                    }))
                  }
                />
                {item}
              </label>
            ))}
          </div>
          <button onClick={verify} disabled={answers[active] === undefined}>
            Check mastery gate
          </button>
          {checked[active] && (
            <p className={gatePassed(topic) ? 'correct' : 'incorrect'}>
              {gatePassed(topic)
                ? 'Mastery gate passed. '
                : answers[active] === topic.answer
                  ? 'Correct answer; complete evidence to pass. '
                  : 'Incorrect answer. '}
              {topic.explanation}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

function Stage4Slider({
  label,
  value,
  min,
  max,
  step,
  onChange
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (n: number) => void
}) {
  return (
    <label className="stage4-slider">
      <span>
        {label}
        <strong>{Number(value.toFixed(2))}</strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
      />
    </label>
  )
}

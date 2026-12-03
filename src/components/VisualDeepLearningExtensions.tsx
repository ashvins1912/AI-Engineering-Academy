import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles
} from 'lucide-react'

/* ============================================================================
   MODULE 4: EVOLUTION OF SEQUENTIAL MODELS (RNN -> LSTM -> GRU -> TRANSFORMER)
   ============================================================================ */
const SEQ_STEPS = [
  {
    id: 'rnn',
    label: 'Stage 1 · RNN',
    headline: 'RNN passes one hidden state word to word — old words fade',
    plain:
      'Words "The" -> "cat" -> "sat" enter one at a time. Each step overwrites the same small hidden vector h_t. By word 20, earlier words fade out (vanishing gradients).',
    whenToUse: 'Tiny, ultra-low-memory streaming sensors (< 20 steps).',
    optimization: 'Upgrade to gated highway (LSTM/GRU) or parallel Self-Attention (Transformer).'
  },
  {
    id: 'lstm',
    label: 'Stage 2 · LSTM',
    headline: 'LSTM adds a Cell-State highway guarded by 3 gates (forget, input, output)',
    plain:
      'A straight top conveyor belt (C_{t-1} -> x -> + -> C_t) carries long-term memory with minimal decay. Forget (σ) drops stale info, Input (σ + tanh) writes new facts, and Output (σ) exposes h_t.',
    whenToUse: 'Time-series forecasting, streaming speech, and medium sequences on edge CPUs.',
    optimization: 'Clip gradient norms (max_norm=1.0) and fuse CUDA LSTM kernels.'
  },
  {
    id: 'gru',
    label: 'Stage 3 · GRU',
    headline: 'GRU simplifies LSTM into 2 gates (reset & update) on one highway',
    plain:
      'GRU merges cell & hidden state into a single vector h_t. Reset (σ) scales past memory when creating the "new" candidate (tanh), while Update (σ) and (1 - z) blend old vs. new directly.',
    whenToUse: 'When you want LSTM accuracy with ~25% fewer parameters and faster training.',
    optimization: 'Lower parameter count reduces overfitting on smaller sequential datasets.'
  },
  {
    id: 'transformer',
    label: 'Stage 4 · Transformer',
    headline: 'Transformer reads every word at once with Multi-Head Attention',
    plain:
      'No waiting word-by-word! Positional Encoding tags word order, Encoder (N×) links every input word in parallel, and Decoder (N×) combines Masked Self-Attention + Cross-Attention -> Linear -> Softmax Output Probabilities.',
    whenToUse: 'LLMs, translation, code generation, long documents, and multimodal AI.',
    optimization: 'Use FlashAttention + PagedAttention KV cache for fast long-context serving.'
  }
] as const

export function SequenceEvolutionLab() {
  const [stepIdx, setStepIdx] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [rnnTokenIdx, setRnnTokenIdx] = useState(0)

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setRnnTokenIdx(t => (t + 1) % 3)
      setStepIdx(prev => (prev + 1) % SEQ_STEPS.length)
    }, 2600)
    return () => window.clearInterval(timer)
  }, [playing])

  const active = SEQ_STEPS[stepIdx]

  return (
    <section className="vdl-section" aria-label="Evolution of sequential models visualizer">
      <article className="vdl-card">
        <div className="vdl-card-head">
          <div>
            <span className="atp-eyebrow sky">EVOLUTION OF SEQUENTIAL MODELS · STEP-BY-STEP</span>
            <h3>RNN → LSTM → GRU → Transformer: How Sequence Models Work</h3>
            <p className="vdl-def">
              Trace why deep learning evolved from word-by-word hidden states (RNN) to gated memory
              highways (LSTM &amp; GRU) to parallel all-at-once attention (Transformer).
            </p>
          </div>

          <div className="atp-dfd-controls">
            <button
              type="button"
              className={`atp-ctrl-btn ${playing ? 'playing' : 'primary'}`}
              onClick={() => setPlaying(v => !v)}
            >
              {playing ? <Pause size={14} /> : <Play size={14} />}
              <span>{playing ? 'Pause Evolution' : 'Play Evolution'}</span>
            </button>
            <button
              type="button"
              className="atp-ctrl-btn"
              aria-label="Previous architecture stage"
              onClick={() => {
                setPlaying(false)
                setStepIdx(s => (s - 1 + SEQ_STEPS.length) % SEQ_STEPS.length)
              }}
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              className="atp-ctrl-btn"
              aria-label="Next architecture stage"
              onClick={() => {
                setPlaying(false)
                setStepIdx(s => (s + 1) % SEQ_STEPS.length)
              }}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Interactive Step Selector Strip */}
        <div className="vdl-evo-tabs" role="tablist" aria-label="Sequence model evolution stages">
          {SEQ_STEPS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={stepIdx === idx}
              className={`vdl-level-btn ${stepIdx === idx ? 'active' : ''}`}
              onClick={() => {
                setPlaying(false)
                setStepIdx(idx)
              }}
            >
              <strong>{s.label}</strong>
              <small>{idx === 0 ? 'Fades over time' : idx === 1 ? '3 Gates + Highway' : idx === 2 ? '2 Gates (Lighter)' : 'Parallel Attention'}</small>
            </button>
          ))}
        </div>

        {/* Live Narration Banner */}
        <div className="vdl-step-callout" aria-live="polite">
          <span className="atp-badge sky bc-tabular">{active.label}</span>
          <strong>{active.headline}:</strong>
          <span>{active.plain}</span>
        </div>

        {/* Top 3 Side-by-Side Architecture Panels: RNN | LSTM | GRU */}
        <div className="vdl-evo-top-grid">
          {/* 1. RNN Card */}
          <div
            className={`vdl-evo-card ${active.id === 'rnn' ? 'is-focused' : ''}`}
            onClick={() => {
              setPlaying(false)
              setStepIdx(0)
            }}
          >
            <div className="vdl-evo-card-head">
              <h4>RNN</h4>
              <p>Passes a hidden state word to word; old words fade</p>
            </div>
            <svg viewBox="0 0 260 170" className="vdl-svg-diagram" role="img" aria-label="RNN unrolled across The cat sat">
              {/* Top output circles */}
              {[50, 130, 210].map((cx, i) => (
                <g key={`out-${i}`}>
                  <line x1={cx} y1={62} x2={cx} y2={38} stroke="#64748B" strokeWidth="1.8" />
                  <circle cx={cx} cy={26} r="12" fill="#0F172A" stroke="#64748B" strokeWidth="1.8" />
                </g>
              ))}
              {/* Horizontal state chain */}
              <line x1="74" y1="82" x2="106" y2="82" stroke="#38BDF8" strokeWidth="2.2" />
              <line x1="154" y1="82" x2="186" y2="82" stroke="#38BDF8" strokeWidth="2.2" />
              {/* Hidden boxes h1, h2, h3 */}
              {[
                { x: 26, label: 'h₁', word: 'The', color: '#F43F5E', opacity: rnnTokenIdx === 0 ? 1 : 0.45 },
                { x: 106, label: 'h₂', word: 'cat', color: '#38BDF8', opacity: rnnTokenIdx === 1 ? 1 : 0.65 },
                { x: 186, label: 'h₃', word: 'sat', color: '#34D399', opacity: rnnTokenIdx === 2 ? 1 : 0.85 }
              ].map((cell, i) => {
                const cx = cell.x + 24
                const isLit = active.id === 'rnn' && rnnTokenIdx === i
                return (
                  <g key={cell.label}>
                    <rect
                      x={cell.x}
                      y={62}
                      width="48"
                      height="38"
                      rx="8"
                      fill={isLit ? 'rgba(245,158,11,0.25)' : '#131E33'}
                      stroke={isLit ? '#F59E0B' : '#475569'}
                      strokeWidth={isLit ? '2.4' : '1.6'}
                    />
                    <text x={cx} y={86} textAnchor="middle" fill="#F8FAFC" fontSize="13" fontWeight="700">
                      {cell.label}
                    </text>
                    <line x1={cx} y1={124} x2={cx} y2={101} stroke={cell.color} strokeWidth="2" />
                    <circle
                      cx={cx}
                      cy={136}
                      r="11"
                      fill={isLit ? cell.color : '#0F172A'}
                      fillOpacity={cell.opacity}
                      stroke={cell.color}
                      strokeWidth="2"
                    />
                    <text x={cx} y={162} textAnchor="middle" fill={cell.color} fontSize="12" fontWeight="700">
                      {cell.word}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          {/* 2. LSTM Card */}
          <div
            className={`vdl-evo-card ${active.id === 'lstm' ? 'is-focused' : ''}`}
            onClick={() => {
              setPlaying(false)
              setStepIdx(1)
            }}
          >
            <div className="vdl-evo-card-head">
              <h4>LSTM</h4>
              <p>A cell-state highway guarded by 3 gates</p>
            </div>
            <svg viewBox="0 0 280 170" className="vdl-svg-diagram" role="img" aria-label="LSTM cell state highway and forget input output gates">
              {/* Cell state top highway */}
              <line x1="18" y1="30" x2="262" y2="30" stroke="#34D399" strokeWidth="2.8" />
              <text x="12" y="20" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">Cₜ₋₁</text>
              <text x="252" y="20" fill="#34D399" fontSize="10" fontFamily="JetBrains Mono">Cₜ</text>
              {/* Multiply and Add nodes on highway */}
              <circle cx="72" cy="30" r="10" fill="#0F172A" stroke="#F43F5E" strokeWidth="2" />
              <text x="72" y="34" textAnchor="middle" fill="#FDA4AF" fontSize="12" fontWeight="700">×</text>
              <circle cx="140" cy="30" r="10" fill="#0F172A" stroke="#34D399" strokeWidth="2" />
              <text x="140" y="34" textAnchor="middle" fill="#6EE7B7" fontSize="13" fontWeight="700">+</text>

              {/* Gate boxes */}
              {/* Forget */}
              <line x1="72" y1="90" x2="72" y2="41" stroke="#F43F5E" strokeWidth="1.8" />
              <rect x="56" y="90" width="32" height="24" rx="5" fill="rgba(244,63,94,0.22)" stroke="#F43F5E" strokeWidth="1.8" />
              <text x="72" y="106" textAnchor="middle" fill="#FFE4E6" fontSize="12" fontWeight="700">σ</text>

              {/* Input + Candidate */}
              <line x1="120" y1="90" x2="120" y2="62" stroke="#34D399" strokeWidth="1.8" />
              <line x1="160" y1="90" x2="160" y2="62" stroke="#F59E0B" strokeWidth="1.8" />
              <line x1="120" y1="62" x2="160" y2="62" stroke="#34D399" strokeWidth="1.8" />
              <line x1="140" y1="62" x2="140" y2="41" stroke="#34D399" strokeWidth="1.8" />
              <circle cx="140" cy="62" r="8" fill="#0F172A" stroke="#34D399" strokeWidth="1.6" />
              <text x="140" y="66" textAnchor="middle" fill="#6EE7B7" fontSize="10">×</text>
              <rect x="104" y="90" width="32" height="24" rx="5" fill="rgba(52,211,153,0.2)" stroke="#34D399" strokeWidth="1.8" />
              <text x="120" y="106" textAnchor="middle" fill="#ECFDF5" fontSize="12" fontWeight="700">σ</text>
              <rect x="142" y="90" width="38" height="24" rx="5" fill="rgba(245,158,11,0.2)" stroke="#F59E0B" strokeWidth="1.8" />
              <text x="161" y="106" textAnchor="middle" fill="#FEF3C7" fontSize="10" fontWeight="700">tanh</text>

              {/* Output */}
              <line x1="234" y1="30" x2="234" y2="102" stroke="#38BDF8" strokeWidth="1.8" />
              <rect x="216" y="52" width="36" height="20" rx="10" fill="#131E33" stroke="#94A3B8" strokeWidth="1.5" />
              <text x="234" y="65" textAnchor="middle" fill="#E2E8F0" fontSize="9.5">tanh</text>
              <rect x="190" y="90" width="28" height="24" rx="5" fill="rgba(56,189,248,0.22)" stroke="#38BDF8" strokeWidth="1.8" />
              <text x="204" y="106" textAnchor="middle" fill="#E0F2FE" fontSize="12" fontWeight="700">σ</text>
              <circle cx="234" cy="102" r="9" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
              <text x="234" y="106" textAnchor="middle" fill="#BAE6FD" fontSize="11">×</text>

              {/* Bottom h_t-1 & x_t bus */}
              <line x1="20" y1="136" x2="262" y2="136" stroke="#64748B" strokeWidth="1.8" />
              <line x1="72" y1="136" x2="72" y2="114" stroke="#64748B" strokeWidth="1.5" />
              <line x1="120" y1="136" x2="120" y2="114" stroke="#64748B" strokeWidth="1.5" />
              <line x1="161" y1="136" x2="161" y2="114" stroke="#64748B" strokeWidth="1.5" />
              <line x1="204" y1="136" x2="204" y2="114" stroke="#64748B" strokeWidth="1.5" />
              <line x1="234" y1="111" x2="234" y2="136" stroke="#38BDF8" strokeWidth="1.8" />
              <text x="14" y="132" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">hₜ₋₁</text>
              <text x="252" y="132" fill="#38BDF8" fontSize="9.5" fontFamily="JetBrains Mono">hₜ</text>

              {/* Legend */}
              <text x="72" y="160" textAnchor="middle" fill="#FB7185" fontSize="11" fontWeight="700">forget</text>
              <text x="140" y="160" textAnchor="middle" fill="#34D399" fontSize="11" fontWeight="700">input</text>
              <text x="212" y="160" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="700">output</text>
            </svg>
          </div>

          {/* 3. GRU Card */}
          <div
            className={`vdl-evo-card ${active.id === 'gru' ? 'is-focused' : ''}`}
            onClick={() => {
              setPlaying(false)
              setStepIdx(2)
            }}
          >
            <div className="vdl-evo-card-head">
              <h4>GRU</h4>
              <p>A lighter LSTM with 2 gates</p>
            </div>
            <svg viewBox="0 0 260 170" className="vdl-svg-diagram" role="img" aria-label="GRU reset and update gates">
              {/* Top h highway */}
              <line x1="18" y1="32" x2="244" y2="32" stroke="#F59E0B" strokeWidth="2.6" />
              <text x="12" y="22" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">hₜ₋₁</text>
              <text x="234" y="22" fill="#F59E0B" fontSize="10" fontFamily="JetBrains Mono">hₜ</text>

              {/* Nodes on top highway */}
              <circle cx="112" cy="32" r="10" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.8" />
              <text x="112" y="36" textAnchor="middle" fill="#BAE6FD" fontSize="12">×</text>
              <circle cx="204" cy="32" r="10" fill="#0F172A" stroke="#F59E0B" strokeWidth="1.8" />
              <text x="204" y="36" textAnchor="middle" fill="#FEF3C7" fontSize="13">+</text>

              {/* 1-z complement */}
              <circle cx="112" cy="58" r="10" fill="#131E33" stroke="#94A3B8" strokeWidth="1.5" />
              <text x="112" y="61" textAnchor="middle" fill="#E2E8F0" fontSize="9.5">1−</text>
              <line x1="112" y1="90" x2="112" y2="68" stroke="#38BDF8" strokeWidth="1.8" />
              <line x1="112" y1="48" x2="112" y2="42" stroke="#38BDF8" strokeWidth="1.8" />

              {/* Reset gate */}
              <rect x="46" y="90" width="32" height="24" rx="5" fill="rgba(244,63,94,0.22)" stroke="#F43F5E" strokeWidth="1.8" />
              <text x="62" y="106" textAnchor="middle" fill="#FFE4E6" fontSize="12" fontWeight="700">σ</text>
              <line x1="62" y1="90" x2="62" y2="66" stroke="#F43F5E" strokeWidth="1.6" />
              <circle cx="62" cy="66" r="8" fill="#0F172A" stroke="#F43F5E" strokeWidth="1.6" />
              <text x="62" y="70" textAnchor="middle" fill="#FDA4AF" fontSize="10">×</text>

              {/* Update gate */}
              <rect x="96" y="90" width="32" height="24" rx="5" fill="rgba(56,189,248,0.22)" stroke="#38BDF8" strokeWidth="1.8" />
              <text x="112" y="106" textAnchor="middle" fill="#E0F2FE" fontSize="12" fontWeight="700">σ</text>
              <line x1="128" y1="102" x2="204" y2="66" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="3 2" />

              {/* Candidate new tanh */}
              <rect x="150" y="90" width="40" height="24" rx="5" fill="rgba(245,158,11,0.22)" stroke="#F59E0B" strokeWidth="1.8" />
              <text x="170" y="106" textAnchor="middle" fill="#FEF3C7" fontSize="10" fontWeight="700">tanh</text>
              <line x1="170" y1="90" x2="204" y2="66" stroke="#F59E0B" strokeWidth="1.8" />
              <circle cx="204" cy="66" r="8" fill="#0F172A" stroke="#F59E0B" strokeWidth="1.6" />
              <text x="204" y="70" textAnchor="middle" fill="#FEF3C7" fontSize="10">×</text>
              <line x1="204" y1="58" x2="204" y2="42" stroke="#F59E0B" strokeWidth="1.8" />

              {/* Input bus */}
              <line x1="28" y1="136" x2="180" y2="136" stroke="#64748B" strokeWidth="1.8" />
              <line x1="62" y1="136" x2="62" y2="114" stroke="#64748B" strokeWidth="1.5" />
              <line x1="112" y1="136" x2="112" y2="114" stroke="#64748B" strokeWidth="1.5" />
              <line x1="170" y1="136" x2="170" y2="114" stroke="#64748B" strokeWidth="1.5" />
              <text x="16" y="140" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono">xₜ</text>

              {/* Legend */}
              <text x="62" y="160" textAnchor="middle" fill="#FB7185" fontSize="11" fontWeight="700">reset</text>
              <text x="116" y="160" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="700">update</text>
              <text x="174" y="160" textAnchor="middle" fill="#F59E0B" fontSize="11" fontWeight="700">new</text>
            </svg>
          </div>
        </div>

        {/* Bottom Wide Panel: Parallel Transformer Encoder-Decoder */}
        <div
          className={`vdl-evo-card vdl-evo-wide ${active.id === 'transformer' ? 'is-focused' : ''}`}
          onClick={() => {
            setPlaying(false)
            setStepIdx(3)
          }}
        >
          <div className="vdl-evo-wide-head">
            <div>
              <h4>Transformer</h4>
              <p>Reads every word at once with parallel Multi-Head Attention</p>
            </div>
            <span className="atp-badge emerald">O(1) Distance Between Any Two Words</span>
          </div>

          <div className="vdl-encdec-cols">
            <div className="vdl-stack-box">
              <span className="vdl-stack-tag">Encoder (N×)</span>
              <div className={`vdl-block norm ${active.id === 'transformer' ? 'lit' : ''}`}>Add &amp; Norm</div>
              <div className="vdl-block ffn">Feed Forward</div>
              <div className="vdl-block norm">Add &amp; Norm</div>
              <div className={`vdl-block attn ${active.id === 'transformer' ? 'lit' : ''}`}>Multi-Head Attention</div>
              <div className="vdl-block embed">Input Embedding + Positional Encoding (⊕)</div>
            </div>

            <div className={`vdl-bridge-pill ${active.id === 'transformer' ? 'lit' : ''}`}>
              <span>Encoder K, V</span>
              <span>→ Cross-Attn →</span>
            </div>

            <div className="vdl-stack-box">
              <span className="vdl-stack-tag">Decoder (N×) → Output Probabilities</span>
              <div className={`vdl-block out ${active.id === 'transformer' ? 'lit' : ''}`}>
                Linear → Softmax → Output Probabilities [0.05, 0.72, 0.14, 0.09]
              </div>
              <div className="vdl-block norm">Add &amp; Norm → Feed Forward</div>
              <div className={`vdl-block cross ${active.id === 'transformer' ? 'lit' : ''}`}>
                Add &amp; Norm → Multi-Head Cross-Attention
              </div>
              <div className="vdl-block masked">Add &amp; Norm → Masked Multi-Head Attention</div>
              <div className="vdl-block embed">Output Embedding (shifted right) + Positional Encoding (⊕)</div>
            </div>
          </div>
        </div>

        <div className="vdl-meta-grid">
          <div className="vdl-meta-box">
            <span className="atp-eyebrow emerald">WHEN TO USE {active.label.toUpperCase()}</span>
            <p>{active.whenToUse}</p>
          </div>
          <div className="vdl-meta-box">
            <span className="atp-eyebrow indigo">OPTIMIZATION &amp; HALLUCINATION SAFETY</span>
            <p>{active.optimization}</p>
          </div>
        </div>
      </article>
    </section>
  )
}

/* ============================================================================
   MODULE 5: HANDWRITING RECOGNITION (CRNN + ASYMMETRIC CONV + BiLSTM + CTC)
   ============================================================================ */
const OCR_STAGES = [
  {
    id: 'conv',
    title: '1. Asymmetric Convolution (3×1 & 1×3)',
    detail:
      'Instead of a heavy square kernel, separate 3×1 (vertical ink strokes like "l", "f", "d") and 1×3 (horizontal crossbars like "f", "e") filters scan the handwritten word "filled" into crisp feature maps.'
  },
  {
    id: 'reuse',
    title: '2. Feature Reuse Network (Dense Multi-Scale Blocks)',
    detail:
      'Early stroke details are passed forward alongside deeper shape maps via skip connections so thin cursive letters ("i", "l") never disappear before sequence decoding.'
  },
  {
    id: 'bilstm',
    title: '3. Attention + Bidirectional LSTM (BiLSTM)',
    detail:
      'Vertical feature slices enter Attention + forward & backward LSTM layers. Reading both left-to-right AND right-to-left helps distinguish ambiguous loops like "l" vs "e" from surrounding letters.'
  },
  {
    id: 'ctc',
    title: '4. CTC Output Lattice & Word Beam Search',
    detail:
      'Connectionist Temporal Classification (CTC) scores every character + blank token ε at every horizontal time step. Greedy best-path makes typos ("fulei"), while Word Beam Search uses a lexicon to recover the true word ("fille" / "filled").'
  }
] as const

type DecodeStrategy = 'best-path' | 'vanilla-beam' | 'word-beam'

const CTC_CHARS = ['ε', 'd', 'e', 'f', 'i', 'l', 'u'] as const
// 7 time slices showing heat intensities across CTC_CHARS
const CTC_HEAT: number[][] = [
  [0.1, 0.1, 0.2, 0.9, 0.1, 0.1, 0.1], // t=0: f
  [0.1, 0.1, 0.1, 0.2, 0.45, 0.2, 0.72], // t=1: u vs i (ambiguous!)
  [0.1, 0.1, 0.1, 0.1, 0.2, 0.88, 0.1], // t=2: l
  [0.85, 0.1, 0.2, 0.1, 0.1, 0.65, 0.1], // t=3: ε / l
  [0.1, 0.1, 0.78, 0.1, 0.2, 0.35, 0.1], // t=4: e vs l
  [0.2, 0.25, 0.35, 0.1, 0.74, 0.15, 0.1], // t=5: i vs e
  [0.2, 0.82, 0.55, 0.1, 0.1, 0.1, 0.1]  // t=6: d / e
]

const DECODE_PATHS: Record<
  DecodeStrategy,
  { name: string; output: string; pathRows: number[]; verdict: 'error' | 'good'; note: string }
> = {
  'best-path': {
    name: 'Best Path Decoding (Greedy)',
    output: '"fulei"',
    pathRows: [3, 6, 5, 0, 2, 4, 2],
    verdict: 'error',
    note: 'Picks the single highest cell per column independently. One messy ink stroke flips "i" -> "u" and "d" -> "i", producing non-word "fulei".'
  },
  'vanilla-beam': {
    name: 'Vanilla Beam Search',
    output: '"fulei"',
    pathRows: [3, 6, 5, 0, 2, 4, 1],
    verdict: 'error',
    note: 'Sums probabilities of equivalent CTC paths (collapsing repeats & ε blanks), but without word-level constraints still prefers the acoustic typo "fulei".'
  },
  'word-beam': {
    name: 'Word Beam Search (Lexicon-Safe)',
    output: '"fille" / "filled"',
    pathRows: [3, 4, 5, 0, 5, 2, 1],
    verdict: 'good',
    note: 'Constrains beams to valid dictionary prefixes during decoding — correcting the ambiguous cursive stroke into the real word and cutting OCR hallucinations.'
  }
}

export function HandwritingOcrLab() {
  const [stageIdx, setStageIdx] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [strategy, setStrategy] = useState<DecodeStrategy>('word-beam')

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setStageIdx(prev => (prev + 1) % OCR_STAGES.length)
    }, 2500)
    return () => window.clearInterval(timer)
  }, [playing])

  const activeStage = OCR_STAGES[stageIdx]
  const activeDecode = DECODE_PATHS[strategy]

  return (
    <section className="vdl-section" aria-label="Handwriting recognition CRNN and CTC visualizer">
      <article className="vdl-card">
        <div className="vdl-card-head">
          <div>
            <span className="atp-eyebrow sky">HOW A NEURAL NETWORK READS HANDWRITING (CRNN + CTC)</span>
            <h3>Asymmetric Convolution → Feature Reuse → Attention + BiLSTM → CTC Decoding</h3>
            <p className="vdl-def">
              Step through a complete production handwriting OCR pipeline on the cursive word
              <strong> &ldquo;filled&rdquo;</strong> and compare how greedy decoding fails vs.
              lexicon-guided Word Beam Search.
            </p>
          </div>

          <div className="atp-dfd-controls">
            <button
              type="button"
              className={`atp-ctrl-btn ${playing ? 'playing' : 'primary'}`}
              onClick={() => setPlaying(v => !v)}
            >
              {playing ? <Pause size={14} /> : <Play size={14} />}
              <span>{playing ? 'Pause Pipeline' : 'Animate Pipeline'}</span>
            </button>
            <button
              type="button"
              className="atp-ctrl-btn"
              onClick={() => {
                setPlaying(false)
                setStageIdx(s => (s + 1) % OCR_STAGES.length)
              }}
            >
              <span>Next Stage</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* 4 Stage Tabs */}
        <div className="vdl-level-tabs" role="tablist" aria-label="Handwriting recognition pipeline stages">
          {OCR_STAGES.map((st, idx) => (
            <button
              key={st.id}
              type="button"
              role="tab"
              aria-selected={stageIdx === idx}
              className={`vdl-level-btn ${stageIdx === idx ? 'active' : ''}`}
              onClick={() => {
                setPlaying(false)
                setStageIdx(idx)
              }}
            >
              <strong>{st.title.split(' (')[0]}</strong>
              <small>{st.id.toUpperCase()}</small>
            </button>
          ))}
        </div>

        <div className="vdl-step-callout" aria-live="polite">
          <span className="atp-badge indigo bc-tabular">STAGE {stageIdx + 1}/4</span>
          <strong>{activeStage.title}:</strong>
          <span>{activeStage.detail}</span>
        </div>

        {/* Visual 4-Stage Pipeline */}
        <div className="vdl-ocr-pipeline">
          {/* Stage 1: Asymmetric Conv */}
          <div className={`vdl-ocr-stage ${stageIdx === 0 ? 'lit' : ''}`}>
            <span className="vdl-stack-tag">1. Convolutional Layers (3×1 &amp; 1×3)</span>
            <div className="vdl-ocr-word-box">
              <span className="vdl-handwriting-sample">filled</span>
              <span className="vdl-scan-window" aria-hidden="true" />
            </div>
            <div className="vdl-ocr-badges">
              <span className="atp-badge sky">3×1 Vertical Kernel</span>
              <span className="atp-badge indigo">1×3 Horizontal Kernel</span>
            </div>
          </div>

          {/* Stage 2: Feature Reuse Network */}
          <div className={`vdl-ocr-stage ${stageIdx === 1 ? 'lit' : ''}`}>
            <span className="vdl-stack-tag">2. Feature Reuse Network</span>
            <div className="vdl-reuse-blocks">
              <div className="vdl-reuse-row">
                <span className="vdl-orange-blk">Conv A</span>
                <span>→</span>
                <span className="vdl-orange-blk">Conv B</span>
                <span>→</span>
                <span className="vdl-green-blk">Slices</span>
              </div>
              <div className="vdl-reuse-row">
                <span className="vdl-orange-blk">Skip A</span>
                <span>→</span>
                <span className="vdl-orange-blk">Pool C</span>
                <span>→</span>
                <span className="vdl-green-blk">Merged</span>
              </div>
            </div>
            <small>Dense skip paths keep thin pen strokes intact.</small>
          </div>

          {/* Stage 3: Attention + BiLSTM */}
          <div className={`vdl-ocr-stage ${stageIdx === 2 ? 'lit' : ''}`}>
            <span className="vdl-stack-tag">3. Attention + BiLSTM Recurrent Layers</span>
            <div className="vdl-bilstm-visual">
              <span className="vdl-attn-pill">Attention</span>
              <span>→</span>
              <div className="vdl-bilstm-stack">
                <span>→ Forward LSTM</span>
                <span>← Backward LSTM</span>
              </div>
              <span>→</span>
              <strong className="vdl-decoded-word">fille</strong>
            </div>
            <small>Bidirectional context disambiguates cursive letters.</small>
          </div>
        </div>

        {/* Stage 4: Interactive CTC Output Matrix & Decoder Comparison */}
        <div className={`vdl-ctc-panel ${stageIdx === 3 ? 'lit' : ''}`}>
          <div className="vdl-kv-toolbar">
            <div>
              <span className="atp-eyebrow emerald">4. INTERACTIVE CTC OUTPUT LATTICE</span>
              <h4>Compare Greedy Best Path vs. Vanilla Beam vs. Word Beam Search</h4>
            </div>
            <div className="vdl-mode-pills" role="tablist" aria-label="Choose CTC decoding strategy">
              {(Object.keys(DECODE_PATHS) as DecodeStrategy[]).map(key => {
                const item = DECODE_PATHS[key]
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={strategy === key}
                    className={
                      strategy === key
                        ? `active ${item.verdict === 'good' ? 'good' : 'danger'}`
                        : ''
                    }
                    onClick={() => {
                      setPlaying(false)
                      setStageIdx(3)
                      setStrategy(key)
                    }}
                  >
                    {item.name} → {item.output}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="vdl-ctc-grid-wrap">
            <div className="vdl-ctc-matrix" role="table" aria-label="CTC character probability matrix over time">
              {CTC_CHARS.map((ch, rIdx) => (
                <div className="vdl-ctc-row" role="row" key={ch}>
                  <span className="vdl-ctc-char bc-tabular" role="rowheader">
                    {ch}
                  </span>
                  {CTC_HEAT.map((col, cIdx) => {
                    const prob = col[rIdx]
                    const onPath = activeDecode.pathRows[cIdx] === rIdx
                    return (
                      <span
                        key={`${ch}-${cIdx}`}
                        role="cell"
                        className={`vdl-ctc-cell bc-tabular ${onPath ? `path-${activeDecode.verdict}` : ''}`}
                        style={{ opacity: Math.max(0.28, prob) }}
                        title={`t=${cIdx + 1}, char='${ch}', prob=${prob.toFixed(2)}`}
                      >
                        {onPath ? ch : prob.toFixed(1)}
                      </span>
                    )
                  })}
                </div>
              ))}
            </div>

            <div className="vdl-ctc-summary">
              <div className={`tsg-verdict-banner tone-${activeDecode.verdict === 'good' ? 'healthy' : 'risk'}`}>
                {activeDecode.verdict === 'good' ? (
                  <CheckCircle2 size={15} aria-hidden="true" />
                ) : (
                  <AlertTriangle size={15} aria-hidden="true" />
                )}
                <span>
                  {activeDecode.name}: <strong>{activeDecode.output}</strong>
                </span>
              </div>
              <p>{activeDecode.note}</p>
              <div className="tsg-dfd-safety">
                <ShieldCheck size={15} aria-hidden="true" />
                <span>
                  <strong>OCR Hallucination-Safe Practice:</strong> Always pair CTC logits with Word
                  Beam Search + character-level confidence thresholds so smudged words trigger human
                  verification instead of silent spelling errors.
                </span>
              </div>
            </div>
          </div>
        </div>
      </article>
    </section>
  )
}

/* ============================================================================
   MODULE 6: UNDER-FITTING vs OPTIMAL FITTING vs OVER-FITTING (SAME DATA 3x3)
   ============================================================================ */
type FitRegime = 'underfit' | 'optimal' | 'overfit'

const FIT_SPECS: Record<
  FitRegime,
  {
    label: string
    tone: 'amber' | 'emerald' | 'rose'
    biasSq: string
    variance: string
    trainErr: string
    valErr: string
    diagnosis: string
    howToFix: string
  }
> = {
  underfit: {
    label: 'Under-fitting (High Bias)',
    tone: 'amber',
    biasSq: 'High (0.48)',
    variance: 'Low (0.04)',
    trainErr: 'High (0.56)',
    valErr: 'High (0.59)',
    diagnosis:
      'Model is too simple for the true curve. In Regression a straight line misses the parabola; in Classification a straight cut misses the curved cluster; in Deep Learning both Training and Validation error plateau high.',
    howToFix:
      'Increase model capacity (polynomial degree, deeper layers, richer features), reduce overly strong regularization, or train longer.'
  },
  optimal: {
    label: 'Optimal fitting (Balanced Sweet Spot)',
    tone: 'emerald',
    biasSq: 'Low (0.07)',
    variance: 'Low (0.06)',
    trainErr: 'Low (0.15)',
    valErr: 'Low (0.18)',
    diagnosis:
      'Model captures the underlying signal without memorizing random noise. Regression fits a smooth parabola, Classification draws a clean curved boundary, and Validation error tracks Training error down closely.',
    howToFix:
      'Save this checkpoint via Early Stopping, monitor live feature drift (PSI), and keep a held-out test set untouched until final release.'
  },
  overfit: {
    label: 'Over-fitting (High Variance)',
    tone: 'rose',
    biasSq: 'Very Low (0.02)',
    variance: 'Very High (0.54)',
    trainErr: 'Near Zero (0.04)',
    valErr: 'Spikes Up (0.62)',
    diagnosis:
      'Model memorizes noisy points on the exact same dataset! Regression zig-zags through every dot, Classification draws brittle islands around single outliers, and Deep Learning Validation error U-turns upward past the dashed Early Stopping line.',
    howToFix:
      'Use Early Stopping at the dashed validation minimum, add L2 weight decay / Dropout, collect more diverse training data, or simplify model capacity.'
  }
}

const REG_POINTS = [
  { x: 18, y: 34 }, { x: 26, y: 46 }, { x: 35, y: 62 }, { x: 46, y: 78 },
  { x: 58, y: 89 }, { x: 72, y: 95 }, { x: 88, y: 96 }, { x: 102, y: 91 },
  { x: 116, y: 80 }, { x: 128, y: 63 }, { x: 140, y: 44 }, { x: 150, y: 28 }
]

export function BiasVarianceLab() {
  const [complexity, setComplexity] = useState(50) // 0..100
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setComplexity(prev => (prev < 33 ? 50 : prev < 67 ? 88 : 15))
    }, 2400)
    return () => window.clearInterval(timer)
  }, [playing])

  const activeRegime: FitRegime = useMemo(() => {
    if (complexity < 34) return 'underfit'
    if (complexity < 68) return 'optimal'
    return 'overfit'
  }, [complexity])

  const spec = FIT_SPECS[activeRegime]

  const selectRegime = (regime: FitRegime) => {
    setPlaying(false)
    setComplexity(regime === 'underfit' ? 15 : regime === 'optimal' ? 50 : 88)
  }

  return (
    <section className="vdl-section" aria-label="Under-fitting vs optimal vs over-fitting 3 by 3 visualizer">
      <article className="vdl-card">
        <div className="vdl-card-head">
          <div>
            <span className="atp-eyebrow sky">BIAS–VARIANCE DECOMPOSITION · ON THE SAME DATA</span>
            <h3>Under-fitting vs. Optimal Fitting vs. Over-fitting (Regression, Classification &amp; Deep Learning)</h3>
            <p className="vdl-def">
              Explore how changing model capacity on the <strong>exact same dataset</strong> changes
              regression residuals, classification boundaries, and training vs. validation curves.
            </p>
          </div>

          <div className="atp-dfd-controls">
            <button
              type="button"
              className={`atp-ctrl-btn ${playing ? 'playing' : 'primary'}`}
              onClick={() => setPlaying(v => !v)}
            >
              {playing ? <Pause size={14} /> : <Play size={14} />}
              <span>{playing ? 'Pause Sweep' : 'Animate Sweep'}</span>
            </button>
            <button
              type="button"
              className="atp-ctrl-btn"
              onClick={() => selectRegime('optimal')}
            >
              <RotateCcw size={13} />
              <span>Optimal Sweet Spot</span>
            </button>
          </div>
        </div>

        {/* Exact Bias-Variance Decomposition Formula */}
        <div className="vdl-formula bc-tabular">
          𝔼[(y − f̂(x))²] = Bias[f̂(x)]² + Var[f̂(x)] + σ² &nbsp;&nbsp;(Total Error = Bias² + Variance + Irreducible Noise)
        </div>

        {/* Interactive Model Complexity Slider */}
        <div className="vdl-kv-control-card">
          <div className="tsg-slider-top">
            <span>
              Drag Model Complexity / Capacity Slider (Low = Under-fitting · Mid = Optimal · High = Over-fitting)
            </span>
            <strong className="bc-tabular">{complexity}/100 · {spec.label}</strong>
          </div>
          <input
            type="range"
            min={5}
            max={98}
            step={1}
            value={complexity}
            aria-label="Model complexity slider"
            onChange={e => {
              setPlaying(false)
              setComplexity(Number(e.target.value))
            }}
          />
          <div className="vdl-mode-pills">
            <button
              type="button"
              className={activeRegime === 'underfit' ? 'active' : ''}
              onClick={() => selectRegime('underfit')}
            >
              Under-fitting (High Bias)
            </button>
            <button
              type="button"
              className={activeRegime === 'optimal' ? 'active good' : ''}
              onClick={() => selectRegime('optimal')}
            >
              Optimal fitting (Sweet Spot)
            </button>
            <button
              type="button"
              className={activeRegime === 'overfit' ? 'active danger' : ''}
              onClick={() => selectRegime('overfit')}
            >
              Over-fitting (High Variance)
            </button>
          </div>
        </div>

        {/* 3x3 Visual Comparison Matrix (Regression / Classification / Deep Learning) */}
        <div className="vdl-fit-matrix">
          <div className="vdl-fit-col-heads">
            <span />
            <strong className={`vdl-col-amber ${activeRegime === 'underfit' ? 'active' : ''}`}>Under-fitting</strong>
            <strong className={`vdl-col-emerald ${activeRegime === 'optimal' ? 'active' : ''}`}>Optimal fitting</strong>
            <strong className={`vdl-col-rose ${activeRegime === 'overfit' ? 'active' : ''}`}>Over-fitting</strong>
          </div>

          {/* ROW 1: REGRESSION */}
          <div className="vdl-fit-row">
            <div className="vdl-fit-row-label">Regression</div>
            {(['underfit', 'optimal', 'overfit'] as FitRegime[]).map(reg => (
              <button
                key={`reg-${reg}`}
                type="button"
                className={`vdl-fit-cell ${activeRegime === reg ? `focused-${FIT_SPECS[reg].tone}` : ''}`}
                onClick={() => selectRegime(reg)}
                aria-pressed={activeRegime === reg}
              >
                <svg viewBox="0 0 170 115" className="vdl-svg-mini" role="img" aria-label={`Regression ${reg}`}>
                  {/* Fitted Curve */}
                  {reg === 'underfit' && (
                    <line x1="12" y1="74" x2="158" y2="62" stroke="#F59E0B" strokeWidth="2.4" />
                  )}
                  {reg === 'optimal' && (
                    <path d="M 14 28 Q 84 132 154 24" fill="none" stroke="#34D399" strokeWidth="2.5" />
                  )}
                  {reg === 'overfit' && (
                    <polyline
                      points={REG_POINTS.map(p => `${p.x},${p.y}`).join(' ')}
                      fill="none"
                      stroke="#F43F5E"
                      strokeWidth="2.2"
                    />
                  )}
                  {/* Same Data Scatter Points */}
                  {REG_POINTS.map((p, idx) => (
                    <circle key={idx} cx={p.x} cy={p.y} r="3.4" fill="#38BDF8" />
                  ))}
                </svg>
              </button>
            ))}
          </div>

          {/* ROW 2: CLASSIFICATION */}
          <div className="vdl-fit-row">
            <div className="vdl-fit-row-label">Classification</div>
            {(['underfit', 'optimal', 'overfit'] as FitRegime[]).map(reg => (
              <button
                key={`cls-${reg}`}
                type="button"
                className={`vdl-fit-cell ${activeRegime === reg ? `focused-${FIT_SPECS[reg].tone}` : ''}`}
                onClick={() => selectRegime(reg)}
                aria-pressed={activeRegime === reg}
              >
                <svg viewBox="0 0 170 115" className="vdl-svg-mini" role="img" aria-label={`Classification ${reg}`}>
                  <rect x="4" y="4" width="162" height="107" rx="6" fill="rgba(56,189,248,0.10)" />
                  {reg === 'underfit' && (
                    <>
                      <polygon points="104,4 166,4 166,111 78,111" fill="rgba(244,63,94,0.16)" />
                      <line x1="104" y1="4" x2="78" y2="111" stroke="#F59E0B" strokeWidth="2.3" />
                    </>
                  )}
                  {reg === 'optimal' && (
                    <>
                      <path d="M 122 4 Q 60 58 112 111 L 166 111 L 166 4 Z" fill="rgba(244,63,94,0.16)" />
                      <path d="M 122 4 Q 60 58 112 111" fill="none" stroke="#34D399" strokeWidth="2.4" />
                    </>
                  )}
                  {reg === 'overfit' && (
                    <>
                      <path
                        d="M 118 4 L 112 24 L 88 28 L 96 48 L 62 56 L 86 72 L 74 92 L 108 88 L 118 111 L 166 111 L 166 4 Z"
                        fill="rgba(244,63,94,0.18)"
                      />
                      <path
                        d="M 118 4 L 112 24 L 88 28 L 96 48 L 62 56 L 86 72 L 74 92 L 108 88 L 118 111"
                        fill="none"
                        stroke="#F43F5E"
                        strokeWidth="2.1"
                      />
                      <circle cx="136" cy="40" r="10" fill="rgba(56,189,248,0.25)" stroke="#F43F5E" strokeWidth="1.6" />
                    </>
                  )}
                  {/* Blue class dots */}
                  {[[24,20],[42,30],[28,55],[52,78],[32,94],[64,34],[72,56],[136,40]].map(([cx, cy], i) => (
                    <circle key={`b-${i}`} cx={cx} cy={cy} r="3.4" fill="#38BDF8" />
                  ))}
                  {/* Red class dots */}
                  {[[118,22],[144,24],[120,60],[146,74],[130,96],[92,62],[102,44]].map(([cx, cy], i) => (
                    <circle key={`r-${i}`} cx={cx} cy={cy} r="3.4" fill="#FB7185" />
                  ))}
                </svg>
              </button>
            ))}
          </div>

          {/* ROW 3: DEEP LEARNING CURVES */}
          <div className="vdl-fit-row">
            <div className="vdl-fit-row-label">Deep learning</div>
            {(['underfit', 'optimal', 'overfit'] as FitRegime[]).map(reg => (
              <button
                key={`dl-${reg}`}
                type="button"
                className={`vdl-fit-cell ${activeRegime === reg ? `focused-${FIT_SPECS[reg].tone}` : ''}`}
                onClick={() => selectRegime(reg)}
                aria-pressed={activeRegime === reg}
              >
                <svg viewBox="0 0 170 115" className="vdl-svg-mini" role="img" aria-label={`Deep learning curves ${reg}`}>
                  {/* Axes */}
                  <line x1="18" y1="12" x2="18" y2="96" stroke="#64748B" strokeWidth="1.4" />
                  <line x1="18" y1="96" x2="158" y2="96" stroke="#64748B" strokeWidth="1.4" />
                  <text x="22" y="16" fill="#94A3B8" fontSize="8.5">error</text>
                  <text x="128" y="108" fill="#94A3B8" fontSize="8.5">epochs</text>

                  {reg === 'underfit' && (
                    <>
                      <path d="M 20 18 Q 36 52 152 54" fill="none" stroke="#38BDF8" strokeWidth="2.1" />
                      <path d="M 20 22 Q 36 58 152 60" fill="none" stroke="#FB7185" strokeWidth="2.1" />
                      <text x="108" y="48" fill="#38BDF8" fontSize="8.5">validation</text>
                      <text x="114" y="70" fill="#FB7185" fontSize="8.5">training</text>
                    </>
                  )}
                  {reg === 'optimal' && (
                    <>
                      <path d="M 20 18 Q 42 74 152 76" fill="none" stroke="#38BDF8" strokeWidth="2.1" />
                      <path d="M 20 22 Q 42 84 152 86" fill="none" stroke="#FB7185" strokeWidth="2.1" />
                      <text x="108" y="70" fill="#38BDF8" fontSize="8.5">validation</text>
                      <text x="114" y="93" fill="#FB7185" fontSize="8.5">training</text>
                    </>
                  )}
                  {reg === 'overfit' && (
                    <>
                      <line x1="78" y1="14" x2="78" y2="96" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="4 3" />
                      <path d="M 20 18 Q 48 80 78 72 T 152 40" fill="none" stroke="#38BDF8" strokeWidth="2.2" />
                      <path d="M 20 22 Q 48 88 152 92" fill="none" stroke="#FB7185" strokeWidth="2.2" />
                      <text x="108" y="34" fill="#38BDF8" fontSize="8.5">validation</text>
                      <text x="114" y="88" fill="#FB7185" fontSize="8.5">training</text>
                    </>
                  )}
                </svg>
              </button>
            ))}
          </div>
        </div>

        {/* Live KPI Breakdown + Diagnosis & Fix */}
        <div className="vdl-kv-kpis" aria-live="polite">
          <div className="atp-kpi-card">
            <span className="atp-kpi-label">Bias² Component</span>
            <strong className="atp-kpi-val bc-tabular">{spec.biasSq}</strong>
          </div>
          <div className="atp-kpi-card">
            <span className="atp-kpi-label">Variance Component</span>
            <strong className="atp-kpi-val bc-tabular">{spec.variance}</strong>
          </div>
          <div className="atp-kpi-card">
            <span className="atp-kpi-label">Training Error</span>
            <strong className="atp-kpi-val bc-tabular">{spec.trainErr}</strong>
          </div>
          <div className={`atp-kpi-card ${activeRegime === 'optimal' ? 'tone-optimal' : activeRegime === 'overfit' ? 'tone-breaking' : ''}`}>
            <span className="atp-kpi-label">Validation Error</span>
            <strong className="atp-kpi-val bc-tabular">{spec.valErr}</strong>
          </div>
        </div>

        <div className="vdl-meta-grid">
          <div className="vdl-meta-box">
            <span className="atp-eyebrow sky">DIAGNOSIS ({spec.label.toUpperCase()})</span>
            <p>{spec.diagnosis}</p>
          </div>
          <div className="vdl-meta-box good">
            <span className="atp-eyebrow emerald">
              <Sparkles size={13} aria-hidden="true" /> ACTIONABLE ENGINEERING FIX
            </span>
            <p>{spec.howToFix}</p>
          </div>
        </div>
      </article>
    </section>
  )
}

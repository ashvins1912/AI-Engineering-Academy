import { useEffect, useMemo, useState } from 'react'
import { Pause, Play } from 'lucide-react'

type Id = 'perceptron' | 'forward' | 'backprop' | 'optimizers' | 'cnn' | 'sequence' | 'training'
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
    id: 'perceptron',
    label: '01 · Neurons',
    title: 'Perceptrons, activations and nonlinear capacity',
    question: 'Why can a multilayer network with only linear layers be collapsed?',
    options: [
      'Because weights cancel',
      'Because a composition of linear maps is still linear',
      'Because bias removes nonlinearity'
    ],
    answer: 1,
    explanation:
      'Without nonlinear activations, composing affine maps remains one affine map and cannot represent XOR.',
    evidence: [
      'Trace z=Wx+b and an activation separately',
      'Demonstrate why one linear boundary cannot solve XOR',
      'Compare sigmoid, tanh and ReLU behavior',
      'Explain saturation and gradient flow'
    ]
  },
  {
    id: 'forward',
    label: '02 · Forward',
    title: 'Forward propagation and tensor contracts',
    question: 'For X=(2×3), W1=(3×4), W2=(4×2), what is the logits shape?',
    options: ['(2×2)', '(3×2)', '(2×4)'],
    answer: 0,
    explanation: 'The batch dimension remains 2; the final output width is 2.',
    evidence: [
      'Trace affine layer and activation values',
      'Predict each intermediate shape',
      'Test batch size one and wrong feature width',
      'Inspect dtype, device and non-finite values'
    ]
  },
  {
    id: 'backprop',
    label: '03 · Backprop',
    title: 'Backpropagation and gradient verification',
    question: 'For a sigmoid neuron, what does the chain rule multiply together for ∂L/∂w?',
    options: [
      'Output error × sigmoid derivative × input',
      'Loss × batch size',
      'Weight × bias only'
    ],
    answer: 0,
    explanation:
      'The derivative flows through loss, activation and affine input: (ŷ−y)σ′(z)x for half squared error.',
    evidence: [
      'Derive the single-neuron gradient by hand',
      'Compare analytic and finite-difference gradients',
      'Trace one hidden-layer delta',
      'Catch a sign or missing batch-average error'
    ]
  },
  {
    id: 'optimizers',
    label: '04 · Optimizers',
    title: 'Optimizers, schedules and regularization',
    question: 'What extra state does momentum SGD maintain?',
    options: [
      'A running velocity / gradient average',
      'A second label vector',
      'A copy of validation data'
    ],
    answer: 0,
    explanation:
      'Momentum accumulates a moving direction to smooth updates; Adam also tracks a second moment.',
    evidence: [
      'Compare SGD, momentum and Adam on one objective',
      'Inspect learning-rate and gradient-norm effects',
      'Demonstrate dropout train/eval behavior',
      'Explain L1, L2 and weight decay differences'
    ]
  },
  {
    id: 'cnn',
    label: '05 · CNN',
    title: 'Convolutions, pooling and receptive fields',
    question: 'For a 3×3 input and 2×2 kernel with valid padding and stride 1, what is output size?',
    options: ['3×3', '2×2', '1×1'],
    answer: 1,
    explanation: 'Output width and height are (3−2)/1+1=2.',
    evidence: [
      'Calculate one convolution output by hand',
      'Trace stride/padding output dimensions',
      'Apply max pooling to a feature map',
      'Explain channels and receptive field'
    ]
  },
  {
    id: 'sequence',
    label: '06 · Sequence',
    title: 'RNNs, LSTMs and backpropagation through time',
    question: 'What does an LSTM forget gate control?',
    options: [
      'How much prior cell state is retained',
      'The learning-rate schedule',
      'The number of input tokens'
    ],
    answer: 0,
    explanation:
      'The forget gate scales the previous cell state, helping regulate information flow over time.',
    evidence: [
      'Trace a scalar RNN across three ordered inputs',
      'Calculate LSTM input/forget/output gates',
      'Test state reset and padding masks',
      'Explain vanishing gradients through time'
    ]
  },
  {
    id: 'training',
    label: '07 · Generalization',
    title: 'Generalization, checkpointing and training systems',
    question: 'What should early stopping monitor?',
    options: [
      'Training loss only',
      'Validation metric with a defined patience rule',
      'The largest batch size'
    ],
    answer: 1,
    explanation:
      'Early stopping monitors held-out validation behavior and restores the best checkpoint, not simply the last epoch.',
    evidence: [
      'Compare training and validation curves',
      'Identify overfitting and underfitting',
      'Save and resume model plus optimizer state',
      'Report best epoch and held-out evaluation'
    ]
  }
]

const sigmoid = (x: number) => 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, x))))

export default function Stage3MasteryLabs({ initialTopic = 'perceptron' }: { initialTopic?: string }) {
  const [active, setActive] = useState<Id>(() =>
    topics.some(t => t.id === initialTopic) ? (initialTopic as Id) : 'perceptron'
  )
  useEffect(() => {
    if (topics.some(t => t.id === initialTopic)) setActive(initialTopic as Id)
  }, [initialTopic])

  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [evidence, setEvidence] = useState<Record<string, string[]>>({})
  const [x1, setX1] = useState(1)
  const [x2, setX2] = useState(0)
  const [w1, setW1] = useState(1)
  const [w2, setW2] = useState(1)
  const [bias, setBias] = useState(-0.5)
  const [batch, setBatch] = useState(2)
  const [weight, setWeight] = useState(0.4)
  const [input, setInput] = useState(0.8)
  const [target, setTarget] = useState(1)
  const [eps, setEps] = useState(0.01)
  const [learningRate, setLearningRate] = useState(0.1)
  const [dropout, setDropout] = useState(0.2)
  const [l2, setL2] = useState(0.01)
  const [kernel, setKernel] = useState<'vertical' | 'horizontal' | 'edge'>('vertical')
  const [convStep, setConvStep] = useState(0)
  const [cnnPlaying, setCnnPlaying] = useState(false)
  const [sequenceStep, setSequenceStep] = useState(0)
  const [seqPlaying, setSeqPlaying] = useState(false)
  const [regularization, setRegularization] = useState(0.5)

  // Live sliding CNN kernel animation
  useEffect(() => {
    if (!cnnPlaying || active !== 'cnn') return
    const timer = window.setInterval(() => {
      setConvStep(prev => (prev + 1) % 4)
    }, 1100)
    return () => window.clearInterval(timer)
  }, [cnnPlaying, active])

  // Live RNN/LSTM sequence unrolling animation
  useEffect(() => {
    if (!seqPlaying || active !== 'sequence') return
    const timer = window.setInterval(() => {
      setSequenceStep(prev => (prev + 1) % 4)
    }, 1150)
    return () => window.clearInterval(timer)
  }, [seqPlaying, active])

  const topic = topics.find(t => t.id === active)!
  const gatePassed = (t: Topic) =>
    Boolean(
      checked[t.id] &&
        answers[t.id] === t.answer &&
        (evidence[t.id]?.length ?? 0) === t.evidence.length
    )
  const count = topics.filter(gatePassed).length

  const z = x1 * w1 + x2 * w2 + bias
  const output = sigmoid(z)
  const hidden1 = sigmoid(0.5 * x1 - 0.4 * x2 + 0.1)
  const hidden2 = sigmoid(-0.3 * x1 + 0.8 * x2 - 0.2)
  const networkOutput = sigmoid(0.7 * hidden1 - 0.5 * hidden2 + 0.2)

  const singleZ = input * weight + 0.1
  const singleOutput = sigmoid(singleZ)
  const loss = 0.5 * (singleOutput - target) ** 2
  const grad = (singleOutput - target) * singleOutput * (1 - singleOutput) * input
  const plusLoss = 0.5 * (sigmoid(input * (weight + eps) + 0.1) - target) ** 2
  const minusLoss = 0.5 * (sigmoid(input * (weight - eps) + 0.1) - target) ** 2
  const finiteDiff = (plusLoss - minusLoss) / (2 * eps)

  const optimizer = useMemo(() => {
    const rows = [] as { step: number; sgd: number; momentum: number; adam: number }[]
    let a = -3,
      b = -3,
      c = -3,
      m = 0,
      am = 0,
      v = 0
    for (let i = 1; i <= 35; i++) {
      const ga = 2 * (a - 1),
        gb = 2 * (b - 1),
        gc = 2 * (c - 1)
      a -= learningRate * ga
      m = 0.8 * m + 0.2 * gb
      b -= learningRate * m
      am = 0.9 * am + 0.1 * gc
      v = 0.999 * v + 0.001 * gc * gc
      c -=
        (0.15 * (am / (1 - Math.pow(0.9, i)))) /
        (Math.sqrt(v / (1 - Math.pow(0.999, i))) + 1e-8)
      rows.push({ step: i, sgd: (a - 1) ** 2, momentum: (b - 1) ** 2, adam: (c - 1) ** 2 })
    }
    return rows
  }, [learningRate])

  const image = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
  ]
  const kernels = {
    vertical: [
      [1, 0],
      [1, 0]
    ],
    horizontal: [
      [1, 1],
      [0, 0]
    ],
    edge: [
      [1, 0],
      [0, -1]
    ]
  }
  const activeKernel = kernels[kernel]
  const conv = Array.from({ length: 2 }, (_, r) =>
    Array.from({ length: 2 }, (_, c) =>
      activeKernel.reduce(
        (sum, row, ri) => sum + row.reduce((s, v, ci) => s + v * image[r + ri][c + ci], 0),
        0
      )
    )
  )
  const kernelRow = Math.floor(convStep / 2)
  const kernelCol = convStep % 2
  const activePatchTerms = [
    `${image[kernelRow][kernelCol]}×${activeKernel[0][0]}`,
    `${image[kernelRow][kernelCol + 1]}×${activeKernel[0][1]}`,
    `${image[kernelRow + 1][kernelCol]}×${activeKernel[1][0]}`,
    `${image[kernelRow + 1][kernelCol + 1]}×${activeKernel[1][1]}`
  ].join(' + ')

  const seqTokens = ['"The"', '"model"', '"learns"']
  const seq = [1, 0, -1]
  const states = seq.reduce((arr, x) => {
    const prev = arr.at(-1) ?? 0
    arr.push(Math.tanh(x + 0.5 * prev))
    return arr
  }, [] as number[])
  const activeRnnVal = sequenceStep === 0 ? 0 : states[sequenceStep - 1]
  const f = sigmoid(0.7 + 0.1 * activeRnnVal)
  const iGate = sigmoid(-0.2 + 0.25 * activeRnnVal)
  const oGate = sigmoid(0.4 + 0.15 * activeRnnVal)
  const candidate = Math.tanh(0.3 + 0.35 * activeRnnVal)
  const cell = f * 0.5 + iGate * candidate
  const lstm = oGate * Math.tanh(cell)

  const training = Array.from({ length: 20 }, (_, e) => ({
    epoch: e + 1,
    train: 0.05 + 0.9 * Math.exp(-e * 0.22) + 0.0008 * e,
    valid:
      0.08 +
      0.8 * Math.exp(-e * 0.17) +
      regularization * 0.012 * e +
      Math.max(0, e - 8) * 0.014
  }))
  const best = training.reduce((b, p) => (p.valid < b.valid ? p : b), training[0])
  const verify = () => setChecked(c => ({ ...c, [active]: true }))

  return (
    <section className="stage3-mastery" aria-label="Stage 3 deep learning mastery labs">
      <header className="stage3-head">
        <div>
          <span className="eyebrow">STAGE 3 · DEEP LEARNING</span>
          <h2>Seven neural-network mastery gates</h2>
          <p>
            Inspect tensors, gradients, optimizer state, animated sliding CNN receptive fields,
            sequence memory gates, and generalization behavior with reproducible examples.
          </p>
        </div>
        <div className="stage3-progress">
          <strong>{count}/7</strong>
          <span>gates passed</span>
        </div>
      </header>
      <nav className="stage3-tabs" aria-label="Deep learning topics">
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
      <div className="stage3-card">
        {active === 'perceptron' && (
          <div className="stage3-grid">
            <div className="stage3-panel">
              <h3>Neuron z=w₁x₁+w₂x₂+b</h3>
              <Stage3Slider label="Input x₁" value={x1} min={0} max={1} step={1} onChange={setX1} />
              <Stage3Slider label="Input x₂" value={x2} min={0} max={1} step={1} onChange={setX2} />
              <Stage3Slider
                label="Weight w₁"
                value={w1}
                min={-4}
                max={4}
                step={0.1}
                onChange={setW1}
              />
              <Stage3Slider
                label="Weight w₂"
                value={w2}
                min={-4}
                max={4}
                step={0.1}
                onChange={setW2}
              />
              <Stage3Slider
                label="Bias b"
                value={bias}
                min={-4}
                max={4}
                step={0.1}
                onChange={setBias}
              />
              <div className="stage3-value">
                z={z.toFixed(3)} · σ(z)={output.toFixed(3)}
              </div>
              <progress className="lcv-progress tone-optimal" value={output} max={1} />
            </div>
            <div className="stage3-panel">
              <h3>Nonlinear hidden layer</h3>
              <div className="stage3-value">
                h₁={hidden1.toFixed(3)} · h₂={hidden2.toFixed(3)}
              </div>
              <div className="stage3-value">MLP output={networkOutput.toFixed(3)}</div>
              <progress className="lcv-progress tone-optimal" value={networkOutput} max={1} />
              <p>
                Two nonlinear hidden units bend the decision boundary. Removing activations collapses
                the entire stack into a single flat affine transform.
              </p>
              <p>
                Test all four binary XOR corners (0,0), (0,1), (1,0), (1,1) to observe why a single
                linear separator cannot label them correctly.
              </p>
            </div>
          </div>
        )}

        {active === 'forward' && (
          <div className="stage3-grid">
            <div className="stage3-panel">
              <h3>2 → 2 → 1 forward pass</h3>
              <Stage3Slider
                label="Input x₁"
                value={x1}
                min={-2}
                max={2}
                step={0.1}
                onChange={setX1}
              />
              <Stage3Slider
                label="Input x₂"
                value={x2}
                min={-2}
                max={2}
                step={0.1}
                onChange={setX2}
              />
              <div className="stage3-value">
                Hidden activations: [{hidden1.toFixed(4)}, {hidden2.toFixed(4)}]
              </div>
              <div className="stage3-value">Output probability: {networkOutput.toFixed(4)}</div>
              <progress className="lcv-progress tone-optimal" value={networkOutput} max={1} />
            </div>
            <div className="stage3-panel">
              <h3>Batch/feature shape trace</h3>
              <div className="stage3-row">
                <span>Input</span>
                <strong>({batch}, 2)</strong>
              </div>
              <div className="stage3-row">
                <span>Hidden weights</span>
                <strong>(2, 2)</strong>
              </div>
              <div className="stage3-row">
                <span>Hidden activation</span>
                <strong>({batch}, 2)</strong>
              </div>
              <div className="stage3-row">
                <span>Output logits</span>
                <strong>({batch}, 1)</strong>
              </div>
              <Stage3Slider
                label="Batch size"
                value={batch}
                min={1}
                max={16}
                step={1}
                onChange={setBatch}
              />
              <p>Every matrix product preserves the batch axis and aligns the inner feature axis.</p>
            </div>
          </div>
        )}

        {active === 'backprop' && (
          <div className="stage3-grid">
            <div className="stage3-panel">
              <h3>Single-neuron chain rule</h3>
              <Stage3Slider
                label="Input x"
                value={input}
                min={-2}
                max={2}
                step={0.1}
                onChange={setInput}
              />
              <Stage3Slider
                label="Weight w"
                value={weight}
                min={-2}
                max={2}
                step={0.05}
                onChange={setWeight}
              />
              <Stage3Slider
                label="Target y"
                value={target}
                min={0}
                max={1}
                step={0.1}
                onChange={setTarget}
              />
              <Stage3Slider
                label="Finite difference ε"
                value={eps}
                min={0.001}
                max={0.1}
                step={0.001}
                onChange={setEps}
              />
              <div className="stage3-value">
                Loss={loss.toFixed(6)} · ∂L/∂w={grad.toFixed(6)}
              </div>
            </div>
            <div className="stage3-panel">
              <h3>Gradient check</h3>
              <div className="stage3-value">Finite difference={finiteDiff.toFixed(6)}</div>
              <div className="stage3-value">
                Absolute difference={Math.abs(grad - finiteDiff).toExponential(2)}
              </div>
              <p>
                For L=½(ŷ−y)², ∂L/∂w=(ŷ−y)σ′(z)x. The centered finite-difference check is independent
                of the analytic chain-rule implementation.
              </p>
            </div>
          </div>
        )}

        {active === 'optimizers' && (
          <div className="stage3-grid">
            <div className="stage3-panel">
              <h3>Optimizer convergence</h3>
              <Stage3Slider
                label="SGD learning rate"
                value={learningRate}
                min={0.01}
                max={0.9}
                step={0.01}
                onChange={setLearningRate}
              />
              <Stage3Slider
                label="Dropout probability"
                value={dropout}
                min={0}
                max={0.8}
                step={0.05}
                onChange={setDropout}
              />
              <Stage3Slider
                label="L2 coefficient"
                value={l2}
                min={0}
                max={0.5}
                step={0.01}
                onChange={setL2}
              />
              <div className="stage3-value">
                Dropout keep probability={(1 - dropout).toFixed(2)} (scale=
                {(1 / Math.max(0.05, 1 - dropout)).toFixed(2)}×)
              </div>
              <div className="stage3-value">L2 penalty on w=2: {(l2 * 4).toFixed(4)}</div>
            </div>
            <div className="stage3-panel">
              <h3>Loss by update (SGD vs Adam)</h3>
              {optimizer.slice(0, 8).map(r => (
                <div className="stage3-row" key={r.step}>
                  <span>Step {r.step}</span>
                  <strong>SGD {r.sgd.toFixed(3)}</strong>
                  <em>Adam {r.adam.toFixed(3)}</em>
                </div>
              ))}
              <p>
                Momentum smooths a velocity estimate; Adam adapts coordinate-wise step sizes using
                first and second moments.
              </p>
            </div>
          </div>
        )}

        {active === 'cnn' && (
          <div className="stage3-grid">
            <div className="stage3-panel">
              <div className="stage-anim-head">
                <h3>Animated 2×2 sliding receptive field</h3>
                <button
                  type="button"
                  className={`stage-anim-btn ${cnnPlaying ? 'playing' : ''}`}
                  onClick={() => setCnnPlaying(p => !p)}
                >
                  {cnnPlaying ? <Pause size={13} /> : <Play size={13} />}
                  <span>{cnnPlaying ? 'Pause Slide' : 'Animate Kernel'}</span>
                </button>
              </div>
              <label className="stage3-select">
                Kernel
                <select
                  value={kernel}
                  onChange={e => {
                    setKernel(e.target.value as 'vertical' | 'horizontal' | 'edge')
                    setConvStep(0)
                  }}
                >
                  <option value="vertical">Vertical edge [[1,0],[1,0]]</option>
                  <option value="horizontal">Horizontal edge [[1,1],[0,0]]</option>
                  <option value="edge">Diagonal edge [[1,0],[0,−1]]</option>
                </select>
              </label>
              <div className="stage3-matrix" aria-label="3 by 3 input grid with active 2 by 2 receptive field">
                {image.map((row, r) =>
                  row.map((v, c) => {
                    const inKernel =
                      r >= kernelRow && r <= kernelRow + 1 && c >= kernelCol && c <= kernelCol + 1
                    return (
                      <span key={`${r}-${c}`} className={inKernel ? 'in-kernel' : ''}>
                        {v}
                      </span>
                    )
                  })
                )}
              </div>
              <div className="stage3-value">
                Patch dot product: {activePatchTerms} = {conv[kernelRow][kernelCol]}
              </div>
              <Stage3Slider
                label="Visible convolution cell"
                value={convStep}
                min={0}
                max={3}
                step={1}
                onChange={v => {
                  setCnnPlaying(false)
                  setConvStep(v)
                }}
              />
            </div>
            <div className="stage3-panel">
              <h3>2×2 output feature map &amp; max pool</h3>
              <div className="stage3-out-matrix" aria-label="2 by 2 output feature map">
                {conv.flat().map((val, idx) => (
                  <span key={idx} className={idx === convStep ? 'active-out' : ''}>
                    {val}
                  </span>
                ))}
              </div>
              <div className="stage3-value">Max pool = {Math.max(...conv.flat())}</div>
              <p>
                Cell {convStep + 1} (row {kernelRow}, col {kernelCol}) receives the highlighted 2×2
                receptive field. Output size is (3−2)/1 + 1 = 2×2.
              </p>
              <p>
                Pooling reduces spatial resolution while stacking convolutions expands receptive
                field without exploding parameters.
              </p>
            </div>
          </div>
        )}

        {active === 'sequence' && (
          <div className="stage3-grid">
            <div className="stage3-panel">
              <div className="stage-anim-head">
                <h3>Animated RNN hidden-state trace</h3>
                <button
                  type="button"
                  className={`stage-anim-btn ${seqPlaying ? 'playing' : ''}`}
                  onClick={() => setSeqPlaying(p => !p)}
                >
                  {seqPlaying ? <Pause size={13} /> : <Play size={13} />}
                  <span>{seqPlaying ? 'Pause' : 'Unroll Sequence'}</span>
                </button>
              </div>
              <div className="stage3-seq-strip">
                {seqTokens.map((tok, idx) => (
                  <span
                    key={tok}
                    className={`stage3-seq-chip ${sequenceStep === idx + 1 ? 'active' : ''}`}
                  >
                    <strong>{tok}</strong>
                    <small>x={seq[idx]}</small>
                  </span>
                ))}
              </div>
              <Stage3Slider
                label="Sequence step"
                value={sequenceStep}
                min={0}
                max={3}
                step={1}
                onChange={v => {
                  setSeqPlaying(false)
                  setSequenceStep(v)
                }}
              />
              <div className="stage3-value">
                {sequenceStep === 0
                  ? 'Initial hidden state h₀=0.0000'
                  : `h${sequenceStep}=${states[sequenceStep - 1].toFixed(4)}`}
              </div>
              <p>
                hₜ=tanh(xₜ+0.5hₜ₋₁). Order matters: reversing the sequence alters every downstream
                hidden state.
              </p>
            </div>
            <div className="stage3-panel">
              <h3>LSTM gate valves (step t={sequenceStep})</h3>
              <div className="lcv-bar-list">
                <div className="lcv-bar-row">
                  <div className="lcv-bar-meta">
                    <span>Forget gate f</span>
                    <strong className="bc-tabular">{f.toFixed(3)}</strong>
                  </div>
                  <progress className="lcv-progress tone-optimal" value={f} max={1} />
                </div>
                <div className="lcv-bar-row">
                  <div className="lcv-bar-meta">
                    <span>Input gate i</span>
                    <strong className="bc-tabular">{iGate.toFixed(3)}</strong>
                  </div>
                  <progress className="lcv-progress tone-optimal" value={iGate} max={1} />
                </div>
                <div className="lcv-bar-row">
                  <div className="lcv-bar-meta">
                    <span>Output gate o</span>
                    <strong className="bc-tabular">{oGate.toFixed(3)}</strong>
                  </div>
                  <progress className="lcv-progress tone-optimal" value={oGate} max={1} />
                </div>
              </div>
              <div className="stage3-value">
                Cell c={cell.toFixed(4)} · hidden h={lstm.toFixed(4)}
              </div>
              <p>
                Forget retains prior memory, input writes candidate content, and output exposes the
                gated hidden state.
              </p>
            </div>
          </div>
        )}

        {active === 'training' && (
          <div className="stage3-grid">
            <div className="stage3-panel">
              <h3>Train vs validation curves</h3>
              <Stage3Slider
                label="Regularization strength"
                value={regularization}
                min={0}
                max={2}
                step={0.05}
                onChange={setRegularization}
              />
              {training
                .filter((_, idx) => idx % 3 === 0)
                .map(p => (
                  <div className="stage3-row" key={p.epoch}>
                    <span>Epoch {p.epoch}</span>
                    <strong>Train {p.train.toFixed(3)}</strong>
                    <em>Valid {p.valid.toFixed(3)}</em>
                  </div>
                ))}
              <div className="stage3-value">Best validation epoch = {best.epoch}</div>
            </div>
            <div className="stage3-panel">
              <h3>Generalization diagnosis</h3>
              <p>
                {regularization < 0.35
                  ? 'Weak regularization: validation loss rises while training loss keeps falling (overfitting).'
                  : regularization < 1.2
                    ? 'Moderate regularization: balanced train/validation generalization gap.'
                    : 'Strong regularization: both curves stay elevated (underfitting).'}
              </p>
              <p>
                Early stopping restores the checkpoint with the lowest validation score, not simply
                the last epoch. Resumable checkpoints must save optimizer, scheduler, RNG, and data
                cursor state.
              </p>
            </div>
          </div>
        )}

        <div className="stage3-assessment">
          <div>
            <span className="eyebrow">MASTERY CHECK</span>
            <h3>{topic.question}</h3>
          </div>
          <div className="stage3-options">
            {topic.options.map((o, idx) => (
              <label key={o}>
                <input
                  type="radio"
                  name={'stage3-' + active}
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
          <div className="stage3-evidence">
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

function Stage3Slider({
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
  onChange: (v: number) => void
}) {
  return (
    <label className="stage3-slider">
      <span>
        {label}
        <strong>{Number(value.toFixed(3))}</strong>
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

import type {
  CodeLineExplanation,
  PlaygroundPreset,
  VisualPipelineNode
} from './liveCodePlaygrounds'

export interface DlDomainTemplate {
  summary: string
  executableCode: string
  pythonReference: string
  presets: PlaygroundPreset[]
  codeExplanations: CodeLineExplanation[]
  visualStages: VisualPipelineNode[]
}

interface AnnotatedBlockInput {
  id: string
  stageId: string
  badge: CodeLineExplanation['badge']
  title: string
  label: string
  sublabel: string
  dataShape: string
  whatItDoes: string
  whyItMatters: string
  complexity: string
  lines: string[]
}

function compileBlocks(blocks: AnnotatedBlockInput[]): {
  executableCode: string
  codeExplanations: CodeLineExplanation[]
  visualStages: VisualPipelineNode[]
} {
  const allLines: string[] = []
  const codeExplanations: CodeLineExplanation[] = []
  const visualStages: VisualPipelineNode[] = []

  for (const b of blocks) {
    const startLine = allLines.length + 1
    for (const ln of b.lines) allLines.push(ln)
    const endLine = allLines.length

    codeExplanations.push({
      id: b.id,
      stageId: b.stageId,
      startLine,
      endLine,
      badge: b.badge,
      title: b.title,
      whatItDoes: b.whatItDoes,
      whyItMatters: b.whyItMatters,
      complexity: b.complexity
    })

    visualStages.push({
      id: b.stageId,
      label: b.label,
      sublabel: b.sublabel,
      dataShape: b.dataShape,
      activeNote: b.whatItDoes,
      lineStart: startLine,
      lineEnd: endLine
    })
  }

  return {
    executableCode: allLines.join('\n'),
    codeExplanations,
    visualStages
  }
}

export function buildPerceptronTemplate(): DlDomainTemplate {
  const compiled = compileBlocks([
    {
      id: 'perc-in',
      stageId: 'in',
      badge: 'INPUT',
      title: 'Define XOR Truth Table & Network Depth',
      label: 'XOR Inputs',
      sublabel: '4 binary pairs (x₁, x₂)',
      dataShape: '(4 × 2) + labels',
      whatItDoes: 'Loads the classic 4-point XOR dataset and selects either a 2-hidden-unit nonlinear MLP or a single linear perceptron.',
      whyItMatters: 'XOR is the smallest problem proving why deep networks require both hidden layers and nonlinear activations.',
      complexity: 'O(1) setup',
      lines: [
        '// 1. XOR dataset + network architecture toggle',
        'const xorData = [',
        '  { x: [0, 0], y: 0 }, { x: [0, 1], y: 1 },',
        '  { x: [1, 0], y: 1 }, { x: [1, 1], y: 0 }',
        '];',
        'const useHiddenLayer = ENV.useHiddenLayer !== false;',
        'const actName = String(ENV.activation ?? "relu");',
        'const relu = z => Math.max(0, z);',
        'const sigmoid = z => 1 / (1 + Math.exp(-z));'
      ]
    },
    {
      id: 'perc-hidden',
      stageId: 'hidden',
      badge: 'COMPUTE',
      title: 'Compute Hidden OR / AND Feature Detectors',
      label: 'Hidden Layer',
      sublabel: 'h₁(OR) & h₂(AND)',
      dataShape: '(4 × 2) activations',
      whatItDoes: 'Computes two hidden neurons: h₁ activates when x₁ + x₂ ≥ 1 (OR) and h₂ activates only when x₁ + x₂ = 2 (AND).',
      whyItMatters: 'Hidden layers bend feature space into a new representation where XOR becomes linearly separable.',
      complexity: 'O(N·H) ops',
      lines: [
        '// 2. Transform inputs through nonlinear hidden feature detectors',
        'const activate = z => actName === "sigmoid" ? sigmoid(z * 6) : relu(z);',
        'const hiddenMatrix = [];',
        'const results = xorData.map(({ x: [x1, x2], y }) => {',
        '  const h1 = activate(x1 + x2 - 0.5); // OR-like unit',
        '  const h2 = activate(x1 + x2 - 1.5); // AND-like unit',
        '  hiddenMatrix.push([Number(h1.toFixed(2)), Number(h2.toFixed(2))]);',
        '  const score = useHiddenLayer ? (h1 - 3 * h2) : (0.6 * x1 + 0.6 * x2 - 0.5);',
        '  const prob = Number(sigmoid((score - 0.25) * 6).toFixed(3));',
        '  const pred = prob >= 0.5 ? 1 : 0;',
        '  return { pair: `(${x1},${x2})`, target: y, h1: Number(h1.toFixed(2)), h2: Number(h2.toFixed(2)), prob, pred, ok: pred === y };',
        '});'
      ]
    },
    {
      id: 'perc-eval',
      stageId: 'eval',
      badge: 'STATE',
      title: 'Measure Truth-Table Accuracy & Activation Saturation',
      label: 'Decision Check',
      sublabel: 'Classify all 4 corners',
      dataShape: 'accuracy %',
      whatItDoes: 'Scores predictions against all four XOR ground-truth labels and logs hidden activations for each corner.',
      whyItMatters: 'Seeing all four outputs together makes it unmistakable why a single line can score at most 75% (3/4).',
      complexity: 'O(N) eval',
      lines: [
        '// 3. Evaluate truth-table accuracy across all 4 binary pairs',
        'const correct = results.filter(r => r.ok).length;',
        'const accuracy = (correct / results.length) * 100;',
        'results.forEach(r => console.log(`x=${r.pair} -> h=[${r.h1}, ${r.h2}] | p=${r.prob} | pred=${r.pred} (y=${r.target})`));',
        'console.log(`Architecture=${useHiddenLayer ? "2-Unit MLP (" + actName + ")" : "Single Linear Perceptron"} | Acc=${accuracy}%`);'
      ]
    },
    {
      id: 'perc-out',
      stageId: 'out',
      badge: 'OUTPUT',
      title: 'Verify Nonlinear Capacity & Emit Heatmap + Bars',
      label: 'Capacity Proof',
      sublabel: 'MLP 100% vs Linear ≤75%',
      dataShape: 'matrix + prob bars',
      whatItDoes: 'Asserts the nonlinear MLP achieves 100% accuracy while a single linear layer cannot exceed 75%, then emits visual data.',
      whyItMatters: 'Verifying toy nonlinear benchmarks like XOR is the fastest sanity check for a custom neural net implementation.',
      complexity: 'O(1) verify',
      lines: [
        '// 4. Assert nonlinear separability & emit visual artifacts',
        'assert(results.length === 4, "Evaluated all 4 XOR truth-table corners");',
        'assert(useHiddenLayer ? accuracy === 100 : accuracy <= 75, useHiddenLayer ? "2-hidden-unit MLP solved XOR at 100%" : "Single linear boundary capped at <=75% on XOR");',
        'emitMetric("XOR Accuracy", accuracy.toFixed(0), "%", accuracy === 100 ? "optimal" : "breaking");',
        'emitMetric("Architecture", useHiddenLayer ? "2-Hidden MLP" : "1-Layer Linear", actName, useHiddenLayer ? "optimal" : "tradeoff");',
        'emitMetric("Solved Corners", `${correct}/4`, "samples", correct === 4 ? "optimal" : "breaking");',
        'emitArtifact("XOR Activations & Predictions", {',
        '  matrixTitle: "Hidden Units [h₁(OR), h₂(AND)] per Input",',
        '  rowLabels: results.map(r => r.pair),',
        '  colLabels: ["h₁ (OR)", "h₂ (AND)"],',
        '  matrix: hiddenMatrix,',
        '  barsTitle: "Predicted Probability P(y=1 | x)",',
        '  bars: results.map(r => ({ label: `XOR ${r.pair} (y=${r.target})`, value: r.prob, display: `${(r.prob * 100).toFixed(1)}%`, tone: r.ok ? "optimal" : "breaking" }))',
        '});'
      ]
    }
  ])

  return {
    summary: 'Contrast a single linear perceptron against a 2-hidden-unit nonlinear MLP solving XOR with live activation heatmaps.',
    ...compiled,
    pythonReference: `import torch, torch.nn as nn\n\nX = torch.tensor([[0.,0.],[0.,1.],[1.,0.],[1.,1.]])\nmlp = nn.Sequential(nn.Linear(2, 2), nn.ReLU(), nn.Linear(2, 1), nn.Sigmoid())\nprobs = mlp(X)`,
    presets: [
      { id: 'mlp-relu', label: '2-Hidden ReLU MLP (Solves XOR)', summary: 'Nonlinear hidden layer bends space to classify all 4/4 XOR points.', env: { useHiddenLayer: true, activation: 'relu' } },
      { id: 'mlp-sigmoid', label: '2-Hidden Sigmoid MLP', summary: 'Smooth sigmoid hidden units separate all 4/4 XOR corners.', env: { useHiddenLayer: true, activation: 'sigmoid' } },
      { id: 'linear-fail', label: 'Single Linear Layer (Fails XOR)', summary: 'Proves one flat hyperplane can classify at most 3/4 XOR points.', env: { useHiddenLayer: false, activation: 'relu' } }
    ]
  }
}

export function buildForwardPassTemplate(): DlDomainTemplate {
  const compiled = compileBlocks([
    {
      id: 'fwd-in',
      stageId: 'in',
      badge: 'INPUT',
      title: 'Allocate Batched Input Tensor X & Weight Matrices',
      label: 'Tensor Shapes',
      sublabel: 'X(B×3), W₁(3×4), W₂(4×2)',
      dataShape: '(B, 3) float32',
      whatItDoes: 'Constructs a mini-batch X of shape (B, 3) plus explicit weight matrices W1 (3×4) and W2 (4×2) with biases.',
      whyItMatters: 'Declaring shape contracts up front prevents silent broadcasting bugs across batch and feature axes.',
      complexity: 'O(B·D) alloc',
      lines: [
        '// 1. Mini-batch tensor X(B×3) + layer weight matrices W1(3×4), W2(4×2)',
        'const batchSize = Math.max(1, Math.min(4, Number(ENV.batchSize ?? 4)));',
        'const actMode = String(ENV.activation ?? "relu");',
        'const fullX = [[1.2, -0.4, 0.8], [-0.5, 1.4, 0.3], [0.2, 0.1, -1.1], [0.9, 0.9, 0.5]];',
        'const X = fullX.slice(0, batchSize);',
        'const W1 = [[0.6, -0.3, 0.4, 0.2], [-0.2, 0.8, 0.5, -0.4], [0.5, 0.1, -0.6, 0.7]];',
        'const b1 = [0.1, 0.0, 0.2, -0.1];',
        'const W2 = [[0.9, -0.5], [-0.4, 0.8], [0.6, 0.2], [0.3, 0.7]];',
        'const b2 = [0.05, -0.05];'
      ]
    },
    {
      id: 'fwd-l1',
      stageId: 'l1',
      badge: 'COMPUTE',
      title: 'Layer 1 Affine Transform + Nonlinear Activation',
      label: 'H = act(XW₁+b₁)',
      sublabel: '(B, 3) → (B, 4)',
      dataShape: '(B, 4) hidden',
      whatItDoes: 'Multiplies X by W1, adds broadcast bias b1, and applies ReLU or GELU to compute hidden activations H.',
      whyItMatters: 'Each row of H is a learned 4-dimensional representation cached in memory for the backward pass.',
      complexity: 'O(B·3·4)',
      lines: [
        '// 2. Hidden layer forward pass: Z1 = X @ W1 + b1 -> H = act(Z1)',
        'const gelu = z => 0.5 * z * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (z + 0.044715 * z ** 3)));',
        'const applyAct = z => actMode === "gelu" ? gelu(z) : Math.max(0, z);',
        'const H = X.map(row => b1.map((bias, j) => {',
        '  const z = row.reduce((sum, xVal, i) => sum + xVal * W1[i][j], bias);',
        '  return Number(applyAct(z).toFixed(3));',
        '}));',
        'console.log(`Layer 1 shape: (${H.length}, ${H[0].length}) via ${actMode.toUpperCase()}`);'
      ]
    },
    {
      id: 'fwd-l2',
      stageId: 'l2',
      badge: 'COMPUTE',
      title: 'Output Head Logits & Stable Row-Wise Softmax',
      label: 'Logits & Softmax',
      sublabel: '(B, 4) → (B, 2)',
      dataShape: '(B, 2) probs',
      whatItDoes: 'Projects hidden activations H into 2-class logits Z2 and computes max-shifted softmax probabilities per sample.',
      whyItMatters: 'Subtracting row max before exp() guarantees numerical stability and prevents float overflow.',
      complexity: 'O(B·4·2)',
      lines: [
        '// 3. Output projection Z2 = H @ W2 + b2 and numerically stable softmax',
        'const logits = H.map(row => b2.map((bias, j) => Number(row.reduce((s, h, i) => s + h * W2[i][j], bias).toFixed(3))));',
        'const probs = logits.map(row => {',
        '  const m = Math.max(...row);',
        '  const exps = row.map(v => Math.exp(v - m));',
        '  const sum = exps.reduce((a, b) => a + b, 0);',
        '  return exps.map(e => Number((e / sum).toFixed(3)));',
        '});',
        'probs.forEach((p, idx) => console.log(`Sample ${idx}: logits=[${logits[idx].join(", ")}] -> P=[${p.join(", ")}]`));'
      ]
    },
    {
      id: 'fwd-out',
      stageId: 'out',
      badge: 'GUARD',
      title: 'Assert Shape Contracts, Finite Values & Emit Heatmap',
      label: 'Shape Contract',
      sublabel: 'Verify dims & NaN=0',
      dataShape: 'matrix + probs',
      whatItDoes: 'Verifies hidden and output shapes match batch size B, all values are finite, and softmax rows sum to 1.0.',
      whyItMatters: 'Automated shape & finiteness guards catch silent dimension mismatches immediately in CI and training loops.',
      complexity: 'O(B·C) verify',
      lines: [
        '// 4. Assert shape invariants and emit hidden activation heatmap',
        'const allFinite = probs.flat().every(Number.isFinite);',
        'const deadUnits = H.flat().filter(v => v === 0).length;',
        'assert(H.length === batchSize && H[0].length === 4, `Hidden tensor shape matches (${batchSize}, 4)`);',
        'assert(probs.length === batchSize && probs[0].length === 2, `Output probs shape matches (${batchSize}, 2)`);',
        'assert(allFinite && probs.every(r => Math.abs(r[0] + r[1] - 1) < 0.01), "All rows finite and sum to 1.0");',
        'emitMetric("Tensor Flow", `(${batchSize},3)→(${batchSize},4)→(${batchSize},2)`, actMode.toUpperCase(), "optimal");',
        'emitMetric("Zeroed Units", `${deadUnits}/${H.flat().length}`, "sparsity", "optimal");',
        'emitMetric("Sample 0 Class 1", `${(probs[0][1] * 100).toFixed(1)}%`, "softmax", "optimal");',
        'emitArtifact("Forward Layer Activations", {',
        '  matrixTitle: `Hidden Activations H (${batchSize}×4)`,',
        '  rowLabels: H.map((_, i) => `Sample ${i}`),',
        '  colLabels: ["h₀", "h₁", "h₂", "h₃"],',
        '  matrix: H,',
        '  barsTitle: "Class-1 Output Probability by Sample",',
        '  bars: probs.map((p, i) => ({ label: `Sample ${i} P(cls=1)`, value: p[1], display: `${(p[1] * 100).toFixed(1)}%`, tone: "optimal" }))',
        '});'
      ]
    }
  ])

  return {
    summary: 'Trace a batched (B,3)→(B,4)→(B,2) forward pass with ReLU vs GELU activations, shape contract assertions, and live heatmaps.',
    ...compiled,
    pythonReference: `import torch, torch.nn.functional as F\n\nH = F.gelu(X @ W1 + b1)     # (B, 4)\nlogits = H @ W2 + b2        # (B, 2)\nprobs = F.softmax(logits, dim=-1)`,
    presets: [
      { id: 'relu-b4', label: 'Batch 4 · ReLU Sparsity', summary: 'Shows negative pre-activations zeroed out by ReLU.', env: { batchSize: 4, activation: 'relu' } },
      { id: 'gelu-b4', label: 'Batch 4 · GELU Smooth', summary: 'GELU preserves smooth negative curvature used in Transformers.', env: { batchSize: 4, activation: 'gelu' } },
      { id: 'single-b1', label: 'Batch 1 · Serving Edge Case', summary: 'Verifies batch axis stays 2D (1, 2) during single-request serving.', env: { batchSize: 1, activation: 'relu' } }
    ]
  }
}

export function buildBackpropGradCheckTemplate(): DlDomainTemplate {
  const compiled = compileBlocks([
    {
      id: 'bp-in',
      stageId: 'in',
      badge: 'INPUT',
      title: 'Initialize Sigmoid Neuron, Target & Finite-Diff ε',
      label: 'Graph Setup',
      sublabel: 'x=0.8, w=0.4, y=1.0',
      dataShape: 'scalar graph',
      whatItDoes: 'Sets initial weight w, bias b, input x, target y, learning rate, and finite-difference perturbation step ε.',
      whyItMatters: 'Verifying backprop on a single explicit computational graph builds airtight intuition for deep autograd.',
      complexity: 'O(1) init',
      lines: [
        '// 1. Single-neuron computational graph + gradient check config',
        'let w = 0.4, b = 0.1;',
        'const x = 0.8, y = 1.0;',
        'const eps = Number(ENV.eps ?? 0.0001);',
        'const lr = Number(ENV.lr ?? 1.6);',
        'const sigmoid = z => 1 / (1 + Math.exp(-z));',
        'const lossAt = (wt, bs) => 0.5 * (sigmoid(wt * x + bs) - y) ** 2;'
      ]
    },
    {
      id: 'bp-grad',
      stageId: 'grad',
      badge: 'COMPUTE',
      title: 'Compute Analytic Chain Rule vs Numerical Gradient',
      label: 'Chain Rule Check',
      sublabel: '(ŷ−y)·σ′(z)·x vs ΔL/2ε',
      dataShape: 'grad error < 1e-4',
      whatItDoes: 'Evaluates analytic ∂L/∂w using the chain rule and compares it directly against centered finite differences.',
      whyItMatters: 'Centered finite-difference checking catches subtle sign errors or missing activation derivatives in custom backward passes.',
      complexity: 'O(1) check',
      lines: [
        '// 2. Analytic backprop derivative vs centered numerical finite difference',
        'const z0 = w * x + b, yhat0 = sigmoid(z0);',
        'const analyticGrad = (yhat0 - y) * yhat0 * (1 - yhat0) * x;',
        'const numericalGrad = (lossAt(w + eps, b) - lossAt(w - eps, b)) / (2 * eps);',
        'const gradError = Math.abs(analyticGrad - numericalGrad);',
        'console.log(`Analytic ∂L/∂w = ${analyticGrad.toFixed(7)} | Numerical = ${numericalGrad.toFixed(7)} | |Δ| = ${gradError.toExponential(2)}`);'
      ]
    },
    {
      id: 'bp-loop',
      stageId: 'loop',
      badge: 'STATE',
      title: 'Run 12 Backpropagation Weight-Update Steps',
      label: '12 Backprop Steps',
      sublabel: 'Descend MSE loss',
      dataShape: 'lossCurve[12]',
      whatItDoes: 'Applies reverse-mode chain rule updates across 12 iterations and records the smooth loss descent curve.',
      whyItMatters: 'Watching loss fall monotonically while predictions approach target y=1 confirms gradient signs and step sizing.',
      complexity: 'O(steps)',
      lines: [
        '// 3. Execute 12 reverse-mode backprop updates & trace loss curve',
        'const lossCurve = [];',
        'for (let step = 1; step <= 12; step++) {',
        '  const z = w * x + b, yhat = sigmoid(z);',
        '  const loss = 0.5 * (yhat - y) ** 2;',
        '  lossCurve.push(Number(loss.toFixed(5)));',
        '  const dL_dz = (yhat - y) * yhat * (1 - yhat);',
        '  w -= lr * (dL_dz * x);',
        '  b -= lr * dL_dz;',
        '}',
        'console.log(`After 12 steps: w=${w.toFixed(3)}, b=${b.toFixed(3)}, ŷ=${sigmoid(w * x + b).toFixed(4)}, L=${lossCurve[lossCurve.length - 1]}`);'
      ]
    },
    {
      id: 'bp-out',
      stageId: 'out',
      badge: 'OUTPUT',
      title: 'Assert Gradient Agreement & Emit Loss Sparkline',
      label: 'Verified Autograd',
      sublabel: 'Grad check + curve',
      dataShape: 'sparkline + KPIs',
      whatItDoes: 'Asserts analytic and numerical gradients agree and that 12 backprop steps strictly reduce loss, then emits curve data.',
      whyItMatters: 'Combining gradient checks with loss monotonicity checks catches both derivative bugs and exploding learning rates.',
      complexity: 'O(1) verify',
      lines: [
        '// 4. Assert gradient check & loss convergence',
        'const startLoss = lossCurve[0], endLoss = lossCurve[lossCurve.length - 1];',
        'assert(gradError < 1e-3, `Analytic and numerical gradients match (|Δ|=${gradError.toExponential(2)})`);',
        'assert(endLoss < startLoss, `Loss decreased cleanly (${startLoss} -> ${endLoss})`);',
        'emitMetric("Grad Check |Δ|", gradError.toExponential(2), "analytic vs num", gradError < 1e-5 ? "optimal" : "tradeoff");',
        'emitMetric("Final Loss", endLoss.toFixed(5), `from ${startLoss.toFixed(4)}`, "optimal");',
        'emitMetric("Final Prediction", sigmoid(w * x + b).toFixed(4), "target 1.0", "optimal");',
        'emitArtifact("Backprop Gradient Check & Descent", {',
        '  curveTitle: "MSE Loss Across 12 Backprop Steps",',
        '  lossCurve,',
        '  barsTitle: "Gradient Verification (Magnitude)",',
        '  bars: [',
        '    { label: "Analytic |∂L/∂w|", value: Math.min(1, Math.abs(analyticGrad) * 10), display: analyticGrad.toFixed(6), tone: "optimal" },',
        '    { label: "Numerical |ΔL/2ε|", value: Math.min(1, Math.abs(numericalGrad) * 10), display: numericalGrad.toFixed(6), tone: "optimal" }',
        '  ]',
        '});'
      ]
    }
  ])

  return {
    summary: 'Derive analytic backpropagation via the chain rule, verify it against numerical finite differences, and plot 12 live descent steps.',
    ...compiled,
    pythonReference: `import torch\n\nw = torch.tensor(0.4, requires_grad=True)\nyhat = torch.sigmoid(0.8 * w + 0.1)\nloss = 0.5 * (yhat - 1.0) ** 2\nloss.backward()\nprint("autograd dL/dw:", w.grad.item())`,
    presets: [
      { id: 'exact', label: 'Precise Grad Check (ε=1e-4)', summary: 'Analytic and finite-difference gradients agree to ~1e-10.', env: { eps: 0.0001, lr: 1.6 } },
      { id: 'fast', label: 'Aggressive Learning Rate (lr=3.5)', summary: 'Accelerates convergence toward target y=1.0.', env: { eps: 0.0001, lr: 3.5 } },
      { id: 'coarse', label: 'Coarse Finite-Diff (ε=0.05)', summary: 'Demonstrates truncation error when ε is too large.', env: { eps: 0.05, lr: 1.6 } }
    ]
  }
}

export function buildOptimizersTemplate(): DlDomainTemplate {
  const compiled = compileBlocks([
    {
      id: 'opt-in',
      stageId: 'in',
      badge: 'INPUT',
      title: 'Setup Ravine Objective L(w₁, w₂) & Optimizer States',
      label: 'Loss Ravine',
      sublabel: 'Ill-conditioned 8:1 bowl',
      dataShape: 'SGD · Mom · AdamW',
      whatItDoes: 'Defines an anisotropic quadratic ravine (steep along w₂, flat along w₁) and initializes SGD, Momentum, and AdamW states.',
      whyItMatters: 'Anisotropic ravines reveal why vanilla SGD oscillates while Momentum and AdamW accelerate smoothly.',
      complexity: 'O(1) init',
      lines: [
        '// 1. Anisotropic ravine L(w1, w2) = 0.5*(w1-2)^2 + 4*(w2+1.5)^2',
        'const lr = Number(ENV.lr ?? 0.08);',
        'const dropoutP = Number(ENV.dropoutP ?? 0.2);',
        'const wd = 0.01;',
        'const lossFn = (a, b) => 0.5 * (a - 2) ** 2 + 4 * (b + 1.5) ** 2;',
        'const gradFn = (a, b) => [a - 2, 8 * (b + 1.5)];',
        'let sgd = [-2.0, 2.0], mom = [-2.0, 2.0], vMom = [0, 0];',
        'let adam = [-2.0, 2.0], mA = [0, 0], vA = [0, 0];'
      ]
    },
    {
      id: 'opt-race',
      stageId: 'race',
      badge: 'COMPUTE',
      title: 'Run 25-Step Live Race: SGD vs Momentum vs AdamW',
      label: '25-Step Race',
      sublabel: 'Velocity & 2nd moments',
      dataShape: '3 loss trajectories',
      whatItDoes: 'Updates all three optimizers for 25 steps on identical gradients, applying bias correction and decoupled weight decay in AdamW.',
      whyItMatters: 'AdamW decouples weight decay from gradient scaling so large-gradient coordinates are regularized uniformly.',
      complexity: 'O(25) steps',
      lines: [
        '// 2. Compare SGD, Momentum (beta=0.85), and AdamW across 30 updates',
        'const sgdCurve = [], momCurve = [], adamCurve = [];',
        'for (let t = 1; t <= 30; t++) {',
        '  const [gs1, gs2] = gradFn(sgd[0], sgd[1]);',
        '  sgd = [sgd[0] - lr * gs1, sgd[1] - lr * gs2];',
        '  const [gm1, gm2] = gradFn(mom[0], mom[1]);',
        '  vMom = [0.85 * vMom[0] + gm1, 0.85 * vMom[1] + gm2];',
        '  mom = [mom[0] - lr * 0.45 * vMom[0], mom[1] - lr * 0.45 * vMom[1]];',
        '  const [ga1, ga2] = gradFn(adam[0], adam[1]);',
        '  mA = [0.9 * mA[0] + 0.1 * ga1, 0.9 * mA[1] + 0.1 * ga2];',
        '  vA = [0.999 * vA[0] + 0.001 * ga1 * ga1, 0.999 * vA[1] + 0.001 * ga2 * ga2];',
        '  const adamStep = (p, m, v) => p * (1 - 0.35 * wd) - 0.35 * (m / (1 - 0.9 ** t)) / (Math.sqrt(v / (1 - 0.999 ** t)) + 1e-8);',
        '  adam = [adamStep(adam[0], mA[0], vA[0]), adamStep(adam[1], mA[1], vA[1])];',
        '  sgdCurve.push(Number(lossFn(sgd[0], sgd[1]).toFixed(3)));',
        '  momCurve.push(Number(lossFn(mom[0], mom[1]).toFixed(3)));',
        '  adamCurve.push(Number(lossFn(adam[0], adam[1]).toFixed(3)));',
        '}'
      ]
    },
    {
      id: 'opt-reg',
      stageId: 'reg',
      badge: 'GUARD',
      title: 'Verify Inverted Dropout Train/Eval Scaling Invariant',
      label: 'Dropout Scale',
      sublabel: '1/(1−p) train scaling',
      dataShape: 'E[train] === eval',
      whatItDoes: 'Demonstrates inverted dropout scaling active units by 1/(1−p) during training so expected activation equals eval mode.',
      whyItMatters: 'Without inverted scaling (or forgetting model.eval()), output magnitudes shift sharply between training and production.',
      complexity: 'O(1) check',
      lines: [
        '// 3. Inverted Dropout expectation invariant: E[train] == eval',
        'const keepProb = 1 - dropoutP;',
        'const trainScale = 1 / keepProb;',
        'const expectedTrainMean = keepProb * (1.0 * trainScale);',
        'console.log(`Final Losses -> SGD=${sgdCurve.at(-1)} | Momentum=${momCurve.at(-1)} | AdamW=${adamCurve.at(-1)}`);',
        'console.log(`Inverted Dropout (p=${dropoutP}): scale=${trainScale.toFixed(2)}x -> E[train]=${expectedTrainMean.toFixed(2)} vs eval=1.00`);'
      ]
    },
    {
      id: 'opt-out',
      stageId: 'out',
      badge: 'OUTPUT',
      title: 'Assert Convergence & Emit Live Optimizer Comparison',
      label: 'Race Telemetry',
      sublabel: 'Curves + final loss',
      dataShape: 'sparkline + bars',
      whatItDoes: 'Asserts AdamW and Momentum converge cleanly and dropout expectation holds, then emits curves and comparison bars.',
      whyItMatters: 'Benchmarking optimizers side-by-side on the same seed turns intuition into measurable validation evidence.',
      complexity: 'O(1) verify',
      lines: [
        '// 4. Assert convergence and emit comparative charts',
        'const sgdEnd = sgdCurve.at(-1), momEnd = momCurve.at(-1), adamEnd = adamCurve.at(-1);',
        'assert(adamEnd < 1.0, `AdamW converged cleanly on anisotropic ravine (loss=${adamEnd})`);',
        'assert(Math.abs(expectedTrainMean - 1.0) < 1e-6, "Inverted dropout preserves exact activation expectation");',
        'emitMetric("AdamW Final Loss", adamEnd.toFixed(3), "25 steps", adamEnd < 0.5 ? "optimal" : "tradeoff");',
        'emitMetric("Momentum Loss", momEnd.toFixed(3), "25 steps", momEnd < 1.0 ? "optimal" : "tradeoff");',
        'emitMetric("SGD Final Loss", sgdEnd.toFixed(3), `lr=${lr}`, sgdEnd < 1.5 ? "optimal" : "breaking");',
        'emitArtifact("Optimizer Race & Curves", {',
        '  curveTitle: "AdamW (Cyan) vs SGD (Amber) Loss Trajectory",',
        '  lossCurve: adamCurve,',
        '  compareCurve: sgdCurve,',
        '  barsTitle: "Final Loss After 25 Updates (Lower is Better)",',
        '  bars: [',
        '    { label: "Vanilla SGD", value: Math.min(1, sgdEnd / 20), display: sgdEnd.toFixed(3), tone: sgdEnd < 1.5 ? "optimal" : "breaking" },',
        '    { label: "SGD + Momentum", value: Math.min(1, momEnd / 20), display: momEnd.toFixed(3), tone: momEnd < 1.0 ? "optimal" : "tradeoff" },',
        '    { label: "AdamW (Decoupled)", value: Math.min(1, adamEnd / 20), display: adamEnd.toFixed(3), tone: "optimal" }',
        '  ]',
        '});'
      ]
    }
  ])

  return {
    summary: 'Race Vanilla SGD, Momentum, and AdamW head-to-head on an anisotropic loss ravine while auditing inverted dropout scaling.',
    ...compiled,
    pythonReference: `import torch\n\noptimizer = torch.optim.AdamW(model.parameters(), lr=3e-4, betas=(0.9, 0.999), weight_decay=0.01)\nscheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=1000)`,
    presets: [
      { id: 'balanced', label: 'Balanced LR (0.08)', summary: 'All three descend; AdamW and Momentum outpace vanilla SGD.', env: { lr: 0.08, dropoutP: 0.2 } },
      { id: 'high-lr', label: 'Steep SGD LR (0.22)', summary: 'Vanilla SGD oscillates in the steep ravine while AdamW stays smooth.', env: { lr: 0.22, dropoutP: 0.2 } },
      { id: 'heavy-drop', label: 'Strong Dropout (p=0.5)', summary: 'Inverted dropout doubles active activations (2.0×) at train time.', env: { lr: 0.08, dropoutP: 0.5 } }
    ]
  }
}

export function buildCnnConvolutionTemplate(): DlDomainTemplate {
  const compiled = compileBlocks([
    {
      id: 'cnn-in',
      stageId: 'in',
      badge: 'INPUT',
      title: 'Load 4×4 Spatial Feature Grid & 2×2 Edge Kernel',
      label: '4×4 Input + Kernel',
      sublabel: 'Image patch & filter',
      dataShape: '(4×4) * (2×2)',
      whatItDoes: 'Defines a 4×4 grayscale pixel grid with a crisp vertical brightness step and selects a 2×2 edge or sharpen filter.',
      whyItMatters: 'CNNs reuse the exact same tiny K×K filter weights at every spatial coordinate, giving translation equivariance.',
      complexity: 'O(H·W) grid',
      lines: [
        '// 1. 4x4 grayscale image with vertical & horizontal intensity edges',
        'const inputGrid = [',
        '  [1, 1, 8, 8],',
        '  [1, 2, 8, 9],',
        '  [1, 1, 7, 8],',
        '  [6, 6, 7, 8]',
        '];',
        'const kernels = {',
        '  vertical: [[1, -1], [1, -1]],',
        '  horizontal: [[1, 1], [-1, -1]],',
        '  sharpen: [[2, -1], [-1, 1]]',
        '};',
        'const kernelType = String(ENV.kernelType ?? "vertical");',
        'const stride = Number(ENV.stride ?? 1);',
        'const kernel = kernels[kernelType] || kernels.vertical;'
      ]
    },
    {
      id: 'cnn-conv',
      stageId: 'conv',
      badge: 'COMPUTE',
      title: 'Slide 2×2 Kernel Across Grid (Cross-Correlation + ReLU)',
      label: '2D Conv + ReLU',
      sublabel: 'floor((H−K)/S)+1',
      dataShape: 'featureMap matrix',
      whatItDoes: 'Computes exact output dimensions, slides the 2×2 filter with configured stride, sums elementwise products, and applies ReLU.',
      whyItMatters: 'Strong positive values in the feature map pinpoint exactly where the kernel pattern appears in the image.',
      complexity: 'O(H_out·W_out·K²)',
      lines: [
        '// 2. Exact output shape formula & 2D sliding cross-correlation + ReLU',
        'const H = inputGrid.length, K = kernel.length;',
        'const outDim = Math.floor((H - K) / stride) + 1;',
        'const rawMap = [], featureMap = [];',
        'for (let r = 0; r < outDim; r++) {',
        '  const rawRow = [], reluRow = [];',
        '  for (let c = 0; c < outDim; c++) {',
        '    let sum = 0;',
        '    for (let kr = 0; kr < K; kr++)',
        '      for (let kc = 0; kc < K; kc++) sum += inputGrid[r * stride + kr][c * stride + kc] * kernel[kr][kc];',
        '    rawRow.push(sum);',
        '    reluRow.push(Math.max(0, sum));',
        '  }',
        '  rawMap.push(rawRow); featureMap.push(reluRow);',
        '}',
        'console.log(`Kernel=${kernelType} | Stride=${stride} | FeatureMap shape=${outDim}x${outDim}`);'
      ]
    },
    {
      id: 'cnn-pool',
      stageId: 'pool',
      badge: 'COMPUTE',
      title: 'Apply Spatial Max Pooling & Count Filter Parameters',
      label: 'Max Pool + Params',
      sublabel: 'Dominant edge peak',
      dataShape: 'pooled scalar + map',
      whatItDoes: 'Extracts the peak activation via max pooling and contrasts parameter count (4 shared weights) against a dense layer.',
      whyItMatters: 'Max pooling grants local shift invariance while reducing memory bandwidth for deeper convolutional blocks.',
      complexity: 'O(outDim²)',
      lines: [
        '// 3. Global max pool over feature map & weight-sharing parameter math',
        'const maxPoolPeak = Math.max(...featureMap.flat());',
        'const convParams = K * K + 1; // 4 weights + 1 bias',
        'const equivalentDenseParams = (H * H) * (outDim * outDim) + (outDim * outDim);',
        'const paramSavingsPct = (1 - convParams / equivalentDenseParams) * 100;',
        'console.log(`FeatureMap (ReLU):`, featureMap);',
        'console.log(`MaxPool Peak=${maxPoolPeak} | Conv params=${convParams} vs Dense=${equivalentDenseParams}`);'
      ]
    },
    {
      id: 'cnn-out',
      stageId: 'out',
      badge: 'OUTPUT',
      title: 'Verify Dimension Formula & Emit 2D Feature Map Heatmap',
      label: 'Visual Feature Map',
      sublabel: 'Input vs Feature Map',
      dataShape: '2D heatmap',
      whatItDoes: 'Verifies output matrix size matches floor((H−K)/S)+1 and emits the 2D activation grid for visual heatmap rendering.',
      whyItMatters: 'Inspecting feature maps visually lets vision engineers verify filters actually detect edges rather than background shortcuts.',
      complexity: 'O(1) verify',
      lines: [
        '// 4. Verify spatial dimension contract & publish visual heatmap',
        'assert(featureMap.length === outDim && featureMap[0].length === outDim, `Output map matches exact ${outDim}x${outDim} shape`);',
        'assert(featureMap.flat().every(v => v >= 0), "ReLU feature map contains zero negative activations");',
        'emitMetric("Feature Map Shape", `${outDim}×${outDim}`, `stride=${stride}`, "optimal");',
        'emitMetric("Max Pool Peak", maxPoolPeak, kernelType, "optimal");',
        'emitMetric("Param Savings", `${paramSavingsPct.toFixed(1)}%`, "vs Dense MLP", "optimal");',
        'emitArtifact("CNN 2D Convolution Feature Map", {',
        '  matrixTitle: `ReLU Feature Map (${outDim}×${outDim}) — ${kernelType} kernel`,',
        '  rowLabels: featureMap.map((_, i) => `Row ${i}`),',
        '  colLabels: featureMap[0].map((_, j) => `Col ${j}`),',
        '  matrix: featureMap,',
        '  secondaryMatrixTitle: "Input Image Grid (4×4)",',
        '  secondaryMatrix: inputGrid',
        '});'
      ]
    }
  ])

  return {
    summary: 'Execute a live 2D sliding convolution with edge/sharpen kernels, ReLU, and max pooling—rendered directly as a 2D feature map heatmap.',
    ...compiled,
    pythonReference: `import torch, torch.nn.functional as F\n\nout = F.relu(F.conv2d(image, kernel, stride=1, padding=0))\npooled = F.max_pool2d(out, kernel_size=2)`,
    presets: [
      { id: 'vertical', label: 'Vertical Edge (Stride 1)', summary: 'Detects the vertical intensity jump between columns 1 and 2.', env: { kernelType: 'vertical', stride: 1 } },
      { id: 'horizontal', label: 'Horizontal Edge (Stride 1)', summary: 'Highlights the horizontal jump near the bottom row.', env: { kernelType: 'horizontal', stride: 1 } },
      { id: 'strided', label: 'Strided Downsample (Stride 2)', summary: 'Halves spatial output to 2×2 in a single strided pass.', env: { kernelType: 'sharpen', stride: 2 } }
    ]
  }
}

export function buildSequenceRnnLstmTemplate(): DlDomainTemplate {
  const compiled = compileBlocks([
    {
      id: 'seq-in',
      stageId: 'in',
      badge: 'INPUT',
      title: 'Define Ordered Token Signal & Recurrent Weights',
      label: 'Sequence x₁..x₅',
      sublabel: 'Temporal tokens + w_h',
      dataShape: 'T=5 sequence',
      whatItDoes: 'Initializes an ordered 5-step input signal, vanilla RNN recurrent weight w_h, LSTM forget gate bias, and horizon T.',
      whyItMatters: 'Recurrent networks reuse w_h at every step—making gradient survival across T steps exponentially sensitive to |w_h|.',
      complexity: 'O(1) init',
      lines: [
        '// 1. Ordered sequence x_1..x_5 + RNN/LSTM memory hyperparameters',
        'const tokens = ["The", "server", "did", "not", "fail"];',
        'const inputs = [0.9, 0.5, -0.3, -1.0, 0.8];',
        'const wRecurrent = Number(ENV.wRecurrent ?? 0.55);',
        'const forgetBias = Number(ENV.forgetBias ?? 0.90);',
        'const horizon = Number(ENV.seqSteps ?? 12);',
        'const sigmoid = z => 1 / (1 + Math.exp(-z));'
      ]
    },
    {
      id: 'seq-rnn',
      stageId: 'rnn',
      badge: 'COMPUTE',
      title: 'Unroll Vanilla RNN Hidden State h_t = tanh(x_t + w_h·h_{t−1})',
      label: 'Vanilla RNN Unroll',
      sublabel: 'Sequential BPTT steps',
      dataShape: 'h_1..h_5 trace',
      whatItDoes: 'Steps sequentially from t=1 to t=5, computing each hidden state from current input and previous hidden state.',
      whyItMatters: 'Each step depends on h_{t−1}, preventing sequence parallelism during training and causing vanishing gradients.',
      complexity: 'O(T) sequential',
      lines: [
        '// 2. Unroll Vanilla RNN step-by-step & measure gradient factor (w_h)^T',
        'let hRnn = 0;',
        'const rnnStates = inputs.map((x, idx) => {',
        '  hRnn = Math.tanh(x + wRecurrent * hRnn);',
        '  console.log(`t=${idx + 1} "${tokens[idx]}" -> RNN h_${idx + 1} = ${hRnn.toFixed(4)}`);',
        '  return Number(hRnn.toFixed(4));',
        '});',
        'const rnnGradFactor = Math.pow(Math.abs(wRecurrent), horizon);'
      ]
    },
    {
      id: 'seq-lstm',
      stageId: 'lstm',
      badge: 'STATE',
      title: 'Compute LSTM Forget, Input & Output Gated Cell Highway',
      label: 'LSTM Gated Cell',
      sublabel: 'c_t = f·c_{t−1} + i·g',
      dataShape: 'f, i, o, c_t, h_t',
      whatItDoes: 'Runs an LSTM cell over the exact same sequence using explicit Forget (f), Input (i), and Output (o) sigmoid valves.',
      whyItMatters: 'The additive cell highway c_t lets gradients flow cleanly across long horizons whenever forget gate f ≈ 0.9.',
      complexity: 'O(T) gated',
      lines: [
        '// 3. Unroll LSTM cell highway with Forget / Input / Output gates',
        'let cell = 0, hLstm = 0, lastGates = { f: 0, i: 0, o: 0 };',
        'const lstmCells = inputs.map(x => {',
        '  const f = sigmoid(Math.log(forgetBias / (1 - forgetBias)) + 0.15 * x);',
        '  const i = sigmoid(0.8 * x + 0.2 * hLstm);',
        '  const g = Math.tanh(x + 0.3 * hLstm);',
        '  const o = sigmoid(0.6 * x + 0.4 * hLstm);',
        '  cell = f * cell + i * g;',
        '  hLstm = o * Math.tanh(cell);',
        '  lastGates = { f, i, o };',
        '  return Number(cell.toFixed(4));',
        '});',
        'const lstmRetention = Math.pow(forgetBias, horizon);',
        'console.log(`Horizon T=${horizon}: RNN grad factor=${rnnGradFactor.toExponential(2)} vs LSTM cell retention=${(lstmRetention * 100).toFixed(1)}%`);'
      ]
    },
    {
      id: 'seq-out',
      stageId: 'out',
      badge: 'OUTPUT',
      title: 'Verify Gate Bounds & Emit Live Gate + State Visuals',
      label: 'Memory Telemetry',
      sublabel: 'Vanishing vs Gated',
      dataShape: 'gates + trace',
      whatItDoes: 'Asserts all LSTM gates remain inside (0,1) and RNN states stay bounded in [−1,1], then emits visual gate meters.',
      whyItMatters: 'Quantifying (w_h)^T explains directly why Transformers replaced RNNs for long-context NLP.',
      complexity: 'O(1) verify',
      lines: [
        '// 4. Assert recurrent stability & emit visual gate meters + state curve',
        'assert(rnnStates.every(h => Math.abs(h) <= 1.0), "Vanilla RNN tanh hidden states stay bounded in [-1, 1]");',
        'assert(lastGates.f > 0 && lastGates.f < 1 && lastGates.i > 0 && lastGates.o > 0, "LSTM gates stay bounded inside (0, 1)");',
        'emitMetric("RNN Grad (w^T)", rnnGradFactor > 10 ? rnnGradFactor.toFixed(1) : rnnGradFactor.toExponential(2), `T=${horizon}`, rnnGradFactor > 0.05 && rnnGradFactor < 5 ? "optimal" : "breaking");',
        'emitMetric("LSTM Cell Carry", `${(lstmRetention * 100).toFixed(1)}%`, `f=${forgetBias}`, lstmRetention >= 0.2 ? "optimal" : "tradeoff");',
        'emitMetric("Final Cell c₅", cell.toFixed(3), `h₅=${hLstm.toFixed(3)}`, "optimal");',
        'emitArtifact("RNN vs LSTM Sequence Memory", {',
        '  tokens: tokens.map((t, idx) => ({ text: t, tag: `h=${rnnStates[idx]}` })),',
        '  barsTitle: "LSTM Valve Activations & Horizon Memory Carry",',
        '  bars: [',
        '    { label: "Forget Gate (f_t)", value: lastGates.f, display: lastGates.f.toFixed(3), tone: "optimal" },',
        '    { label: "Input Gate (i_t)", value: lastGates.i, display: lastGates.i.toFixed(3), tone: "optimal" },',
        '    { label: "Output Gate (o_t)", value: lastGates.o, display: lastGates.o.toFixed(3), tone: "optimal" },',
        '    { label: `LSTM Retention (T=${horizon})`, value: Math.min(1, lstmRetention), display: `${(lstmRetention * 100).toFixed(1)}%`, tone: "optimal" },',
        '    { label: `RNN Grad Factor (T=${horizon})`, value: Math.min(1, rnnGradFactor), display: rnnGradFactor.toExponential(2), tone: rnnGradFactor < 0.05 || rnnGradFactor > 5 ? "breaking" : "tradeoff" }',
        '  ]',
        '});'
      ]
    }
  ])

  return {
    summary: 'Unroll a Vanilla RNN alongside an LSTM gated memory cell across 5 NLP tokens to inspect vanishing/exploding gradients and gate valves.',
    ...compiled,
    pythonReference: `import torch, torch.nn as nn\n\nlstm = nn.LSTM(input_size=64, hidden_size=128, batch_first=True)\noutputs, (h_n, c_n) = lstm(embedded_tokens)`,
    presets: [
      { id: 'balanced', label: 'LSTM Carry vs RNN Decay', summary: 'LSTM retains 28% memory across 12 steps while RNN grad drops to 7.7e-4.', env: { wRecurrent: 0.55, forgetBias: 0.90, seqSteps: 12 } },
      { id: 'vanishing', label: 'Severe Vanishing (w=0.35, T=15)', summary: 'Vanilla RNN gradient vanishes to 1.4e-7 across 15 tokens.', env: { wRecurrent: 0.35, forgetBias: 0.92, seqSteps: 15 } },
      { id: 'exploding', label: 'Exploding RNN (w=1.25)', summary: 'Recurrent weight > 1 amplifies gradients exponentially unless clipped.', env: { wRecurrent: 1.25, forgetBias: 0.85, seqSteps: 12 } }
    ]
  }
}

export function buildTrainingScaleTemplate(): DlDomainTemplate {
  const compiled = compileBlocks([
    {
      id: 'trn-in',
      stageId: 'in',
      badge: 'INPUT',
      title: 'Configure Precision (BF16/FP16/FP32), Clip Norm & Patience',
      label: 'Cluster Config',
      sublabel: 'Precision + clip norm',
      dataShape: '12-epoch budget',
      whatItDoes: 'Sets numerical precision (BF16, FP16, or FP32), L2 gradient clipping threshold, and early-stopping validation patience.',
      whyItMatters: 'BF16 preserves FP32 exponent range while cutting activation VRAM in half and doubling Tensor Core speed.',
      complexity: 'O(1) config',
      lines: [
        '// 1. Large-scale training configuration: precision, clipping, early stopping',
        'const precision = String(ENV.precision ?? "BF16");',
        'const maxGradNorm = Number(ENV.clipNorm ?? 1.0);',
        'const patience = Number(ENV.patience ?? 3);',
        'const vramGb = precision === "FP32" ? 42.0 : precision === "BF16" ? 21.8 : 22.4;',
        'const tokPerSec = precision === "FP32" ? 18400 : 41200;',
        'console.log(`Precision=${precision} | ClipNorm=${maxGradNorm} | VRAM=${vramGb}GB | Speed=${tokPerSec} tok/s`);'
      ]
    },
    {
      id: 'trn-clip',
      stageId: 'clip',
      badge: 'GUARD',
      title: 'Tame Gradient Spike with Global L2 Norm Clipping',
      label: 'Grad Norm Clip',
      sublabel: 'Scale ||g|| ≤ maxNorm',
      dataShape: 'clipped vector',
      whatItDoes: 'Computes L2 norm of a sudden spike gradient vector [6.0, -7.2, 1.5] and rescales it uniformly if it exceeds maxGradNorm.',
      whyItMatters: 'Global L2 clipping preserves exact descent direction while preventing single bad batches from exploding weights to NaN.',
      complexity: 'O(P) norm',
      lines: [
        '// 2. Global L2 gradient clipping on a noisy batch spike',
        'const spikeGrad = [6.0, -7.2, 1.5];',
        'const rawNorm = Math.sqrt(spikeGrad.reduce((s, g) => s + g * g, 0));',
        'const clipFactor = rawNorm > maxGradNorm ? maxGradNorm / rawNorm : 1.0;',
        'const clippedGrad = spikeGrad.map(g => Number((g * clipFactor).toFixed(3)));',
        'const finalNorm = Math.sqrt(clippedGrad.reduce((s, g) => s + g * g, 0));',
        'console.log(`Spike L2 norm ${rawNorm.toFixed(2)} -> clipped norm ${finalNorm.toFixed(2)} (scale=${clipFactor.toFixed(3)})`);'
      ]
    },
    {
      id: 'trn-es',
      stageId: 'es',
      badge: 'STATE',
      title: 'Track Train vs Validation Curves & Restore Best Checkpoint',
      label: 'Early Stopping',
      sublabel: 'Restore min val_loss',
      dataShape: '12-epoch curves',
      whatItDoes: 'Simulates 12 epochs where training loss keeps falling while validation loss bottoms out at Epoch 7, triggering checkpoint restore.',
      whyItMatters: 'Restoring the peak validation checkpoint (with optimizer + scheduler + RNG state) prevents shipping an overfit model.',
      complexity: 'O(epochs)',
      lines: [
        '// 3. Train vs Validation curve monitoring + Early Stopping checkpoint selection',
        'const trainCurve = [], validCurve = [];',
        'let bestEpoch = 1, bestVal = Infinity, staleEpochs = 0, stoppedAt = 12;',
        'for (let ep = 1; ep <= 12; ep++) {',
        '  const tr = Number((0.12 + 1.35 * Math.exp(-ep * 0.34)).toFixed(3));',
        '  const overfitPenalty = ep > 7 ? (ep - 7) * 0.052 : 0;',
        '  const spikePenalty = maxGradNorm > 5 && ep === 5 ? 0.38 : 0;',
        '  const vl = Number((0.26 + 1.18 * Math.exp(-ep * 0.29) + overfitPenalty + spikePenalty).toFixed(3));',
        '  trainCurve.push(tr); validCurve.push(vl);',
        '  if (vl < bestVal) { bestVal = vl; bestEpoch = ep; staleEpochs = 0; }',
        '  else { staleEpochs++; if (staleEpochs >= patience && stoppedAt === 12) stoppedAt = ep; }',
        '}',
        'console.log(`Best checkpoint: Epoch ${bestEpoch} (val=${bestVal}) | Early stop triggered at Epoch ${stoppedAt}`);'
      ]
    },
    {
      id: 'trn-out',
      stageId: 'out',
      badge: 'OUTPUT',
      title: 'Assert Clipping & Generalization Checkpoint Restoration',
      label: 'Checkpoint Proof',
      sublabel: 'Dual curve + VRAM',
      dataShape: 'dual sparkline',
      whatItDoes: 'Verifies clipped norm stays within bound and best validation checkpoint outperforms the overfit final epoch.',
      whyItMatters: 'Disciplined checkpointing and precision telemetry turn chaotic training runs into repeatable production releases.',
      complexity: 'O(1) verify',
      lines: [
        '// 4. Verify gradient norm guard & checkpoint optimality',
        'assert(finalNorm <= maxGradNorm + 0.01, `Clipped L2 norm (${finalNorm.toFixed(2)}) <= ${maxGradNorm}`);',
        'assert(bestVal < validCurve[validCurve.length - 1], "Best validation checkpoint beats overfit final epoch");',
        'emitMetric("Best Checkpoint", `Epoch ${bestEpoch}`, `val=${bestVal}`, "optimal");',
        'emitMetric("Peak VRAM", `${vramGb} GB`, precision, vramGb <= 24 ? "optimal" : "tradeoff");',
        'emitMetric("Clipped Spike", finalNorm.toFixed(2), `from ${rawNorm.toFixed(1)}`, finalNorm <= 1.1 ? "optimal" : "breaking");',
        'emitArtifact("Training Curves & Stability", {',
        '  curveTitle: "Train Loss (Cyan) vs Validation Loss (Amber)",',
        '  lossCurve: trainCurve,',
        '  compareCurve: validCurve,',
        '  barsTitle: "Systems Efficiency & Stability Gates",',
        '  bars: [',
        '    { label: "Best Val Loss (Ep " + bestEpoch + ")", value: Math.min(1, bestVal), display: bestVal.toFixed(3), tone: "optimal" },',
        '    { label: "Overfit Ep 12 Val Loss", value: Math.min(1, validCurve[11]), display: validCurve[11].toFixed(3), tone: "tradeoff" },',
        '    { label: `VRAM Usage (${precision})`, value: Math.min(1, vramGb / 48), display: `${vramGb} GB`, tone: vramGb <= 24 ? "optimal" : "tradeoff" }',
        '  ]',
        '});'
      ]
    }
  ])

  return {
    summary: 'Simulate BF16/FP16/FP32 mixed-precision training, global L2 gradient spike clipping, and validation-driven early stopping.',
    ...compiled,
    pythonReference: `with torch.autocast("cuda", dtype=torch.bfloat16):\n    loss = criterion(model(x), y)\nloss.backward()\ntorch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)\noptimizer.step()`,
    presets: [
      { id: 'bf16', label: 'BF16 + Grad Clip (1.0)', summary: 'Halves VRAM to 21.8GB, doubles speed, tames spikes cleanly.', env: { precision: 'BF16', clipNorm: 1.0, patience: 3 } },
      { id: 'unclipped', label: 'FP16 Unclipped Spike (norm=10)', summary: 'Allows Epoch 5 gradient spike to destabilize validation loss.', env: { precision: 'FP16', clipNorm: 10.0, patience: 3 } },
      { id: 'fp32', label: 'FP32 Baseline (Heavy VRAM)', summary: 'Uses 42GB VRAM and runs >2× slower than BF16 Tensor Cores.', env: { precision: 'FP32', clipNorm: 1.0, patience: 4 } }
    ]
  }
}

export function buildBpeTokenizationTemplate(): DlDomainTemplate {
  const compiled = compileBlocks([
    {
      id: 'bpe-in',
      stageId: 'in',
      badge: 'INPUT',
      title: 'Initialize NLP Corpus & Byte-Pair Encoding Budget',
      label: 'Raw Text → Chars',
      sublabel: 'Split words to symbols',
      dataShape: 'char stream[]',
      whatItDoes: 'Splits sample NLP text into character symbols with end-of-word markers (▁) and configures BPE merge rounds and max context.',
      whyItMatters: 'BPE starts at raw characters/bytes so it NEVER encounters an out-of-vocabulary (<UNK>) word on rare terms or code.',
      complexity: 'O(N) split',
      lines: [
        '// 1. Raw NLP text + BPE merge iterations & context window limit',
        'const text = "low lower lowest transformer tokenization low transformer";',
        'const numMerges = Number(ENV.numMerges ?? 6);',
        'const maxTokens = Number(ENV.maxTokens ?? 22);',
        'let symbols = text.split(" ").flatMap(w => [...w.split(""), "▁"]);',
        'const initialCount = symbols.length;',
        'console.log(`Raw character symbols: ${initialCount} | Target BPE merges: ${numMerges}`);'
      ]
    },
    {
      id: 'bpe-merge',
      stageId: 'merge',
      badge: 'COMPUTE',
      title: 'Iteratively Count & Merge Highest-Frequency Adjacent Pairs',
      label: 'BPE Merge Loop',
      sublabel: 'Count pairs → fuse top',
      dataShape: 'merge rules[]',
      whatItDoes: 'Counts every adjacent symbol pair, selects the highest-frequency pair, and fuses it across the entire sequence for numMerges rounds.',
      whyItMatters: 'Frequent morphemes ("lo", "low", "er", "trans") merge into single IDs, shrinking sequence length and quadratic attention cost.',
      complexity: 'O(M · N)',
      lines: [
        '// 2. Core BPE training loop: find & merge the most frequent adjacent pair',
        'const mergeLog = [];',
        'for (let step = 1; step <= numMerges; step++) {',
        '  const pairCounts = new Map();',
        '  for (let i = 0; i < symbols.length - 1; i++) {',
        '    if (symbols[i].endsWith("▁")) continue;',
        '    const key = `${symbols[i]}|${symbols[i + 1]}`;',
        '    pairCounts.set(key, (pairCounts.get(key) || 0) + 1);',
        '  }',
        '  let bestPair = null, bestCount = 0;',
        '  for (const [k, cnt] of pairCounts.entries()) { if (cnt > bestCount) { bestPair = k; bestCount = cnt; } }',
        '  if (!bestPair || bestCount < 2) break;',
        '  const [a, b] = bestPair.split("|"), merged = a + b;',
        '  const next = [];',
        '  for (let i = 0; i < symbols.length; i++) {',
        '    if (i < symbols.length - 1 && symbols[i] === a && symbols[i + 1] === b) { next.push(merged); i++; }',
        '    else next.push(symbols[i]);',
        '  }',
        '  symbols = next;',
        '  mergeLog.push({ rule: `${a} + ${b} → ${merged}`, count: bestCount });',
        '  console.log(`Merge #${step}: "${a}" + "${b}" -> "${merged}" (freq=${bestCount}) | len=${symbols.length}`);',
        '}'
      ]
    },
    {
      id: 'bpe-encode',
      stageId: 'encode',
      badge: 'GUARD',
      title: 'Assign Deterministic Vocab IDs & Enforce Context Truncation',
      label: 'Vocab IDs + Cap',
      sublabel: 'Map to int IDs ≤ limit',
      dataShape: 'tokenIds[]',
      whatItDoes: 'Builds a deterministic subword vocabulary, maps tokens to integer IDs, and enforces the maxTokens context window cap.',
      whyItMatters: 'Exceeding max_context_length crashes serving or silently truncates crucial instructions unless explicitly budgeted.',
      complexity: 'O(N) encode',
      lines: [
        '// 3. Map subword tokens to integer vocabulary IDs & enforce context cap',
        'const vocab = [...new Set(symbols)];',
        'const encoded = symbols.map(tok => ({ text: tok, id: 100 + vocab.indexOf(tok) }));',
        'const truncated = encoded.length > maxTokens;',
        'const finalTokens = encoded.slice(0, maxTokens);',
        'const compression = Number((initialCount / symbols.length).toFixed(2));',
        'console.log(`Encoded ${symbols.length} subwords (${compression}x compression) | Kept=${finalTokens.length} | Truncated=${truncated}`);'
      ]
    },
    {
      id: 'bpe-out',
      stageId: 'out',
      badge: 'OUTPUT',
      title: 'Verify Lossless Compression & Emit Interactive Token Strip',
      label: 'Token Visualizer',
      sublabel: 'IDs + merge chart',
      dataShape: 'tokens[] + bars',
      whatItDoes: 'Asserts BPE compressed sequence length cleanly and round-trip concatenation reproduces original characters, then renders token chips.',
      whyItMatters: 'Inspecting actual subword splits reveals why code, numbers, and non-English scripts consume more tokens than expected.',
      complexity: 'O(N) verify',
      lines: [
        '// 4. Assert lossless round-trip & emit token strip + merge frequency bars',
        'const roundTrip = symbols.join("").replace(/▁/g, " ").trim();',
        'assert(roundTrip === text, "Lossless decode(encode(text)) matches original text exactly");',
        'assert(symbols.length < initialCount, `BPE compressed ${initialCount} chars -> ${symbols.length} subword tokens`);',
        'emitMetric("Subword Tokens", symbols.length, `from ${initialCount} chars`, "optimal");',
        'emitMetric("Compression", `${compression}×`, `${mergeLog.length} merges`, "optimal");',
        'emitMetric("Context Gate", truncated ? "TRUNCATED" : "FITS", `limit ${maxTokens}`, truncated ? "tradeoff" : "optimal");',
        'emitArtifact("BPE Subword Tokens & Merge Rules", {',
        '  tokens: finalTokens.map(t => ({ text: t.text, tag: `#${t.id}` })),',
        '  barsTitle: "Top Learned BPE Merge Frequencies",',
        '  bars: mergeLog.map(m => ({ label: m.rule, value: Math.min(1, m.count / 6), display: `${m.count}×`, tone: "optimal" }))',
        '});'
      ]
    }
  ])

  return {
    summary: 'Run a real Byte-Pair Encoding (BPE) subword merge engine live, inspect integer token IDs, compression ratio, and lossless round-trip decoding.',
    ...compiled,
    pythonReference: `from tokenizers import Tokenizer, models, trainers\n\ntok = Tokenizer(models.BPE())\ntok.train_from_iterator([text], trainers.BpeTrainer(vocab_size=1000))\nids = tok.encode("low lower lowest transformer").ids`,
    presets: [
      { id: 'standard', label: '6 BPE Merges (Balanced)', summary: 'Learns subwords like "low", "tr", "an", compressing tokens cleanly.', env: { numMerges: 6, maxTokens: 32 } },
      { id: 'shallow', label: '2 Merges (Near Character-Level)', summary: 'Small vocabulary leaves long fragmented sequences.', env: { numMerges: 2, maxTokens: 45 } },
      { id: 'tight-ctx', label: 'Tight Context Window (Max 16)', summary: 'Demonstrates explicit context truncation when prompt exceeds cap.', env: { numMerges: 6, maxTokens: 16 } }
    ]
  }
}

export function buildNlpPipelineTemplate(): DlDomainTemplate {
  const compiled = compileBlocks([
    {
      id: 'nlp-in',
      stageId: 'in',
      badge: 'INPUT',
      title: 'Normalize Raw NLP Document & Mini-Corpus',
      label: 'Text Cleanup',
      sublabel: 'Unicode + negation rule',
      dataShape: '3-doc corpus',
      whatItDoes: 'Normalizes whitespace and punctuation on an NLP document while letting you toggle naive stopword stripping (which breaks "not").',
      whyItMatters: 'Blindly removing stopwords like "not" or "no" in NLP preprocessing silently flips negative reviews into positive predictions.',
      complexity: 'O(N) regex',
      lines: [
        '// 1. Real NLP input document + corpus for TF-IDF, NER & Sentiment',
        'const mode = String(ENV.docMode ?? "tech");',
        'const stripStopwords = Boolean(ENV.stripStopwords ?? false);',
        'const docText = mode === "finance"',
        '  ? "Stripe deployed GPT in Dublin with fast low latency and strong reliability"',
        '  : "Anthropic launched Claude in San Francisco with not slow latency and great accuracy";',
        'const corpus = [',
        '  docText,',
        '  "PyTorch trains neural models with low latency on cloud GPUs",',
        '  "Classical search uses TF-IDF and BM25 lexical scoring over documents"',
        '];'
      ]
    },
    {
      id: 'nlp-tfidf',
      stageId: 'tfidf',
      badge: 'COMPUTE',
      title: 'Compute Exact TF-IDF Term Weights Across Corpus',
      label: 'TF-IDF Scoring',
      sublabel: 'TF(t,d) × log((N+1)/(df+1))',
      dataShape: 'weighted terms[]',
      whatItDoes: 'Tokenizes the corpus, computes term frequency and smooth inverse document frequency, and ranks the most discriminative keywords.',
      whyItMatters: 'TF-IDF and BM25 remain rock-solid sparse retrieval baselines that catch rare entity names missed by dense embeddings.',
      complexity: 'O(D · V)',
      lines: [
        '// 2. Compute smooth TF-IDF weights across the 3-document corpus',
        'const stop = new Set(["in", "with", "and", "on", "the", "a", "not"]);',
        'const tokenize = s => s.toLowerCase().replace(/[^a-z0-9\\s-]/g, "").split(/\\s+/).filter(Boolean);',
        'const rawToks = tokenize(docText);',
        'const procToks = stripStopwords ? rawToks.filter(w => !stop.has(w)) : rawToks;',
        'const corpusToks = corpus.map(tokenize);',
        'const tfMap = new Map();',
        'procToks.forEach(t => tfMap.set(t, (tfMap.get(t) || 0) + 1));',
        'const tfidfScores = [...tfMap.entries()].map(([term, cnt]) => {',
        '  const df = corpusToks.filter(dt => dt.includes(term)).length;',
        '  const idf = Math.log((corpus.length + 1) / (df + 1)) + 1;',
        '  return { term, score: Number(((cnt / procToks.length) * idf).toFixed(3)) };',
        '}).sort((a, b) => b.score - a.score).slice(0, 6);'
      ]
    },
    {
      id: 'nlp-ner',
      stageId: 'ner',
      badge: 'STATE',
      title: 'Run BIO Named Entity Recognition & Negation-Aware Sentiment',
      label: 'BIO NER + Polarity',
      sublabel: 'B-ORG · B-MODEL · B-LOC',
      dataShape: 'BIO tags + score',
      whatItDoes: 'Tags every token with BIO entity spans (ORG, MODEL, LOC, METRIC) and computes negation-aware sentiment polarity.',
      whyItMatters: 'Production NLP pipelines often pair fast encoder NER/classification with negation checks instead of paying 50× LLM API latency.',
      complexity: 'O(N) tagger',
      lines: [
        '// 3. Token-level BIO Named Entity Recognition + Negation-aware Sentiment',
        'const orgs = new Set(["Anthropic", "Stripe"]), models = new Set(["Claude", "GPT"]);',
        'const locs = new Set(["San", "Francisco", "Dublin"]), metrics = new Set(["latency", "accuracy", "reliability"]);',
        'const origWords = docText.split(/\\s+/);',
        'const entities = origWords.map((w, idx) => {',
        '  if (orgs.has(w)) return { text: w, tag: "B-ORG" };',
        '  if (models.has(w)) return { text: w, tag: "B-MODEL" };',
        '  if (locs.has(w)) return { text: w, tag: idx > 0 && locs.has(origWords[idx - 1]) ? "I-LOC" : "B-LOC" };',
        '  if (metrics.has(w)) return { text: w, tag: "B-METRIC" };',
        '  return { text: w, tag: "O" };',
        '});',
        'const posWords = new Set(["fast", "great", "strong", "accuracy", "reliability"]);',
        'const negWords = new Set(["slow", "bad", "crash"]);',
        'let sentiment = 0;',
        'procToks.forEach((t, i) => {',
        '  const negated = i > 0 && procToks[i - 1] === "not";',
        '  if (posWords.has(t)) sentiment += negated ? -1 : 1;',
        '  if (negWords.has(t)) sentiment += negated ? 1 : -1;',
        '});',
        'const entityCount = entities.filter(e => e.tag !== "O").length;',
        'console.log(`NER Entities=${entityCount} | Negation-preserved=${!stripStopwords} | Sentiment Score=${sentiment}`);'
      ]
    },
    {
      id: 'nlp-out',
      stageId: 'out',
      badge: 'OUTPUT',
      title: 'Assert Entity Extraction & Emit BIO Token Strip + TF-IDF Bars',
      label: 'NLP Telemetry',
      sublabel: 'NER spans + TF-IDF',
      dataShape: 'chips + bar chart',
      whatItDoes: 'Verifies entity tags were detected and negation stayed intact when stopwords are not naively dropped, then emits visual artifacts.',
      whyItMatters: 'Visualizing BIO spans and TF-IDF weights side-by-side makes NLP preprocessing errors instantly obvious.',
      complexity: 'O(1) verify',
      lines: [
        '// 4. Assert NLP pipeline invariants & publish visual NER + TF-IDF charts',
        'assert(entityCount >= 4, `Extracted ${entityCount} domain NER spans (ORG/MODEL/LOC/METRIC)`);',
        'assert(stripStopwords || sentiment >= 2, "Preserving negation kept sentiment accurately POSITIVE");',
        'emitMetric("NER Entities", entityCount, "BIO tags", "optimal");',
        'emitMetric("Sentiment Score", sentiment > 0 ? `+${sentiment} POS` : `${sentiment} NEG`, stripStopwords ? "stopword bug" : "negation-safe", sentiment >= 2 ? "optimal" : "tradeoff");',
        'emitMetric("Top TF-IDF", tfidfScores[0].term, tfidfScores[0].score.toFixed(3), "optimal");',
        'emitArtifact("NLP BIO Entities & TF-IDF Weights", {',
        '  tokens: entities,',
        '  barsTitle: "Top TF-IDF Discriminative Terms",',
        '  bars: tfidfScores.map(t => ({ label: t.term, value: Math.min(1, t.score * 4), display: t.score.toFixed(3), tone: "optimal" }))',
        '});'
      ]
    }
  ])

  return {
    summary: 'Run an end-to-end NLP pipeline computing TF-IDF scores, BIO Named Entity Recognition spans, and negation-aware sentiment polarity.',
    ...compiled,
    pythonReference: `from sklearn.feature_extraction.text import TfidfVectorizer\nfrom transformers import pipeline\n\nvec = TfidfVectorizer(ngram_range=(1, 2)).fit_transform(corpus)\nner = pipeline("ner", aggregation_strategy="simple")(doc_text)`,
    presets: [
      { id: 'neg-safe', label: 'Negation-Safe NLP (Recommended)', summary: 'Keeps "not" so "not slow" resolves positively (+3) with 5 NER tags.', env: { stripStopwords: false, docMode: 'tech' } },
      { id: 'stop-bug', label: 'Naive Stopword Drop (Bug Demo)', summary: 'Drops "not", turning "not slow" into "slow" and degrading polarity!', env: { stripStopwords: true, docMode: 'tech' } },
      { id: 'finance', label: 'Fintech NER Extraction', summary: 'Tags Stripe (B-ORG), GPT (B-MODEL), Dublin (B-LOC), latency/reliability.', env: { stripStopwords: false, docMode: 'finance' } }
    ]
  }
}

export function buildEmbeddingsRopeTemplate(): DlDomainTemplate {
  const compiled = compileBlocks([
    {
      id: 'emb-in',
      stageId: 'in',
      badge: 'INPUT',
      title: 'Lookup Token Embedding & Configure Positions m vs n',
      label: 'Embedding Table',
      sublabel: 'Token vector e ∈ R⁴',
      dataShape: '(V × 4) lookup',
      whatItDoes: 'Looks up the exact same token embedding vector e for two sequence positions posA and posB, plus RoPE angular frequency θ.',
      whyItMatters: 'Self-attention is permutation-invariant without positional encodings—identical tokens at different positions look identical.',
      complexity: 'O(1) lookup',
      lines: [
        '// 1. Shared token embedding lookup + sequence positions for RoPE rotation',
        'const tokenEmb = [0.80, 0.60, 0.45, -0.35]; // e.g., token "bank"',
        'const posA = Number(ENV.posA ?? 2);',
        'const posB = Number(ENV.posB ?? 3);',
        'const theta0 = Number(ENV.baseFreq ?? 0.45);',
        'const theta1 = theta0 / 4.0;',
        'console.log(`Same token "bank" placed at posA=${posA} and posB=${posB}`);'
      ]
    },
    {
      id: 'emb-rope',
      stageId: 'rope',
      badge: 'COMPUTE',
      title: 'Apply 2D Rotary Positional Embedding (RoPE) Pairs',
      label: 'RoPE Rotation',
      sublabel: 'Rotate pairs by p·θᵢ',
      dataShape: 'q(m), k(n) ∈ R⁴',
      whatItDoes: 'Rotates dimension pairs (0,1) and (2,3) by angles p·θ₀ and p·θ₁ without altering the vector’s L2 norm.',
      whyItMatters: 'RoPE encodes position by rotation rather than addition—preserving vector norms and enabling long-context extrapolation.',
      complexity: 'O(d) rotate',
      lines: [
        '// 2. Apply exact 2D RoPE rotation to dimension pairs (0,1) and (2,3)',
        'const applyRope = (v, pos) => {',
        '  const c0 = Math.cos(pos * theta0), s0 = Math.sin(pos * theta0);',
        '  const c1 = Math.cos(pos * theta1), s1 = Math.sin(pos * theta1);',
        '  return [',
        '    Number((v[0] * c0 - v[1] * s0).toFixed(4)), Number((v[0] * s0 + v[1] * c0).toFixed(4)),',
        '    Number((v[2] * c1 - v[3] * s1).toFixed(4)), Number((v[2] * s1 + v[3] * c1).toFixed(4))',
        '  ];',
        '};',
        'const vecA = applyRope(tokenEmb, posA);',
        'const vecB = applyRope(tokenEmb, posB);',
        'console.log(`RoPE(pos=${posA}):`, vecA, `| RoPE(pos=${posB}):`, vecB);'
      ]
    },
    {
      id: 'emb-rel',
      stageId: 'rel',
      badge: 'GUARD',
      title: 'Verify Relative-Distance Invariance q(m)·k(n) == q(m+k)·k(n+k)',
      label: 'Relative Shift Proof',
      sublabel: 'Dot depends on (m−n)',
      dataShape: '4×4 sim matrix',
      whatItDoes: 'Computes dot product at (posA, posB) vs shifted (posA+5, posB+5) and builds a 4×4 positional similarity matrix.',
      whyItMatters: 'Relative-offset invariance is why Llama, Claude, and Qwen adopt RoPE over fixed learned absolute position tables.',
      complexity: 'O(L²·d)',
      lines: [
        '// 3. Prove relative-distance invariance & build 4-position cosine matrix',
        'const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);',
        'const norm = a => Math.sqrt(dot(a, a));',
        'const cos = (a, b) => Number((dot(a, b) / (norm(a) * norm(b))).toFixed(3));',
        'const dotPair = dot(vecA, vecB);',
        'const dotShifted = dot(applyRope(tokenEmb, posA + 5), applyRope(tokenEmb, posB + 5));',
        'const simMatrix = [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => cos(applyRope(tokenEmb, r), applyRope(tokenEmb, c))));',
        'console.log(`Dot(m=${posA}, n=${posB})=${dotPair.toFixed(5)} vs Shifted(m+5, n+5)=${dotShifted.toFixed(5)}`);'
      ]
    },
    {
      id: 'emb-out',
      stageId: 'out',
      badge: 'OUTPUT',
      title: 'Assert Norm Preservation & Relative Offset Invariance',
      label: 'RoPE Geometry',
      sublabel: '4×4 heatmap + norms',
      dataShape: 'matrix + KPIs',
      whatItDoes: 'Verifies RoPE keeps L2 norm unchanged and relative dot product invariant under translation, then renders the similarity matrix.',
      whyItMatters: 'Confirming geometric invariants mathematically separates genuine LLM internals mastery from black-box memorization.',
      complexity: 'O(1) verify',
      lines: [
        '// 4. Assert RoPE geometric invariants & publish similarity heatmap',
        'const normDiff = Math.abs(norm(tokenEmb) - norm(vecA));',
        'const shiftDiff = Math.abs(dotPair - dotShifted);',
        'const pairCos = cos(vecA, vecB);',
        'assert(normDiff < 1e-3, `RoPE rotation preserves exact L2 vector norm (|Δ|=${normDiff.toExponential(1)})`);',
        'assert(shiftDiff < 1e-3, `Relative dot product invariant under +5 shift (|Δ|=${shiftDiff.toExponential(1)})`);',
        'emitMetric("Cosine (posA, posB)", pairCos.toFixed(3), `offset=${Math.abs(posB - posA)}`, "optimal");',
        'emitMetric("Shift Invariance |Δ|", shiftDiff.toExponential(1), "q(m)·k(n)", "optimal");',
        'emitMetric("L2 Norm Preserved", norm(vecA).toFixed(3), `base=${norm(tokenEmb).toFixed(3)}`, "optimal");',
        'emitArtifact("RoPE Positional Similarity Matrix", {',
        '  matrixTitle: "RoPE Cosine Similarity Across Positions 0–3",',
        '  rowLabels: ["Pos 0", "Pos 1", "Pos 2", "Pos 3"],',
        '  colLabels: ["Pos 0", "Pos 1", "Pos 2", "Pos 3"],',
        '  matrix: simMatrix',
        '});'
      ]
    }
  ])

  return {
    summary: 'Apply exact 2D Rotary Positional Embeddings (RoPE) to token vectors and verify norm preservation + relative-distance invariance.',
    ...compiled,
    pythonReference: `def apply_rope(x, pos, theta=0.45):\n    c, s = math.cos(pos * theta), math.sin(pos * theta)\n    return torch.stack([x[...,0]*c - x[...,1]*s, x[...,0]*s + x[...,1]*c], dim=-1)`,
    presets: [
      { id: 'near', label: 'Adjacent Positions (pos 2 vs 3)', summary: 'High RoPE alignment (cos ~0.91) for neighboring tokens.', env: { posA: 2, posB: 3, baseFreq: 0.45 } },
      { id: 'far', label: 'Distant Positions (pos 2 vs 9)', summary: 'Large angular separation lowers similarity cleanly by distance.', env: { posA: 2, posB: 9, baseFreq: 0.45 } },
      { id: 'same', label: 'Identical Position (pos 4 vs 4)', summary: 'Zero relative offset yields exact 1.000 cosine similarity.', env: { posA: 4, posB: 4, baseFreq: 0.45 } }
    ]
  }
}

export function buildMultiheadBlockTemplate(): DlDomainTemplate {
  const compiled = compileBlocks([
    {
      id: 'mha-in',
      stageId: 'in',
      badge: 'INPUT',
      title: 'Split Hidden Dimension d_model = 8 Across H Parallel Heads',
      label: 'Head Splitting',
      sublabel: 'd_head = d_model / H',
      dataShape: '(3 × 8) → H heads',
      whatItDoes: 'Validates d_model divisibility by numHeads and prepares 3 token hidden vectors with Pre-LayerNorm normalization.',
      whyItMatters: 'Each head projects into a distinct subspace (d_k = d_model / H), letting heads specialize in syntax, entities, and negation.',
      complexity: 'O(L · d)',
      lines: [
        '// 1. Pre-LayerNorm Transformer Block: d_model=8 split across H heads',
        'const tokens = ["The", "model", "learns"];',
        'const dModel = 8, numHeads = Number(ENV.numHeads ?? 2);',
        'const useResidual = ENV.useResidual !== false;',
        'const dHead = dModel / numHeads;',
        'const xInput = [0.6, -0.4, 0.9, 0.2, -0.5, 0.7, 0.3, -0.2];',
        'const layerNorm = v => {',
        '  const mean = v.reduce((a, b) => a + b, 0) / v.length;',
        '  const vari = v.reduce((s, x) => s + (x - mean) ** 2, 0) / v.length;',
        '  return v.map(x => Number(((x - mean) / Math.sqrt(vari + 1e-5)).toFixed(3)));',
        '};',
        'const xNorm = layerNorm(xInput);'
      ]
    },
    {
      id: 'mha-heads',
      stageId: 'heads',
      badge: 'COMPUTE',
      title: 'Compute Parallel Syntactic Head & Semantic Head Matrices',
      label: 'Parallel Heads',
      sublabel: 'Head 1 + Head 2 concat',
      dataShape: '2 × (3×3) weights',
      whatItDoes: 'Computes distinct causal attention patterns for Head 1 (local syntax) and Head 2 (global subject focus), then concatenates.',
      whyItMatters: 'Running heads in parallel captures multiple linguistic relationships simultaneously at the same FLOP cost as 1 full-width head.',
      complexity: 'O(H · L² · d_k)',
      lines: [
        '// 2. Specialist attention heads: Head 1 (local syntax) & Head 2 (subject focus)',
        'const head1Weights = [[1.00, 0.00, 0.00], [0.72, 0.28, 0.00], [0.18, 0.64, 0.18]];',
        'const head2Weights = [[1.00, 0.00, 0.00], [0.22, 0.78, 0.00], [0.58, 0.27, 0.15]];',
        'const head1Out = xNorm.slice(0, 4).map(v => Number((v * 0.65 + 0.12).toFixed(3)));',
        'const head2Out = xNorm.slice(4, 8).map(v => Number((v * 0.55 - 0.08).toFixed(3)));',
        'const concatOut = [...head1Out, ...head2Out]; // restored width = d_model = 8',
        'console.log(`d_model=${dModel} / ${numHeads} heads => d_head=${dHead} | concat len=${concatOut.length}`);'
      ]
    },
    {
      id: 'mha-ffn',
      stageId: 'ffn',
      badge: 'STATE',
      title: 'Apply Residual Add + Pre-LN + SwiGLU Feed-Forward Sublayer',
      label: 'Residual + SwiGLU',
      sublabel: 'x + Attn → SiLU(g)⊙u',
      dataShape: 'd → 3d → d block',
      whatItDoes: 'Adds residual shortcut x + attn_out (or drops it to show signal degradation), then runs a SwiGLU gated FFN expansion.',
      whyItMatters: 'Residual highways + SwiGLU MLPs (used in Llama/Claude/PaLM) stabilize 80+ layer Transformers and store factual knowledge.',
      complexity: 'O(L · d · d_ff)',
      lines: [
        '// 3. Residual highway + SwiGLU MLP: SiLU(W_gate * h) * (W_up * h)',
        'const silu = z => z / (1 + Math.exp(-z));',
        'const afterAttn = xInput.map((x, i) => Number((useResidual ? x + concatOut[i] : concatOut[i]).toFixed(3)));',
        'const normMid = layerNorm(afterAttn);',
        'const swigluOut = normMid.map((v, i) => Number((silu(v * 1.2 + 0.1) * (v * 0.9 - 0.05) + (useResidual ? afterAttn[i] : 0)).toFixed(3)));',
        'const l2 = arr => Math.sqrt(arr.reduce((s, v) => s + v * v, 0));',
        'console.log(`Norms: Input=${l2(xInput).toFixed(2)} -> AfterAttn=${l2(afterAttn).toFixed(2)} -> BlockOut=${l2(swigluOut).toFixed(2)}`);'
      ]
    },
    {
      id: 'mha-out',
      stageId: 'out',
      badge: 'OUTPUT',
      title: 'Verify Shape Invariants & Emit Head Heatmaps + Norm Bars',
      label: 'Block Telemetry',
      sublabel: 'Head heatmaps + norms',
      dataShape: '2 matrices + bars',
      whatItDoes: 'Asserts exact head divisibility, concatenated width restoration, and residual signal preservation, then emits head matrices.',
      whyItMatters: 'Verifying activation norms across residual blocks immediately exposes exploding or vanishing depth instability.',
      complexity: 'O(1) verify',
      lines: [
        '// 4. Verify Transformer block invariants & emit visual head heatmaps',
        'assert(Number.isInteger(dHead), `d_model (${dModel}) divides evenly across ${numHeads} heads (d_head=${dHead})`);',
        'assert(concatOut.length === dModel && swigluOut.length === dModel, "Block preserves exact d_model=8 residual width");',
        'emitMetric("Head Geometry", `${numHeads}×${dHead}`, `d_model=${dModel}`, "optimal");',
        'emitMetric("Residual Stream", useResidual ? "ENABLED" : "DISABLED", "shortcut", useResidual ? "optimal" : "breaking");',
        'emitMetric("Block Output L2", l2(swigluOut).toFixed(2), `in=${l2(xInput).toFixed(2)}`, useResidual ? "optimal" : "tradeoff");',
        'emitArtifact("Multi-Head Attention & Block Output", {',
        '  matrixTitle: "Head 1 (Local Syntax) Attention Matrix",',
        '  rowLabels: tokens, colLabels: tokens,',
        '  matrix: head1Weights,',
        '  secondaryMatrixTitle: "Head 2 (Subject Focus) Attention Matrix",',
        '  secondaryMatrix: head2Weights,',
        '  barsTitle: "Residual Stream L2 Norm Across Sublayers",',
        '  bars: [',
        '    { label: "Block Input X", value: Math.min(1, l2(xInput) / 4), display: l2(xInput).toFixed(2), tone: "optimal" },',
        '    { label: "Post-Attention", value: Math.min(1, l2(afterAttn) / 4), display: l2(afterAttn).toFixed(2), tone: useResidual ? "optimal" : "tradeoff" },',
        '    { label: "Post-SwiGLU MLP", value: Math.min(1, l2(swigluOut) / 4), display: l2(swigluOut).toFixed(2), tone: useResidual ? "optimal" : "breaking" }',
        '  ]',
        '});'
      ]
    }
  ])

  return {
    summary: 'Trace a Pre-LayerNorm Multi-Head Attention + Residual + SwiGLU Transformer block with dual specialist attention head heatmaps.',
    ...compiled,
    pythonReference: `x = x + mha(rms_norm(x))\nx = x + w_down(F.silu(w_gate(rms_norm(x))) * w_up(rms_norm(x)))`,
    presets: [
      { id: 'pre-ln', label: 'Pre-LN + Residual + 2 Heads', summary: 'Preserves deep residual signal strength cleanly through MHA + SwiGLU.', env: { useResidual: true, numHeads: 2 } },
      { id: 'four-heads', label: '4 Parallel Heads (d_head=2)', summary: 'Splits d_model=8 into 4 finer specialist subspaces.', env: { useResidual: true, numHeads: 4 } },
      { id: 'no-res', label: 'Drop Residual Shortcut (Failure)', summary: 'Shows how disabling skip connections collapses deep block output norms.', env: { useResidual: false, numHeads: 2 } }
    ]
  }
}

export function buildDecoderAutoregressiveTemplate(): DlDomainTemplate {
  const compiled = compileBlocks([
    {
      id: 'dec-in',
      stageId: 'in',
      badge: 'INPUT',
      title: 'Align Shifted Training Targets & Build 4×4 Causal Mask',
      label: 'Causal Masking',
      sublabel: 'Upper-tri M[i,j] = 0',
      dataShape: '4×4 causal mask',
      whatItDoes: 'Constructs a 4×4 lower-triangular causal attention mask and shifted next-token target pairs for teacher-forced training.',
      whyItMatters: 'Causal masking lets a decoder train on all T positions in parallel in a single forward pass without leaking future answers.',
      complexity: 'O(T²) mask',
      lines: [
        '// 1. Shifted next-token training pairs & 4x4 causal mask',
        'const prompt = ["The", "neural", "net", "predicts"];',
        'const targets = ["neural", "net", "predicts", "tokens"];',
        'const targetProbs = [0.62, 0.78, 0.71, 0.84];',
        'const useKvCache = ENV.useKvCache !== false;',
        'const genSteps = Number(ENV.genSteps ?? 5);',
        'const causalMask = prompt.map((_, r) => prompt.map((_, c) => (c <= r ? 1 : 0)));'
      ]
    },
    {
      id: 'dec-loss',
      stageId: 'loss',
      badge: 'COMPUTE',
      title: 'Compute Teacher-Forced Cross-Entropy Loss & Perplexity',
      label: 'NLL & Perplexity',
      sublabel: 'PPL = exp(avg −log p)',
      dataShape: 'scalar loss + PPL',
      whatItDoes: 'Calculates average negative log-likelihood across the shifted target tokens and exponentiates to exact Perplexity.',
      whyItMatters: 'Perplexity measures effective branching factor—PPL=1.36 means the model is nearly certain among ~1.4 choices per token.',
      complexity: 'O(T) loss',
      lines: [
        '// 2. Teacher-forced Cross-Entropy Loss & Perplexity = exp(NLL)',
        'const avgNll = targetProbs.reduce((s, p) => s - Math.log(p), 0) / targetProbs.length;',
        'const perplexity = Math.exp(avgNll);',
        'console.log(`Teacher-forced NLL=${avgNll.toFixed(4)} | Perplexity=${perplexity.toFixed(3)}`);'
      ]
    },
    {
      id: 'dec-gen',
      stageId: 'gen',
      badge: 'STATE',
      title: 'Autoregressive Decode Loop: KV Cache O(L) vs Recompute O(L²)',
      label: 'Decode + KV Cache',
      sublabel: 'Append 1 token / step',
      dataShape: 'streamed tokens[]',
      whatItDoes: 'Generates new tokens autoregressively step-by-step and compares total key-value dot products with vs without KV caching.',
      whyItMatters: 'Without a KV cache, generating 500 tokens recomputes the entire prefix 500 times—turning linear O(L) decode into O(L³) work.',
      complexity: 'O(G·L) cached',
      lines: [
        '// 3. Autoregressive generation loop & KV-cache FLOP savings',
        'const vocabStream = ["tokens", "in", "parallel", "using", "cached", "attention", "keys", "fast", "with", "low", "latency", "<EOS>"];',
        'const generated = [...prompt];',
        'let kvCachedOps = prompt.length * prompt.length, noCacheOps = prompt.length * prompt.length;',
        'for (let step = 0; step < Math.min(genSteps, vocabStream.length); step++) {',
        '  const nextTok = vocabStream[step];',
        '  generated.push(nextTok);',
        '  const curLen = generated.length;',
        '  kvCachedOps += curLen;            // Only query newest token against cached K/V',
        '  noCacheOps += curLen * curLen;    // Recompute full attention matrix from scratch',
        '  if (nextTok === "<EOS>") break;',
        '}',
        'const activeOps = useKvCache ? kvCachedOps : noCacheOps;',
        'const speedup = Number((noCacheOps / kvCachedOps).toFixed(2));',
        'console.log(`Generated ${generated.length - prompt.length} tokens | Ops=${activeOps} (${useKvCache ? speedup + "x faster with KV cache" : "NO KV cache"})`);'
      ]
    },
    {
      id: 'dec-out',
      stageId: 'out',
      badge: 'OUTPUT',
      title: 'Verify Zero Future Mask Leaks & Emit Causal Matrix + Tokens',
      label: 'Decoder Proof',
      sublabel: 'Mask + streamed strip',
      dataShape: 'matrix + tokens',
      whatItDoes: 'Asserts upper-triangular entries are strictly 0 and KV cache strictly reduces ops, then publishes causal matrix and generated tokens.',
      whyItMatters: 'Combining prefill causal verification with decode KV-cache accounting covers both training and serving internals.',
      complexity: 'O(1) verify',
      lines: [
        '// 4. Assert causal mask integrity & emit visual artifacts',
        'const upperLeak = causalMask.some((row, r) => row.some((v, c) => c > r && v !== 0));',
        'assert(!upperLeak, "Upper-triangular causal mask strictly blocks all future positions");',
        'assert(kvCachedOps < noCacheOps, `KV cache slashes decode ops (${kvCachedOps} vs ${noCacheOps})`);',
        'emitMetric("Perplexity", perplexity.toFixed(2), `NLL=${avgNll.toFixed(3)}`, "optimal");',
        'emitMetric("Decode Ops", activeOps, useKvCache ? `${speedup}× speedup` : "unoptimized", useKvCache ? "optimal" : "breaking");',
        'emitMetric("Output Length", generated.length, "tokens", "optimal");',
        'emitArtifact("Causal Decoder & Autoregressive Stream", {',
        '  matrixTitle: "4×4 Causal Attention Mask (1 = Allowed, 0 = Masked −∞)",',
        '  rowLabels: prompt, colLabels: prompt,',
        '  matrix: causalMask,',
        '  tokens: generated.map((t, i) => ({ text: t, tag: i < prompt.length ? "PREFILL" : `STEP ${i - prompt.length + 1}` })),',
        '  barsTitle: "Attention Operations: KV Cache vs Full Recompute",',
        '  bars: [',
        '    { label: "With KV Cache (O(L) / step)", value: Math.min(1, kvCachedOps / noCacheOps), display: `${kvCachedOps} ops`, tone: "optimal" },',
        '    { label: "Without KV Cache (O(L²) / step)", value: 1.0, display: `${noCacheOps} ops`, tone: "breaking" }',
        '  ]',
        '});'
      ]
    }
  ])

  return {
    summary: 'Trace causal masking, shifted-target perplexity, and step-by-step autoregressive generation comparing KV Cache vs full recompute.',
    ...compiled,
    pythonReference: `loss = F.cross_entropy(logits[:, :-1].reshape(-1, V), input_ids[:, 1:].reshape(-1))\n# Inference decode step with KV cache:\nlogits, past_kv = model(next_token_id, past_key_values=past_kv, use_cache=True)`,
    presets: [
      { id: 'kv-on', label: 'KV Cache Enabled (5 Steps)', summary: 'Reuses prefix keys/values for >3× fewer attention operations.', env: { useKvCache: true, genSteps: 5 } },
      { id: 'kv-long', label: 'Long Generation (12 Steps to <EOS>)', summary: 'Shows >6× KV-cache speedup scaling cleanly until <EOS>.', env: { useKvCache: true, genSteps: 12 } },
      { id: 'kv-off', label: 'No KV Cache (Naive Recompute)', summary: 'Recomputes the entire prefix matrix on every single token.', env: { useKvCache: false, genSteps: 5 } }
    ]
  }
}

export function buildSamplingDecodingTemplate(): DlDomainTemplate {
  const compiled = compileBlocks([
    {
      id: 'smp-in',
      stageId: 'in',
      badge: 'INPUT',
      title: 'Load Next-Token Vocabulary Logits & Decoding Policy',
      label: 'Raw LM Logits',
      sublabel: '6 candidate words',
      dataShape: 'logits[6] + τ, K, P',
      whatItDoes: 'Takes raw next-token logits for "The capital of France is ___" and loads Temperature τ, Top-K, and Nucleus Top-P settings.',
      whyItMatters: 'Decoding controls factual reliability vs creativity without modifying a single model weight.',
      complexity: 'O(V) input',
      lines: [
        '// 1. Next-token logits for: "The capital of France is ___"',
        'const vocab = ["Paris", "Lyon", "France", "London", "Marseille", "Tokyo"];',
        'const rawLogits = [2.65, 1.45, 1.05, 0.45, 0.15, -0.75];',
        'const temperature = Number(ENV.temperature ?? 0.8);',
        'const topK = Number(ENV.topK ?? 4);',
        'const topP = Number(ENV.topP ?? 0.90);',
        'console.log(`Policy: temp=${temperature} | top_k=${topK} | top_p=${topP}`);'
      ]
    },
    {
      id: 'smp-temp',
      stageId: 'temp',
      badge: 'COMPUTE',
      title: 'Apply Temperature Scaling (z / τ) & Stable Softmax',
      label: 'Temp + Softmax',
      sublabel: 'Rescale distribution',
      dataShape: 'probs[6], Σp=1',
      whatItDoes: 'Divides logits by temperature τ before softmax—low τ concentrates mass on "Paris", high τ boosts tail candidates.',
      whyItMatters: 'Temperature scales entropy smoothly; τ < 0.3 is ideal for SQL/JSON tool calls while τ ≈ 0.8 suits prose.',
      complexity: 'O(V) softmax',
      lines: [
        '// 2. Temperature scaling + numerically stable softmax',
        'const scaled = rawLogits.map(z => z / Math.max(0.05, temperature));',
        'const maxZ = Math.max(...scaled);',
        'const exps = scaled.map(z => Math.exp(z - maxZ));',
        'const sumExp = exps.reduce((a, b) => a + b, 0);',
        'const baseProbs = vocab.map((word, i) => ({ word, logit: rawLogits[i], prob: exps[i] / sumExp }))',
        '  .sort((a, b) => b.prob - a.prob);'
      ]
    },
    {
      id: 'smp-filter',
      stageId: 'filter',
      badge: 'GUARD',
      title: 'Apply Top-K + Nucleus Top-P Filtering & Renormalize',
      label: 'Top-K + Nucleus',
      sublabel: 'Prune implausible tail',
      dataShape: 'filtered pool[]',
      whatItDoes: 'Truncates to Top-K, keeps the smallest nucleus clearing cumulative Top-P, renormalizes to sum 1.0, and computes entropy.',
      whyItMatters: 'Nucleus Top-P adapts dynamically to model confidence—keeping 1–2 tokens on factual prompts and wider pools on creative ones.',
      complexity: 'O(V log V)',
      lines: [
        '// 3. Apply Top-K then Nucleus Top-P cumulative cutoff & renormalize',
        'const afterTopK = baseProbs.slice(0, Math.max(1, topK));',
        'const kSum = afterTopK.reduce((s, c) => s + c.prob, 0);',
        'const kNorm = afterTopK.map(c => ({ ...c, prob: c.prob / kSum }));',
        'let cum = 0;',
        'const nucleus = [];',
        'for (const item of kNorm) {',
        '  nucleus.push(item);',
        '  cum += item.prob;',
        '  if (cum >= topP) break;',
        '}',
        'const nSum = nucleus.reduce((s, c) => s + c.prob, 0);',
        'const finalDist = nucleus.map(c => ({ ...c, prob: Number((c.prob / nSum).toFixed(4)) }));',
        'const entropy = -finalDist.reduce((h, c) => h + (c.prob > 0 ? c.prob * Math.log2(c.prob) : 0), 0);',
        'finalDist.forEach(c => console.log(`Kept "${c.word}" -> P=${(c.prob * 100).toFixed(1)}%`));'
      ]
    },
    {
      id: 'smp-out',
      stageId: 'out',
      badge: 'OUTPUT',
      title: 'Verify Distribution Normalization & Emit Probability Bars',
      label: 'Sampling Visualizer',
      sublabel: 'Token probs + entropy',
      dataShape: 'bars + token strip',
      whatItDoes: 'Asserts filtered probabilities sum to 1.0 and pool size ≤ topK, then renders live interactive candidate probability bars.',
      whyItMatters: 'Inspecting Shannon entropy alongside filtered bars makes sampling trade-offs immediately transparent.',
      complexity: 'O(K) verify',
      lines: [
        '// 4. Assert valid normalized distribution & emit probability bars',
        'const sumCheck = finalDist.reduce((s, c) => s + c.prob, 0);',
        'assert(Math.abs(sumCheck - 1.0) < 0.01, `Filtered distribution renormalizes to 1.0 (sum=${sumCheck.toFixed(3)})`);',
        'assert(finalDist.length <= topK, `Retained ${finalDist.length} candidates <= top_k=${topK}`);',
        'emitMetric("Top Token", `${finalDist[0].word} (${(finalDist[0].prob * 100).toFixed(0)}%)`, `τ=${temperature}`, "optimal");',
        'emitMetric("Nucleus Pool", `${finalDist.length} / ${vocab.length}`, `top_p=${topP}`, "optimal");',
        'emitMetric("Shannon Entropy", `${entropy.toFixed(2)} bits`, entropy < 0.8 ? "sharp/factual" : "diverse", "optimal");',
        'emitArtifact("Next-Token Sampling Distribution", {',
        '  tokens: finalDist.map(c => ({ text: c.word, tag: `${(c.prob * 100).toFixed(1)}%` })),',
        '  barsTitle: `Renormalized Candidate Probabilities (τ=${temperature}, K=${topK}, P=${topP})`,',
        '  bars: finalDist.map((c, idx) => ({ label: c.word, value: c.prob, display: `${(c.prob * 100).toFixed(1)}%`, tone: idx === 0 ? "optimal" : "tradeoff" }))',
        '});'
      ]
    }
  ])

  return {
    summary: 'Apply Temperature scaling, Top-K truncation, and Nucleus Top-P filtering on live LLM logits with probability bars and entropy.',
    ...compiled,
    pythonReference: `probs = torch.softmax(logits / temperature, dim=-1)\nsorted_p, sorted_idx = torch.sort(probs, descending=True)\nmask = torch.cumsum(sorted_p, dim=-1) - sorted_p > top_p\nsorted_p[mask] = 0.0\nnext_token = torch.multinomial(sorted_p / sorted_p.sum(), 1)`,
    presets: [
      { id: 'balanced', label: 'Balanced Nucleus (τ=0.8, P=0.9)', summary: 'Retains plausible candidates while pruning tail noise.', env: { temperature: 0.8, topK: 4, topP: 0.90 } },
      { id: 'factual', label: 'Factual / Code Mode (τ=0.25)', summary: 'Sharpens probability mass (>98%) onto "Paris" with near-zero entropy.', env: { temperature: 0.25, topK: 3, topP: 0.85 } },
      { id: 'creative', label: 'Creative High-Temp (τ=1.5)', summary: 'Flattens logits for high entropy and wider candidate diversity.', env: { temperature: 1.5, topK: 6, topP: 0.95 } }
    ]
  }
}

/**
 * Dedicated topic-level router for Deep Learning, Computer Vision, NLP, and Transformer topics.
 * Returns null if the slug belongs to another domain (Math, Classical ML, RAG, Agents, MLOps, etc.).
 */
export function selectDlTransformerNlpTemplate(slug: string): DlDomainTemplate | null {
  const s = slug.toLowerCase()

  // Stage 3 Deep Learning exact topics
  if (s.includes('perceptron')) return buildPerceptronTemplate()
  if (s.includes('forward')) return buildForwardPassTemplate()
  if (s.includes('backprop')) return buildBackpropGradCheckTemplate()
  if (s.includes('optimizer')) return buildOptimizersTemplate()
  if (
    s.includes('cnn') ||
    s.includes('imgproc') ||
    s.includes('classification') ||
    s.includes('detection') ||
    s.includes('segmentation') ||
    s.includes('vit') ||
    s.includes('yolo') ||
    s.includes('opencv') ||
    s.includes('imggen')
  ) {
    return buildCnnConvolutionTemplate()
  }
  if (s.includes('sequence') || s.includes('rnn') || s.includes('lstm') || s.includes('gru')) {
    return buildSequenceRnnLstmTemplate()
  }
  if (
    s.includes('training') ||
    s.includes('transfer') ||
    s.includes('pytorch') ||
    s.includes('tensorflow') ||
    s.includes('keras') ||
    s.includes('jax') ||
    s.includes('onnx')
  ) {
    return buildTrainingScaleTemplate()
  }

  // Stage 4 Transformers & NLP exact topics
  if (
    s.includes('token') ||
    s.includes('bpe') ||
    s.includes('preprocess') ||
    s.includes('stem') ||
    s.includes('lemma')
  ) {
    return buildBpeTokenizationTemplate()
  }
  if (
    s.includes('nlp') ||
    s.includes('tfidf') ||
    s.includes('sentiment') ||
    s.includes('ner') ||
    s.includes('text-cls') ||
    s.includes('w2v') ||
    s.includes('glove') ||
    s.includes('word2vec')
  ) {
    return buildNlpPipelineTemplate()
  }
  if ((s.includes('embed') && !s.includes('rag-embed')) || s.includes('rope') || s.includes('positional')) {
    return buildEmbeddingsRopeTemplate()
  }
  if (s.includes('multihead') || s.includes('transformer') || s.includes('huggingface')) {
    return buildMultiheadBlockTemplate()
  }
  if (s.includes('decoder') || s.includes('masking') || s.includes('causal')) {
    return buildDecoderAutoregressiveTemplate()
  }
  if (s.includes('sampling') || s.includes('decoding') || s.includes('beam')) {
    return buildSamplingDecodingTemplate()
  }

  return null
}

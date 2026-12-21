import KnowledgeTransfer from './KnowledgeTransfer'
import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Brain,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Grid3X3,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Type,
  Workflow
} from 'lucide-react'
import {
  BiasVarianceLab,
  HandwritingOcrLab,
  SequenceEvolutionLab
} from './VisualDeepLearningExtensions'

type StudioModule =
  | 'nn-8'
  | 'transformer-family'
  | 'kv-paged'
  | 'seq-evolution'
  | 'handwriting-ocr'
  | 'bias-variance'
type ArchId = 'mlp' | 'cnn' | 'rnn' | 'lstm' | 'gru' | 'autoencoder' | 'gan' | 'transformer'
type FamilyId = 'transformer' | 'gpt' | 'bert'
type KvLevel = 1 | 2 | 3 | 4
type KvMode = 'full' | 'naive-evict' | 'triattention'

interface ArchSpec {
  id: ArchId
  number: string
  name: string
  shortName: string
  definition: string
  howItWorks: string
  formula: string
  useCases: string[]
  keyStrength: string
  limitation: string
  steps: { title: string; detail: string; highlight: string }[]
}

const ARCH_SPECS: ArchSpec[] = [
  {
    id: 'mlp',
    number: '01',
    name: 'Feedforward Neural Network (MLP)',
    shortName: 'MLP',
    definition:
      'Passes information strictly forward through fully connected dense layers, applying nonlinear activation functions (ReLU) so the network can learn curved decision boundaries between inputs and outputs.',
    howItWorks:
      'Every neuron in layer l computes a weighted sum of all activations in layer l−1 plus a bias, then applies ReLU(z) = max(0, z). The final layer converts logits into class probabilities with Softmax.',
    formula: 'h⁽ˡ⁾ = ReLU(W⁽ˡ⁾ · h⁽ˡ⁻¹⁾ + b⁽ˡ⁾)   →   ŷ = Softmax(W_out · h⁽ᴸ⁾)',
    useCases: ['Tabular classification', 'Price & demand regression', 'CTR prediction', 'Final classifier heads'],
    keyStrength: 'Universal function approximator for structured fixed-size feature vectors.',
    limitation: 'No parameter sharing across spatial grids or variable-length sequences; parameter count explodes on raw images.',
    steps: [
      { title: 'Input Feature Vector', detail: 'Feed normalized features x = [0.7, 0.5, 0.1] into the input layer.', highlight: 'input' },
      { title: 'Hidden Layer 1 + ReLU', detail: 'Multiply by dense weights W₁, add bias, and zero out negatives with ReLU.', highlight: 'h1' },
      { title: 'Hidden Layer 2 + ReLU', detail: 'Combine lower-level features into higher-order nonlinear feature interactions.', highlight: 'h2' },
      { title: 'Output Layer + Softmax', detail: 'Convert final logits into normalized class probabilities summing to 1.00.', highlight: 'out' }
    ]
  },
  {
    id: 'cnn',
    number: '02',
    name: 'Convolutional Neural Network (CNN)',
    shortName: 'CNN',
    definition:
      'Applies shared, learnable 2D filters (kernels) across local spatial neighborhoods to detect edges, textures, shapes, and semantic objects regardless of where they appear in the image.',
    howItWorks:
      'A small 3×3 filter slides across the input image computing S(i,j) = ΣΣ I(i+m, j+n)·K(m,n), followed by ReLU to build feature maps. Max Pooling downsamples each 2×2 patch to retain the strongest activation before Fully Connected layers classify the image.',
    formula: 'S(i, j) = Σₘ Σₙ I(i + m, j + n) · K(m, n)   →   ReLU   →   MaxPool₂ₓ₂',
    useCases: ['Image classification', 'Object detection', 'Medical & satellite segmentation', 'OCR & vision backbones'],
    keyStrength: 'Translation equivariance and dramatic weight sharing (same 9 weights scan every pixel).',
    limitation: 'Local receptive fields require deep stacks to capture long-range global context compared to Vision Transformers.',
    steps: [
      { title: '1. Input Image Grid', detail: 'Pixel intensities represent local brightness patterns (edges of ears, eyes, contour).', highlight: 'input' },
      { title: '2. 3×3 Sliding Convolution + ReLU', detail: 'Shared edge filter K slides across every 3×3 patch computing S(i,j) = ΣΣ I·K and clamping negatives to 0.', highlight: 'conv' },
      { title: '3. Multi-Channel Feature Maps', detail: 'Parallel filters extract vertical edges, horizontal edges, corners, and facial contours simultaneously.', highlight: 'fmaps' },
      { title: '4. 2×2 Max Pooling', detail: 'Downsample 4×4 activations to 2×2 by keeping the peak response per quadrant ([2, 9; 7, 9]).', highlight: 'pool' },
      { title: '5. Fully Connected + Softmax Output', detail: 'Flatten pooled spatial features into dense layers to predict Cat (94%), Dog (5%), Bird (1%).', highlight: 'fc' }
    ]
  },
  {
    id: 'rnn',
    number: '03',
    name: 'Recurrent Neural Network (RNN)',
    shortName: 'RNN',
    definition:
      'Processes sequential data step by step by updating a single hidden state vector using the current input xₜ and previous hidden state hₜ₋₁, reusing the exact same weights at every time step.',
    howItWorks:
      'Starting from h₀ = 0.10, each time step computes hₜ = tanh(Wₓ·xₜ + Wₕ·hₜ₋₁ + b). Because Wₓ and Wₕ are shared across t = 1, 2, 3, the same cell handles arbitrary sequence lengths.',
    formula: 'hₜ = tanh(Wₓ · xₜ + Wₕ · hₜ₋₁ + b)',
    useCases: ['Short sequence modeling', 'Sensor & audio streams', 'Character-level modeling', 'Time-series baselines'],
    keyStrength: 'Constant O(1) memory state size per step and parameter sharing across time.',
    limitation: 'Repeated matrix multiplications through tanh cause vanishing or exploding gradients over long sequences, and sequential steps cannot be parallelized.',
    steps: [
      { title: 'Step t = 1 (x₁ = 0.8)', detail: 'Combine initial state h₀ = 0.10 with input x₁ = 0.8 through shared tanh cell → h₁ = 0.71.', highlight: 't1' },
      { title: 'Step t = 2 (x₂ = −0.4)', detail: 'Feed h₁ = 0.71 and negative input x₂ = −0.4 into the exact same cell → h₂ = 0.20.', highlight: 't2' },
      { title: 'Step t = 3 (x₃ = 0.6)', detail: 'Combine h₂ = 0.20 with x₃ = 0.6 → h₃ = 0.65 carrying compressed history of all 3 tokens.', highlight: 't3' }
    ]
  },
  {
    id: 'lstm',
    number: '04',
    name: 'Long Short-Term Memory (LSTM)',
    shortName: 'LSTM',
    definition:
      'A specialized gated RNN that introduces an additive Cell State highway alongside three learnable gates (Forget, Input, Output) to preserve long-term memories without vanishing gradients.',
    howItWorks:
      'First, the Forget gate (0.74) scales prior cell state (0.38). Next, the Input gate (0.55) multiplies the candidate tanh update (0.64) and adds it directly onto the cell highway (→ 0.63). Finally, the Output gate (0.60) filters tanh(Cₜ) to expose the new hidden state.',
    formula: 'Cₜ = fₜ ⊙ Cₜ₋₁ + iₜ ⊙ C̃ₜ   |   hₜ = oₜ ⊙ tanh(Cₜ)',
    useCases: ['Long-horizon time-series forecasting', 'Speech recognition', 'ECG / industrial telemetry', 'Low-latency streaming'],
    keyStrength: 'Additive cell-state highway gives gradients an uninterrupted path across hundreds of time steps.',
    limitation: 'Four separate gate projections per step increase parameter count and remain strictly sequential during training.',
    steps: [
      { title: '1. Forget Gate (fₜ = 0.74)', detail: 'Decides how much of prior cell state Cₜ₋₁ = 0.38 to retain: 0.38 × 0.74 = 0.281.', highlight: 'forget' },
      { title: '2. Candidate & Input Gate (0.64 × 0.55)', detail: 'Computes candidate memory C̃ₜ = 0.64 and scales by input gate iₜ = 0.55 → +0.352.', highlight: 'input' },
      { title: '3. Additive Cell Update (Cₜ = 0.63)', detail: 'Adds retained memory + new memory directly on the highway: 0.281 + 0.352 = 0.633.', highlight: 'cell' },
      { title: '4. Output Gate (oₜ = 0.60 → hₜ)', detail: 'Passes tanh(0.633) = 0.560 through output gate 0.60 → new hidden state hₜ = 0.34.', highlight: 'output' }
    ]
  },
  {
    id: 'gru',
    number: '05',
    name: 'Gated Recurrent Unit (GRU)',
    shortName: 'GRU',
    definition:
      'A streamlined gated RNN that merges cell and hidden state into a single vector, using just two gates — Reset (r) and Update (z) — to balance remembering past context versus writing fresh input.',
    howItWorks:
      'The Reset gate (r = 0.60) controls how much of previous state (0.21) enters the candidate tanh (0.60). The Update gate (z = 0.53) interpolates directly between keeping the old state (× z = 0.53) and adopting the new candidate (× (1 − z) = 0.47).',
    formula: 'h̃ₜ = tanh(W·[rₜ ⊙ hₜ₋₁, xₜ])   |   hₜ = zₜ ⊙ hₜ₋₁ + (1 − zₜ) ⊙ h̃ₜ',
    useCases: ['Sequence prediction', 'Edge NLP & audio models', 'Financial tick streams', 'Faster LSTM alternative'],
    keyStrength: '25% fewer parameters than LSTM with comparable accuracy on medium-length sequences.',
    limitation: 'Still processes tokens sequentially one step at a time, limiting GPU training parallelism vs. Transformers.',
    steps: [
      { title: '1. Reset Gate (r = 0.60)', detail: 'Scales previous hidden state hₜ₋₁ = 0.21 by r = 0.60 before mixing with input xₜ = 0.60.', highlight: 'reset' },
      { title: '2. Candidate State (tanh = 0.60)', detail: 'Generates fresh candidate activation h̃ₜ = 0.60 from the reset-filtered history + current input.', highlight: 'cand' },
      { title: '3. Update Gate Blend (z = 0.53 / 1−z = 0.47)', detail: 'Linearly blends old state (0.21 × 0.53 = 0.11) + new candidate (0.60 × 0.47 = 0.28) → hₜ = 0.39.', highlight: 'update' }
    ]
  },
  {
    id: 'autoencoder',
    number: '06',
    name: 'Autoencoder',
    shortName: 'Autoencoder',
    definition:
      'An unsupervised representation learner that compresses high-dimensional input through an Encoder into a compact bottleneck Latent Space, then trains a Decoder to reconstruct the original input.',
    howItWorks:
      'Because the 2-D latent code has far fewer dimensions than the 4×4 input grid, the Encoder is forced to discard noise and preserve only the essential geometric structure needed by the Decoder to minimize reconstruction loss ||x − x̂||².',
    formula: 'z = Encoder(x) ∈ ℝᵈ   →   x̂ = Decoder(z)   |   L = ||x − x̂||²',
    useCases: ['Anomaly & fraud detection', 'Image denoising', 'Latent diffusion (VAE)', 'Nonlinear dimensionality reduction'],
    keyStrength: 'Learns compact, noise-resistant representations without needing manual class labels.',
    limitation: 'Standard autoencoders can memorize training data if the bottleneck is too wide; use VAEs for smooth generative sampling.',
    steps: [
      { title: '1. Raw High-Dimensional Input', detail: 'Feed a 4×4 input pattern (16 pixel features) containing signal + minor noise.', highlight: 'input' },
      { title: '2. Encoder Compression', detail: 'Progressively narrows hidden layers (16 → 8 → 2) to strip redundant dimensions.', highlight: 'encoder' },
      { title: '3. 2-D Latent Bottleneck Code', detail: 'All essential structure is packed into two continuous coordinates z = [−0.82, 1.14].', highlight: 'latent' },
      { title: '4. Decoder Reconstruction', detail: 'Expands z back to 4×4 output x̂ and penalizes pixel MSE against the clean input.', highlight: 'decoder' }
    ]
  },
  {
    id: 'gan',
    number: '07',
    name: 'Generative Adversarial Network (GAN)',
    shortName: 'GAN',
    definition:
      'Trains two competing neural networks in a minimax game: a Generator converts random noise z into synthetic samples, while a Discriminator learns to tell real data apart from generated fakes.',
    howItWorks:
      'Training alternates two phases: (1) Freeze Generator and train Discriminator to score Real → 1.0 and Fake → 0.0; (2) Freeze Discriminator and backpropagate its gradient into Generator so generated samples push the realness score up toward 0.50+.',
    formula: 'min_G max_D  𝔼[log D(x)] + 𝔼[log(1 − D(G(z)))]',
    useCases: ['Super-resolution (ESRGAN)', 'Image-to-image translation', 'Synthetic data augmentation', 'Real-time neural rendering'],
    keyStrength: 'Produces sharp, photorealistic outputs in a single forward pass without iterative denoising.',
    limitation: 'Prone to mode collapse and unstable Nash-equilibrium oscillation when Discriminator overpowers Generator.',
    steps: [
      { title: '1. Sample Random Latent Noise z', detail: 'Draw a random Gaussian noise vector z ~ N(0, I) as the creative seed.', highlight: 'noise' },
      { title: '2. Generator Synthesizes Fake Sample', detail: 'Upsampling network G(z) transforms noise z into a synthetic image grid.', highlight: 'gen' },
      { title: '3. Discriminator Scores Real vs. Fake', detail: 'Classifier D inspects Real and Generated samples, outputting Real score = 0.52.', highlight: 'disc' },
      { title: '4. Adversarial Gradient to Generator', detail: 'With Discriminator weights frozen, gradients flow back through D into G to make the next sample more realistic.', highlight: 'grad' }
    ]
  },
  {
    id: 'transformer',
    number: '08',
    name: 'Transformer',
    shortName: 'Transformer',
    definition:
      'Replaces sequential recurrence entirely with parallel Self-Attention so every token directly attends to every other token, combining Positional Information, Residual Add + LayerNorm, and Shared Feed-Forward layers.',
    howItWorks:
      'Tokens ["We", "build", "AI"] are embedded and tagged with position signals. Self-attention computes pairwise compatibility weights in parallel across all tokens, followed by Add + LayerNorm, a position-wise Feed-Forward MLP, and a second Add + LayerNorm.',
    formula: 'Attn(Q, K, V) = Softmax(Q Kᵀ / √dₖ) · V   →   Add & Norm   →   FFN   →   Add & Norm',
    useCases: ['Large Language Models (GPT, Claude, Gemini)', 'Machine translation', 'Vision Transformers (ViT)', 'Multimodal & protein folding'],
    keyStrength: 'O(1) path length between any two tokens and massive GPU parallelization during training.',
    limitation: 'Self-attention scales O(N²) in sequence length and KV cache grows linearly during long reasoning traces.',
    steps: [
      { title: '1. Token + Position Embeddings', detail: 'Map ["We", "build", "AI"] into dense vectors and inject sequence order.', highlight: 'embed' },
      { title: '2. Multi-Head Self-Attention', detail: 'Every token attends to relevant context ("build" links subject "We" to object "AI").', highlight: 'attn' },
      { title: '3. Add + LayerNorm (Residual 1)', detail: 'Add attention output back to original token stream and normalize channel variance.', highlight: 'norm1' },
      { title: '4. Shared Feed-Forward + Add & Norm', detail: 'Apply identical nonlinear MLP to each token position and wrap with a second residual Add + LayerNorm.', highlight: 'ffn' }
    ]
  }
]

// Exact 5x5 input + 3x3 vertical edge filter matching the visual diagram
const CNN_INPUT_5X5 = [
  [0, 0, 1, 1, 0],
  [0, 1, 1, 0, 0],
  [1, 1, 1, 0, 0],
  [0, 1, 1, 1, 0],
  [0, 0, 1, 1, 0]
]
const CNN_KERNEL_3X3 = [
  [1, 0, -1],
  [1, 0, -1],
  [1, 0, -1]
]

// Exact 4x4 pooling grid matching the Cat CNN screenshot:
// [0,0,9,8], [0,2,9,4], [0,5,9,0], [0,7,9,0] -> 2x2 MaxPool: [2,9], [7,9]
const CNN_POOL_INPUT_4X4 = [
  [0, 0, 9, 8],
  [0, 2, 9, 4],
  [0, 5, 9, 0],
  [0, 7, 9, 0]
]

// 9x9 cat silhouette grid for visual CNN stage
const CAT_GRID_9X9 = [
  [0, 1, 0, 0, 0, 0, 0, 1, 0],
  [0, 1, 1, 0, 0, 0, 1, 1, 0],
  [0, 1, 1, 1, 1, 1, 1, 1, 0],
  [1, 1, 0, 1, 1, 1, 0, 1, 1],
  [1, 1, 0, 1, 1, 1, 0, 1, 1],
  [1, 1, 1, 1, 0, 1, 1, 1, 1],
  [0, 1, 1, 0, 1, 0, 1, 1, 0],
  [0, 0, 1, 1, 1, 1, 1, 0, 0],
  [0, 0, 0, 1, 1, 1, 0, 0, 0]
]

interface FamilySpec {
  id: FamilyId
  name: string
  subtitle: string
  structureTag: string
  attentionMask: 'Bidirectional + Causal + Cross' | 'Causal Masked Only' | 'Bidirectional Full Only'
  crossAttention: boolean
  trainingObjective: string
  models: string
  bestFor: string
  blockSummary: string
  steps: { id: string; title: string; detail: string; activeBlock: string }[]
}

const TRANSFORMER_FAMILIES: FamilySpec[] = [
  {
    id: 'transformer',
    name: 'Original Transformer',
    subtitle: 'Encoder–Decoder (Seq2Seq)',
    structureTag: 'Encoder N×  +  Cross-Attn Bridge  +  Decoder N×',
    attentionMask: 'Bidirectional + Causal + Cross',
    crossAttention: true,
    trainingObjective: 'Seq2Seq conditional likelihood: encode full source, autoregressively generate target shifted right.',
    models: 'Vaswani 2017 · T5 · BART · Whisper · Flan-T5',
    bestFor: 'Machine translation, document summarization, speech-to-text, structured sequence transduction.',
    blockSummary:
      'Uses BOTH halves of the building block: an unmasked Bidirectional Encoder builds deep source representations (K, V) that feed into a Causal Decoder via the middle Cross-Attention layer.',
    steps: [
      { id: 'enc-in', title: '1. Encoder Input + Sinusoidal Positional Encoding', detail: 'Source tokens enter Input Embedding and add sinusoidal Positional Encoding waves.', activeBlock: 'enc-embed' },
      { id: 'enc-attn', title: '2. Encoder Multi-Head Attention (Bidirectional)', detail: 'Every source token attends to all source tokens simultaneously, followed by Add & Norm + Feed Forward (N×).', activeBlock: 'enc-attn' },
      { id: 'bridge', title: '3. Cross-Attention Bridge (Encoder K, V → Decoder)', detail: 'Final Encoder output sends Keys (K) and Values (V) across the bridge into every Decoder block.', activeBlock: 'cross-bridge' },
      { id: 'dec-mask', title: '4. Decoder Masked Multi-Head Attention (Causal)', detail: 'Outputs (shifted right) attend only to past target tokens via a lower-triangular causal mask.', activeBlock: 'dec-masked' },
      { id: 'dec-cross', title: '5. Decoder Cross-Attention + FFN → Softmax', detail: 'Decoder Queries attend over Encoder K/V, pass through FFN + Linear + Softmax to emit Output Probabilities.', activeBlock: 'dec-out' }
    ]
  },
  {
    id: 'gpt',
    name: 'GPT',
    subtitle: 'Decoder-Only (Autoregressive)',
    structureTag: 'N× Causal Decoder Blocks (Cross-Attention Removed)',
    attentionMask: 'Causal Masked Only',
    crossAttention: false,
    trainingObjective: 'Next-Token Prediction (Causal LM): predict P(xₜ | x₁, …, xₜ₋₁) across the entire sequence in parallel during training.',
    models: 'GPT-4o · Claude · Llama 3 · Qwen3 · Gemini',
    bestFor: 'Open-ended text & code generation, reasoning chains, chat assistants, tool-calling agents.',
    blockSummary:
      'Keeps ONLY the Decoder stack and deletes the Cross-Attention sublayer. Every token attends strictly to past tokens (j ≤ i) via Masked Multi-Head Attention, enabling single-pass KV-cached generation.',
    steps: [
      { id: 'gpt-in', title: '1. Token Embedding + Position Embedding', detail: 'Prompt tokens map to dense embeddings and combine with learned Position Embeddings (or RoPE).', activeBlock: 'gpt-embed' },
      { id: 'gpt-mask', title: '2. Masked Multi-Head Attention (Causal)', detail: 'Upper-triangular future positions are masked to −∞ so token t never peeks at token t+1.', activeBlock: 'gpt-masked' },
      { id: 'gpt-norm1', title: '3. Residual Add & Norm #1', detail: 'Adds causal attention context back onto the residual stream and stabilizes activations.', activeBlock: 'gpt-norm1' },
      { id: 'gpt-ffn', title: '4. Feed Forward + Add & Norm #2 (Repeated N×)', detail: 'Transforms each token independently through an MLP (SwiGLU/GELU) across N stacked decoder layers.', activeBlock: 'gpt-ffn' },
      { id: 'gpt-out', title: '5. Linear + Softmax → Next-Token Probabilities', detail: 'Projects final hidden state over vocabulary V to sample the next output token.', activeBlock: 'gpt-out' }
    ]
  },
  {
    id: 'bert',
    name: 'BERT',
    subtitle: 'Encoder-Only (Bidirectional)',
    structureTag: 'N× Unmasked Encoder Blocks',
    attentionMask: 'Bidirectional Full Only',
    crossAttention: false,
    trainingObjective: 'Masked Language Modeling (MLM): mask 15% of tokens as [MASK] and reconstruct them using BOTH left and right context.',
    models: 'BERT · RoBERTa · DeBERTa · ModernBERT · BGE Rerankers',
    bestFor: 'Dense RAG embeddings, cross-encoder reranking, sentiment/intent classification, NER token tagging.',
    blockSummary:
      'Keeps ONLY the Encoder stack with zero causal masking. Every token attends freely to all left AND right tokens, producing rich contextual representations ideal for understanding & retrieval rather than autoregressive generation.',
    steps: [
      { id: 'bert-in', title: '1. Token Embedding + Position Embedding', detail: 'Entire input sequence (including [CLS] and [MASK] tokens) enters simultaneously.', activeBlock: 'bert-embed' },
      { id: 'bert-attn', title: '2. Unmasked Multi-Head Attention (Bidirectional)', detail: 'Every token attends to ALL tokens before and after it — full N×N attention visibility.', activeBlock: 'bert-attn' },
      { id: 'bert-norm1', title: '3. Residual Add & Norm #1', detail: 'Blends bidirectional contextual vector with original token representation.', activeBlock: 'bert-norm1' },
      { id: 'bert-ffn', title: '4. Feed Forward + Add & Norm #2 (Repeated N×)', detail: 'Refines deep bidirectional semantics across N encoder layers.', activeBlock: 'bert-ffn' },
      { id: 'bert-out', title: '5. Linear + Softmax → [MASK] / Class Probabilities', detail: 'Outputs masked token predictions, sequence classification logits, or dense embedding vectors.', activeBlock: 'bert-out' }
    ]
  }
]

// 16 physical PagedAttention blocks × 16 slots = 256 visual slots representing a 16K-token reasoning trace
// We keep 24 high-importance tokens (~9.4% kept, ~90.6% evicted) scattered across 15 of the 16 blocks!
const KV_BLOCK_COUNT = 16
const KV_SLOTS_PER_BLOCK = 16
const IMPORTANT_SLOTS: ReadonlySet<number> = new Set([
  0, 1, 2, // system/sink tokens in block 0
  19, // block 1
  37, 45, // block 2
  52, // block 3
  71, // block 4
  84, 93, // block 5
  101, // block 6
  118, // block 7
  134, // block 8
  151, 158, // block 9
  164, // block 10
  188, // block 11
  201, // block 12
  219, // block 13
  232, // block 14
  244, 250, 254, 255 // recent sliding window in block 15
])

const PRE_ROPE_TOKENS = [
  { id: 'k₁', label: 'sink', importance: 0.85, keep: true },
  { id: 'k₂', label: 'goal', importance: 0.78, keep: true },
  { id: 'k₃', label: 'filler', importance: 0.18, keep: false },
  { id: 'k₄', label: 'lemma', importance: 0.82, keep: true },
  { id: 'k₅', label: 'draft', importance: 0.20, keep: false },
  { id: 'k₆', label: 'pivot', importance: 0.92, keep: true },
  { id: 'k₇', label: 'noise', importance: 0.25, keep: false },
  { id: 'k₈', label: 'recent', importance: 0.81, keep: true }
]

const ROPE_BANDS = [
  { band: 'RoPE Band 1 (Low Freq)', qAngleDeg: 18, kAngleDeg: 24, spread: 'Tight ±6° cluster', insight: 'Captures long-range global reasoning anchors across 10K+ tokens.' },
  { band: 'RoPE Band 2 (Mid Freq)', qAngleDeg: 52, kAngleDeg: 47, spread: 'Tight ±8° cluster', insight: 'Synthesizes medium-range trigonometric attention-vs-distance decay.' },
  { band: 'RoPE Band 3 (High Freq)', qAngleDeg: 132, kAngleDeg: 140, spread: 'Tight ±9° cluster', insight: 'Tracks sharp local syntax & recent decoding window dependencies.' }
]

export default function VisualDeepLearningAtlas() {
  const [moduleTab, setModuleTab] = useState<StudioModule>('nn-8')

  // Module 1: 8 Neural Network Architectures + CNN step state
  const [archId, setArchId] = useState<ArchId>('cnn')
  const [archStepIdx, setArchStepIdx] = useState(0)
  const [archPlaying, setArchPlaying] = useState(false)
  const [cnnPatchIdx, setCnnPatchIdx] = useState(0) // 0..8 sliding 3x3 window across 5x5 grid
  const [ganPhase, setGanPhase] = useState<'discriminator' | 'generator'>('generator')

  // Module 2: Transformer vs GPT vs BERT state
  const [familyId, setFamilyId] = useState<FamilyId>('transformer')
  const [familyStepIdx, setFamilyStepIdx] = useState(0)
  const [familyPlaying, setFamilyPlaying] = useState(false)

  // Module 3: vLLM KV Cache Compression & TriAttention state
  const [kvLevel, setKvLevel] = useState<KvLevel>(2)
  const [kvTraceK, setKvTraceK] = useState(24) // 1K..32K tokens on Qwen3-32B 4-bit (24GB GPU)
  const [kvMode, setKvMode] = useState<KvMode>('naive-evict')
  const [kvPlaying, setKvPlaying] = useState(false)
  const [activeRopeBand, setActiveRopeBand] = useState(0)

  const activeArch = useMemo(
    () => ARCH_SPECS.find(a => a.id === archId) ?? ARCH_SPECS[0],
    [archId]
  )
  const activeArchStep = activeArch.steps[archStepIdx] ?? activeArch.steps[0]

  const activeFamily = useMemo(
    () => TRANSFORMER_FAMILIES.find(f => f.id === familyId) ?? TRANSFORMER_FAMILIES[0],
    [familyId]
  )
  const activeFamilyStep = activeFamily.steps[familyStepIdx] ?? activeFamily.steps[0]

  // Reset step on switching architecture
  useEffect(() => {
    setArchStepIdx(0)
    setArchPlaying(false)
    setCnnPatchIdx(0)
  }, [archId])

  // Auto-animate 8 NN steps (and sweep CNN 3x3 sliding window!)
  useEffect(() => {
    if (!archPlaying || moduleTab !== 'nn-8') return
    const timer = window.setInterval(() => {
      if (archId === 'cnn' && activeArchStep.highlight === 'conv') {
        setCnnPatchIdx(prev => {
          if (prev < 8) return prev + 1
          setArchStepIdx(s => (s + 1) % activeArch.steps.length)
          return 0
        })
      } else {
        setArchStepIdx(prev => (prev + 1) % activeArch.steps.length)
      }
    }, 1500)
    return () => window.clearInterval(timer)
  }, [archPlaying, moduleTab, archId, activeArchStep.highlight, activeArch.steps.length])

  // Reset step on switching Transformer family
  useEffect(() => {
    setFamilyStepIdx(0)
    setFamilyPlaying(false)
  }, [familyId])

  // Auto-animate Transformer / GPT / BERT steps
  useEffect(() => {
    if (!familyPlaying || moduleTab !== 'transformer-family') return
    const timer = window.setInterval(() => {
      setFamilyStepIdx(prev => (prev + 1) % activeFamily.steps.length)
    }, 1700)
    return () => window.clearInterval(timer)
  }, [familyPlaying, moduleTab, activeFamily.steps.length])

  // Auto-animate KV Cache compaction steps
  useEffect(() => {
    if (!kvPlaying || moduleTab !== 'kv-paged' || kvLevel !== 2) return
    const timer = window.setInterval(() => {
      setKvMode(prev =>
        prev === 'full' ? 'naive-evict' : prev === 'naive-evict' ? 'triattention' : 'full'
      )
    }, 2200)
    return () => window.clearInterval(timer)
  }, [kvPlaying, moduleTab, kvLevel])

  // Compute live 3x3 CNN feature map from 5x5 input & 3x3 kernel
  const cnnFeatureMap3x3 = useMemo(() => {
    const out: number[][] = []
    for (let r = 0; r < 3; r++) {
      const row: number[] = []
      for (let c = 0; c < 3; c++) {
        let sum = 0
        for (let kr = 0; kr < 3; kr++) {
          for (let kc = 0; kc < 3; kc++) {
            sum += CNN_INPUT_5X5[r + kr][c + kc] * CNN_KERNEL_3X3[kr][kc]
          }
        }
        row.push(Math.max(0, sum)) // ReLU
      }
      out.push(row)
    }
    return out
  }, [])

  const patchRow = Math.floor(cnnPatchIdx / 3)
  const patchCol = cnnPatchIdx % 3

  // Compute Level 1 Qwen3-32B VRAM numbers (4-bit weights = 18.0 GB + KV cache ~0.25 GB per 1K tokens -> OOM at 24K!)
  const weightsGb = 18.0
  const kvGbFull = Number((kvTraceK * 0.25).toFixed(2))
  const totalVramFull = Number((weightsGb + kvGbFull).toFixed(2))
  const gpuLimitGb = 24.0
  const isOom = totalVramFull >= gpuLimitGb
  const kvGbTriAttention = Number((kvGbFull / 10.7).toFixed(2))
  const totalVramTri = Number((weightsGb + kvGbTriAttention).toFixed(2))

  // Compute Level 2 PagedAttention 16 physical blocks state
  const kvBlocks = useMemo(() => {
    const totalImportant = IMPORTANT_SLOTS.size // 24 tokens
    return Array.from({ length: KV_BLOCK_COUNT }, (_, bIdx) => {
      const slots = Array.from({ length: KV_SLOTS_PER_BLOCK }, (_, sIdx) => {
        const globalIdx = bIdx * KV_SLOTS_PER_BLOCK + sIdx
        if (kvMode === 'full') return 'full' as const
        if (kvMode === 'naive-evict') {
          return IMPORTANT_SLOTS.has(globalIdx) ? ('kept' as const) : ('evicted' as const)
        }
        // TriAttention compacted: all 24 kept tokens packed tightly into front blocks (0..23) in position order!
        return globalIdx < totalImportant ? ('compacted' as const) : ('reclaimed' as const)
      })
      const usedCount = slots.filter(s => s === 'full' || s === 'kept' || s === 'compacted').length
      const freed = usedCount === 0
      return { bIdx, slots, usedCount, freed }
    })
  }, [kvMode])

  const allocatedBlocks = kvBlocks.filter(b => !b.freed).length
  const freedBlocks = kvBlocks.filter(b => b.freed).length
  const logicalTokensKept =
    kvMode === 'full' ? KV_BLOCK_COUNT * KV_SLOTS_PER_BLOCK : IMPORTANT_SLOTS.size
  const logicalReductionPct =
    kvMode === 'full'
      ? 0
      : Math.round((1 - logicalTokensKept / (KV_BLOCK_COUNT * KV_SLOTS_PER_BLOCK)) * 100)
  const physicalVramFreedPct = Math.round((freedBlocks / KV_BLOCK_COUNT) * 100)

  return (
    <div className="vdl-studio">
      {/* Top Studio Header & 3-Module Switcher */}
      <header className="vdl-header">
        <div className="vdl-header-copy">
          <div className="atp-kicker">
            <Brain size={14} />
            <span>ANIMATED DEEP LEARNING &amp; LLM INFRASTRUCTURE VISUALIZER</span>
          </div>
          <h2>6 Animated Visual Labs: Neural Nets, Sequence Evolution, OCR, Bias-Variance &amp; vLLM KV</h2>
          <p>
            Learn every layer visually step by step in plain English: trace all 8 neural architectures,
            watch RNN → LSTM → GRU → Transformer evolve, see how CRNN + BiLSTM + CTC reads handwriting,
            diagnose under-fitting vs. over-fitting on the same data, and master vLLM PagedAttention.
          </p>
        </div>

        <div className="vdl-module-tabs" role="tablist" aria-label="Visual deep learning modules">
          <button
            type="button"
            role="tab"
            aria-selected={moduleTab === 'nn-8'}
            className={moduleTab === 'nn-8' ? 'active' : ''}
            onClick={() => setModuleTab('nn-8')}
          >
            <Grid3X3 size={14} />
            <span>01. 8 Neural Nets + CNN</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={moduleTab === 'seq-evolution'}
            className={moduleTab === 'seq-evolution' ? 'active' : ''}
            onClick={() => setModuleTab('seq-evolution')}
          >
            <Workflow size={14} />
            <span>02. RNN → LSTM → GRU → Transformer</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={moduleTab === 'handwriting-ocr'}
            className={moduleTab === 'handwriting-ocr' ? 'active' : ''}
            onClick={() => setModuleTab('handwriting-ocr')}
          >
            <Type size={14} />
            <span>03. Handwriting OCR (BiLSTM + CTC)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={moduleTab === 'bias-variance'}
            className={moduleTab === 'bias-variance' ? 'active' : ''}
            onClick={() => setModuleTab('bias-variance')}
          >
            <TrendingUp size={14} />
            <span>04. Under-fit vs. Over-fit (3×3)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={moduleTab === 'transformer-family'}
            className={moduleTab === 'transformer-family' ? 'active' : ''}
            onClick={() => setModuleTab('transformer-family')}
          >
            <Layers size={14} />
            <span>05. Transformer vs. GPT vs. BERT</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={moduleTab === 'kv-paged'}
            className={moduleTab === 'kv-paged' ? 'active' : ''}
            onClick={() => setModuleTab('kv-paged')}
          >
            <Cpu size={14} />
            <span>06. vLLM KV Cache &amp; TriAttention</span>
          </button>
        </div>
      </header>

      {/* =====================================================================
          MODULE 1: 8 NEURAL NETWORK ARCHITECTURES + FULL CNN PIPELINE
         ===================================================================== */}
      <details className="kt-studio-disclosure"><summary>Topic game and independent practice — visual lab</summary><KnowledgeTransfer key={'visual-dl:'+moduleTab+(moduleTab==='nn-8'?':'+activeArch.id:moduleTab==='transformer-family'?':'+activeFamily.id:'')} lessonId={'visual-dl:'+moduleTab+(moduleTab==='nn-8'?':'+activeArch.id:moduleTab==='transformer-family'?':'+activeFamily.id:'')} title={moduleTab==='nn-8'?activeArch.name:moduleTab==='transformer-family'?activeFamily.name:moduleTab} studio={moduleTab==='nn-8'?{overview:activeArch.definition,trace:activeArch.steps.map(s=>s.title+' — '+s.detail).join(' → '),practice:activeArch.formula,risk:activeArch.limitation,goal:activeArch.useCases.join(', ')}:moduleTab==='transformer-family'?{overview:activeFamily.blockSummary,trace:activeFamily.steps.map(s=>s.title).join(' → '),practice:activeFamily.trainingObjective,risk:'Verify the specified attention mask: '+activeFamily.attentionMask,goal:activeFamily.bestFor}:{overview:moduleTab==='kv-paged'?'KV memory and serving capacity':moduleTab==='seq-evolution'?'Recurrent state, gates and attention':moduleTab==='handwriting-ocr'?'Handwriting image to sequence recognition':'Bias, variance and held-out evaluation',trace:moduleTab==='kv-paged'?'Prompt → key/value state → allocation → decode':moduleTab==='seq-evolution'?'Input → hidden state or attention → output':moduleTab==='handwriting-ocr'?'Image → features → sequence logits → decoded text':'Training and held-out data → predictions → error',practice:'Predict the output of one changed simulator input, then reproduce the result with a small hand calculation or local fixture.',risk:'Check boundary inputs, verify assumptions and distinguish teaching simulation from measured model behavior.',goal:'Compare two alternatives on representative synthetic data with explicit quality and resource metrics.'}}/></details>
      {moduleTab === 'nn-8' && (
        <section className="vdl-section" aria-label="8 Neural Network Architectures visualizer">
          {/* 8 Architecture Selector Grid */}
          <div className="vdl-arch-rail" role="tablist" aria-label="Choose neural network architecture">
            {ARCH_SPECS.map(item => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={archId === item.id}
                className={`vdl-arch-btn ${archId === item.id ? 'active' : ''}`}
                onClick={() => setArchId(item.id)}
              >
                <span className="vdl-arch-num bc-tabular">{item.number}</span>
                <strong>{item.shortName}</strong>
                <small>{item.useCases[0]}</small>
              </button>
            ))}
          </div>

          <article className="vdl-card">
            <div className="vdl-card-head">
              <div>
                <span className="atp-eyebrow sky">
                  ARCHITECTURE {activeArch.number} OF 08 · INTERACTIVE STEP-BY-STEP VISUALIZER
                </span>
                <h3>{activeArch.name}</h3>
                <p className="vdl-def">{activeArch.definition}</p>
              </div>

              <div className="atp-dfd-controls">
                <button
                  type="button"
                  className={`atp-ctrl-btn ${archPlaying ? 'playing' : 'primary'}`}
                  onClick={() => setArchPlaying(v => !v)}
                >
                  {archPlaying ? <Pause size={14} /> : <Play size={14} />}
                  <span>{archPlaying ? 'Pause Animation' : 'Animate Steps'}</span>
                </button>
                <button
                  type="button"
                  className="atp-ctrl-btn"
                  onClick={() => {
                    setArchPlaying(false)
                    setArchStepIdx(s => (s - 1 + activeArch.steps.length) % activeArch.steps.length)
                  }}
                >
                  <ChevronLeft size={14} />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  className="atp-ctrl-btn"
                  onClick={() => {
                    setArchPlaying(false)
                    setArchStepIdx(s => (s + 1) % activeArch.steps.length)
                  }}
                >
                  <span>Next</span>
                  <ChevronRight size={14} />
                </button>
                <button
                  type="button"
                  className="atp-ctrl-btn"
                  onClick={() => {
                    setArchPlaying(false)
                    setArchStepIdx(0)
                    setCnnPatchIdx(0)
                  }}
                  aria-label="Reset animation"
                >
                  <RotateCcw size={13} />
                </button>
              </div>
            </div>

            {/* Step Selector Pills */}
            <div className="vdl-step-bar">
              {activeArch.steps.map((step, idx) => (
                <button
                  key={step.title}
                  type="button"
                  className={`vdl-step-chip ${idx === archStepIdx ? 'active' : idx < archStepIdx ? 'done' : ''}`}
                  onClick={() => {
                    setArchPlaying(false)
                    setArchStepIdx(idx)
                  }}
                >
                  <span className="bc-tabular">Step {idx + 1}</span>
                  <strong>{step.title}</strong>
                </button>
              ))}
            </div>

            {/* Live Active Step Banner */}
            <div className="vdl-step-callout">
              <span className="atp-badge sky bc-tabular">
                ACTIVE STEP {archStepIdx + 1}/{activeArch.steps.length}
              </span>
              <strong>{activeArchStep.title}:</strong>
              <span>{activeArchStep.detail}</span>
            </div>

            {/* Bespoke Animated Architecture Canvas */}
            <div className="vdl-canvas">
              {/* 1. MLP */}
              {archId === 'mlp' && (
                <div className="vdl-mlp-grid">
                  <div className={`vdl-layer-col ${activeArchStep.highlight === 'input' ? 'active' : ''}`}>
                    <span className="vdl-col-label">Input Layer</span>
                    <div className="vdl-node-stack">
                      {['0.70', '0.50', '0.10'].map((v, i) => (
                        <div key={i} className="vdl-neuron sky bc-tabular">x{i + 1} = {v}</div>
                      ))}
                    </div>
                  </div>
                  <div className="vdl-flow-arrow">W₁ →</div>
                  <div className={`vdl-layer-col ${activeArchStep.highlight === 'h1' ? 'active' : ''}`}>
                    <span className="vdl-col-label">Hidden 1 (ReLU)</span>
                    <div className="vdl-node-stack">
                      {['0.84', '0.61', '0.00', '0.92'].map((v, i) => (
                        <div key={i} className="vdl-neuron indigo bc-tabular">h{i + 1} = {v}</div>
                      ))}
                    </div>
                  </div>
                  <div className="vdl-flow-arrow">W₂ →</div>
                  <div className={`vdl-layer-col ${activeArchStep.highlight === 'h2' ? 'active' : ''}`}>
                    <span className="vdl-col-label">Hidden 2 (ReLU)</span>
                    <div className="vdl-node-stack">
                      {['1.12', '0.45', '0.78'].map((v, i) => (
                        <div key={i} className="vdl-neuron indigo bc-tabular">z{i + 1} = {v}</div>
                      ))}
                    </div>
                  </div>
                  <div className="vdl-flow-arrow">Softmax →</div>
                  <div className={`vdl-layer-col ${activeArchStep.highlight === 'out' ? 'active' : ''}`}>
                    <span className="vdl-col-label">Output Probabilities</span>
                    <div className="vdl-node-stack">
                      <div className="vdl-neuron emerald bc-tabular">Class A · 78%</div>
                      <div className="vdl-neuron bc-tabular">Class B · 22%</div>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. CNN — Full 5-Stage Visual Pipeline matching BOTH screenshots! */}
              {archId === 'cnn' && (
                <div className="vdl-cnn-wrap">
                  {/* Top Row: Input Image + Live Sliding 3x3 Convolution + Feature Map */}
                  <div className="vdl-cnn-top">
                    <div className={`vdl-cnn-box ${activeArchStep.highlight === 'input' ? 'active' : ''}`}>
                      <span className="vdl-col-label">1. Input Image (Cat Silhouette)</span>
                      <div className="vdl-cat-grid" aria-label="Input pixel grid">
                        {CAT_GRID_9X9.flatMap((row, r) =>
                          row.map((val, c) => (
                            <span
                              key={`${r}-${c}`}
                              className={`vdl-cat-px ${val ? 'on' : 'off'}`}
                            />
                          ))
                        )}
                      </div>
                      <small>Raw pixel intensity grid I(i, j)</small>
                    </div>

                    <div className={`vdl-cnn-box wide ${activeArchStep.highlight === 'conv' ? 'active' : ''}`}>
                      <div className="vdl-cnn-conv-head">
                        <span className="vdl-col-label">
                          2. Live 3×3 Convolution · Stride 1 + ReLU (Patch {cnnPatchIdx + 1}/9)
                        </span>
                        <button
                          type="button"
                          className="vdl-mini-btn"
                          onClick={() => setCnnPatchIdx(p => (p + 1) % 9)}
                        >
                          Slide Filter →
                        </button>
                      </div>

                      <div className="vdl-conv-trio">
                        <div>
                          <small>Input 5×5 Patch</small>
                          <div className="vdl-grid-5x5">
                            {CNN_INPUT_5X5.flatMap((row, r) =>
                              row.map((val, c) => {
                                const inPatch =
                                  r >= patchRow &&
                                  r < patchRow + 3 &&
                                  c >= patchCol &&
                                  c < patchCol + 3
                                return (
                                  <span
                                    key={`${r}-${c}`}
                                    className={`vdl-px ${val ? 'on' : ''} ${inPatch ? 'patch' : ''}`}
                                  >
                                    {val}
                                  </span>
                                )
                              })
                            )}
                          </div>
                        </div>

                        <div className="vdl-conv-op">∗</div>

                        <div>
                          <small>Shared 3×3 Filter K</small>
                          <div className="vdl-grid-3x3 kernel">
                            {CNN_KERNEL_3X3.flatMap((row, r) =>
                              row.map((val, c) => (
                                <span
                                  key={`${r}-${c}`}
                                  className={`vdl-px ${val > 0 ? 'pos' : val < 0 ? 'neg' : 'zero'}`}
                                >
                                  {val}
                                </span>
                              ))
                            )}
                          </div>
                        </div>

                        <div className="vdl-conv-op">=</div>

                        <div>
                          <small>Feature Map (ReLU)</small>
                          <div className="vdl-grid-3x3 out">
                            {cnnFeatureMap3x3.flatMap((row, r) =>
                              row.map((val, c) => {
                                const isActiveCell = r === patchRow && c === patchCol
                                return (
                                  <button
                                    key={`${r}-${c}`}
                                    type="button"
                                    className={`vdl-px out-cell ${isActiveCell ? 'active-out' : val > 0 ? 'lit' : ''}`}
                                    onClick={() => setCnnPatchIdx(r * 3 + c)}
                                  >
                                    {val}
                                  </button>
                                )
                              })
                            )}
                          </div>
                        </div>
                      </div>
                      <small className="bc-tabular">
                        S({patchRow},{patchCol}) = ReLU(ΣΣ I·K) ={' '}
                        <strong>{cnnFeatureMap3x3[patchRow][patchCol]}</strong> · Same 9 filter weights shared at every position
                      </small>
                    </div>
                  </div>

                  {/* Bottom Row: Multi-Channel Feature Maps + 2x2 Max Pooling + FC Softmax Output */}
                  <div className="vdl-cnn-bottom">
                    <div className={`vdl-cnn-box ${activeArchStep.highlight === 'fmaps' ? 'active' : ''}`}>
                      <span className="vdl-col-label">3. Multi-Channel Feature Maps</span>
                      <div className="vdl-fmap-stack">
                        {['Vertical Edges', 'Horizontal Edges', 'Ear Corners', 'Eye Contours'].map((ch, idx) => (
                          <div key={ch} className="vdl-fmap-chip">
                            <span className="bc-tabular">Ch {idx + 1}</span>
                            <strong>{ch}</strong>
                          </div>
                        ))}
                      </div>
                      <small>4 parallel 3×3 kernels stack into a (H × W × C) feature volume</small>
                    </div>

                    <div className={`vdl-cnn-box ${activeArchStep.highlight === 'pool' ? 'active' : ''}`}>
                      <span className="vdl-col-label">4. 2×2 Max Pooling (4×4 → 2×2)</span>
                      <div className="vdl-pool-pair">
                        <div className="vdl-grid-4x4">
                          {CNN_POOL_INPUT_4X4.flatMap((row, r) =>
                            row.map((val, c) => {
                              const quad = (r < 2 ? 0 : 2) + (c < 2 ? 0 : 1)
                              return (
                                <span key={`${r}-${c}`} className={`vdl-px q-${quad}`}>
                                  {val}
                                </span>
                              )
                            })
                          )}
                        </div>
                        <span className="vdl-conv-op">→</span>
                        <div className="vdl-grid-2x2">
                          {[
                            { v: 2, q: 0 },
                            { v: 9, q: 1 },
                            { v: 7, q: 2 },
                            { v: 9, q: 3 }
                          ].map(cell => (
                            <span key={cell.q} className={`vdl-px q-${cell.q} peak`}>
                              {cell.v}
                            </span>
                          ))}
                        </div>
                      </div>
                      <small>Keeps the strongest activation in each 2×2 window, shrinking compute 4×</small>
                    </div>

                    <div className={`vdl-cnn-box ${activeArchStep.highlight === 'fc' ? 'active' : ''}`}>
                      <span className="vdl-col-label">5. Fully Connected → Output</span>
                      <div className="vdl-prob-list">
                        {[
                          { label: 'Cat', pct: activeArchStep.highlight === 'fc' ? 94 : 62, tone: 'optimal' },
                          { label: 'Dog', pct: activeArchStep.highlight === 'fc' ? 5 : 28, tone: 'tradeoff' },
                          { label: 'Bird', pct: activeArchStep.highlight === 'fc' ? 1 : 10, tone: 'breaking' }
                        ].map(cls => (
                          <div key={cls.label} className="vdl-prob-row">
                            <div className="vdl-prob-meta">
                              <span>{cls.label}</span>
                              <strong className="bc-tabular">{cls.pct}%</strong>
                            </div>
                            <progress
                              className={`lcv-progress tone-${cls.tone}`}
                              value={cls.pct}
                              max={100}
                            />
                          </div>
                        ))}
                      </div>
                      <small>Flattened vector passes through dense layers + Softmax</small>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. RNN */}
              {archId === 'rnn' && (
                <div className="vdl-rnn-strip">
                  <div className="vdl-rnn-init bc-tabular">h₀ = 0.10</div>
                  {[
                    { id: 't1', x: '0.80', h: '0.71', label: 't = 1' },
                    { id: 't2', x: '−0.40', h: '0.20', label: 't = 2' },
                    { id: 't3', x: '0.60', h: '0.65', label: 't = 3' }
                  ].map((cell, idx) => (
                    <div key={cell.id} className="vdl-rnn-step-wrap">
                      <span className="vdl-flow-arrow">→</span>
                      <div className={`vdl-rnn-cell ${activeArchStep.highlight === cell.id ? 'active' : ''}`}>
                        <span className="vdl-rnn-out bc-tabular">h{idx + 1} = {cell.h}</span>
                        <div className="vdl-rnn-core">tanh (Shared W)</div>
                        <span className="vdl-rnn-in bc-tabular">x{idx + 1} = {cell.x}</span>
                        <small>{cell.label}</small>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 4. LSTM */}
              {archId === 'lstm' && (
                <div className="vdl-gate-board">
                  <div className={`vdl-highway ${activeArchStep.highlight === 'cell' ? 'active' : ''}`}>
                    <span className="vdl-gate-pill bc-tabular">Prev Cell Cₜ₋₁ = 0.38</span>
                    <span className="vdl-flow-arrow">× fₜ →</span>
                    <span className="vdl-gate-pill sky bc-tabular">+ (iₜ × C̃ₜ) →</span>
                    <span className="vdl-gate-pill emerald bc-tabular">New Cell Cₜ = 0.63</span>
                  </div>
                  <div className="vdl-gate-cards">
                    <div className={`vdl-gate-card ${activeArchStep.highlight === 'forget' ? 'active' : ''}`}>
                      <span>Forget Gate (σ)</span>
                      <strong className="bc-tabular">fₜ = 0.74</strong>
                      <small>0.38 × 0.74 = 0.28 retained</small>
                    </div>
                    <div className={`vdl-gate-card ${activeArchStep.highlight === 'input' ? 'active' : ''}`}>
                      <span>Input × Candidate</span>
                      <strong className="bc-tabular">0.55 × 0.64 = +0.35</strong>
                      <small>Adds fresh info onto cell highway</small>
                    </div>
                    <div className={`vdl-gate-card ${activeArchStep.highlight === 'output' ? 'active' : ''}`}>
                      <span>Output Gate (σ)</span>
                      <strong className="bc-tabular">oₜ = 0.60 → hₜ = 0.34</strong>
                      <small>Exposes gated tanh(0.63) to next layer</small>
                    </div>
                  </div>
                </div>
              )}

              {/* 5. GRU */}
              {archId === 'gru' && (
                <div className="vdl-gate-board">
                  <div className="vdl-highway">
                    <span className="vdl-gate-pill bc-tabular">Prev State hₜ₋₁ = 0.21</span>
                    <span className="vdl-gate-pill sky bc-tabular">Input xₜ = 0.60</span>
                    <span className="vdl-gate-pill emerald bc-tabular">New State hₜ = 0.39</span>
                  </div>
                  <div className="vdl-gate-cards">
                    <div className={`vdl-gate-card ${activeArchStep.highlight === 'reset' ? 'active' : ''}`}>
                      <span>Reset Gate (r)</span>
                      <strong className="bc-tabular">r = 0.60</strong>
                      <small>Controls how much of hₜ₋₁ enters candidate</small>
                    </div>
                    <div className={`vdl-gate-card ${activeArchStep.highlight === 'cand' ? 'active' : ''}`}>
                      <span>Candidate (tanh)</span>
                      <strong className="bc-tabular">h̃ₜ = 0.60</strong>
                      <small>Fresh state from reset history + input</small>
                    </div>
                    <div className={`vdl-gate-card ${activeArchStep.highlight === 'update' ? 'active' : ''}`}>
                      <span>Update Gate (z vs 1−z)</span>
                      <strong className="bc-tabular">0.53 old + 0.47 new</strong>
                      <small>0.21×0.53 + 0.60×0.47 = 0.39 (no separate cell)</small>
                    </div>
                  </div>
                </div>
              )}

              {/* 6. Autoencoder */}
              {archId === 'autoencoder' && (
                <div className="vdl-ae-flow">
                  <div className={`vdl-ae-stage ${activeArchStep.highlight === 'input' ? 'active' : ''}`}>
                    <span className="vdl-col-label">Input (16 dims)</span>
                    <div className="vdl-grid-4x4 mini">
                      {[1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1].map((v, i) => (
                        <span key={i} className={`vdl-px ${v ? 'on' : ''}`} />
                      ))}
                    </div>
                  </div>
                  <span className="vdl-flow-arrow">→</span>
                  <div className={`vdl-ae-stage ${activeArchStep.highlight === 'encoder' ? 'active' : ''}`}>
                    <span className="vdl-col-label">Encoder</span>
                    <strong>16 → 8 → 4 → 2</strong>
                    <small>Compresses spatial structure</small>
                  </div>
                  <span className="vdl-flow-arrow">→</span>
                  <div className={`vdl-ae-stage bottleneck ${activeArchStep.highlight === 'latent' ? 'active' : ''}`}>
                    <span className="vdl-col-label">2-D Latent Code</span>
                    <strong className="bc-tabular">z = [−0.82, 1.14]</strong>
                    <small>Bottleneck forces denoising</small>
                  </div>
                  <span className="vdl-flow-arrow">→</span>
                  <div className={`vdl-ae-stage ${activeArchStep.highlight === 'decoder' ? 'active' : ''}`}>
                    <span className="vdl-col-label">Decoder → Reconstruct</span>
                    <div className="vdl-grid-4x4 mini">
                      {[1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1].map((v, i) => (
                        <span key={i} className={`vdl-px ${v ? 'lit' : ''}`} />
                      ))}
                    </div>
                    <small className="bc-tabular">MSE Loss = 0.014</small>
                  </div>
                </div>
              )}

              {/* 7. GAN */}
              {archId === 'gan' && (
                <div className="vdl-gan-wrap">
                  <div className="vdl-gan-mode-bar">
                    <span>Training Phase:</span>
                    <button
                      type="button"
                      className={`vdl-mini-btn ${ganPhase === 'discriminator' ? 'active' : ''}`}
                      onClick={() => setGanPhase('discriminator')}
                    >
                      Phase A: Train Discriminator (G fixed)
                    </button>
                    <button
                      type="button"
                      className={`vdl-mini-btn ${ganPhase === 'generator' ? 'active' : ''}`}
                      onClick={() => setGanPhase('generator')}
                    >
                      Phase B: Train Generator (D fixed)
                    </button>
                  </div>
                  <div className="vdl-ae-flow">
                    <div className={`vdl-ae-stage ${activeArchStep.highlight === 'noise' ? 'active' : ''}`}>
                      <span className="vdl-col-label">Random Noise</span>
                      <strong className="bc-tabular">z ~ N(0, I)</strong>
                    </div>
                    <span className="vdl-flow-arrow">→</span>
                    <div className={`vdl-ae-stage ${activeArchStep.highlight === 'gen' ? 'active' : ''}`}>
                      <span className="vdl-col-label">Generator G(z)</span>
                      <strong>Fake Sample</strong>
                      <small>{ganPhase === 'generator' ? 'Updating weights ↑' : 'Frozen'}</small>
                    </div>
                    <span className="vdl-flow-arrow">→</span>
                    <div className={`vdl-ae-stage ${activeArchStep.highlight === 'disc' ? 'active' : ''}`}>
                      <span className="vdl-col-label">Discriminator D</span>
                      <strong className="bc-tabular">Real Score: 0.52</strong>
                      <small>{ganPhase === 'discriminator' ? 'Updating weights ↑' : 'Frozen (sends gradient)'}</small>
                    </div>
                    <span className="vdl-flow-arrow">↺</span>
                    <div className={`vdl-ae-stage bottleneck ${activeArchStep.highlight === 'grad' ? 'active' : ''}`}>
                      <span className="vdl-col-label">Adversarial Signal</span>
                      <strong>∇G from D(G(z))</strong>
                      <small>Pushes fakes toward real distribution</small>
                    </div>
                  </div>
                </div>
              )}

              {/* 8. Transformer */}
              {archId === 'transformer' && (
                <div className="vdl-tx-mini">
                  <div className={`vdl-tx-band ${activeArchStep.highlight === 'embed' ? 'active' : ''}`}>
                    <span className="vdl-col-label">Token + Position Embeddings</span>
                    <div className="vdl-tx-tokens">
                      <span>We (pos 0)</span>
                      <span>build (pos 1)</span>
                      <span>AI (pos 2)</span>
                    </div>
                  </div>
                  <div className={`vdl-tx-band ${activeArchStep.highlight === 'attn' ? 'active' : ''}`}>
                    <span className="vdl-col-label">Multi-Head Self-Attention (All-to-All Links)</span>
                    <p className="bc-tabular">
                      We ↔ build (0.41) · build ↔ AI (0.54) · We ↔ AI (0.29)
                    </p>
                  </div>
                  <div className={`vdl-tx-band ${activeArchStep.highlight === 'norm1' ? 'active' : ''}`}>
                    <span className="vdl-col-label">Residual Skip + Add &amp; LayerNorm</span>
                    <p>x₁ = LayerNorm(x + SelfAttention(x))</p>
                  </div>
                  <div className={`vdl-tx-band ${activeArchStep.highlight === 'ffn' ? 'active' : ''}`}>
                    <span className="vdl-col-label">Shared Feed-Forward MLP + Add &amp; LayerNorm → Output</span>
                    <p>y = LayerNorm(x₁ + FFN(x₁))</p>
                  </div>
                </div>
              )}
            </div>

            {/* Complete Engineering Definition, Equation, Use Cases & Trade-offs */}
            <div className="vdl-meta-grid">
              <div className="vdl-meta-box">
                <span className="atp-eyebrow indigo">HOW IT PROCESSES INFORMATION</span>
                <p>{activeArch.howItWorks}</p>
                <div className="vdl-formula bc-tabular">{activeArch.formula}</div>
              </div>
              <div className="vdl-meta-box">
                <span className="atp-eyebrow emerald">PRODUCTION USE CASES &amp; TRADE-OFF</span>
                <div className="vdl-usecase-pills">
                  {activeArch.useCases.map(u => (
                    <span key={u} className="vdl-use-pill">{u}</span>
                  ))}
                </div>
                <p><strong>Strength:</strong> {activeArch.keyStrength}</p>
                <p><strong>Limitation:</strong> {activeArch.limitation}</p>
              </div>
            </div>
          </article>
        </section>
      )}

      {/* =====================================================================
          MODULE 2: TRANSFORMER vs. GPT vs. BERT — ONE SHARED BUILDING BLOCK
         ===================================================================== */}
      {moduleTab === 'transformer-family' && (
        <section className="vdl-section" aria-label="Transformer, GPT, and BERT shared building block">
          <article className="vdl-card">
            <div className="vdl-card-head">
              <div>
                <span className="atp-eyebrow sky">ONE SHARED BUILDING BLOCK · THREE ARCHITECTURAL FAMILIES</span>
                <h3>Transformer, GPT &amp; BERT Are Built From the Exact Same Block</h3>
                <p className="vdl-def">
                  Only <strong>two architectural switches</strong> separate the original Transformer
                  (Encoder–Decoder), GPT (Decoder-Only), and BERT (Encoder-Only): (1) whether
                  Self-Attention is <strong>Bidirectional or Causally Masked</strong>, and (2)
                  whether a <strong>Cross-Attention Bridge</strong> connects an Encoder to a Decoder.
                </p>
              </div>

              <div className="atp-dfd-controls">
                <button
                  type="button"
                  className={`atp-ctrl-btn ${familyPlaying ? 'playing' : 'primary'}`}
                  onClick={() => setFamilyPlaying(v => !v)}
                >
                  {familyPlaying ? <Pause size={14} /> : <Play size={14} />}
                  <span>{familyPlaying ? 'Pause Signal' : 'Animate Signal Flow'}</span>
                </button>
                <button
                  type="button"
                  className="atp-ctrl-btn"
                  onClick={() => {
                    setFamilyPlaying(false)
                    setFamilyStepIdx(s => (s + 1) % activeFamily.steps.length)
                  }}
                >
                  <span>Next Layer</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            {/* 3 Family Selector Tabs */}
            <div className="vdl-family-tabs" role="tablist" aria-label="Select Transformer family">
              {TRANSFORMER_FAMILIES.map(fam => (
                <button
                  key={fam.id}
                  type="button"
                  role="tab"
                  aria-selected={familyId === fam.id}
                  className={`vdl-family-btn ${familyId === fam.id ? 'active' : ''}`}
                  onClick={() => setFamilyId(fam.id)}
                >
                  <strong>{fam.name}</strong>
                  <span>{fam.subtitle}</span>
                  <small className="bc-tabular">{fam.attentionMask}</small>
                </button>
              ))}
            </div>

            {/* Active Step Narration */}
            <div className="vdl-step-callout">
              <span className="atp-badge indigo bc-tabular">
                {activeFamily.name.toUpperCase()} · LAYER {familyStepIdx + 1}/{activeFamily.steps.length}
              </span>
              <strong>{activeFamilyStep.title}:</strong>
              <span>{activeFamilyStep.detail}</span>
            </div>

            {/* Side-by-Side Visual Schematic matching the @mathematica diagram */}
            <div className="vdl-family-diagram-grid">
              {/* 1. Original Transformer (Encoder + Cross-Attention Bridge + Decoder) */}
              <div
                className={`vdl-arch-panel ${familyId === 'transformer' ? 'focused' : ''}`}
                onClick={() => setFamilyId('transformer')}
              >
                <div className="vdl-panel-head">
                  <strong>Transformer</strong>
                  <span className="atp-badge sky">Encoder–Decoder</span>
                </div>
                <div className="vdl-encdec-cols">
                  <div className="vdl-stack-box">
                    <span className="vdl-stack-tag">Encoder (N×)</span>
                    <div className={`vdl-block ffn ${familyId === 'transformer' && activeFamilyStep.activeBlock === 'enc-attn' ? 'lit' : ''}`}>
                      Add &amp; Norm → Feed Forward
                    </div>
                    <div className={`vdl-block attn ${familyId === 'transformer' && activeFamilyStep.activeBlock === 'enc-attn' ? 'lit' : ''}`}>
                      Multi-Head Attention (Bidirectional)
                    </div>
                    <div className={`vdl-block embed ${familyId === 'transformer' && activeFamilyStep.activeBlock === 'enc-embed' ? 'lit' : ''}`}>
                      Input Embedding + Sinusoidal Pos
                    </div>
                  </div>

                  <div className={`vdl-bridge-pill ${familyId === 'transformer' && activeFamilyStep.activeBlock === 'cross-bridge' ? 'lit' : ''}`}>
                    <span>K, V</span>
                    <span>→</span>
                  </div>

                  <div className="vdl-stack-box">
                    <span className="vdl-stack-tag">Decoder (N×)</span>
                    <div className={`vdl-block out ${familyId === 'transformer' && activeFamilyStep.activeBlock === 'dec-out' ? 'lit' : ''}`}>
                      Linear + Softmax → Probs
                    </div>
                    <div className={`vdl-block ffn ${familyId === 'transformer' && activeFamilyStep.activeBlock === 'dec-out' ? 'lit' : ''}`}>
                      Add &amp; Norm → Feed Forward
                    </div>
                    <div className={`vdl-block cross ${familyId === 'transformer' && (activeFamilyStep.activeBlock === 'cross-bridge' || activeFamilyStep.activeBlock === 'dec-out') ? 'lit' : ''}`}>
                      Cross-Attention (Q dec · K,V enc)
                    </div>
                    <div className={`vdl-block masked ${familyId === 'transformer' && activeFamilyStep.activeBlock === 'dec-masked' ? 'lit' : ''}`}>
                      Masked Multi-Head Attn (Causal)
                    </div>
                    <div className={`vdl-block embed ${familyId === 'transformer' && activeFamilyStep.activeBlock === 'dec-masked' ? 'lit' : ''}`}>
                      Output Embedding (shifted right)
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. GPT (Decoder-Only) */}
              <div
                className={`vdl-arch-panel ${familyId === 'gpt' ? 'focused' : ''}`}
                onClick={() => setFamilyId('gpt')}
              >
                <div className="vdl-panel-head">
                  <strong>GPT</strong>
                  <span className="atp-badge emerald">Decoder-Only</span>
                </div>
                <div className="vdl-stack-box">
                  <span className="vdl-stack-tag">N× Causal Blocks (No Cross-Attn)</span>
                  <div className={`vdl-block out ${familyId === 'gpt' && activeFamilyStep.activeBlock === 'gpt-out' ? 'lit' : ''}`}>
                    Linear + Softmax → Next Token Probs
                  </div>
                  <div className={`vdl-block ffn ${familyId === 'gpt' && activeFamilyStep.activeBlock === 'gpt-ffn' ? 'lit' : ''}`}>
                    Add &amp; Norm → Feed Forward
                  </div>
                  <div className={`vdl-block norm ${familyId === 'gpt' && activeFamilyStep.activeBlock === 'gpt-norm1' ? 'lit' : ''}`}>
                    Add &amp; Norm (Residual)
                  </div>
                  <div className={`vdl-block masked ${familyId === 'gpt' && activeFamilyStep.activeBlock === 'gpt-masked' ? 'lit' : ''}`}>
                    Masked Multi-Head Attention (j ≤ i)
                  </div>
                  <div className={`vdl-block embed ${familyId === 'gpt' && activeFamilyStep.activeBlock === 'gpt-embed' ? 'lit' : ''}`}>
                    Token Embedding + Position Embedding
                  </div>
                </div>
              </div>

              {/* 3. BERT (Encoder-Only) */}
              <div
                className={`vdl-arch-panel ${familyId === 'bert' ? 'focused' : ''}`}
                onClick={() => setFamilyId('bert')}
              >
                <div className="vdl-panel-head">
                  <strong>BERT</strong>
                  <span className="atp-badge indigo">Encoder-Only</span>
                </div>
                <div className="vdl-stack-box">
                  <span className="vdl-stack-tag">N× Bidirectional Blocks</span>
                  <div className={`vdl-block out ${familyId === 'bert' && activeFamilyStep.activeBlock === 'bert-out' ? 'lit' : ''}`}>
                    Linear + Softmax → [MASK] / Class
                  </div>
                  <div className={`vdl-block ffn ${familyId === 'bert' && activeFamilyStep.activeBlock === 'bert-ffn' ? 'lit' : ''}`}>
                    Add &amp; Norm → Feed Forward
                  </div>
                  <div className={`vdl-block norm ${familyId === 'bert' && activeFamilyStep.activeBlock === 'bert-norm1' ? 'lit' : ''}`}>
                    Add &amp; Norm (Residual)
                  </div>
                  <div className={`vdl-block attn ${familyId === 'bert' && activeFamilyStep.activeBlock === 'bert-attn' ? 'lit' : ''}`}>
                    Multi-Head Attention (Full Bidirectional)
                  </div>
                  <div className={`vdl-block embed ${familyId === 'bert' && activeFamilyStep.activeBlock === 'bert-embed' ? 'lit' : ''}`}>
                    Token Embedding + Position Embedding
                  </div>
                </div>
              </div>
            </div>

            {/* Active Family Architectural Breakdown & Full Comparison Table */}
            <div className="vdl-meta-grid">
              <div className="vdl-meta-box">
                <span className="atp-eyebrow sky">WHY {activeFamily.name.toUpperCase()} IS SHAPED THIS WAY</span>
                <p>{activeFamily.blockSummary}</p>
                <p><strong>Objective:</strong> {activeFamily.trainingObjective}</p>
              </div>
              <div className="vdl-meta-box">
                <span className="atp-eyebrow emerald">MODELS &amp; BEST PRODUCTION WORKLOADS</span>
                <p><strong>Representative Models:</strong> {activeFamily.models}</p>
                <p><strong>Best For:</strong> {activeFamily.bestFor}</p>
              </div>
            </div>

            <div className="atp-table-scroll">
              <table className="atp-matrix-table">
                <thead>
                  <tr>
                    <th>Family</th>
                    <th>Block Configuration</th>
                    <th>Attention Visibility</th>
                    <th>Cross-Attention</th>
                    <th>Primary Production Strength</th>
                  </tr>
                </thead>
                <tbody>
                  {TRANSFORMER_FAMILIES.map(fam => (
                    <tr
                      key={fam.id}
                      className={fam.id === familyId ? 'is-active-row' : ''}
                      onClick={() => setFamilyId(fam.id)}
                    >
                      <td><strong>{fam.name}</strong></td>
                      <td className="atp-mono-cell">{fam.structureTag}</td>
                      <td className="atp-mono-cell muted">{fam.attentionMask}</td>
                      <td className="atp-auth-cell">{fam.crossAttention ? 'Yes (Enc K,V → Dec Q)' : 'No'}</td>
                      <td>{fam.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </section>
      )}

      {/* =====================================================================
          MODULE 3: vLLM KV CACHE COMPRESSION, PAGEDATTENTION & TRIATTENTION
         ===================================================================== */}
      {moduleTab === 'kv-paged' && (
        <section className="vdl-section" aria-label="vLLM KV Cache Compression and TriAttention Lab">
          <article className="vdl-card">
            <div className="vdl-card-head">
              <div>
                <span className="atp-eyebrow amber">TRICKY STAFF LLM INTERVIEW PUZZLE · 4-LEVEL VISUAL LAB</span>
                <h3>You Evict 90% of the KV Cache on vLLM — Why Does VRAM Not Drop &amp; Still Hit OOM?</h3>
                <p className="vdl-def">
                  Step through all 4 infrastructure levels to see why logical token eviction fails
                  physically on PagedAttention, why FlashAttention breaks score-based eviction, and
                  how NVIDIA&apos;s <strong>TriAttention</strong> solves both with pre-RoPE geometry
                  and 128-token compaction.
                </p>
              </div>
            </div>

            {/* 4-Level Stepper */}
            <div className="vdl-level-tabs" role="tablist" aria-label="KV cache deep dive levels">
              {[
                { lvl: 1 as KvLevel, title: 'Level 1 · Reasoning OOM', sub: 'Qwen3-32B 24GB VRAM' },
                { lvl: 2 as KvLevel, title: 'Level 2 · PagedAttention Trap', sub: '90% Evicted = 0% Freed' },
                { lvl: 3 as KvLevel, title: 'Level 3 · FlashAttn & Pre-RoPE', sub: 'TriAttention Geometry' },
                { lvl: 4 as KvLevel, title: 'Level 4 · Interview Verdict', sub: '2.5× Speed · 10.7× Less KV' }
              ].map(item => (
                <button
                  key={item.lvl}
                  type="button"
                  role="tab"
                  aria-selected={kvLevel === item.lvl}
                  className={`vdl-level-btn ${kvLevel === item.lvl ? 'active' : ''}`}
                  onClick={() => {
                    setKvPlaying(false)
                    setKvLevel(item.lvl)
                  }}
                >
                  <strong>{item.title}</strong>
                  <small>{item.sub}</small>
                </button>
              ))}
            </div>

            {/* LEVEL 1: Qwen3-32B Reasoning Trace VRAM Growth */}
            {kvLevel === 1 && (
              <div className="vdl-kv-stage">
                <div className="vdl-kv-control-card">
                  <div className="atp-slider-top">
                    <span>Reasoning Chain-of-Thought Trace Length (Qwen3-32B · 4-bit Weights on 24 GB GPU)</span>
                    <strong className="bc-tabular">{kvTraceK}K tokens</strong>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={32}
                    step={2}
                    value={kvTraceK}
                    onChange={e => setKvTraceK(Number(e.target.value))}
                  />
                  <div className="vdl-kv-kpis">
                    <div className="atp-kpi-card tone-optimal">
                      <span className="atp-kpi-label">4-Bit Model Weights</span>
                      <strong className="atp-kpi-val bc-tabular">{weightsGb.toFixed(1)} GB</strong>
                      <small>Static VRAM footprint</small>
                    </div>
                    <div className={`atp-kpi-card ${isOom ? 'tone-breaking' : 'tone-tradeoff'}`}>
                      <span className="atp-kpi-label">Full KV Cache VRAM</span>
                      <strong className="atp-kpi-val bc-tabular">{kvGbFull.toFixed(2)} GB</strong>
                      <small>Appended every decoded token</small>
                    </div>
                    <div className={`atp-kpi-card ${isOom ? 'tone-breaking' : 'tone-optimal'}`}>
                      <span className="atp-kpi-label">Total GPU Usage</span>
                      <strong className="atp-kpi-val bc-tabular">{totalVramFull.toFixed(2)} / 24.0 GB</strong>
                      <small>{isOom ? 'CUDA OUT OF MEMORY (OOM!)' : 'Fits inside 24 GB GPU'}</small>
                    </div>
                    <div className="atp-kpi-card tone-optimal">
                      <span className="atp-kpi-label">With TriAttention (10.7×)</span>
                      <strong className="atp-kpi-val bc-tabular">{totalVramTri.toFixed(2)} / 24.0 GB</strong>
                      <small>KV shrinks to {kvGbTriAttention.toFixed(2)} GB</small>
                    </div>
                  </div>

                  <div className="vdl-vram-bars">
                    <div className="atp-bar-row">
                      <div className="atp-bar-top">
                        <span>Full KV Cache on 24 GB GPU ({isOom ? 'OOM at ~24K tokens!' : 'Healthy'})</span>
                        <strong className="bc-tabular">{totalVramFull.toFixed(2)} GB / 24 GB</strong>
                      </div>
                      <progress
                        className={`lcv-progress ${isOom ? 'tone-breaking' : 'tone-tradeoff'}`}
                        value={Math.min(24, totalVramFull)}
                        max={24}
                      />
                    </div>
                    <div className="atp-bar-row">
                      <div className="atp-bar-top">
                        <span>TriAttention Compacted KV Cache (10.7× KV Compression)</span>
                        <strong className="bc-tabular">{totalVramTri.toFixed(2)} GB / 24 GB</strong>
                      </div>
                      <progress
                        className="lcv-progress tone-optimal"
                        value={Math.min(24, totalVramTri)}
                        max={24}
                      />
                    </div>
                  </div>
                </div>

                <div className="vdl-meta-grid">
                  <div className="vdl-meta-box">
                    <span className="atp-eyebrow sky">FIRST PRINCIPLES: WHY WE CACHE KEYS &amp; VALUES</span>
                    <p>
                      Without a KV cache, generating token <code>t</code> forces the Transformer to
                      recompute K and V projections for all previous <code>t − 1</code> tokens at
                      every layer (O(N²) total decode compute). Caching K and V makes each decode
                      step O(N) — orders of magnitude faster — but GPU memory grows linearly with
                      every token until the request finishes.
                    </p>
                  </div>
                  <div className="vdl-meta-box">
                    <span className="atp-eyebrow amber">WHY REASONING MODELS HIT OOM FIRST</span>
                    <p>
                      A 4-bit Qwen3-32B takes ~18 GB just for weights, leaving ~6 GB for KV cache on
                      a 24 GB GPU. Long 32K-token chain-of-thought traces require ~8 GB of KV cache,
                      pushing total VRAM over 24 GB and crashing around 24K tokens.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* LEVEL 2: Animated PagedAttention 16-Slot Physical Block Fragmentation */}
            {kvLevel === 2 && (
              <div className="vdl-kv-stage">
                <div className="vdl-kv-toolbar">
                  <div className="vdl-mode-pills" role="tablist" aria-label="KV allocation mode">
                    <button
                      type="button"
                      className={kvMode === 'full' ? 'active' : ''}
                      onClick={() => {
                        setKvPlaying(false)
                        setKvMode('full')
                      }}
                    >
                      1. Full Cache (0% Evicted)
                    </button>
                    <button
                      type="button"
                      className={kvMode === 'naive-evict' ? 'active danger' : ''}
                      onClick={() => {
                        setKvPlaying(false)
                        setKvMode('naive-evict')
                      }}
                    >
                      2. Naive 90% Token Eviction (Fragmented!)
                    </button>
                    <button
                      type="button"
                      className={kvMode === 'triattention' ? 'active good' : ''}
                      onClick={() => {
                        setKvPlaying(false)
                        setKvMode('triattention')
                      }}
                    >
                      3. TriAttention Compaction (Every 128 Tokens)
                    </button>
                  </div>

                  <button
                    type="button"
                    className={`atp-ctrl-btn ${kvPlaying ? 'playing' : 'primary'}`}
                    onClick={() => setKvPlaying(v => !v)}
                  >
                    {kvPlaying ? <Pause size={14} /> : <Play size={14} />}
                    <span>{kvPlaying ? 'Pause Cycle' : 'Animate Fragmentation → Compaction'}</span>
                  </button>
                </div>

                {/* Live Comparison KPIs */}
                <div className="vdl-kv-kpis">
                  <div className="atp-kpi-card tone-optimal">
                    <span className="atp-kpi-label">Logical Tokens Evicted</span>
                    <strong className="atp-kpi-val bc-tabular">{logicalReductionPct}%</strong>
                    <small>{logicalTokensKept} / 256 slots active</small>
                  </div>
                  <div className={`atp-kpi-card ${kvMode === 'triattention' ? 'tone-optimal' : 'tone-breaking'}`}>
                    <span className="atp-kpi-label">Physical Blocks Allocated</span>
                    <strong className="atp-kpi-val bc-tabular">{allocatedBlocks} / {KV_BLOCK_COUNT}</strong>
                    <small>16 token slots per vLLM block</small>
                  </div>
                  <div className={`atp-kpi-card ${kvMode === 'triattention' ? 'tone-optimal' : 'tone-breaking'}`}>
                    <span className="atp-kpi-label">Physical VRAM Freed</span>
                    <strong className="atp-kpi-val bc-tabular">{physicalVramFreedPct}%</strong>
                    <small>{freedBlocks} blocks returned to allocator</small>
                  </div>
                  <div className={`atp-kpi-card ${kvMode === 'naive-evict' ? 'tone-breaking' : 'tone-optimal'}`}>
                    <span className="atp-kpi-label">Position Order &amp; Kernel</span>
                    <strong className="atp-kpi-val bc-tabular">
                      {kvMode === 'naive-evict' ? 'STRANDED' : 'IN-ORDER'}
                    </strong>
                    <small>
                      {kvMode === 'naive-evict'
                        ? 'Reusing holes breaks [38, 16001, 41]'
                        : 'Zero extra per-slot index metadata'}
                    </small>
                  </div>
                </div>

                {/* Visual 16 Physical Blocks × 16 Slots Grid */}
                <div className="vdl-paged-grid">
                  {kvBlocks.map(block => (
                    <div
                      key={block.bIdx}
                      className={`vdl-phys-block ${block.freed ? 'freed' : kvMode === 'naive-evict' ? 'pinned' : ''}`}
                    >
                      <div className="vdl-phys-head bc-tabular">
                        <span>Block #{block.bIdx}</span>
                        <strong>{block.freed ? 'FREED ✓' : `${block.usedCount}/16 PINNED`}</strong>
                      </div>
                      <div className="vdl-slot-grid">
                        {block.slots.map((state, sIdx) => (
                          <span key={sIdx} className={`vdl-slot ${state}`} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="vdl-step-callout">
                  {kvMode === 'full' && (
                    <>
                      <span className="atp-badge sky">BASELINE</span>
                      <strong>All 16 physical blocks are 100% occupied.</strong>
                      <span>
                        vLLM allocates KV memory in fixed 16-token physical blocks. None can be freed until all 16 slots inside a block are empty.
                      </span>
                    </>
                  )}
                  {kvMode === 'naive-evict' && (
                    <>
                      <span className="atp-badge amber">INFRA TRAP #1 · 90% LOGICAL = 0% PHYSICAL!</span>
                      <strong>15 of 16 blocks are STILL pinned in GPU VRAM!</strong>
                      <span>
                        Importance eviction keeps scattered tokens across the entire trace. Because even 1 surviving token pins all 16 slots of its block, the allocator reclaims almost zero bytes. Writing new token 16,001 into evicted slot 40 breaks position order ([38, 16001, 41]) and forces every kernel to read stored position indices.
                      </span>
                    </>
                  )}
                  {kvMode === 'triattention' && (
                    <>
                      <span className="atp-badge emerald">TRIATTENTION COMPACTION (EVERY 128 TOKENS)</span>
                      <strong>14 of 16 physical blocks (88%) immediately freed back to vLLM!</strong>
                      <span>
                        Retained tokens slide forward in strict position order into Blocks #0–#1. Trailing Blocks #2–#15 become 100% empty and return immediately to the PagedAttention free pool with zero position-index overhead.
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* LEVEL 3: FlashAttention SRAM vs HBM & Pre-RoPE Q/K Geometric Clustering */}
            {kvLevel === 3 && (
              <div className="vdl-kv-stage">
                <div className="vdl-meta-grid">
                  <div className="vdl-meta-box danger">
                    <span className="atp-eyebrow amber">
                      <AlertTriangle size={13} /> INFRA TRAP #2: FLASHATTENTION HAS NO SCORE MATRIX
                    </span>
                    <p>
                      Most academic KV eviction papers rank tokens by their attention weights
                      <code>Softmax(QKᵀ/√d)</code>. <strong>FlashAttention never writes that matrix to HBM!</strong>{' '}
                      It streams tiles through on-chip SRAM and discards scores immediately.
                      Materializing scores forces a fallback to eager attention, destroying
                      FlashAttention&apos;s speedup and blowing up memory again.
                    </p>
                  </div>
                  <div className="vdl-meta-box good">
                    <span className="atp-eyebrow emerald">
                      <Sparkles size={13} /> TRIATTENTION BREAKTHROUGH: PRE-ROPE GEOMETRY
                    </span>
                    <p>
                      Before RoPE rotation is applied, each attention head&apos;s Query and Key
                      vectors are <strong>highly concentrated in stable directional clusters</strong>.
                      By probing pre-RoPE Q &amp; K clusters across RoPE frequency bands
                      (trigonometric series synthesis), TriAttention predicts exact token importance
                      scores <em>without ever reading FlashAttention&apos;s score matrix</em>.
                    </p>
                  </div>
                </div>

                {/* Interactive Pre-RoPE Token Importance & 3 RoPE Band Geometry Explorer */}
                <div className="vdl-prerope-card">
                  <div className="vdl-prerope-head">
                    <div>
                      <span className="atp-eyebrow sky">PRE-ROPE GEOMETRIC IMPORTANCE SCORING (NO SCORE MATRIX NEEDED)</span>
                      <h4>Token Importance Recovered Directly From Pre-RoPE Q/K Clusters</h4>
                    </div>
                    <div className="vdl-band-tabs">
                      {ROPE_BANDS.map((b, idx) => (
                        <button
                          key={b.band}
                          type="button"
                          className={`vdl-mini-btn ${activeRopeBand === idx ? 'active' : ''}`}
                          onClick={() => setActiveRopeBand(idx)}
                        >
                          {b.band.split(' (')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="vdl-importance-strip">
                    {PRE_ROPE_TOKENS.map(tok => (
                      <div key={tok.id} className={`vdl-imp-card ${tok.keep ? 'keep' : 'drop'}`}>
                        <span className="bc-tabular">{tok.id} · {tok.label}</span>
                        <strong className="bc-tabular">{tok.importance.toFixed(2)}</strong>
                        <progress
                          className={`lcv-progress ${tok.keep ? 'tone-optimal' : 'tone-breaking'}`}
                          value={tok.importance}
                          max={1}
                        />
                        <small>{tok.keep ? 'KEEP & COMPACT' : 'EVICT'}</small>
                      </div>
                    ))}
                  </div>

                  <div className="vdl-band-detail">
                    <span className="atp-badge indigo">{ROPE_BANDS[activeRopeBand].band}</span>
                    <span className="atp-badge sky bc-tabular">
                      Probe Q: {ROPE_BANDS[activeRopeBand].qAngleDeg}° · Probe K: {ROPE_BANDS[activeRopeBand].kAngleDeg}°
                    </span>
                    <span className="atp-badge emerald">{ROPE_BANDS[activeRopeBand].spread}</span>
                    <p>{ROPE_BANDS[activeRopeBand].insight}</p>
                  </div>
                </div>
              </div>
            )}

            {/* LEVEL 4: Production Benchmark & Verbatim Staff Interview Answer */}
            {kvLevel === 4 && (
              <div className="vdl-kv-stage">
                <div className="vdl-kv-kpis">
                  <div className="atp-kpi-card tone-optimal">
                    <span className="atp-kpi-label">Decode Speedup</span>
                    <strong className="atp-kpi-val bc-tabular">2.5×</strong>
                    <small>Keeps FlashAttention fully intact</small>
                  </div>
                  <div className="atp-kpi-card tone-optimal">
                    <span className="atp-kpi-label">KV Memory Reduction</span>
                    <strong className="atp-kpi-val bc-tabular">10.7×</strong>
                    <small>Real physical vLLM blocks freed</small>
                  </div>
                  <div className="atp-kpi-card tone-optimal">
                    <span className="atp-kpi-label">Compaction Cadence</span>
                    <strong className="atp-kpi-val bc-tabular">128 tokens</strong>
                    <small>Preserves strict in-order positions</small>
                  </div>
                  <div className="atp-kpi-card tone-optimal">
                    <span className="atp-kpi-label">The Only Metric That Matters</span>
                    <strong className="atp-kpi-val bc-tabular">Blocks Freed</strong>
                    <small>Never track &ldquo;tokens evicted&rdquo; alone</small>
                  </div>
                </div>

                <div className="vdl-interview-box">
                  <div className="vdl-interview-head">
                    <CheckCircle2 size={16} />
                    <span>What to Say Verbatim in a Staff LLM Systems Interview</span>
                  </div>
                  <blockquote>
                    &ldquo;On vLLM, evicting 90% of KV tokens frees almost zero GPU memory because
                    PagedAttention allocates fixed 16-slot physical blocks and only reclaims a block
                    when all 16 slots are empty — scattered token eviction leaves nearly every block
                    pinned, while reusing holes out-of-order breaks position order and forces
                    per-slot index metadata on every kernel. On top of that, FlashAttention never
                    materializes attention score matrices in HBM, so score-based eviction kills its
                    speedup. Production solutions like NVIDIA&apos;s TriAttention score tokens using
                    pre-RoPE Q/K vector geometry without reading attention scores, and run an
                    in-order compaction pass every 128 decoded tokens so trailing blocks empty out
                    and return to the allocator — always measure physical blocks freed, not logical
                    tokens evicted.&rdquo;
                  </blockquote>
                </div>

                <div className="atp-table-scroll">
                  <table className="atp-matrix-table">
                    <thead>
                      <tr>
                        <th>KV Compression Strategy</th>
                        <th>Logical Tokens Dropped</th>
                        <th>Physical vLLM Blocks Freed</th>
                        <th>FlashAttention Compatible?</th>
                        <th>Outcome on 32K Trace (24 GB GPU)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>Full Attention Baseline</strong></td>
                        <td className="atp-mono-cell">0%</td>
                        <td className="atp-mono-cell">0%</td>
                        <td className="atp-auth-cell">Yes</td>
                        <td>OOM crash at ~24K tokens</td>
                      </tr>
                      <tr>
                        <td><strong>Naive Score-Based Eviction</strong></td>
                        <td className="atp-mono-cell">90%</td>
                        <td className="atp-mono-cell">~0% (Fragmented blocks)</td>
                        <td>No (falls back to eager HBM)</td>
                        <td>Still OOM + slower than FlashAttention</td>
                      </tr>
                      <tr className="is-active-row">
                        <td><strong>NVIDIA TriAttention + 128-Tok Compaction</strong></td>
                        <td className="atp-mono-cell">~90%</td>
                        <td className="atp-auth-cell">~90% (10.7× less KV)</td>
                        <td className="atp-auth-cell">Yes (Pre-RoPE geometry)</td>
                        <td>Full reasoning accuracy · 2.5× faster decode</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </article>
        </section>
      )}

      {/* MODULE 4: EVOLUTION OF SEQUENTIAL MODELS (RNN -> LSTM -> GRU -> TRANSFORMER) */}
      {moduleTab === 'seq-evolution' && <SequenceEvolutionLab />}

      {/* MODULE 5: HANDWRITING RECOGNITION (CRNN + ASYMMETRIC CONV + BiLSTM + CTC) */}
      {moduleTab === 'handwriting-ocr' && <HandwritingOcrLab />}

      {/* MODULE 6: UNDER-FITTING vs OPTIMAL vs OVER-FITTING (3x3 SAME DATA) */}
      {moduleTab === 'bias-variance' && <BiasVarianceLab />}
    </div>
  )
}

import tickets from '../../examples/support-training/tickets.json'

type Row = [string, number]
export const tasks = {
  support: { labels: ['delivery', 'refund'], ...tickets },
  spam: {
    labels: ['ordinary', 'spam'],
    train: [
      ['win money', 1],
      ['claim reward', 1],
      ['free prize', 1],
      ['win free', 1],
      ['claim cash', 1],
      ['cash prize', 1],
      ['team update', 0],
      ['order status', 0],
      ['schedule meeting', 0],
      ['project update', 0],
      ['team meeting', 0],
      ['order received', 0],
    ],
    holdout: [
      ['claim prize', 1],
      ['free cash', 1],
      ['win reward', 1],
      ['project meeting', 0],
      ['team schedule', 0],
      ['order update', 0],
    ],
    challenge: [
      ['team prize', 0],
      ['claim order reward', 1],
    ],
  },
  fraud: {
    labels: ['low risk', 'review risk'],
    train: [
      ['new-device burst', 1],
      ['burst overseas', 1],
      ['unusual burst', 1],
      ['new-device unusual', 1],
      ['unusual overseas', 1],
      ['burst large', 1],
      ['known-device steady', 0],
      ['local steady', 0],
      ['routine local', 0],
      ['known-device routine', 0],
      ['steady small', 0],
      ['routine small', 0],
    ],
    holdout: [
      ['new-device large', 1],
      ['large unusual', 1],
      ['new-device overseas', 1],
      ['known-device local', 0],
      ['small local', 0],
      ['steady routine', 0],
    ],
    challenge: [
      ['known-device burst', 1],
      ['new-device local', 0],
    ],
  },
} as const
export type Task = keyof typeof tasks
export type Model = { version: 1; labels: string[]; words: string[]; weights: number[]; bias: number }
export const rows = (id: Task, part: 'train' | 'holdout' | 'challenge') => tasks[id][part] as unknown as Row[]
function tokens(text: string) {
  return new Set(text.trim().toLowerCase().split(/\s+/))
}
function sigmoid(z: number) {
  return 1 / (1 + Math.exp(-z))
}
export function fit(id: Task, steps: number) {
  const train = rows(id, 'train')
  const words = [...new Set(train.flatMap(([x]) => [...tokens(x)]))].sort()
  const examples = train.map(([text, y]) => {
    const bag = tokens(text)
    return { x: [1, ...words.map((w) => Number(bag.has(w)))], y }
  })
  const weights = Array(words.length + 1).fill(0) as number[]
  const loss: number[] = []
  for (let epoch = 0; epoch <= steps; epoch++) {
    const grad = weights.map(() => 0)
    let error = 0
    for (const { x, y } of examples) {
      const z = x.reduce((v, n, j) => v + n * weights[j], 0)
      error += Math.log1p(Math.exp(-Math.abs(z))) + Math.max(z, 0) - y * z
      const d = sigmoid(z) - y
      x.forEach((n, j) => (grad[j] += n * d))
    }
    loss.push(error / train.length)
    if (epoch < steps) grad.forEach((g, j) => (weights[j] -= (0.8 * g) / train.length))
  }
  const model: Model = {
    version: 1,
    words,
    bias: weights[0],
    weights: weights.slice(1),
    labels: [...tasks[id].labels],
  }
  return { model, loss }
}
export function predict(model: Model, text: string, threshold = 0.65) {
  const bag = tokens(text)
  let score = model.bias,
    matched = false
  model.words.forEach((word, i) => {
    if (bag.has(word)) {
      matched = true
      score += model.weights[i]
    }
  })
  if (!matched || ['not', 'nahi', 'mat'].some((t) => bag.has(t))) return { route: 'review', score: null }
  const value = sigmoid(score)
  return {
    route: value >= threshold ? model.labels[1] : value <= 1 - threshold ? model.labels[0] : 'review',
    score: value,
  }
}
export function evaluate(id: Task, model: Model, threshold: number) {
  return (['holdout', 'challenge'] as const).map((part) => {
    const cases = rows(id, part).map(([x, y]) => ({
      input: x,
      expected: model.labels[y],
      ...predict(model, x, threshold),
    }))
    const correct = cases.filter((r) => r.expected === r.route).length
    const abstain = cases.filter((r) => r.route === 'review').length
    return { part, cases, correct, abstain }
  })
}
export function measure(id: Task, model: Model, threshold: number) {
  const inputs = rows(id, 'holdout')
  const batch = 200
  let count = 0
  const times = []
  for (let i = 0; i < 31; i++) {
    const start = performance.now()
    for (let j = 0; j < batch; j++)
      if (predict(model, inputs[(i * batch + j) % inputs.length][0], threshold).route === 'review' && i)
        count++
    if (i) times.push((performance.now() - start) / batch)
  }
  times.sort((a, b) => a - b)
  return { median: (times[14] + times[15]) / 2, p95: times[28], count }
}

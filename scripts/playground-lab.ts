import express from 'express'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { writeFile } from 'node:fs/promises'
import { fit, predict } from '../src/playground/training'
import { N, inputs, summarize, type Report } from '../src/playground/measurements'
import { systems } from '../src/playground/catalog'
import { simulate, stages, names } from '../src/playground/engine'

const host = '127.0.0.1'
export async function benchmark(
  port: number,
  model: string,
  runtime: Report['runtime'],
  concurrency: number,
): Promise<Report> {
  const url = 'http://' + host + ':' + port
  const ready = async () => {
    const response = await fetch(url + '/ready', { redirect: 'error', signal: AbortSignal.timeout(3000) })
    if (!response.ok || (await response.json()).model !== model) throw Error('Unexpected model')
  }
  await ready()
  const requests: Report['requests'] = []
  async function request(i: number) {
    const start = performance.now()
    let route = 'error'
    try {
      const response = await fetch(url + '/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: inputs[i % inputs.length][0] }),
        redirect: 'error',
        signal: AbortSignal.timeout(2000),
      })
      if (response.ok) {
        const body = await response.json()
        if (['review', 'delivery', 'refund'].includes(body.route)) route = body.route
      }
    } catch {
      /* Keep failed attempts in the denominator. */
    }
    return { route, ms: performance.now() - start }
  }
  for (let i = 0; i < inputs.length; i++) await request(i)
  const start = performance.now()
  let next = 0
  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      while (next < N) {
        const i = next++
        requests[i] = await request(i)
      }
    }),
  )
  const elapsed = performance.now() - start
  await ready()
  const report: Report = {
    format: 'support-http-v1',
    at: new Date().toISOString(),
    runtime,
    concurrency,
    model,
    requests,
    elapsed,
  }
  summarize(report)
  return report
}

export function localApp(modelName = process.env.ACADEMY_TUTOR_MODEL, send = fetch) {
  const app = express()
  const { model } = fit('support', 150)
  const digest = createHash('sha256').update(JSON.stringify(model)).digest('hex')
  let busy = false
  app.use((req, res, next) => {
    if (req.hostname !== host || (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host))
      return res.sendStatus(403)
    if (req.method === 'POST' && !req.is('application/json')) return res.sendStatus(415)
    res.set('Cache-Control', 'no-store')
    next()
  })
  app.use(express.json({ limit: '2kb' }))
  app.get('/ready', (_, res) => res.json({ model: digest }))
  app.post('/predict', (req, res) => {
    const text = req.body?.message
    if (typeof text !== 'string' || !text.trim() || text.length > 512) return res.sendStatus(400)
    res.json(predict(model, text))
  })
  app.post('/lab/benchmark', async (req, res) => {
    if (![1, 4].includes(req.body?.concurrency)) return res.sendStatus(400)
    if (busy) return res.sendStatus(429)
    busy = true
    try {
      res.json(await benchmark(req.socket.localPort!, digest, 'node-cpu', req.body.concurrency))
    } catch {
      res.sendStatus(503)
    } finally {
      busy = false
    }
  })
  app.post('/lab/tutor', async (req, res) => {
    if (!modelName) return res.sendStatus(503)
    const { id, p, fault, guess } = req.body ?? {}
    const s = systems.find((x) => x.id === id)
    if (
      !s ||
      !Array.isArray(p) ||
      p.length !== 7 ||
      !stages(s).every((opts, i) => Number.isInteger(p[i]) && opts[p[i]]) ||
      ![0, 1, 2, 3].includes(fault) ||
      !Number.isInteger(guess) ||
      !names[guess]
    )
      return res.sendStatus(400)
    if (busy) return res.sendStatus(429)
    busy = true
    try {
      const r = simulate(s, p)
      const t = r.tests[fault]
      const context = {
        system: s.title,
        components: r.nodes.map((c) => c!.label),
        test: t.label,
        pass: t.pass,
        trace: t.trace,
        hypothesis: names[guess],
      }
      const response = await send('http://127.0.0.1:11434/api/chat', {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(30000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: modelName,
          stream: false,
          options: { temperature: 0.2, num_predict: 100 },
          messages: [
            {
              role: 'system',
              content:
                'Ask exactly one short Socratic question in English about the learner hypothesis using only this simulated trace. No recommendations, numbers, markdown or links.',
            },
            { role: 'user', content: JSON.stringify(context) },
          ],
        }),
      })
      if (!response.ok) throw Error()
      const question = (await response.json()).message?.content?.trim()
      if (typeof question !== 'string' || !/^[^?\n]{8,260}\?$/.test(question) || /https?:|\d/i.test(question))
        throw Error()
      res.json({ question })
    } catch {
      res.sendStatus(503)
    } finally {
      busy = false
    }
  })
  app.use(express.static('dist'))
  return app
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === '--container') {
    const report = await benchmark(18080, process.env.MODEL_SHA256!, 'torch-container', 4)
    await writeFile('support-http.json', JSON.stringify(report, null, 2))
    const stats = summarize(report)
    console.log(stats)
    if (stats.errors || stats.correct < 0.8 * stats.holdoutTotal) throw Error('Review container responses')
  } else localApp().listen(4198, host, () => console.log('Open http://127.0.0.1:4198/?playground=support'))
}

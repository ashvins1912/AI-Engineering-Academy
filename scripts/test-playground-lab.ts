import assert from 'node:assert/strict'
import { once } from 'node:events'
import { localApp, benchmark } from './playground-lab'
import { fit, predict, evaluate, measure, rows, type Task } from '../src/playground/training'
import { summarize } from '../src/playground/measurements'
import { path } from '../src/playground/engine'

for (const id of ['support', 'fraud', 'spam'] as Task[]) {
  const batch = fit(id, 150)
  assert(batch.loss.at(-1)! < batch.loss[0])
  assert.equal(evaluate(id, batch.model, 0.65)[0].correct, 6)
  const train = new Set(rows(id, 'train').map((x) => x[0]))
  assert(rows(id, 'holdout').every(([x]) => !train.has(x)))
  assert.equal(evaluate(id, batch.model, 0.99)[0].abstain, id === 'fraud' ? 5 : 6)
  assert.equal(predict(batch.model, 'unseen').route, 'review')
  assert.equal(measure(id, batch.model, 0.99).count, id === 'fraud' ? 5000 : 6000)
}
let question = 'Which component could hold back a traffic surge?'
const server = localApp('fixture', async (url, options) => {
  assert.equal(url, 'http://127.0.0.1:11434/api/chat')
  const body = JSON.parse(String(options?.body))
  assert(!body.messages[1].content.includes('secret'))
  assert.equal(JSON.parse(body.messages[1].content).test, '10× traffic')
  return Response.json({ message: { content: question } })
}).listen(0, '127.0.0.1')
try {
  await once(server, 'listening')
  const address = server.address()
  assert(address && typeof address !== 'string')
  const base = 'http://127.0.0.1:' + address.port
  const post = (url: string, payload: unknown, origin = base) =>
    fetch(base + url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin },
      body: JSON.stringify(payload),
    })
  assert.equal((await post('/lab/benchmark', { concurrency: 8 })).status, 400)
  assert.equal((await post('/lab/benchmark', { concurrency: 1 }, 'https://example.org')).status, 403)
  const input = { id: 'support', p: path(0), fault: 0, guess: 3, text: 'secret' }
  assert.equal((await post('/lab/tutor', { ...input, p: [] })).status, 400)
  assert.equal((await (await post('/lab/tutor', input)).json()).question, question)
  question = 'Incorrect format'
  assert.equal((await post('/lab/tutor', input)).status, 503)
  await assert.rejects(benchmark(address.port, 'wrong', 'node-cpu', 1))
  for (const concurrency of [1, 4]) {
    const report = await (await post('/lab/benchmark', { concurrency })).json()
    const stats = summarize(report)
    console.log(concurrency, stats)
    assert.equal(stats.errors, 0)
    assert.equal(stats.correct, 90)
    assert.equal(stats.abstained, 15)
    assert.throws(() => summarize({ ...report, requests: [] }))
    assert.throws(() => summarize({ ...report, elapsed: -1 }))
    report.requests[0].route = 'error'
    assert.equal(summarize(report).errors, 1)
  }
} finally {
  server.close()
}

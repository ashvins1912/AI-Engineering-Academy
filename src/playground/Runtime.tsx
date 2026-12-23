import { useState } from 'react'
import { fit, evaluate, measure, rows, predict, type Task } from './training'
import { N, summarize, type Report } from './measurements'

function save(name: string, data: unknown) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  a.download = name + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
const local = typeof location !== 'undefined' && location.hostname === '127.0.0.1' && location.port === '4198'
async function post(path: string, body: unknown) {
  const response = await fetch('/lab/' + path, {
    method: 'POST',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(35000),
  })
  if (!response.ok) throw Error()
  return response.json()
}
export function OptionalTutor(props: { id: string; p: number[]; fault: number; guess: number }) {
  const [answer, show] = useState('')
  const [busy, wait] = useState(false)
  if (!local)
    return (
      <small>
        Optional generated questions are available with the local lab and a configured Ollama model.
      </small>
    )
  return (
    <div>
      <button
        disabled={busy}
        onClick={async () => {
          wait(true)
          try {
            show((await post('tutor', props)).question)
          } catch {
            show('Model unavailable or response rejected. Use the trace questions above.')
          } finally {
            wait(false)
          }
        }}
      >
        {busy ? 'Asking local model…' : 'Ask local model for another question'}
      </button>
      <small>
        Only the selected design and hypothesis go to the configured model. Generated questions can be wrong.
      </small>
      <p role="status">{answer}</p>
    </div>
  )
}

function HttpBench() {
  const [data, set] = useState<{ r: Report; imported: boolean }>()
  const [error, fail] = useState('')
  const [busy, wait] = useState(false)
  const [clients, useClients] = useState(1)
  async function load(file?: File) {
    wait(true)
    fail('')
    set(undefined)
    try {
      if (file && file.size > 65536) throw Error()
      const r: Report = file
        ? JSON.parse(await file.text())
        : await post('benchmark', { concurrency: clients })
      summarize(r)
      set({ r, imported: !!file })
    } catch {
      fail(
        file
          ? 'Invalid report. Choose a support-http.json file from the lab.'
          : 'Service unavailable. Run npm run lab and open the printed URL.',
      )
    } finally {
      wait(false)
    }
  }
  const stats = data && summarize(data.r)
  return (
    <section>
      <h3>Deployed support router · HTTP</h3>
      <p>
        This separate service uses fixed weights and a 65% decision threshold. Browser controls do not change
        the service. Eight warmups precede 120 timed requests repeating the same eight tickets.
      </p>
      {local ? (
        <>
          <label>
            Concurrent clients
            <select disabled={busy} value={clients} onChange={(e) => useClients(+e.target.value)}>
              <option>1</option>
              <option>4</option>
            </select>
          </label>
          <button disabled={busy} onClick={() => load()}>
            {busy ? 'Running…' : 'Benchmark service'}
          </button>
        </>
      ) : (
        <p>
          For live loopback tests run <code>npm run lab</code> in the repository and open the printed URL. You
          can also import the Docker benchmark from the training CI artifact.
        </p>
      )}
      <label>
        Import support-http.json
        <input
          type="file"
          accept=".json"
          disabled={busy}
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) load(f)
            e.target.value = ''
          }}
        />
      </label>
      <p role="status">{error}</p>
      {data && stats && (
        <div aria-live="polite">
          <strong>
            {data.imported ? 'Imported · source unverified' : 'Measured on loopback'} · {data.r.runtime}
          </strong>
          <p>
            {data.r.at} · {data.r.concurrency} clients · Model {data.r.model.slice(0, 12)}
          </p>
          <p>
            Successful requests · p50 {stats.p50} ms · p95 {stats.p95} ms · {stats.rps} requests/s
          </p>
          <p>
            {stats.errors}/{N} errors · {stats.abstained} sent to review. Correct routes including repeats ·{' '}
            {stats.correct}/{stats.holdoutTotal} holdout and {stats.challengeCorrect}/{N - stats.holdoutTotal}{' '}
            challenge.
          </p>
          {!data.imported && <button onClick={() => save('support-http', data.r)}>Export HTTP report</button>}
        </div>
      )}
    </section>
  )
}
export function Runtime({ id }: { id: string }) {
  if (id !== 'support' && id !== 'spam' && id !== 'fraud')
    return (
      <details>
        <summary>Try real model training</summary>
        <p>This system uses an architecture simulation. Open a separate hands-on baseline in a new tab.</p>
        {['support', 'spam', 'fraud'].map((x) => (
          <a key={x} href={'?playground=' + x} target="_blank" rel="noreferrer">
            Train the {x} classifier ↗{' '}
          </a>
        ))}
      </details>
    )
  return (
    <details>
      <summary>Train a model and measure inference</summary>
      <Training id={id} />
      {id === 'support' && <HttpBench />}
    </details>
  )
}
function Training({ id }: { id: Task }) {
  const [steps, choose] = useState(150)
  const [run, set] = useState<ReturnType<typeof fit> & { ms: number }>()
  const [threshold, change] = useState(65)
  const [bench, record] = useState<ReturnType<typeof measure>>()
  const [text, edit] = useState(rows(id, 'challenge')[0][0])
  const prediction = run && predict(run.model, text, threshold / 100)
  return (
    <section>
      <h3>Browser CPU · {id} baseline</h3>
      <p>
        Fit logistic regression on 12 synthetic examples. Each word is a binary feature. Gradient descent
        changes the weights to reduce training loss. A low loss can still hide ambiguous cases. This small
        classifier does not run the full architecture or change its score.
      </p>
      <details>
        <summary>Inspect training data</summary>
        {rows(id, 'train').map(([x, y]) => (
          <p key={x}>
            {x} → {y}
          </p>
        ))}
      </details>
      <label>
        Gradient steps · {steps}
        <input
          type="range"
          min="1"
          max="300"
          value={steps}
          onChange={(e) => {
            choose(+e.target.value)
            set(undefined)
            record(undefined)
          }}
        />
      </label>
      <button
        className="pg-primary"
        onClick={() => {
          const start = performance.now()
          const result = fit(id, steps)
          set({ ...result, ms: performance.now() - start })
          record(undefined)
        }}
      >
        Train in browser
      </button>
      {run && (
        <>
          <p>
            Training loss · {run.loss[0].toFixed(4)} → {run.loss[steps].toFixed(4)} · {run.ms.toFixed(2)} ms
          </p>
          <svg width="100%" height="76" viewBox="0 0 300 76" role="img" aria-label="Training loss by step">
            <polyline
              fill="none"
              stroke="#086658"
              strokeWidth="2"
              points={run.loss
                .map((l, i) => [(i * 300) / steps, 74 - (72 * l) / run.loss[0]].join(','))
                .join(' ')}
            />
          </svg>
          <label>
            Route only above this confidence or at the boundary · {threshold}%
            <input
              type="range"
              min="51"
              max="99"
              value={threshold}
              onChange={(e) => {
                change(+e.target.value)
                record(undefined)
              }}
            />
          </label>
          <small>
            Unknown vocabulary and explicit negations go to review. Review counts as unresolved. The score is
            an uncalibrated probability for {run.model.labels[1]}.
          </small>
          {evaluate(id, run.model, threshold / 100).map((group) => (
            <details key={group.part}>
              <summary>
                {group.part} · {group.correct}/{group.cases.length} correct · {group.abstain} review
              </summary>
              {group.cases.map((c) => (
                <p key={c.input}>
                  {c.input} → {c.route} · expected {c.expected} · {c.score?.toFixed(3) ?? 'no score'}
                </p>
              ))}
            </details>
          ))}
          <label>
            Try a fictional example
            <input maxLength={256} type="text" value={text} onChange={(e) => edit(e.target.value)} />
          </label>
          <p>
            Result · {prediction?.route} · {prediction?.score?.toFixed(3) ?? 'no score'}
          </p>
          <button onClick={() => record(measure(id, run.model, threshold / 100))}>
            Measure browser inference
          </button>
          <button onClick={() => save(id + '-model', run.model)}>Export weights</button>
          {bench && (
            <p role="status">
              30 timed batches × 200 predictions after warmup. Median {(bench.median * 1000).toFixed(2)} µs ·
              p95 {(bench.p95 * 1000).toFixed(2)} µs per prediction across batch averages. {bench.count}{' '}
              reviews. Clock resolution and background work affect short runs.
            </p>
          )}
        </>
      )}
    </section>
  )
}

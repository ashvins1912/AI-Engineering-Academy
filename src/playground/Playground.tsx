import { CapacityLab } from './CapacityLab'
import { Runtime, OptionalTutor } from './Runtime'
import { DesignCoach } from './DesignCoach'
import { fixtures } from './fixtures'
import { useState, useEffect, useRef, type ReactNode } from 'react'
import { systems, tracks, type System } from './catalog'
import {
  tutor,
  reviewTopics,
  preset,
  blueprint,
  dimensions,
  domains,
  names,
  path,
  plan,
  prompts,
  simulate,
  skills,
  stages,
  tiers,
} from './engine'
import { key, read, radar, type RecordBook } from './progress'
import './playground.css'

function Radar({ book }: { book: RecordBook }) {
  const counts = radar(book)
  const points = (ratios: number[]) =>
    ratios
      .map((r, i) =>
        [90 + 77 * r * Math.sin((i * Math.PI) / 3), 90 - 77 * r * Math.cos((i * Math.PI) / 3)].join(','),
      )
      .join(' ')
  return (
    <details>
      <summary>Skill radar · {Object.keys(book).length}/50 tested</summary>
      <div className="pg-radar">
        <svg aria-label="Passing stage share by domain, clockwise from Data" viewBox="0 0 180 180">
          {[1, 0.66, 0.33].map((r) => (
            <polygon key={r} points={points(domains.map(() => r))} fill="none" stroke="#b7cec9" />
          ))}
          <polygon
            points={points(counts.map((t) => t.passed / (t.all || 1)))}
            fill="#14b8a655"
            stroke="#087768"
            strokeWidth="2"
          />
        </svg>
        <ol>
          {domains.map((d, i) => (
            <li key={d}>
              {d} · {counts[i].all ? counts[i].passed + '/' + counts[i].all : 'Untried'}
            </li>
          ))}
        </ol>
      </div>
      <p>
        Clockwise from the top. Counts stages above minimum with no linked failure in your last tested design
        per system. Reference previews give no credit. This measures design coverage, not interview readiness.
      </p>
    </details>
  )
}

function download(s: System, p: number[]) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([blueprint(s, p)], { type: 'text/markdown' }))
  a.download = s.id + '-blueprint.md'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export default function Playground() {
  const [book, save] = useState(read)
  const [error, warn] = useState(false)
  const [s, pick] = useState(
    () => systems.find((x) => x.id === new URLSearchParams(location.search).get('playground')) ?? systems[0],
  )
  const guide = plan.guide(s.id, book, Date.now())
  function open(next: System) {
    pick(next)
    history.replaceState(null, '', '?playground=' + next.id)
  }
  return (
    <main className="pg">
      <header>
        <a href="./">← Academy</a>
        <strong>AI SYSTEMS / PLAYGROUND</strong>
        <span>{Object.values(book).filter((x) => x.passed).length} passed</span>
      </header>
      <div className="pg-top">
        <section>
          <label>
            Learning track
            <select value={s.track} onChange={(e) => open(systems.find((x) => x.track === e.target.value)!)}>
              {tracks.map((t) => (
                <option key={t} value={t}>
                  {t} · {systems.filter((x) => x.track === t).length}
                </option>
              ))}
            </select>
          </label>
          <label>
            System
            <select value={s.id} onChange={(e) => open(systems.find((x) => x.id === e.target.value)!)}>
              {systems
                .filter((x) => x.track === s.track)
                .sort((a, b) => a.level - b.level)
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    {book[x.id]?.passed ? '✓ ' : ''}
                    {x.title}
                  </option>
                ))}
            </select>
          </label>
          <small>{guide.reason}</small>
          {guide.suggestion && guide.suggestion !== s.id && (
            <button onClick={() => open(systems.find((x) => x.id === guide.suggestion)!)}>
              {systems.find((x) => x.id === guide.suggestion)?.title} →
            </button>
          )}
          <Radar book={book} />
          {error && <p role="alert">Storage unavailable. Progress lasts for this visit.</p>}
        </section>
        <section className="pg-brief">
          <small>{['', 'Beginner', 'Intermediate', 'Advanced'][s.level]} · Fictional workload</small>
          <h1>{s.title}</h1>
          <p>{s.goal}</p>
          {s.id === 'engineer' && (
            <a style={{ color: 'white' }} href="?study=agentic%3A30&amp;play=company">
              Practice · Build a company coding agent
            </a>
          )}
          <strong>
            {s.rps} requests/s · {s.sla} ms deadline
          </strong>
          <p>
            Target ≥ {s.quality}% · {s.test}
          </p>
          <p>Watch for {s.failure}.</p>
          <details>
            <summary>Try this test case</summary>
            <p>{fixtures[s.id]}</p>
          </details>
          <small>
            Architecture scores are illustrative. Named products are inspirations. No production traffic or
            provider prices.
          </small>
        </section>
      </div>
      <Runtime key={'runtime-' + s.id} id={s.id} />
      <Builder
        key={s.id}
        s={s}
        last={book[s.id]?.picks}
        record={(p, passed) => {
          const next = {
            ...book,
            [s.id]: { picks: p, passed, due: Date.now() + (passed ? 7 : 1) * 86400000 },
          }
          save(next)
          try {
            localStorage.setItem(key, JSON.stringify(next))
            warn(false)
          } catch {
            warn(true)
          }
        }}
      />
    </main>
  )
}

function Builder({
  s,
  last,
  record,
}: {
  s: System
  last?: number[]
  record: (p: number[], pass: boolean) => void
}) {
  const [p, set] = useState<number[]>(last ?? [])
  const [step, go] = useState(0)
  const [free, toggle] = useState(false)
  const [info, learn] = useState<number>()
  const [compare, pair] = useState([0, 2])
  const [tested, run] = useState(false)
  const [preview, mark] = useState(false)
  const [fault, inspect] = useState(0)
  const [guess, hypothesis] = useState(-1)
  const [prior, remember] = useState<number>()
  function trace(i: number) {
    inspect(i)
    hypothesis(-1)
  }
  const panel = useRef<HTMLElement>(null)
  function focusPanel() {
    requestAnimationFrame(() => panel.current?.focus())
  }
  const [moving, animate] = useState(true)
  const options = stages(s)
  const r = simulate(s, p)
  const complete = r.nodes.every(Boolean)
  const reference = simulate(s, path(2))
  const issues = r.checks.filter((c) => !c[1])
  const task = [s.input, s.output, s.output, s.output, s.output, s.test, s.rps + ' requests/s'][step]
  function edit(i: number) {
    go(i)
    learn(undefined)
    pair([0, 2])
  }
  function change(i: number) {
    if (tested) remember(r.score)
    const next = [...p]
    next[step] = i
    set(next)
    run(false)
    if (next[step] !== p[step]) mark(false)
    if (!complete && names.every((_, j) => next[j] !== undefined))
      requestAnimationFrame(() => summary.current?.focus())
    else focusPanel()
    if (!free)
      edit(
        next.length === 7 && names.every((_, j) => next[j] !== undefined)
          ? step
          : names.findIndex((_, j) => next[j] === undefined),
      )
  }
  function previewOf(i: number) {
    const next = [...p]
    next[step] = i
    return simulate(s, next)
  }
  const lesson = info === undefined ? undefined : options[step][info]
  const test = r.tests[fault]
  const summary = useRef<HTMLElement>(null)
  const route = [6, 0, 1, 2, 3, 4]
  const showTrace = tested && !test.pass
  const stop = showTrace ? test.i : -1
  return (
    <>
      <section className="pg-controls">
        <button
          aria-pressed={!free}
          onClick={() => {
            toggle(false)
            edit(complete ? 0 : r.nodes.findIndex((x) => !x))
          }}
        >
          Guided
        </button>
        <button aria-pressed={free} onClick={() => toggle(true)}>
          Free build
        </button>
        <label>
          Try a path
          <select
            value=""
            onChange={(e) => {
              set(preset(s, +e.target.value))
              mark(true)
              run(false)
              toggle(true)
              edit(0)
            }}
          >
            <option disabled value="">
              Preview…
            </option>
            {tiers.map((t, i) => (
              <option value={i} key={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <button
          onClick={() => {
            remember(undefined)
            set([])
            edit(0)
            run(false)
            mark(false)
            toggle(false)
          }}
        >
          Start over
        </button>
        {last && (
          <button
            onClick={() => {
              set(last)
              edit(0)
              run(false)
              mark(false)
            }}
          >
            Restore last test
          </button>
        )}
      </section>
      <CapacityLab key={s.id} system={s} estimates={complete ? r.values : reference.values}/>
      {!complete && <small>Capacity lab uses the reference until all seven decisions are set.</small>}
      <section className="pg-metrics" aria-label="Estimated metrics" aria-live="polite">
        {dimensions.map((d, i) => (
          <div key={d}>
            <small>{d}</small>
            <strong>{i === 3 && !r.values[i] ? '—' : r.values[i]}</strong>
          </div>
        ))}
      </section>
      <details>
        <summary>{complete ? 'Design estimates' : 'Partial estimates'} · How scoring works</summary>
        <p>
          Quality starts at 75 points and reliability at 79. Components add weighted points. Latency sums
          stage times scaled to this workload. Cost adds amortized serving and evaluation units. Capacity uses
          the slowest online stage. If demand exceeds capacity, a queue penalty adds one deadline to highlight
          overload. Sustained overload has no stable latency. Build effort sums relative work units. Higher
          quality, capacity and reliability help. Lower latency, cost and effort help.
        </p>
        <p>
          Path ratings describe the scope of each option. A smaller design may cost less and meet your actual
          goals. The score weights requirement coverage at 60% and four stress tests at 10% each. It does not
          optimize spending or certify safety.
        </p>
      </details>
      {complete && (
        <section className="pg-route">
          <small>
            {tested ? 'Trace · ' + test.label : 'Online request'} · {s.input}
          </small>
          <ol className={moving ? 'pg-active' : ''}>
            {route.map((idx, k) => (
              <li
                key={idx}
                style={{ animationDelay: k * 0.7 + 's' }}
                data-stop={idx === stop}
                data-muted={route.includes(stop) && route.indexOf(stop) < k}
              >
                {r.nodes[idx]?.label}
              </li>
            ))}
          </ol>
          <small>
            {stop === 5
              ? 'Offline alert missed'
              : showTrace
                ? 'Fault at ' + names[stop]
                : 'Output · ' + s.output}{' '}
            · Offline checks by {r.nodes[5]?.label}
          </small>
          <button onClick={() => summary.current?.focus()}>Go to scorecard</button>
        </section>
      )}
      <div className="pg-layout">
        <section className="pg-map">
          <small>Architecture · {r.nodes.filter(Boolean).length}/7</small>
          <button onClick={() => animate(!moving)}>{moving ? 'Pause' : 'Play'} flow</button>
          <ol className={moving ? 'pg-moving' : ''}>
            {names.map((n, i) => (
              <li key={n} className={r.nodes[i] ? 'pg-built' : ''}>
                <button
                  disabled={!free && !r.nodes[i] && i !== step}
                  aria-current={step === i ? 'step' : undefined}
                  data-risk={
                    r.violations.some((v) => v.i === i) ||
                    (complete && (i === r.weak || (tested && r.tests.some((t) => !t.pass && t.i === i))))
                  }
                  onClick={() => {
                    edit(i)
                    focusPanel()
                  }}
                >
                  <small>
                    {i + 1} · {n}
                  </small>
                  {r.nodes[i]?.label ?? 'Choose…'}
                  {complete && i === r.weak && <small>Capacity bottleneck</small>}
                </button>
              </li>
            ))}
          </ol>
          <small>Build order. Evaluation runs offline. Serving hosts the request path.</small>
        </section>
        <section className="pg-panel" tabIndex={-1} ref={panel}>
          <small>
            {free ? 'Sandbox' : 'Decision ' + (step + 1) + ' of 7'} · {skills(s)[step]}
          </small>
          <h2>
            {prompts[step]} {task}?
          </h2>
          {options[step].map((c, i) => {
            const trial = previewOf(i)
            return (
              <div className="pg-option" key={c.id} data-on={p[step] === i}>
                <small>{tiers[i] ?? 'Good · Specialized'}</small>
                <h3>{c.label}</h3>
                <p>{c.how}</p>
                <small>
                  Use when {c.use}. Skip when {c.skip}.
                </small>
                {trial.violations
                  .filter((v) => v.i === step)
                  .map((v) => (
                    <p className="pg-risk" key={v.reason}>
                      {v.reason}
                    </p>
                  ))}
                <button onClick={() => learn(i)}>Learn · {c.label}</button>
                <button className="pg-primary" onClick={() => change(i)}>
                  {p[step] === i ? 'Selected' : 'Use'} {c.label}
                </button>
              </div>
            )
          })}
          {lesson && (
            <Learning key={lesson.id} close={() => learn(undefined)}>
              <h2>{lesson.label}</h2>
              <p>{lesson.how}</p>
              <p>
                Use when {lesson.use}. Skip when {lesson.skip}.
              </p>
              <p>Input · {r.nodes[step - 1]?.label ?? names[step - 1] ?? s.input}</p>
              <p>Next · {r.nodes[step + 1]?.label ?? names[step + 1] ?? s.output}</p>
              <p>Try explaining how this choice affects {s.failure}.</p>
              <p>{fixtures[s.id]}</p>
              {lesson.requires.length > 0 && <p>Requires · {lesson.requires.join(', ')}</p>}
            </Learning>
          )}
          <details>
            <summary>Compare options</summary>
            <div className="pg-pair">
              {compare.map((v, j) => (
                <div key={j}>
                  <select
                    aria-label={'Candidate ' + (j + 1)}
                    value={v}
                    onChange={(e) => {
                      const a = [...compare]
                      a[j] = +e.target.value
                      if (a[1 - j] === a[j]) a[1 - j] = v
                      pair(a)
                    }}
                  >
                    {options[step].map((c, i) => (
                      <option key={c.id} value={i}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <p>{options[step][v].label}</p>
                  {previewOf(v).values.map((x, i) => (
                    <p key={i}>
                      <small>{dimensions[i]}</small>
                      {x}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </details>
        </section>
        <section tabIndex={-1} ref={summary}>
          <h2>Coverage</h2>
          {r.queue && (
            <p className="pg-risk">
              Overloaded · Incoming requests exceed the capacity of {r.nodes[r.weak]?.label}.
            </p>
          )}
          {r.checks.map(([name, ok, i]) => (
            <p key={name} className={ok ? 'pg-ok' : ''}>
              {ok ? '✓ Met' : '○ Missing'} · {name}
              {!ok && free && (
                <button
                  onClick={() => {
                    edit(i)
                    focusPanel()
                  }}
                >
                  Inspect {names[i]}
                </button>
              )}
            </p>
          ))}
          {r.violations.map((v) => (
            <p key={v.reason} className="pg-risk">
              {v.reason}
            </p>
          ))}
          {complete && (
            <>
              <h2>Scorecard</h2>
              <p>
                {issues.length} unmet checks · {preview ? 'Reference preview' : 'Your design'}
              </p>
              <table>
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>Build</th>
                    <th>Scale</th>
                  </tr>
                </thead>
                <tbody>
                  {dimensions.map((d, i) => (
                    <tr key={d}>
                      <td>{d}</td>
                      <td>{r.values[i]}</td>
                      <td>{reference.values[i]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <details>
                <summary>Scale-ready stack</summary>
                {reference.nodes.map((c, i) => (
                  <p key={i}>
                    {names[i]} · {c?.label}
                  </p>
                ))}
              </details>
              <button
                className="pg-primary"
                onClick={() => {
                  trace(
                    Math.max(
                      0,
                      r.tests.findIndex((t) => !t.pass),
                    ),
                  )
                  run(true)
                  if (!preview) record(p, r.score === 100)
                }}
              >
                Run four stress tests
              </button>
              <button onClick={() => download(s, p)}>Export blueprint</button>
              {tested && (
                <div aria-live="polite">
                  <h3>
                    {r.score}/100 · Scale {reference.score}/100
                  </h3>
                  {r.tests.map((t, i) => (
                    <button key={t.label} aria-pressed={fault === i} onClick={() => trace(i)}>
                      {t.pass ? 'Pass' : 'Fail'} · {t.label}
                    </button>
                  ))}
                  <h3>Trace replay</h3>
                  <p>
                    {test.label} → {r.nodes[test.i]?.label} → {test.pass ? 'Contained' : 'Review'}
                  </p>
                  <p>{test.trace}</p>
                  <h3>Design tutor</h3>
                  <small>Local retrieval and rule-based coaching · use fictional inputs</small>
                  <p>{test.ask}</p>
                  <p>{fixtures[s.id]}</p>
                  <label>
                    Which stage would you change first?
                    <select value={guess} onChange={(e) => hypothesis(+e.target.value)}>
                      <option value={-1}>Choose a hypothesis</option>
                      {names.map((n, i) => (
                        <option key={n} value={i}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                  <DesignCoach key={fault} s={s} p={p} fault={fault} />
                  {guess >= 0 && tutor(s, p, fault, guess).map((t) => <p key={t}>{t}</p>)}
                  {guess >= 0 && (
                    <OptionalTutor key={fault + '-' + guess} id={s.id} p={p} fault={fault} guess={guess} />
                  )}
                  <a
                    href={'?study=hub%3A' + reviewTopics[fault] + '&play=puzzle'}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open a related practice puzzle ↗
                  </a>
                  {prior !== undefined && <p>Previous score · {prior}/100</p>}
                  <button
                    onClick={() => {
                      toggle(true)
                      edit(test.i)
                      focusPanel()
                    }}
                  >
                    Revisit {names[test.i]}
                  </button>
                  <p>Change a component and run the tests again.</p>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </>
  )
}

function Learning({ children, close }: { children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog ref={ref} aria-label="Learn this component" onCancel={close}>
      <button onClick={close}>Close</button>
      {children}
    </dialog>
  )
}

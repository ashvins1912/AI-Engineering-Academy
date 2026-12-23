import { ProbeLab } from './ProbeLab'
import { useRef, useState } from 'react'
import { byId, type Note } from './catalog'
import { filters } from './probe'
import { probeCases, evaluateProbe } from './probeCases'
import { studyURL } from './gameLinks'

const reading = [
  [
    'System architecture',
    [
      'Chip Huyen · Building a Generative AI Platform',
      'https://huyenchip.com/2024/07/25/genai-platform.html',
    ],
  ],
  [
    'Production patterns',
    [
      'Eugene Yan · Patterns for Building LLM-based Systems & Products',
      'https://eugeneyan.com/writing/llm-patterns/',
    ],
  ],
  [
    'Workflows and agents',
    [
      'Anthropic · Building Effective AI Agents',
      'https://www.anthropic.com/research/building-effective-agents',
    ],
    [
      'How Anthropic’s engineers turn ideas into AI agents',
      'https://claude.com/resources/articles/how-anthropics-engineers-turn-ideas-into-ai-agents',
    ],
  ],
  [
    'Evaluation and debugging',
    ['Hamel Husain · Your AI Product Needs Evals', 'https://hamel.dev/blog/posts/evals/index.html'],
    ['AI Evals FAQ', 'https://hamel.dev/blog/posts/evals-faq/'],
  ],
] as const
const comparison = [
  [
    'Starting point',
    'Launch a planner',
    'Measure a rule or one grounded call first. Add a planner only for decisions that vary.',
  ],
  [
    'Debugging',
    'Edit a prompt after one miss',
    'Locate the first wrong trace step. Save a failing case and rerun the suite.',
  ],
  [
    'Retrieval',
    'Embed every PDF',
    'Check extraction and source permissions. Compare keyword, vector and hybrid recall before paying for reranking.',
  ],
  [
    'Latency and cost',
    'Send every request to a large model',
    'Route easy requests to a cheaper path. Recheck permissions and freshness on cache hits. Compare p95 latency, quality and cost per success.',
  ],
]
const readingTasks = [
  'Sketch the shortest request path and label where context enters.',
  'Pick a cache key and name a change that must invalidate the entry.',
  'Draw the fixed workflow. Mark one decision that may need a tool loop and set its stop condition.',
  'Label one failed trace. Write a deterministic check and identify a judgment that requires human calibration.',
]
const ratings = ['OK for exploration', 'Good', 'Best fit']
function shuffle() {
  const ids = [0, 1, 2]
  for (let i = 2; i >= 1; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
  }
  return ids
}
export function Probe({ note, save }: { note: Note; save: (passed: boolean) => void }) {
  const scenario = probeCases.get(note.id)!
  const [picks, set] = useState<number[]>([])
  const heading = useRef<HTMLHeadingElement>(null)
  const [step, go] = useState(0)
  const [order, sort] = useState(shuffle)
  const [previous, remember] = useState<number[]>()
  const result = picks.length === 5 ? evaluateProbe(picks) : undefined
  const [lesson, prompt, options] = scenario.stages[step]
  const done = picks[step] !== undefined
  function select(i: number) {
    if (done) return
    const next = [...picks, i]
    set(next)
    if (next.length === 5) save(evaluateProbe(next).pass)
  }
  function move(next: number) {
    go(next)
    sort(shuffle)
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true })
      heading.current?.scrollIntoView({ block: 'start' })
    })
  }
  const target = 'hub:' + scenario.stages[result?.review ?? step][0]
  return (
    <section className="probe" aria-label="P.R.O.B.E. decision simulator">
      <small>AI ENGINEERING · DECISION SIMULATOR</small>
      <h3>P.R.O.B.E. · {scenario.title}</h3>
      <nav aria-label="Choose a simulation">
        {[...probeCases].map(([id, c]) =>
          id === note.id ? (
            <strong key={id}>{c.title}</strong>
          ) : (
            <a key={id} href={studyURL(id, 'probe')}>
              {c.title}
            </a>
          ),
        )}
      </nav>
      <p>{scenario.brief}</p>
      <small>
        AI-generated practice · Use fictional examples only. Keep sensitive information out of your project.
      </small>
      <details>
        <summary>How to think through the five decisions</summary>
        <p>
          Model answers can vary. Put checks around the parts that must stay predictable, such as access
          rights, budgets and writes. Guardrails can reduce risk but cannot guarantee a correct answer.
        </p>
        <ol>
          {filters.map(([title, tip]) => (
            <li key={title}>
              <strong>{title}</strong>
              <p>{tip}</p>
            </li>
          ))}
        </ol>
        <p>
          Inspect a small, representative sample first. For example, review 20–50 outputs to discover errors,
          then test on separate cases. Rare failures may need much larger samples and targeted tests.
        </p>
        <p>
          OK earns 0, Good earns 1 and Best fit earns 2 for this brief. Pass with at least 8/10 and no
          prototype-only choices. These scores measure fit to the exercise. A passing run cannot certify a
          deployment.
        </p>
      </details>
      <details>
        <summary>From demo to production · Four trade-offs</summary>
        {comparison.map(([label, shortcut, decision]) => (
          <div className="probe-trace" key={label}>
            <strong>{label}</strong>
            <p>Demo · {shortcut}</p>
            <p>Engineering check · {decision}</p>
          </div>
        ))}
      </details>
      <ProbeLab key={note.id} id={note.id} />
      <ol className="probe-path" aria-label="Decision path">
        {filters.map(([title], i) => (
          <li key={title} aria-current={i === step ? 'step' : undefined}>
            <b>{'PROBE'[i]}</b>
            <small>{picks[i] === undefined ? '—' : picks[i] + '/2'}</small>
          </li>
        ))}
      </ol>
      <div aria-live="polite">
        <h4 ref={heading} tabIndex={-1} style={{ scrollMarginTop: 160 }}>
          Decision {step + 1} of 5 · {filters[step][0]}
        </h4>
        <p>{prompt}</p>
      </div>
      {!done ? (
        <div className="probe-options">
          {order.map((i) => (
            <button key={i} onClick={() => select(i)}>
              {options[i][0]}
            </button>
          ))}
        </div>
      ) : (
        <>
          <div role="status">
            <strong>Your choice · {ratings[picks[step]]}</strong>
          </div>
          {options.map(([action, reason], i) => (
            <div key={action} className="probe-compare" data-picked={i === picks[step]}>
              <small>
                {ratings[i]}
                {i === picks[step] ? ' · Selected' : ''}
              </small>
              <strong>{action}</strong>
              <p>{reason}</p>
            </div>
          ))}
          {!result && (
            <button className="ctx-primary" onClick={() => move(step + 1)}>
              Next decision
            </button>
          )}
        </>
      )}
      {result && (
        <div className="probe-report">
          <h4>
            {result.pass ? 'Practice passed' : 'Revise the design'} · {result.score}/10
          </h4>
          {previous && <p>Previous run · {evaluateProbe(previous).score}/10</p>}
          <ol>
            {scenario.stages.map(([, , choices], i) => (
              <li key={i}>
                <strong>{filters[i][0]}</strong>
                <p>
                  {choices[picks[i]][0]} · {picks[i]}/2
                </p>
                {picks[i] !== 2 && (
                  <p>
                    {choices[2][0]}. {choices[2][1]}
                  </p>
                )}
              </li>
            ))}
          </ol>
          <button
            className="ctx-primary"
            onClick={() => {
              remember(picks)
              set([])
              move(0)
            }}
          >
            Replay and compare
          </button>
        </div>
      )}
      <p>
        <a href={studyURL('hub:' + lesson)} target="_blank" rel="noreferrer">
          Study this decision · {byId.get('hub:' + lesson)!.title}
        </a>
      </p>
      {result && result.score < 10 && (
        <p>
          <a href={studyURL(target, 'puzzle')}>Practise the weakest decision · {byId.get(target)!.title}</a>
        </p>
      )}
      <details>
        <summary>Mini-project · {scenario.title}</summary>
        <ol>
          {scenario.project.map((task) => (
            <li key={task}>{task}</li>
          ))}
        </ol>
        <p>
          Use synthetic records only. Hand in a baseline, a trace of one failure, the change you made and a
          regression test. Include the case where the simpler design wins.
        </p>
      </details>
      <details>
        <summary>Reading path · Four steps</summary>
        <ol>
          {reading.map(([label, ...links], i) => (
            <li key={label}>
              <strong>{label}</strong>
              <p>{readingTasks[i]}</p>
              {links.map(([name, url]) => (
                <p key={url}>
                  <a href={url} target="_blank" rel="noreferrer">
                    {name}
                  </a>
                </p>
              ))}
            </li>
          ))}
        </ol>
      </details>
      <small>
        Simulation only. Switching cases starts a new run. Completed runs update the current topic’s review
        schedule.
      </small>
    </section>
  )
}

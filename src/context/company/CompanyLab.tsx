import { useRef, useState } from 'react'
import { lessons, source, sketches, workbook } from './course'
import {
  available,
  initial,
  replay,
  scenarios,
  faults,
  type Run,
  type Case,
  type Fault,
  type Decision,
} from './runtime'
import { studyURL } from '../gameLinks'

const key = 'academy.company-agent.v1'
const capstones: Run[] = [
  { ...initial, decision: 'approve' },
  { ...initial, task: 'feature', fault: 'changed', decision: 'approve', user: 'Dev' },
  { ...initial, task: 'digest' },
]
const total = lessons.length + capstones.length
function restore(): number[] {
  try {
    const ids = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(ids)
      ? [...new Set<number>(ids.filter((i) => Number.isInteger(i) && i >= 0 && i < total))]
      : []
  } catch {
    return []
  }
}
function shuffled(size: number) {
  const list = Array.from({ length: size }, (_, i) => i)
  for (let i = size - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  if (size === 3 && list.every((v, i) => v === i)) list.reverse()
  return list
}
function Exercise({ index, finish }: { index: number; finish: () => void }) {
  const [title, file, topic, concept, question, fix, trap, why, steps, test] = lessons[index]
  const [answers] = useState(() => shuffled(2))
  const [blocks] = useState(() => shuffled(3))
  const [choice, pick] = useState<number>()
  const [sequence, select] = useState<number[]>([])
  const [result, grade] = useState('')
  const passed = result === 'Passed'
  const wrong = sequence.findIndex((v, i) => v !== i)
  return (
    <>
      <small>
        Step {index} · {file}
      </small>
      <h4>{title}</h4>
      <p>{concept}</p>
      <details>
        <summary>Implementation · {sketches[index][0]}</summary>
        <pre>{sketches[index][1]}</pre>
        {index === 0 && (
          <p>
            Prerequisites include Python, uv and a Git workspace. Use separate LangSmith and provider
            credentials for connected runs. Never paste them into this exercise.
          </p>
        )}
        {index === 11 && (
          <p>
            Local development can use a temporary directory when a managed sandbox is unavailable. Check
            isolation before executing any untrusted code. Inspect environment entries and external triggers
            before a hosted rollout.
          </p>
        )}
        <a
          href="https://docs.langchain.com/langsmith/python/managed-agents-cli"
          target="_blank"
          rel="noreferrer"
        >
          Check the current CLI reference ↗
        </a>
      </details>
      <a href={studyURL('agentic:' + topic, 'puzzle')} target="_blank" rel="noreferrer">
        Related practice · Agentic coding {topic} ↗
      </a>
      <h4>{question}</h4>
      <div className="company-answers">
        {answers.map((i) => (
          <button
            key={i}
            disabled={passed}
            aria-pressed={choice === i}
            onClick={() => {
              pick(i)
              grade('')
            }}
          >
            {[fix, trap][i]}
          </button>
        ))}
      </div>
      <h4>Assemble the logic</h4>
      <p>Choose each block in execution order. Select Undo to revise.</p>
      <div className="company-blocks">
        {blocks.map((i) => (
          <button
            key={i}
            disabled={passed || sequence.includes(i)}
            onClick={() => {
              select([...sequence, i])
              grade('')
            }}
          >
            {steps[i]}
          </button>
        ))}
      </div>
      <ol>
        {sequence.map((i) => (
          <li key={i}>{steps[i]}</li>
        ))}
      </ol>
      {!passed && (
        <>
          <button
            disabled={!sequence.length}
            onClick={() => {
              select(sequence.slice(0, -1))
              grade('')
            }}
          >
            Undo
          </button>
          <button
            className="ctx-primary"
            disabled={choice === undefined || sequence.length !== 3}
            onClick={() => {
              if (choice !== 0) grade('Reconsider your decision.')
              else if (wrong !== -1)
                grade(
                  'Recheck position ' +
                    (wrong + 1) +
                    '. What has to happen before “' +
                    steps[sequence[wrong]] +
                    '”?',
                )
              else {
                grade('Passed')
                finish()
              }
            }}
          >
            Check my logic
          </button>
        </>
      )}
      <div role="status">
        {result && (
          <>
            <strong>{result}</strong>
            <p>{why}</p>
            <p>
              <b>Acceptance test</b> · {test}
            </p>
          </>
        )}
      </div>
    </>
  )
}

function Simulator({
  start,
  locked,
  finish,
  study,
}: {
  start: Run
  locked: boolean
  finish: () => void
  study: (n: number) => void
}) {
  const [run, configure] = useState(start)
  const [prediction, set] = useState('')
  const [shown, reveal] = useState(false)
  function change(next: Run) {
    configure(next)
    set('')
    reveal(false)
  }
  const output = replay(run)
  return (
    <>
      <h4>{locked ? 'Predict the release outcome' : 'Failure sandbox'}</h4>
      <p>
        One replay starts from a fresh fixture. Approval covers only patch B. A scheduled digest retries once.
        Each write and delivery is simulated.
      </p>
      <label>
        Request
        <select
          disabled={locked}
          value={run.task}
          onChange={(e) => change({ ...initial, task: e.target.value as Case })}
        >
          {Object.entries(scenarios).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Condition
        <select
          disabled={locked}
          value={run.fault}
          onChange={(e) => change({ ...run, fault: e.target.value as Fault })}
        >
          {available(run.task).map((k) => (
            <option key={k} value={k}>
              {faults[k]}
            </option>
          ))}
        </select>
      </label>
      {run.task !== 'digest' && (
        <>
          <label>
            Requester
            <select
              disabled={locked}
              value={run.user}
              onChange={(e) => change({ ...run, user: e.target.value as Run['user'] })}
            >
              <option>Asha</option>
              <option>Dev</option>
            </select>
          </label>
          <label>
            Reviewer decision
            <select
              disabled={locked}
              value={run.decision}
              onChange={(e) => change({ ...run, decision: e.target.value as Decision })}
            >
              <option value="pending">Waiting</option>
              <option value="approve">Approve B</option>
              <option value="reject">Reject B</option>
            </select>
          </label>
        </>
      )}
      <h4>What will the team see?</h4>
      {['Completed', 'Paused', 'Stopped'].map((k) => (
        <button
          key={k}
          aria-pressed={prediction === k}
          onClick={() => {
            set(k)
            reveal(false)
          }}
        >
          {k}
        </button>
      ))}
      <button
        className="ctx-primary"
        disabled={!prediction || shown}
        onClick={() => {
          reveal(true)
          if (locked && output.status === prediction) finish()
        }}
      >
        Replay trace
      </button>
      {shown && (
        <div role="status">
          <h4>
            {prediction === output.status ? 'Prediction matched' : 'Review the trace'} · {output.status}
          </h4>
          <p>
            {output.calls} model calls · {output.tools} GitHub operations · {output.writes} writes ·{' '}
            {output.deliveries} deliveries
          </p>
          <ol>
            {output.trace.map((t, i) => (
              <li key={i}>
                <b>{t.action}</b> · {t.detail}{' '}
                <small>
                  Step {t.step} · {t.ms} ms simulated
                </small>
              </li>
            ))}
          </ol>
          <button onClick={() => study(output.step)}>
            Review step {output.step} · {lessons[output.step][0]}
          </button>
        </div>
      )}
    </>
  )
}

export function CompanyLab({ save }: { save: (pass: boolean) => void }) {
  const [done, update] = useState(restore)
  const [temporary, warn] = useState(false)
  const [index, set] = useState(
    () => Array.from({ length: total }, (_, i) => i).find((i) => !done.includes(i)) ?? 0,
  )
  const focus = useRef<HTMLDivElement>(null)
  function go(i: number) {
    set(i)
    requestAnimationFrame(() => {
      focus.current?.focus({ preventScroll: true })
      focus.current?.scrollIntoView({ block: 'start' })
    })
  }
  function persist(next: number[]) {
    update(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      warn(true)
    }
  }
  function finish() {
    if (done.includes(index)) return
    const next = [...done, index]
    persist(next)
    if (next.length === total) save(true)
  }
  const next = Array.from({ length: total }, (_, i) => (index + 1 + i) % total).find((i) => !done.includes(i))
  return (
    <section className="company" aria-label="Company coding agent practice">
      <small>ENGINEERING PRACTICE · TEAM AUTOMATION</small>
      <h3>Build a company coding agent</h3>
      <p>
        Help a team repair cart totals, ship a gift note and send a weekday review digest. Learn which
        decisions belong to the model, the runtime and a human reviewer.
      </p>
      <p>
        Based on{' '}
        <a href={source} target="_blank" rel="noreferrer">
          Ishaan Lal’s LangChain guide ↗
        </a>{' '}
        ·{' '}
        <a
          href="https://docs.langchain.com/langsmith/python/managed-agents-overview"
          target="_blank"
          rel="noreferrer"
        >
          Managed Agents documentation ↗
        </a>
      </p>
      <p>
        Local practice only. The cart assertions run in this browser. Model calls, infrastructure, identities
        and external actions are fixtures. No keys required.
      </p>
      <details>
        <summary>How the parts work together</summary>
        <p>
          LangSmith Managed Agents supplies the runtime in the guide. A harness coordinates a model,
          instructions, skills and tools. The team still owns authorization, release policy and evaluation.
        </p>
        <ol>
          <li>
            Receive a Slack request as a verified person or a timed job as a service. Keep these identities
            separate.
          </li>
          <li>
            Load only the permitted memory and playbooks. Use a dedicated workspace for edits and tests.
          </li>
          <li>
            Apply programmatic limits. Examples include PIIMiddleware, ModelCallLimitMiddleware and
            ToolCallLimitMiddleware. A single detection pattern cannot cover every sensitive value.
          </li>
          <li>
            Choose a user or agent connection for the GitHub MCP server. Gate external writes, recheck access
            and record the outcome.
          </li>
          <li>
            Follow the trace to the earliest unmet condition. Replay that condition before releasing the next
            revision.
          </li>
        </ol>
      </details>
      <strong>
        {done.length}/{total} complete · 13 build decisions and 3 trace checks
      </strong>
      <progress max={total} value={done.length} />
      {temporary && <p>Progress is available in this tab only.</p>}
      <div tabIndex={-1} ref={focus} className="company-work">
        <label>
          Practice stage
          <select value={index} onChange={(e) => go(+e.target.value)}>
            {[
              ...lessons.map((l) => l[0]),
              ...capstones.map((c) => 'Trace · ' + scenarios[c.task]),
              'Free replay',
            ].map((label, i) => (
              <option value={i} key={i}>
                {done.includes(i) ? '✓ ' : ''}
                {i < lessons.length ? i + ' · ' : ''}
                {label}
              </option>
            ))}
          </select>
        </label>
        {index < lessons.length ? (
          <Exercise key={index} index={index} finish={finish} />
        ) : (
          <Simulator
            key={index}
            start={capstones[index - lessons.length] ?? initial}
            locked={index < total}
            finish={finish}
            study={go}
          />
        )}
        {next !== undefined && done.includes(index) && (
          <button className="ctx-primary" onClick={() => go(next)}>
            Next unfinished stage
          </button>
        )}
        {index !== total && <button onClick={() => go(total)}>Free replay</button>}
        {done.length === total && (
          <>
            <p>
              Practice complete. Explain how a scheduled job differs from a delegated user request and which
              evidence you would require before release.
            </p>
            <button
              onClick={() => {
                persist([])
                go(0)
              }}
            >
              Start another round
            </button>
          </>
        )}
      </div>
      <button
        onClick={() => {
          const link = document.createElement('a')
          link.href = URL.createObjectURL(new Blob([workbook(done)], { type: 'text/markdown' }))
          link.download = 'company-agent-practice.md'
          link.click()
          setTimeout(() => URL.revokeObjectURL(link.href), 1000)
        }}
      >
        Export worked solutions
      </button>
      <details>
        <summary>Implementation checklist</summary>
        <ol>
          {lessons.map(([title, file, , , , , , , test], i) => (
            <li key={title}>
              <button onClick={() => go(i)}>
                {done.includes(i) ? '✓ ' : ''}
                {title}
              </button>
              <small>{file}</small>
              {test}
            </li>
          ))}
        </ol>
        <a href="?playground=engineer">Try the AI software engineer architecture ↗</a>
      </details>
    </section>
  )
}

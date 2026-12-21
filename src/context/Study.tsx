import { useState, useMemo, useRef, useEffect } from 'react'
import { labLinks } from './labs'
import { project } from './search'
import {
  canonicalTopics,
  suggestReview,
  notes,
  sections,
  groups,
  byId,
  links,
  loadHistory,
  historyKey,
  record,
  type Note,
} from './catalog'
import { Incident, Recall, Sequence } from './Games'
import './study.css'
import CanonicalTopicContent from '../components/CanonicalTopicContent'

export default function Study({ initial, open }: { initial: string; open: (id: string) => void }) {
  const [canonical, showCanonical] = useState('')
  const [id, setId] = useState(initial)
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('all')
  const [due, showDue] = useState(false)
  const [history, setHistory] = useState(loadHistory)
  const [temporary, temp] = useState(false)
  const [limit, more] = useState(24)
  const [rank, setRank] = useState<{ ids: string[]; passes: number } | null>(null)
  const [status, setStatus] = useState('')
  const worker = useRef<Worker | null>(null)
  const serial = useRef(0)
  const reader = useRef<HTMLElement>(null)
  useEffect(() => () => worker.current?.terminate(), [])
  const active = byId.get(id)
  const now = Date.now()
  const suggested = suggestReview(history, now)
  const reviews = Object.values(history).filter((x) => x.due <= now).length
  const corpus = useMemo(
    () =>
      notes.map((n) =>
        [n.title, n.id, n.section, n.group, n.summary, ...n.blocks.flat(), ...n.checks.map((q) => q.prompt)]
          .join(' ')
          .toLowerCase(),
      ),
    [],
  )
  const matches = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/)
    return notes.filter(
      (n, i) => (group === 'all' || group === n.group) && tokens.every((t) => corpus[i].includes(t)),
    )
  }, [query, group])
  const results = due
    ? notes.filter((n) => history[n.id]?.due <= now).sort((a, b) => history[a.id].due - history[b.id].due)
    : rank
      ? rank.ids.map((k) => byId.get(k)!).filter(Boolean)
      : matches
  function reset() {
    serial.current++
    setStatus('')
    setRank(null)
    showDue(false)
    more(24)
  }
  function choose(next: string) {
    setId(next)
    const url = new URL(location.href)
    url.searchParams.set('study', next)
    window.history.replaceState(null, '', url)
    requestAnimationFrame(() => {
      reader.current?.focus({ preventScroll: true })
      reader.current?.scrollIntoView({ block: 'start' })
    })
  }
  function suggest() {
    if (!query.trim()) return
    reset()
    setStatus('Ranking related topics…')
    try {
      const starting = !worker.current
      const w = (worker.current ??= new Worker(new URL('./rank.worker.ts', import.meta.url), {
        type: 'module',
      }))
      w.onmessage = ({ data }) => {
        if (data.key === serial.current) {
          setRank(data)
          setStatus('')
        }
      }
      w.onerror = () => {
        w.terminate()
        worker.current = null
        setStatus('Related search unavailable. Showing keyword matches.')
      }
      if (starting) w.postMessage({ items: notes.map(project) })
      w.postMessage({ query, group, key: serial.current })
    } catch {
      setStatus('Related search unavailable. Showing keyword matches.')
    }
  }
  function save(pass: boolean) {
    const updated = record(history, id, pass, Date.now())
    setHistory(updated)
    try {
      localStorage.setItem(historyKey, JSON.stringify(updated))
    } catch {
      temp(true)
    }
  }
  const follow = (target: string) => (
    <button key={target} onClick={() => choose(target)}>
      {byId.get(target)?.title}
    </button>
  )
  if (canonical)
    return (
      <div className="ux-workspace-view">
        <button
          className="bc-btn-primary"
          onClick={() => {
            showCanonical('')
            window.scrollTo(0, 0)
          }}
        >
          Back to study notes
        </button>
        <CanonicalTopicContent key={canonical} topicId={canonical} />
      </div>
    )
  return (
    <div className="ctx">
      <header>
        <small>STUDY LIBRARY · {notes.length} entries</small>
        <h1>Notes & practice</h1>
        <p>
          Explore a concept, rebuild its steps and test a decision. Review dates stay in this browser.
          Practice does not change course grades.
        </p>
        {suggested && (
          <div>
            {suggested.why} {follow(suggested.id)}
          </div>
        )}
      </header>
      <div className="ctx-tools">
        <input
          type="search"
          aria-label="Search study notes"
          placeholder="Search attention, FDE, LoRA…"
          maxLength={140}
          value={query}
          onChange={(e) => {
            reset()
            setQuery(e.target.value)
          }}
        />
        <select
          aria-label="Study collection"
          value={group}
          onChange={(e) => {
            reset()
            setGroup(e.target.value)
          }}
        >
          <option value="all">All collections</option>
          {groups.map((g) => (
            <option key={g} value={g}>
              {g} ({notes.filter((n) => n.group === g).length})
            </option>
          ))}
        </select>
        <button disabled={!query.trim()} onClick={suggest}>
          Find related
        </button>
        <button
          aria-pressed={due}
          onClick={() => {
            reset()
            showDue(!due)
          }}
        >
          Due now ({reviews})
        </button>
        <button
          onClick={() => {
            reset()
            setQuery('')
            setGroup('all')
          }}
        >
          Clear filters
        </button>
      </div>
      <div className="ctx-grid">
        <aside aria-label="Study results">
          <p role="status">
            {status ||
              (due
                ? 'All due reviews'
                : rank
                  ? 'Related suggestions · ' + rank.passes + ' ranking passes'
                  : 'Keyword matches') +
                ' · ' +
                results.length}
          </p>
          {!results.length && <p>{due ? 'No reviews due.' : 'Try fewer words or another collection.'}</p>}
          {results.slice(0, limit).map((n) => (
            <button key={n.id} aria-current={id === n.id ? 'true' : undefined} onClick={() => choose(n.id)}>
              <small>
                {n.group} · {n.section}
              </small>
              {n.title}
            </button>
          ))}
          {limit < results.length && <button onClick={() => more(limit + 24)}>Show more</button>}
        </aside>
        <article ref={reader} tabIndex={-1} aria-label="Study reader">
          {active ? (
            <Reader key={active.id} note={active} open={open} follow={follow} save={save} />
          ) : (
            <p>This entry is unavailable. Choose another topic.</p>
          )}
          {history[id] && (
            <p role="status">
              Last round {history[id].passed ? 'passed' : 'needs practice'} · {history[id].attempts} attempts
              · review {new Date(history[id].due).toLocaleDateString()}
            </p>
          )}
          {active &&
            canonicalTopics(active.link).map((slug) => (
              <button
                key={slug}
                onClick={() => {
                  showCanonical(slug)
                  window.scrollTo(0, 0)
                }}
              >
                Full topic · {slug.replaceAll('-', ' ')}
              </button>
            ))}
          {temporary && <p role="alert">Browser storage unavailable. This session is temporary.</p>}
          {active && (
            <>
              <h3>Continue studying</h3>
              {[...(links.get(id) ?? [])].map(follow)}
            </>
          )}
        </article>
      </div>
    </div>
  )
}
function Reader({
  note: n,
  open,
  follow,
  save,
}: {
  note: Note
  open: (id: string) => void
  follow: (id: string) => React.ReactNode
  save: (pass: boolean) => void
}) {
  const target = byId.get(n.link)!
  const native = target.link === target.id
  return (
    <>
      <small>
        {n.group} · {n.section}
      </small>
      <h2>{n.title}</h2>
      <p>{n.summary}</p>
      {native ? (
        <button className="ctx-primary" onClick={() => open(target.id)}>
          Open lesson · {target.title}
        </button>
      ) : (
        follow(n.link)
      )}
      {n.id.startsWith('hub:') && (
        <p className="ctx-meta">
          Tutorial-Hub study material · Code examples are for reading. Check dependencies and assumptions
          before use.
        </p>
      )}
      {labLinks
        .filter((l) => l.id === n.id)
        .map((l) => (
          <details key={l.file}>
            <summary>Lab connection · {l.title}</summary>
            <p>{l.task}</p>
            <a href={l.url} target="_blank" rel="noreferrer">
              Inspect Tutorial-Hub source
            </a>
          </details>
        ))}
      {sections(n).map(([heading, body], i) => (
        <details key={i}>
          <summary>{heading}</summary>
          {/code|diagram|blueprint|architecture/i.test(heading) ? <pre>{body}</pre> : <p>{body}</p>}
        </details>
      ))}
      {n.steps.length >= 2 && <Sequence note={n} save={save} />}
      {!!n.checks.length && <Recall note={n} save={save} />}
      {n.id.startsWith('incident:') && <Incident note={n} save={save} />}
      {n.steps.length < 2 && !n.checks.length && native && (
        <>
          <p>Apply the related core lesson · {target.title}</p>
          {follow(n.link)}
        </>
      )}
    </>
  )
}

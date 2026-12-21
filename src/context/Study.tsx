import { FdeGuide } from './FdeGuide'
import { fieldPath, practiceText } from './fde'
import { nearby } from './routes'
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
import { Incident } from './Games'
import { InterviewCards, Recall, Sequence } from './Rounds'
import { roundFor, roundNames, rounds, studyURL, type Round } from './gameLinks'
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
  const course = nearby.get(id)
  const courseLinks = new Map<string, string>()
  for (const prerequisite of course?.prerequisites ?? []) courseLinks.set(prerequisite, 'Prerequisite')
  if (course?.previous && !courseLinks.has(course.previous))
    courseLinks.set(course.previous, 'Previous lesson')
  if (course?.next) courseLinks.set(course.next, 'Next lesson')
  const now = Date.now()
  const suggested = suggestReview(history, now)
  const reviews = Object.values(history).filter((x) => x.due <= now).length
  const corpus = useMemo(
    () =>
      notes.map((n) =>
        [
          n.title,
          n.id,
          n.section,
          n.group,
          n.summary,
          practiceText(n.id),
          ...n.blocks.flat(),
          ...n.checks.map((q) => q.prompt),
        ]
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
    url.searchParams.delete('play')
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
        <button
          onClick={() => {
            reset()
            setGroup('FDE')
            setQuery('')
            choose(fieldPath[0].id)
          }}
        >
          Start FDE pathway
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
            <Reader choose={choose} key={active.id} note={active} open={open} save={save} />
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
            canonicalTopics(byId.get(active.link)!.link).map((slug) => (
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
              {[...courseLinks].map(([key, label]) => (
                <button key={key} onClick={() => choose(key)}>
                  {label} · {byId.get(key)?.title}
                </button>
              ))}
              {[...(links.get(id) ?? [])].filter((key) => !courseLinks.has(key)).map(follow)}
            </>
          )}
        </article>
      </div>
    </div>
  )
}
function Reader({
  choose,
  note: n,
  open,
  save,
}: {
  note: Note
  choose: (id: string) => void
  open: (id: string) => void
  save: (pass: boolean) => void
}) {
  const target = byId.get(n.link)!
  const modes = rounds(n)
  function jump(mode?: Round) {
    const url = new URL(location.href)
    url.searchParams.set('study', n.id)
    if (mode) url.searchParams.set('play', mode)
    else url.searchParams.delete('play')
    window.history.replaceState(null, '', url)
    const el = document.getElementById(mode ? 'play-' + mode : 'note-heading')
    el?.focus({ preventScroll: true })
    el?.scrollIntoView({ block: 'start' })
  }
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('play')
    if (requested) {
      const frame = requestAnimationFrame(() => jump(roundFor(n, requested)))
      return () => cancelAnimationFrame(frame)
    }
  }, [n.id])

  const lesson = byId.get(target.link)!
  return (
    <>
      <small>
        {n.group} · {n.section}
      </small>
      <h2 tabIndex={-1} id="note-heading">
        {n.title}
      </h2>
      <nav aria-label="Topic games">
        {modes.map((m) => (
          <a
            key={m}
            href={studyURL(n.id, m)}
            onClick={(event) => {
              if (!event.ctrlKey && !event.metaKey && !event.shiftKey) {
                event.preventDefault()
                jump(m)
              }
            }}
          >
            {roundNames[m]}
          </a>
        ))}
      </nav>
      <p>{n.summary}</p>
      {n.group === 'FDE' && <FdeGuide id={n.id} choose={choose} />}
      <button className="ctx-primary" onClick={() => open(lesson.id)}>
        Open lesson · {lesson.title}
      </button>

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
      {modes.map((m) => (
        <div key={m} className="ctx-play" id={'play-' + m} tabIndex={-1}>
          {m === 'interview' ? (
            <InterviewCards note={n} />
          ) : m === 'sequence' ? (
            <Sequence note={n} save={save} />
          ) : m === 'decision' ? (
            <Recall note={n} save={save} />
          ) : (
            <Incident note={n} save={save} />
          )}
          <button type="button" onClick={() => jump()}>
            Back to topic
          </button>
        </div>
      ))}
    </>
  )
}

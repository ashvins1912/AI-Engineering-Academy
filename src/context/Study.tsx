import { LessonConfig } from '../components/LessonConfig'
import { CompanyLab } from './company/CompanyLab'
import { Probe } from './Probe'
import { GuidedPuzzle } from './GuidedPuzzle'
import type { Evidence } from './intelligence/skillPractice'
import { comparisonFor } from './comparison'
import { Analogy } from '../components/ReasoningPractice'
import { reasoningFor } from '../data/lessonReasoning'
import { topicSubject } from './topicSubject'
import { type SubjectKey } from './subjects'
import { TopicBrowser } from './TopicBrowser'
import { requestedSubject } from './pathway'
import { SubjectSwitch } from '../components/SubjectDirectory'
import type { Resource } from './subjects'
import { FdeGuide } from './FdeGuide'
import { fieldPath, practiceText } from './fde'
import { items, orderedNotes as notes, plan, prerequisites, bookmark, resume, explanations } from './pathway'
import { PathBar } from './PathBar'
import { useState, useMemo, useRef, useEffect } from 'react'
import { labLinks } from './labs'
import {
  canonicalTopics,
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
import { InlineCodeText } from '../components/shared/InlineCodeText'

export default function Study({
  initial,
  open,
  openResource,
}: {
  openResource: (r: Resource) => void
  initial: string
  open: (id: string) => void
}) {
  const [canonical, showCanonical] = useState('')
  const [id, setId] = useState(() => resume(initial))
  const [browsing, browse] = useState<SubjectKey | undefined>(() => requestedSubject(initial)?.key)
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState(byId.get(id)?.group === 'FDE' ? 'FDE' : 'all')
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
  const path = active && plan.guide(id, history, now)
  const next = path?.track[path.position + 1]
  useEffect(() => {
    if (!active) return
    const url = new URL(location.href)
    if (browsing) {
      url.searchParams.set('study', 'subject:' + browsing)
      url.searchParams.delete('play')
      window.history.replaceState(null, '', url)
      return
    }
    if (url.searchParams.get('study') !== id) {
      url.searchParams.set('study', id)
      window.history.replaceState(null, '', url)
    }
    try {
      localStorage.setItem('academy.reading.last', id)
      localStorage.setItem('academy.reading.' + active.group, id)
    } catch {
      temp(true)
    }
  }, [active, id, browsing])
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
          comparisonFor(n).example,
          comparisonFor(n).limit,
          ...Object.values(explanations.get(n.id)!).flatMap((v) =>
            typeof v === 'string' ? v : Object.values(v),
          ),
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
    browse(undefined)
    if (next !== id && (query || due)) {
      reset()
      setQuery('')
    }
    if (group !== 'all' && byId.get(next)?.group !== group) setGroup(byId.get(next)?.group ?? 'all')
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
      if (starting) w.postMessage({ items, prerequisites })
      w.postMessage({ query, group, key: serial.current })
    } catch {
      setStatus('Related search unavailable. Showing keyword matches.')
    }
  }
  function save(pass: boolean, puzzle?: Evidence, mode?: 'probe' | 'company') {
    const updated = record(history, id, pass, Date.now(), puzzle, mode === 'probe')
    if (mode === 'company') updated[id].lastCompany = true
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
  if (browsing)
    return (
      <TopicBrowser
        key={browsing}
        history={history}
        subject={browsing}
        browse={browse}
        choose={choose}
        close={() => browse(undefined)}
      />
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
        <SubjectSwitch
          topic={active && topicSubject(active)}
          browse={(key) => {
            reset()
            setQuery('')
            browse(key)
          }}
          current={active?.group ?? ''}
          open={(resource) => {
            if (resource.kind !== 'study') return openResource(resource)
            reset()
            setQuery('')
            choose(bookmark(resource.id))
            setGroup(resource.id)
          }}
        />
        {(active?.group === 'FDE' ||
          active?.group === 'Field game' ||
          active?.link.startsWith('hub:fde-')) && (
          <div className="path-picker">
            {id !== fieldPath[0].id && (
              <button
                className="ctx-primary"
                onClick={() => {
                  reset()
                  setQuery('')
                  choose(fieldPath[0].id)
                  setGroup('FDE')
                }}
              >
                Start FDE pathway
              </button>
            )}
            {active?.group !== 'FDE' && bookmark('FDE') !== fieldPath[0].id && (
              <button
                onClick={() => {
                  reset()
                  setQuery('')
                  choose(bookmark('FDE'))
                  setGroup('FDE')
                }}
              >
                Resume FDE
              </button>
            )}
          </div>
        )}
      </header>
      <div className={'ctx-tools' + (query || due ? ' searching' : '')}>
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
          aria-label="Search within collection"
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
      <div className={query || due ? 'ctx-grid' : 'ctx-grid reading'}>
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
          {active && path && <PathBar id={id} path={path} history={history} choose={choose} />}
          {active ? (
            <Reader
              evidence={history[id]?.puzzle}
              choose={choose}
              key={active.id}
              note={active}
              open={open}
              save={save}
            />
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
              {next && (
                <button className="ctx-primary" onClick={() => choose(next)}>
                  Continue · {byId.get(next)!.title}
                </button>
              )}
              <h4>Related lessons and games</h4>
              {[...(links.get(id) ?? [])]
                .filter((key) => key !== next && !path?.prerequisites.includes(key))
                .map(follow)}
            </>
          )}
        </article>
      </div>
    </div>
  )
}
function Reader({
  evidence,
  choose,
  note: n,
  open,
  save,
}: {
  note: Note
  choose: (id: string) => void
  open: (id: string) => void
  evidence?: Evidence
  save: (pass: boolean, puzzle?: Evidence, mode?: 'probe' | 'company') => void
}) {
  const target = byId.get(n.link)!
  const modes = rounds(n)
  const depth = explanations.get(n.id)!
  const reasoning = reasoningFor(n.id)
  const comparison = comparisonFor(n)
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
      <section aria-label="Concept walkthrough" className="topic-depth">
        <h3>What it is</h3>
        {depth.source && <small>Preparation from {depth.source}</small>}
        <p><InlineCodeText text={depth.idea} /></p>
        {n.group === 'Patterns' && (
          <details>
            <summary>Formal definition</summary>
            <p><InlineCodeText text={n.summary} /></p>
          </details>
        )}
        {depth.foundation && (
          <details>
            <summary>Phase foundation · {depth.foundation.title}</summary>
            <p><InlineCodeText text={depth.foundation.goal} /></p>
            <p><InlineCodeText text={depth.foundation.body} /></p>
          </details>
        )}
        <details>
          <summary>Why it matters</summary>
          <p><InlineCodeText text={depth.why} /></p>
        </details>
        <details>
          <summary>How the parts work together</summary>
          {reasoning?.exercise ? (
            <ol>
              {n.steps.map((step) => (
                <li key={step}><InlineCodeText text={step} /></li>
              ))}
            </ol>
          ) : (
            <p><InlineCodeText text={depth.trace} /></p>
          )}
        </details>
        <details>
          <summary>When to use it</summary>
          <p><InlineCodeText text={depth.when} /></p>
          {depth.foundation && (
            <>
              <strong>Decision to practise</strong>
              <p><InlineCodeText text={n.checks[0].prompt} /></p>
            </>
          )}
          {depth.boundary && !reasoning && (
            <>
              <strong>Limits and trade-offs</strong>
              <p><InlineCodeText text={depth.boundary} /></p>
            </>
          )}
        </details>
        {n.group !== 'FDE' && (
          <details>
            <summary>What to check</summary>
            <p><InlineCodeText text={depth.verify} /></p>
          </details>
        )}
        {reasoning ? (
          <Analogy id={n.id} />
        ) : (
          <details className="reasoning-map">
            <summary>
              {n.group === 'Field game' ? 'Example from the linked FDE lesson' : 'Everyday example'}
            </summary>
            <p><InlineCodeText text={comparison.example} /></p>
            <strong>{comparison.label}</strong>
            <p><InlineCodeText text={comparison.limit} /></p>
          </details>
        )}
        {!reasoning &&
          n.group !== 'Patterns' &&
          ![depth.idea, depth.trace, depth.why, depth.when, depth.verify].includes(n.summary) && (
            <details>
              <summary>
                {depth.foundation || ['Core', 'Agentic coding'].includes(n.group)
                  ? 'Everyday example'
                  : 'Topic overview'}
              </summary>
              <p><InlineCodeText text={n.summary} /></p>
            </details>
          )}
      </section>
      {n.id.startsWith('stage-') && <LessonConfig reader key={n.id} lessonId={n.id}/>}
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
            <p><InlineCodeText text={l.task} /></p>
            <a href={l.url} target="_blank" rel="noreferrer">
              Inspect Tutorial-Hub source
            </a>
          </details>
        ))}
      {sections(n).length > 0 && (
        <details className="topic-reference">
          <summary>Technical reference · {sections(n).length} sections</summary>
          {sections(n).map(([heading, body], i) => (
            <details key={i}>
              <summary>{heading}</summary>
              {/code|diagram|blueprint|architecture/i.test(heading) ? <pre>{body}</pre> : <p><InlineCodeText text={body} /></p>}
            </details>
          ))}
        </details>
      )}
      {modes.map((m) => (
        <div key={m} className="ctx-play" id={'play-' + m} tabIndex={-1}>
          {m === 'company' ? (
            <CompanyLab save={(pass) => save(pass, undefined, 'company')} />
          ) : m === 'probe' ? (
            <Probe note={n} save={(pass) => save(pass, undefined, 'probe')} />
          ) : m === 'puzzle' ? (
            <GuidedPuzzle note={n} evidence={evidence} save={save} />
          ) : m === 'interview' ? (
            <InterviewCards note={n} />
          ) : m === 'sequence' ? (
            <Sequence note={n} save={save} />
          ) : m === 'decision' ? (
            <Recall note={n} save={save} />
          ) : (
            <Incident note={n} save={save} />
          )}
          <button type="button" onClick={() => jump()}>
            {m === 'puzzle' ? 'Return to lesson heading' : 'Back to topic'}
          </button>
        </div>
      ))}
    </>
  )
}

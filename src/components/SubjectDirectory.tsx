import { useEffect, useState } from 'react'
import { subjects, resources, subjectFor, type Resource, type SubjectKey } from '../context/subjects'
import './subjectDirectory.css'

type Open = (r: Resource) => void
export function SubjectDirectory({
  open,
  browse,
  openStudy,
}: {
  openStudy: (id: string) => void
  open: Open
  browse: (key: SubjectKey) => void
}) {
  const [filter, setFilter] = useState('')
  const [index, setIndex] = useState<{ title: string; id: string; group: string }[]>([])
  const [unavailable, failed] = useState(false)
  const searching = Boolean(filter.trim())
  useEffect(() => {
    if (!searching || index.length) return
    let live = true
    import('../context/pathway')
      .then(({ orderedNotes }) => {
        if (live) setIndex(orderedNotes)
      })
      .catch(() => {
        if (live) failed(true)
      })
    return () => {
      live = false
    }
  }, [searching, index.length])
  const tokens = filter.toLowerCase().trim().split(/\s+/)
  const topics = searching
    ? index.filter((n) => tokens.every((word) => (n.title + ' ' + n.id).toLowerCase().includes(word)))
    : []
  const matches = subjects
    .map((s) => ({
      ...s,
      resources: s.resources.filter((r) =>
        tokens.every((word) => [s.name, s.description, r.label, r.id].join(' ').toLowerCase().includes(word)),
      ),
    }))
    .filter((s) => s.resources.length)
  return (
    <section className="subject-directory" aria-label="Browse subjects">
      <div className="subject-heading">
        <div>
          <h2>Browse by subject</h2>
          <p>Find lessons, games and labs together.</p>
        </div>
        <input
          type="search"
          aria-label="Filter subjects and resources"
          placeholder="Try RAG, Java or FDE"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>
      {searching && !!topics.length && (
        <section className="subject-hits" aria-label="Matching study topics">
          <h3>{topics.length} matching topics</h3>
          <div>
            {topics.map((n) => (
              <button key={n.id} onClick={() => openStudy(n.id)}>
                {n.title}
                <small>{n.group}</small>
              </button>
            ))}
          </div>
        </section>
      )}
      {searching && !index.length && (
        <p role="status">
          {unavailable
            ? 'Topic search is unavailable. Browse the resources below.'
            : 'Loading lesson titles…'}
        </p>
      )}
      {!matches.length && !topics.length && (index.length > 0 || unavailable) && (
        <p role="status">
          No resources match. <button onClick={() => setFilter('')}>Show all subjects</button>
        </p>
      )}
      <div className="subject-cards">
        {matches.map((s) => (
          <section key={s.name}>
            <h3>{s.name}</h3>
            <p>{s.description}</p>
            <button
              className="subject-browse"
              aria-label={'Browse topics in ' + s.name}
              onClick={() => browse(s.key)}
            >
              Browse topics<span aria-hidden="true">→</span>
            </button>
            {s.resources.map((r) => (
              <button key={r.id} aria-label={r.accessible} onClick={() => open(r)}>
                {r.label}
                <span aria-hidden="true">→</span>
              </button>
            ))}
          </section>
        ))}
      </div>
    </section>
  )
}

export function SubjectSwitch({
  current,
  open,
  topic,
  browse,
}: {
  current: string
  open: Open
  topic?: SubjectKey
  browse: (key: SubjectKey) => void
}) {
  const subject = topic ? subjects.find((s) => s.key === topic) : subjectFor(current)
  return (
    <nav className="subject-switch" aria-label="Subject resources">
      <label>
        {subject?.name ?? 'Subject & resource'}
        <select
          aria-label="Learning collection"
          value={current}
          onChange={(e) => {
            const r = resources.find((r) => r.id === e.target.value)
            if (r) open(r)
          }}
        >
          {!subject && (
            <option value="" disabled>
              Choose a subject
            </option>
          )}
          {subjects.map((s) => (
            <optgroup label={s.name} key={s.name}>
              {s.resources.map((r) => (
                <option value={r.id} key={r.id}>
                  {r.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      {subject && (
        <details key={current}>
          <summary>Related resources</summary>
          <div className="subject-links">
            <button onClick={() => browse(subject.key)}>Browse all topics in this subject</button>
            {subject.resources
              .filter((r) => r.id !== current)
              .map((r) => (
                <button key={r.id} onClick={() => open(r)}>
                  {r.label}
                </button>
              ))}
          </div>
        </details>
      )}
    </nav>
  )
}

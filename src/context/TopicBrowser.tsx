import { useState } from 'react'
import { subjectTopics } from './pathway'
import { subjects, type SubjectKey } from './subjects'
import { groups, type History } from './catalog'

export function TopicBrowser({
  subject,
  browse,
  choose,
  close,
  history,
}: {
  subject: SubjectKey
  browse: (key: SubjectKey) => void
  choose: (id: string) => void
  close: () => void
  history: History
}) {
  const [search, setSearch] = useState('')
  const [retry, onlyRetry] = useState(false)
  const words = search.toLowerCase().trim().split(/\s+/)
  const matches = subjectTopics
    .get(subject)!
    .filter(
      (n) =>
        (!retry || history[n.id]?.puzzle?.scores.some((s) => !s.pass)) &&
        words.every((w) => [n.title, n.section, n.id, n.group].join(' ').toLowerCase().includes(w)),
    )
  return (
    <section className="ctx topic-browse" aria-label="Topics in this subject">
      <div>
        <h1>Browse topics</h1>
        <button onClick={close}>Return to study</button>
      </div>
      <select
        aria-label="Subject"
        value={subject}
        onChange={(event) => browse(event.target.value as SubjectKey)}
      >
        {subjects.map((s) => (
          <option key={s.key} value={s.key}>
            {s.name}
          </option>
        ))}
      </select>
      <input
        type="search"
        aria-label="Search within subject"
        value={search}
        placeholder="Filter topic titles"
        onChange={(e) => setSearch(e.target.value)}
      />
      <button aria-pressed={retry} onClick={() => onlyRetry(!retry)}>
        Missed puzzles only
      </button>
      <p role="status">{matches.length} topics · Choose a topic to open its lesson and practice.</p>
      {groups.map((name) => {
        const list = matches.filter((n) => n.group === name)
        return (
          list.length > 0 && (
            <details key={name + search} open={!!search.trim() || matches.length <= 20}>
              <summary>
                {name} ({list.length})
              </summary>
              {list.map((n) => (
                <button key={n.id} onClick={() => choose(n.id)}>
                  {n.title}
                  {history[n.id]?.puzzle && (
                    <small>
                      Latest puzzle · {history[n.id].puzzle!.scores.filter((s) => s.pass).length}/3
                    </small>
                  )}
                </button>
              ))}
            </details>
          )
        )
      })}
    </section>
  )
}

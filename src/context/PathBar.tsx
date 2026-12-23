import { byId, type History } from './catalog'
import type { plan } from './pathway'
import { rounds, studyURL } from './gameLinks'
export function PathBar({
  id,
  path,
  history,
  choose,
}: {
  id: string
  path: ReturnType<typeof plan.guide>
  history: History
  choose: (id: string) => void
}) {
  const { track, position, passed, prerequisites, suggestion, reason } = path
  const topic = byId.get(id)!
  const mode =
    history[id]?.lastCompany && rounds(topic).includes('company')
      ? 'company'
      : history[id]?.lastProbe && rounds(topic).includes('probe')
        ? 'probe'
        : history[id]?.lastPuzzle
          ? 'puzzle'
          : rounds(topic)[0]
  return (
    <section className="path-bar" aria-label="Learning path">
      <div className="path-head">
        <strong>
          {topic.group} · {position + 1} of {track.length}
        </strong>
        <small>
          {mode === 'interview'
            ? 'Ungraded recall'
            : passed + ' ' + (passed === 1 ? 'topic' : 'topics') + ' with a passing round'}
        </small>
      </div>
      <progress
        aria-label={mode === 'interview' ? 'Reading position' : 'Topics with a passing round'}
        max={track.length}
        value={mode === 'interview' ? position + 1 : passed}
      />
      <div className="path-controls">
        <button disabled={!position} onClick={() => choose(track[position - 1])}>
          Previous
        </button>
        <select aria-label="Jump to topic" value={id} onChange={(e) => choose(e.target.value)}>
          {track.map((key, i) => (
            <option key={key} value={key}>
              {history[key]?.passed ? '✓ ' : ''}
              {i + 1}. {byId.get(key)!.title}
            </option>
          ))}
        </select>
        <button
          className="ctx-primary"
          disabled={position === track.length - 1}
          onClick={() => choose(track[position + 1])}
        >
          Next
        </button>
      </div>
      {prerequisites.length > 0 && topic.group !== 'FDE' && (
        <details>
          <summary>Prerequisites ({prerequisites.length})</summary>
          {prerequisites.map((key) => (
            <button key={key} onClick={() => choose(key)}>
              {byId.get(key)!.title}
            </button>
          ))}
        </details>
      )}
      <div className="path-tip">
        <strong>{reason}</strong>
        {suggestion === id ? (
          <a
            href={studyURL(id, mode)}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey) return
              event.preventDefault()
              const url = new URL(location.href)
              url.searchParams.set('study', id)
              url.searchParams.set('play', mode)
              window.history.replaceState(null, '', url)
              const target = document.getElementById('play-' + mode)
              target?.focus({ preventScroll: true })
              target?.scrollIntoView()
            }}
          >
            Open practice
          </a>
        ) : (
          suggestion && <button onClick={() => choose(suggestion)}>{byId.get(suggestion)!.title}</button>
        )}
      </div>
    </section>
  )
}

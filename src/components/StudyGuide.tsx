import LiveRanking from './LiveRanking'
import PatternLab from './PatternLab'
import SupportExperiment from './SupportExperiment'
import LessonCase from './LessonCase'
import { useState } from 'react'
import terms from '../data/studyTerms.json'
import links from '../data/studyLinks.json'

type Entry = typeof terms.model
const dictionary: Record<string, Entry> = terms
const associations: Record<string, string> = links
const entries = Object.entries(terms).sort(([, a], [, b]) => a.term.localeCompare(b.term))
const normalize = (text: string) => text.toLowerCase().replace(/[-_/]/g, ' ').trim()

// Core lessons use stage-qualified IDs. The other courses link to a shared prerequisite.
function patternKey(id: string) {
  return id.startsWith('stage-') ? id.split(':')[1] : associations[id]
}

export function conceptFor(id: string) {
  return dictionary[patternKey(id)]
}

function Example({ entry }: { entry: Entry }) {
  return <>
    <p>{entry.english}</p>
    <p lang="hi-Latn"><strong>Khud try karo · </strong>{entry.hinglish}</p>
    <details>
      <summary>Check your answer</summary>
      <p>{entry.answer}</p>
    </details>
  </>
}

export default function StudyGuide({ lessonId }: { lessonId?: string }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const concept = lessonId && conceptFor(lessonId)
  const words = normalize(query).split(/\s+/)
  const results = open ? entries.filter(([id, entry]) => {
    const content = normalize([id, entry.term, entry.english, entry.hinglish].join(' '))
    return words.every(word => content.includes(word))
  }) : []

  return <section className="study-guide" aria-label="Simple English and Hinglish">
    {concept && <>
      <small>Simple English · Hinglish practice</small>
      <h3>{concept.term}</h3>
      <Example entry={concept} />
      <LessonCase key={lessonId} lessonId={lessonId} />
      <PatternLab key={lessonId + "-lab"} topic={patternKey(lessonId)} shared={!lessonId.startsWith("stage-")} />
      <SupportExperiment key={lessonId} lessonId={lessonId} />
      <LiveRanking key={lessonId + "-ranking"} id={lessonId}/>
    </>}
    <details onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>Search {entries.length} AI concepts</summary>
      <label>Term or everyday example
        <input type="search" placeholder="QKV, LoRA, paise, chai…" value={query}
          onChange={event => setQuery(event.target.value)} />
      </label>
      <p role="status">{results.length ? results.length + ' matches' : 'Try a shorter word or acronym.'}</p>
      <div className="study-results">
        {results.map(([id, entry]) => <details key={id}>
          <summary>{entry.term}</summary>
          <Example entry={entry} />
        </details>)}
      </div>
    </details>
  </section>
}

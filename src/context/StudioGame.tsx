import { useState } from 'react'
import { Recall, Sequence } from './Rounds'
import type { Check } from './catalog'
import './studioGame.css'

export { match, studioRound } from './studioChecks'
export function StudioGame({ round }: { round: { steps: string[] } | { checks: Check[] } }) {
  const [played, play] = useState(false)
  const [result, score] = useState<boolean>()
  return (
    <div className="studio-game">
      <button type="button" className="bc-btn-secondary" aria-expanded={played} onClick={() => play(!played)}>
        {played ? 'Return to content' : 'Play topic game'}
      </button>
      {played &&
        ('steps' in round ? <Sequence note={round} save={score} /> : <Recall note={round} save={score} />)}
      {played && result !== undefined && (
        <p role="status">Last round · {result ? 'passed' : 'try again'} · Practice only</p>
      )}
    </div>
  )
}

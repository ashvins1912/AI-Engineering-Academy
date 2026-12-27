import { useState } from 'react'
import { focusBlueprint, focusSteps } from '../data/stage5Focus'

export function FocusTable({id}:{id:string}) {
  return <div className="atlas-table-wrap" style={{overflowX:'auto'}}>
    <table className="atlas-compare-table">
      <thead><tr><th>Method</th><th>Use case</th><th>Preserve or check</th><th>Failure mode</th></tr></thead>
      <tbody>{focusSteps(id)?.map(([name,,example,check,risk])=>
        <tr key={name}><th scope="row">{name}</th><td>{example}</td><td>{check}</td><td>{risk}</td></tr>)}</tbody>
    </table>
  </div>
}

export function FocusTheory({id}:{id:string}) {
  return <section id="tsg-section-1" className="tsg-panel">
    <h2>{focusBlueprint(id)?.anchor.title}</h2>
    {focusSteps(id)?.map(([name,definition])=><p key={name}><strong>{name} </strong>{definition}</p>)}
    <a href="#atlas-compare">Compare use cases and failure modes</a>
  </section>
}

export function FocusControls({id}:{id:string}) {
  const [size,resize] = useState(8)
  const [overlap,repeat] = useState(2)
  const [metric,choose] = useState('dot')
  const [normalize,toggle] = useState(false)
  if (id.endsWith('chunking')) {
    const words = 'Students can claim a refund within thirty days except for courses that have already started'.split(' ')
    const spans = []
    for(let i=0;i<words.length;i+=size-overlap) {
      const end = Math.min(i+size,words.length)
      spans.push(<li key={i}><code>[{i}, {end})</code> {words.slice(i,end).join(' ')}</li>)
      if(end===words.length) break
    }
    return <section className="tsg-sim-box"><h3>Does the exception fit?</h3>
      <label>Window · {size} words <input type="range" min="4" max="15" value={size}
        onChange={e=>{resize(+e.target.value);repeat(Math.min(overlap,+e.target.value-1))}}/></label>
      <label>Overlap · {overlap} words <input type="range" min="0" max={size-1} value={overlap} onChange={e=>repeat(+e.target.value)}/></label>
      <p>Stride = {size-overlap} words. Find a span that includes both “thirty days” and “already started”.</p>
      <ol aria-live="polite">{spans}</ol></section>
  }
  const b = metric === 'cosine' || normalize ? [.6,.8] : [3,4]
  const distance = metric === 'L2'
  const aScore = distance ? 0 : 1
  const bScore = distance ? Math.hypot(1-b[0],b[1]) : b[0]
  return <section className="tsg-sim-box"><h3>When does the ranking flip?</h3>
    <label>Metric <select value={metric} onChange={e=>choose(e.target.value)}>{['dot','cosine','L2'].map(m=><option key={m}>{m}</option>)}</select></label>
    <label><input type="checkbox" checked={normalize} onChange={e=>toggle(e.target.checked)}/> Normalize before indexing</label>
    <p>Query [1,0] · A [1,0] · B [3,4]. Cosine always divides by both lengths.</p>
    <p aria-live="polite">A = {aScore} · B = {bScore.toFixed(3)} · {distance?'Lower distance':'Higher score'} wins. First result {(distance ? aScore < bScore : aScore > bScore) ? 'A' : 'B'}.</p>
  </section>
}

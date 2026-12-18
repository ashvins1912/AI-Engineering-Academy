import {useState} from 'react'
import {fields,rank,documents} from '../data/lessonRanker'
import model from '../data/rankerWeights.json'

const uniform=fields.map(()=>1)
type Props={id?:string; example?:string}

function Experiment({id,example}:Props){
  const original=documents.find(d=>d.id===id)
  const initial=original?.question??example??'How do I calculate recall and precision?'
  const [draft,setDraft]=useState(initial)
  const [text,setText]=useState(initial)
  const [hideTitle,toggle]=useState(false)
  const [active,choose]=useState(0)
  const results=[uniform,model.weights].map(w=>rank(text,w.map((v,i)=>hideTitle&&i===0?0:v)))
  const selected=results[active]
  const first=selected[0]
  const position=original?selected.findIndex(r=>r.doc.id===id)+1:0
  return <>
    <p>Type a question in English or Hinglish. Your browser scores {documents.length} lessons using a trained linear model and an equal-weight comparison. No query leaves this panel.</p>
    <form onSubmit={e=>{e.preventDefault();setText(draft.trim())}}>
      <label>Question to rank
        <textarea maxLength={400} rows={3} value={draft} onChange={e=>setDraft(e.target.value)}/>
      </label>
      <button disabled={!draft.trim()}>Run both rankers</button>
      <button type="button" onClick={()=>{setDraft(initial);setText(initial);toggle(false);choose(0)}}>Reset experiment</button>
    </form>
    <p>Scored question · {text}</p>
    <label><input type="checkbox" checked={hideTitle} onChange={e=>toggle(e.target.checked)}/> Ignore title matches in both scores</label>
    <div className="lr-pair">{results.map((rows,i)=>
      <button type="button" key={i} aria-pressed={active===i} onClick={()=>choose(i)}>
        <b>{i?'Trained model':'Equal weights'}</b>
        {rows[0]?.doc.title??'No match'}
      </button>)}</div>
    <div role="status">{first?<>{selected.length} matches · {active?'Trained model':'Equal weights'}
      {original&&text===initial&&<> · Original lesson {position?'rank '+position:'missing from candidates'}</>}</>:
      'No matching terms. Try a technical word such as attention or embeddings.'}</div>
    {first&&<>
      <ol>{selected.slice(0,3).map(r=><li key={r.doc.id}>
        <strong>{r.doc.title}</strong> · {r.score.toFixed(3)}<br/>
        <small>{r.doc.id} · matched {r.hits.join(', ')}</small>
        <p>{r.doc.practice}</p>
      </li>)}</ol>
      <h4>Why did the first result win?</h4>
      <p>Rare words count more. Each row shows match strength × weight. Inka sum ranking score hai. It is not a probability.</p>
      {fields.map((label,i)=><div className="lr-row" key={label}>
        <span>{label}</span>
        <span>{first.x[i].toFixed(3)} × {(hideTitle&&i===0?0:active?model.weights[i]:1).toFixed(3)} = {first.contributions[i].toFixed(3)}</span>
        <meter min={0} max={first.score} value={first.contributions[i]} aria-label={label+' contribution'}/>
      </div>)}
      <p>Total before display rounding · {first.score.toFixed(3)}. Remove a keyword or ignore the title and predict the new winner.</p>
    </>}
    <details><summary>Training results and limits</summary>
      <p>{model.groups} of {model.train} training questions retrieved their original lesson. Only these supplied gradients. Loss fell from {model.initial.toFixed(3)} to {model.final.toFixed(3)}.</p>
      <p>On {model.test} separate development questions the original lesson appeared in the top three {model.baseline.top3} times with equal weights and {model.trained.top3} times with learned weights. We show equal weights first because they worked better on this set. The title switch is a local experiment and does not change these saved measurements.</p>
      <p>These questions come from the Academy. Some topics overlap. A relevant alternative can count as a miss. A question with no shared words can miss completely. This is live lesson ranking, not the execution of the system described by each lesson.</p>
    </details>
  </>
}

export default function LiveRanking(props:Props){
  const [open,setOpen]=useState(false)
  return <details className="live-ranking" onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary>Live model · rank lessons and inspect weights</summary>
    {open&&<Experiment key={props.id??props.example} {...props}/>}
  </details>
}

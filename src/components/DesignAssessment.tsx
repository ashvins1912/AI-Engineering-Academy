import {useState} from 'react'
import {assignment, grade, evidence} from '../data/designAssessment'
import {designs} from '../data/designFlow'

export default function DesignAssessment({index}:{index:number}) {
  const [seed,setSeed]=useState(()=>Math.floor(Math.random()*100000))
  const [values,setValues]=useState(['',''])
  const [reason,explain]=useState('')
  const [test,verify]=useState('')
  const [submitted,submit]=useState(false)
  const task=assignment(index,seed)
  const checks=grade(task,values)
  const ready=values.every(v=>/^\d+$/.test(v.trim())) && !!reason.trim() && !!test.trim()
  return <article className="design-assessment">
    <h3>Independent design challenge</h3>
    <p lang="hi-Latn">{task.load} requests/s par har component ko {task.budget}% utilization ke andar rakho.
    Same component do baar aata hai toh uska service time jodo. Parallel group ka time diagram mein already combined hai.</p>
    <p>Use the normal path. Assume the same replica count for every component and one job per replica. Ignore network and queue delays.</p>
    <details><summary>View timing sheet</summary><ol>
      {designs[index].nodes.map((n,i)=><li key={i}>{n.key} · {n.ms} ms · {n.out}</li>)}
    </ol></details>
    {['Serial service time in ms','Minimum copies per component'].map((label,i)=>
      <label key={label}>{label}<input inputMode="numeric" maxLength={8} disabled={submitted} value={values[i]}
        onChange={e=>setValues(values.map((v,j)=>j===i?e.target.value:v))}/></label>)}
    <label>Where will the queue grow first, and why?<textarea rows={2} maxLength={2000} disabled={submitted} value={reason} onChange={e=>explain(e.target.value)}/></label>
    <label>Write a failure test with the expected result<textarea rows={2} maxLength={2000} disabled={submitted} value={test} onChange={e=>verify(e.target.value)}/></label>
    <p>Use fictional inputs. Answers stay on this page unless you download them.</p>
    {!submitted ? <button type="button" disabled={!ready} onClick={()=>submit(true)}>Check calculations</button> :
    <>
      <p role="status">{checks.filter(Boolean).length}/2 numerical checks passed. Written reasoning and test require independent review.</p>
      <p>{checks[0]?'Correct sum':'Recheck the sum'} · {task.baseline} ms. {task.slow} takes {task.ms} ms per request.
        Required copies = ceil({task.load} × {task.ms} / (1000 × {task.budget/100})) = {task.copies}. {checks[1]?'Capacity matches.':'Round up only after accounting for headroom.'}</p>
      <a download={'design-review-'+(index+1)+'.json'} href={'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(evidence(task,values,reason,test),null,2))}>Download evidence for a reviewer</a>
      <p>Reviewer · Change one input, verify the candidate’s trace, and ask them to demonstrate the test and justify the trade-off.</p>
      <button type="button" onClick={()=>{setSeed(seed+17);setValues(['','']);submit(false);explain('');verify('')}}>New challenge</button>
    </>}
  </article>
}

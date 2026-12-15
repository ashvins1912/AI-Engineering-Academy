import { useState } from 'react'
import { labs, simulate, type Result } from '../data/fromScratchLabs'
import './AgenticCodingPlayground.css'
export default function FromScratchPhaseLab({ phase }: {phase:number}) {
 const lab=labs[phase]
 const [n,setN]=useState(lab.initial)
 const [fault,setFault]=useState(false)
 const [prediction,setPrediction]=useState('')
 const [run,setRun]=useState<Result|null>(null)
 const [step,setStep]=useState(0)
 const [reveal,setReveal]=useState(false)
 const clear=()=>{setRun(null);setStep(0);setReveal(false)}
 return <section className="dsde-card ac-playground" aria-label="Phase virtual playground">
 <h3>Phase playground: {lab.title}</h3><p>{lab.explanation}</p>
 <p>Original deterministic teaching fixture for this phase, not an implementation of every source lesson.</p>
 <label>{lab.input}: {n}<input type="range" min={lab.min} max={lab.max} step={1} value={n} onChange={e=>{setN(Number(e.target.value));clear()}}/></label>
 <label><input type="checkbox" checked={fault} onChange={e=>{setFault(e.target.checked);clear()}}/>Inject failure: {lab.fault}</label>
 <label>Predict the output<textarea rows={2} value={prediction} onChange={e=>setPrediction(e.target.value)} /></label>
 <div className="ac-controls"><button type="button" className="bc-btn-primary" onClick={()=>{setRun(simulate(phase,n,fault));setStep(0);setReveal(false)}}>Run fixture</button>
 <button type="button" className="bc-btn-secondary" onClick={()=>{setN(lab.initial);setFault(false);setPrediction('');clear()}}>Reset</button></div>
 {run&&<><ol className="ac-flow">{run.steps.map((s,i)=><li key={i}><button type="button" className={'ac-node '+(step===i?'ac-active':'')} aria-current={step===i?'step':undefined} onClick={()=>setStep(i)}>{s.label}</button></li>)}</ol>
 <p role="status">Step {step+1}/{run.steps.length}: {run.steps[step].label} — {run.steps[step].value}</p>
 <div className="ac-controls"><button type="button" disabled={step===0} onClick={()=>setStep(s=>s-1)}>Previous</button><button type="button" disabled={step===run.steps.length-1} onClick={()=>setStep(s=>s+1)}>Next</button><button type="button" onClick={()=>setReveal(v=>!v)}>{reveal?'Hide output':'Reveal output'}</button></div>
 {reveal&&<div role="status"><strong>{run.blocked?'Blocked / invalid':'Computed result'}: {run.result}</strong><p>Compare with your prediction. Change one parameter and rerun. If blocked, remove the injected fault or satisfy the stated constraint.</p></div>}</>}
 </section>
}

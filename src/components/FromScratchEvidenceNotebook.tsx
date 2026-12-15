import { useEffect, useState } from 'react'
import catalog from '../data/fromScratchCatalog.json'
type Evidence={prediction:string;observed:string;verification:string;limitations:string}
const empty:Evidence={prediction:'',observed:'',verification:'',limitations:''}
const fields:{key:keyof Evidence;label:string;hint:string}[]=[
 {key:'prediction',label:'Prediction and assumptions',hint:'What should happen, why, and under what input conditions?'},
 {key:'observed',label:'Observed result',hint:'Record actual output, intermediate values and reproduction steps.'},
 {key:'verification',label:'Verification and failure recovery',hint:'Record test commands, expected versus observed results, and any correction.'},
 {key:'limitations',label:'Limitations and unresolved questions',hint:'What remains untested or uncertain?'}
]
export default function FromScratchEvidenceNotebook({lessonId,title}:{lessonId:string;title:string}){
 const key='academy.from-scratch.evidence.v1.'+catalog.commit+'.'+lessonId
 const [notes,setNotes]=useState<Evidence>(()=>{try{const raw=JSON.parse(localStorage.getItem(key)||'null');return Object.fromEntries(fields.map(f=>[f.key,typeof raw?.[f.key]==='string'?raw[f.key].slice(0,12000):''])) as Evidence}catch{return {...empty}}})
 const [status,setStatus]=useState('')
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(notes));setStatus('Saved on this browser')}catch{setStatus('Browser storage unavailable; export your notes to keep them.')}},[key,notes])
 const exportNotes=()=>{
  const blob=new Blob([JSON.stringify({sourceSnapshot:catalog.commit,lessonId,title,kind:'learner-reported evidence, not independently verified',notes},null,2)],{type:'application/json'})
  const url=URL.createObjectURL(blob),link=document.createElement('a')
  link.href=url;link.download='academy-evidence-'+lessonId+'.json';link.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <section className="dsde-card" aria-label="Lesson evidence notebook"><h3>Implementation evidence notebook</h3><p>Every lesson supports a written reproduction and test record, including lessons without a source quiz. Do not enter secrets, personal data or production credentials. This is a self-reported practice artifact, not a substitute for independently reviewed tests.</p>
 {fields.map(f=><label className="fs-field" key={f.key}>{f.label}<small>{f.hint}</small><textarea rows={4} maxLength={12000} value={notes[f.key]} onChange={e=>setNotes(old=>({...old,[f.key]:e.target.value}))}/></label>)}
 <p role="status">{status}</p><div className="ac-controls"><button type="button" className="bc-btn-secondary" onClick={exportNotes}>Export evidence JSON</button></div>
 </section>
}

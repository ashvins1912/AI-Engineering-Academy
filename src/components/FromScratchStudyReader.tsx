import SafeSourceReader from './SafeSourceReader'
import { useMemo, useState } from 'react'
import {PracticeForm} from './AcademyPractice'
import {sourcePractice} from '../data/lessonPractice'
import { parseQuiz, splitLesson } from '../data/fromScratchLearning'

export default function FromScratchStudyReader({ text, kind, lessonId }: {text:string;kind:'docs'|'quiz';lessonId:string}) {
 const sections=useMemo(()=>kind==='docs'?splitLesson(text):[],[text,kind])
 const quiz=useMemo(()=>{if(kind!=='quiz')return null;try{return parseQuiz(text)}catch{return null}},[text,kind])
 const [index,setIndex]=useState(0)
 if(kind==='quiz'){
  if(!quiz)return <div><p role="status">This source quiz format is not supported for automatic scoring. Inspect its original contents below. No result is inferred.</p><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{text}</pre></div>
  return <PracticeForm id={lessonId} source items={sourcePractice(lessonId,quiz)}/>
 }
 const section=sections[Math.min(index,sections.length-1)]
 return <section aria-label="Guided source lesson reader">
  <h4>Step through the original lesson</h4><p>Read each section, explain its purpose, predict any code output, then verify in an isolated local environment. Headings, lists and fenced code use a safe readable layout. Formula notation, tables and unsupported Markdown remain text; full original source is below.</p>
  <label className="fs-field">Section <select value={index} onChange={e=>setIndex(Number(e.target.value))} style={{maxWidth:'100%'}}>{sections.map((s,i)=><option key={i} value={i}>{i+1}. {s.heading}</option>)}</select></label>
  <div className="ac-controls"><button type="button" className="bc-btn-secondary" disabled={index===0} onClick={()=>setIndex(i=>i-1)}>Previous section</button><button type="button" className="bc-btn-primary" disabled={index===sections.length-1} onClick={()=>setIndex(i=>i+1)}>Next section</button></div>
  <progress value={index+1} max={sections.length} aria-label="Source section progress" style={{width:'100%'}}/>
  <h5>{section.heading}</h5><SafeSourceReader text={section.body}/>
  <details><summary>View full original source document</summary><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{text}</pre></details>
 </section>
}

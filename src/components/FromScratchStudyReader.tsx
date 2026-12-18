import SafeSourceReader from './SafeSourceReader'
import { useMemo, useState } from 'react'
import {recordCheckpoint} from '../data/competencyEvidence'
import { parseQuiz, scoreQuiz, splitLesson } from '../data/fromScratchLearning'

export default function FromScratchStudyReader({ text, kind, lessonId }: {text:string;kind:'docs'|'quiz';lessonId:string}) {
 const sections=useMemo(()=>kind==='docs'?splitLesson(text):[],[text,kind])
 const quiz=useMemo(()=>{if(kind!=='quiz')return null;try{return parseQuiz(text)}catch{return null}},[text,kind])
 const [index,setIndex]=useState(0)
 const [answers,setAnswers]=useState<Record<number,number>>({})
 const [submitted,setSubmitted]=useState(false)
 if(kind==='quiz'){
  if(!quiz)return <div><p role="status">This source quiz format is not supported for automatic scoring. Inspect its original contents below. No result is inferred.</p><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{text}</pre></div>
  const score=scoreQuiz(quiz,answers)
  return <section aria-label="Source quiz practice">
   <h4>Interactive source quiz</h4><p>Scored against the original author's answer key. The answers have not been independently validated by the Academy; this is practice, not certification.</p>
   <p>{score.answered}/{score.total} answered</p>
   {quiz.map((q,i)=><fieldset key={i} style={{margin:'1rem 0',minWidth:0}}><legend>{i+1}. {q.question}</legend><small>Stage: {q.stage}</small>
    {q.options.map((option,j)=><label key={j} style={{display:'block',margin:'.4rem 0'}}><input type="radio" name={'source-question-'+i} checked={answers[i]===j} disabled={submitted} onChange={()=>setAnswers(old=>({...old,[i]:j}))}/> {option}</label>)}
    {submitted&&<p><strong>{answers[i]===q.correct?'Correct':'Review required'}.</strong> Source answer: {q.options[q.correct]}. {q.explanation.trim() || 'Source explanation missing. Find the supporting step in the lesson and explain why another option fails. Check time-sensitive claims against current documentation.'}</p>}
   </fieldset>)}
   <div className="fs-reading-actions"><button type="button" className="bc-btn-primary" disabled={!score.complete||submitted} onClick={()=>{setSubmitted(true);recordCheckpoint(lessonId,'source-key',score.correct,score.total)}}>Check answers</button>
   <button type="button" className="bc-btn-secondary" onClick={()=>{setAnswers({});setSubmitted(false)}}>Reset quiz</button></div>
   {submitted&&<p role="status">Source-key score: {score.correct}/{score.total} ({Math.round(score.correct/score.total*100)}%). Review explanations and reproduce the relevant implementation.</p>}
  </section>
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

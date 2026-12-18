import {useState} from 'react'
import {lessonPractice, practiceScore, type PracticeQuestion} from '../data/lessonPractice'
import {recordCheckpoint} from '../data/competencyEvidence'

export function PracticeForm({id,items,source=false,onRetry}:{
  id:string;items:PracticeQuestion[];source?:boolean;onRetry?:()=>void
}) {
  const [answers,setAnswers]=useState<Record<number,number>>({})
  const [submitted,setSubmitted]=useState(false)
  const score=practiceScore(items,answers)
  const label=source?'Source-key':'Academy'
  const check=()=>{
    setSubmitted(true)
    if(score.total) recordCheckpoint(id,source?'source-key':'academy-quiz',score.correct,score.total)
  }
  return <section className="lesson-practice" aria-label={source?'Source quiz practice':'Academy quiz practice'}>
    <h4>{source?'Interactive source quiz':'Academy quiz · '+lessonPractice(id).item.title}</h4>
    <p>{source?'Practice uses the pinned author’s key. Check dates, pricing, product versions and policy claims against primary sources. Academy explanations are labeled.':'Pehle khud solve karo. Check answers ke baad reasoning padho. Retry changes the order and the case details.'}</p>
    {items.length>score.total&&<p>{items.length-score.total} review-only items excluded from scoring. Read the notes before using these claims.</p>}
    <p>{score.answered}/{score.total} answered</p>
    {items.map((q,i)=><fieldset key={i}>
      <legend>{i+1}. {q.question}</legend>
      {q.review ? <><strong>Review only · source key is disputed or needs context</strong>
        <p>Original selection · {q.options[q.correct]}</p><p>Academy note · {q.explanation}</p>
        {id==='fs:11-15'&&<a href="https://platform.claude.com/docs/en/build-with-claude/prompt-caching">Check cache pricing assumptions</a>}
      </> : <>
        <small>Stage · {q.stage}</small>
        {q.options.map((option,j)=><label key={j}>
          <input type="radio" name={label+id+'-'+i} checked={answers[i]===j} disabled={submitted}
            onChange={()=>setAnswers(old=>({...old,[i]:j}))}/> {option}
        </label>)}
        {submitted&&<p><strong>{answers[i]===q.correct?'Correct':'Review required'}.</strong> {label} answer · {q.options[q.correct]}</p>}
        {submitted&&<p>{q.academy?'Academy reasoning · ':''}{q.explanation}</p>}
      </>}
    </fieldset>)}
    {score.total>0&&<div className="fs-reading-actions">
      <button type="button" className="bc-btn-primary" disabled={!score.complete||submitted} onClick={check}>Check answers</button>
      <button type="button" className="bc-btn-secondary" onClick={()=>{setAnswers({});setSubmitted(false);onRetry?.()}}>Reset quiz</button>
    </div>}
    {submitted&&<p role="status">{label} score: {score.correct}/{score.total} ({Math.round(score.correct/score.total*100)}%). Explain one wrong alternative before moving on.</p>}
  </section>
}

export function AcademyQuiz({id}:{id:string}){
  const [attempt,setAttempt]=useState(0)
  const {card,quiz}=lessonPractice(id,attempt)
  return <article className="dsde-card"><p>{card.scenario}</p>
    <PracticeForm id={id} items={quiz} onRetry={()=>setAttempt(a=>a+1)}/>
  </article>
}

export function LessonReplay({id}:{id:string}){
  const {card,item}=lessonPractice(id)
  const [step,setStep]=useState(0)
  const [choice,setChoice]=useState<string>()
  const [fault,setFault]=useState(0)
  const [fix,setFix]=useState<string>()
  const [symptom,repair]=card.failures[fault]
  const last=step===card.steps.length-1
  return <article className="dsde-card lesson-practice" aria-label="Lesson decision lab">
    <h3>{item.title} · decision lab</h3>
    <p>{card.scenario}</p><p>Follow a worked example. This simulates decisions using saved cases. No external services run.</p>
    <progress aria-label="Worked steps" value={step+1} max={card.steps.length}/>
    <p aria-live="polite"><strong>Step {step+1} of {card.steps.length}</strong> · {card.steps[step]}</p>
    <div className="ac-controls">
      <button className="bc-btn-secondary" disabled={!step} onClick={()=>setStep(step-1)}>Back one step</button>
      <button className="bc-btn-primary" disabled={last} onClick={()=>setStep(step+1)}>Advance example</button>
    </div>
    {last&&<>
      <h4>Apply it to a new situation</h4><p>{item.question}</p>
      <div className="ac-controls">{lessonPractice(id).quiz[0].options.map(o=>
        <button className="bc-btn-secondary" aria-pressed={o===choice} key={o} onClick={()=>setChoice(o)}>{o}</button>)}</div>
      {choice&&<p role="status">{choice===item.correct?'Correct. ':'Try again. '}{item.why}</p>}
      {choice===item.correct&&<>
        <h4>Inject a failure</h4>
        <div className="ac-controls">{card.failures.map(([name],i)=>
          <button key={i} aria-pressed={i===fault} className="bc-btn-secondary" onClick={()=>{setFault(i);setFix(undefined)}}>{name}</button>)}</div>
        <p>Observed · {symptom}</p><p>Ab kaunsa fix apply karoge?</p>
        <div className="ac-controls">{card.failures.map(([,action])=>action).sort().map(action=>
          <button className="bc-btn-secondary" key={action} aria-pressed={action===fix} onClick={()=>setFix(action)}>{action}</button>)}</div>
        {fix&&<p role="status">{fix===repair?'Recovery matched. Verify independently · '+card.practice:
          'Still unresolved. That action targets “'+card.failures[1-fault][0]+'”. Try the other repair.'}</p>}
        {fix===repair&&<p>Where the analogy stops · {card.limits}</p>}
      </>}
    </>}
    <button className="bc-btn-secondary" onClick={()=>{setStep(0);setChoice(undefined);setFix(undefined);setFault(0)}}>Restart example</button>
  </article>
}

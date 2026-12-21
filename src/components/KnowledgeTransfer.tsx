import {StudioGame,studioRound} from '../context/StudioGame'
import './StudyGuide.css'
import StudyGuide from './StudyGuide'
import {useEffect,useState} from 'react'
import cards from '../data/indianIntuitionLessons.json'
import {assessReadiness,dimensions,levelLabels,normalizeReadiness,recommendedTrack,type Dimension,type Readiness} from '../data/knowledgeTransfer'
import './KnowledgeTransfer.css'
import pathways from '../data/knowledgeTransferPaths.json'
import ScenarioRecall from './ScenarioRecall'
import {prerequisitesFor,recoveryOptions} from '../data/adaptiveLearning'
const labels:Record<Dimension,string>={explain:'Explain in plain English',trace:'Trace inputs and outputs',write:'Write independently',debug:'Diagnose and fix',build:'Integrate into a system',interview:'Defend in an interview'}
const cardIndex=new Map(cards.flatMap(c=>c.targets.map(id=>[id,c] as const)))
export type StudioGuidance={check?:import('../context/catalog').Check;overview:string;trace:string;practice:string;risk:string;goal:string;prerequisite?:string}
export default function KnowledgeTransfer({lessonId,title,studio}:{lessonId:string;title?:string;studio?:StudioGuidance}){
 const card=cardIndex.get(lessonId)
 const key='academy.knowledge-transfer.v1.'+lessonId
 const [notes,setNotes]=useState<Readiness>(()=>{try{return normalizeReadiness(JSON.parse(localStorage.getItem(key)||'null'))}catch{return {}}})
 const [step,setStep]=useState(0)
 const [recovery,setRecovery]=useState('')
 const [saved,setSaved]=useState('')
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(notes));setSaved('Saved locally')}catch{setSaved('Storage unavailable')}} ,[key,notes])
 if(!card&&!studio)return null
 const results=assessReadiness(notes)
 const dependencies=prerequisitesFor(lessonId)
 const recoveryPath=recoveryOptions.find(r=>r.id===recovery)
 const pathway=pathways.find(p=>p.track===recommendedTrack(lessonId))
 const tasks=studio?[
 {name:'Beginner · Understand',description:studio.overview,task:'Explain the selected topic using its original explanation. Describe the problem, the mechanism and what would break without it.',evidence:'Your own plain-English explanation with an explicit technical boundary.'},
 {name:'Foundation · Trace',description:studio.trace,task:'Trace a small concrete input through the selected studio. Predict intermediate values or messages before revealing output.',evidence:'Input, intermediate trace, expected output and actual result.'},
 {name:'Intermediate · Write',description:studio.practice,task:'Reproduce the central mechanism from a blank file or a hand-worked fixture if the topic is theoretical. Use only disposable local synthetic data.',evidence:'Implementation or calculation, reproducible command if applicable, and positive test.'},
 {name:'Intermediate · Debug',description:studio.risk,task:'Pick a relevant documented failure. State a testable hypothesis and reproduce it safely, then demonstrate a correction or explicitly report why it could not be verified.',evidence:'Observed failure, diagnosis, fix and regression result or unresolved limitation.'},
 {name:'Advanced · Build',description:studio.goal,task:'Design a minimal integration or controlled experiment using this unit. Record interfaces, measurable acceptance criteria, resource limits and one rejected alternative.',evidence:'Runnable artifact or reproducible evaluation, tests and limitations.'},
 {name:'Interview · Defend',description:studio.risk,task:'Explain the mechanism and trade-off without notes. Walk through one changed input, defend a failure-handling choice and identify where the studio simulation differs from production.',evidence:'Recorded response and independent reviewer feedback on an unfamiliar variant.'}
 ]:card?[
 {name:'Beginner · Understand',description:card.scenario,task:'Close the explanation and describe the problem and why this mechanism is needed. '+card.need,evidence:'A brief explanation in your own words, without framework terminology.'},
 {name:'Foundation · Trace',description:card.practice,task:'Predict the result before opening the original example. Label inputs, transformations, intermediate state and outputs. '+card.steps.join(' '),evidence:'A hand-worked trace checked against the original lesson or a verified fixture.'},
 {name:'Intermediate · Write',description:card.practice,task:'Using the original lesson’s implementation contract, create the smallest working solution from a blank file. If the topic is theoretical, reproduce a calculation or evaluation fixture instead. Do not copy the answer.',evidence:'Source path, exact run command, expected and actual output, and a passing positive test.'},
 {name:'Intermediate · Debug',description:card.failures.map(([p,f])=>p+' → '+f).join(' '),task:'Choose one applicable failure in an isolated synthetic fixture. Reproduce the failure, diagnose it, apply a correction and rerun the original test.',evidence:'Failing test, diagnosis, fix and passing regression. Record if a failure cannot be safely reproduced.'},
 {name:'Advanced · Build',description:card.useCase,task:'Integrate the mechanism into a small local system or research evaluation. Identify interfaces, assumptions, security limits, failure behavior and one measurable trade-off. '+card.limits,evidence:'Architecture sketch, runnable artifact, negative tests, evaluation result and limitations.'},
 {name:'Interview · Defend',description:card.questions.map(([q])=>q).join(' • '),task:'Answer both questions without looking at the answer key. Explain alternatives, failure handling and the boundary of the analogy; then compare with the original technical lesson.',evidence:'Recorded answers, corrections after review and one unfamiliar variant solved independently.'}
 ]:[]
 const d=dimensions[step],entry=notes[d]??{level:0,artifact:''}
 const update=(patch:Partial<typeof entry>)=>setNotes(old=>({...old,[d]:{...entry,...patch}}))
 return <section className="kt-shell" aria-label="Beginner to advanced knowledge transfer">
 {studio&&!lessonId.startsWith('ml-roadmap:')&&<StudioGame key={lessonId} round={studioRound(lessonId,studio)}/>}
 {studio&&<StudyGuide key={lessonId}/>}
 <header><h3>Knowledge transfer kit</h3><p>{title||'This lesson'} · Learn → trace → write → debug → build → interview</p><p>These are guided tasks using the selected lesson or studio unit, not six independently authored labs. Read the original technical content and verify your work.</p></header>
 {studio?.prerequisite&&<p><strong>Prerequisites:</strong> {studio.prerequisite}</p>}
 {pathway&&<details className="kt-pathways"><summary>Recommended pathway and prerequisite check</summary><p><strong>{pathway.title}</strong></p><p>{pathway.prerequisites}</p><p>Track exit gate: {pathway.gate}</p><p>Check the original lesson for additional prerequisites; this is a phase-level suggestion.</p></details>}
 {dependencies!==null&&<details className="kt-pathways"><summary>Topic-level prerequisites</summary>{dependencies.length?<ul>{dependencies.map(id=><li key={id}>{id.split(':')[1].replaceAll('-',' ')} ({id.split(':')[0]}) — find in Curriculum</li>)}</ul>:<p>No canonical topic prerequisites recommended; check the original lesson's starting knowledge.</p>}<p>Recommended dependencies, not a verified placement test.</p></details>}
 <details className="kt-pathways"><summary>I didn't understand this — get a simpler path</summary><label>Where are you stuck?<select value={recovery} onChange={e=>setRecovery(e.target.value)}><option value="">Choose a difficulty</option>{recoveryOptions.map(r=><option key={r.id} value={r.id}>{r.label}</option>)}</select></label>{recoveryPath&&<div className="kt-panel"><p>{recoveryPath.action}</p><button type="button" onClick={()=>setStep(recoveryPath.step)}>Go to recommended learning step</button></div>}</details>
 <nav aria-label="Learning progression" className="kt-steps">{tasks.map((t,i)=><button type="button" key={t.name} aria-pressed={i===step} onClick={()=>setStep(i)} >L{i}. {t.name}{results.observed[dimensions[i]]>=3?' ✓':''}</button>)}</nav>
 <article className="kt-panel"><h4>{tasks[step].name}</h4><p>{tasks[step].description}</p><p><strong>Do this:</strong> {tasks[step].task}</p><p><strong>Evidence to keep:</strong> {tasks[step].evidence}</p>
 <label>Practice level — {labels[d]}<select value={entry.level} onChange={e=>update({level:Number(e.target.value)})}>{levelLabels.map((l,i)=><option key={l} value={i}>{i} — {l}</option>)}</select></label>
 <label>Evidence reference or result (no secrets or personal data)<textarea rows={3} maxLength={2000} value={entry.artifact} onChange={e=>update({artifact:e.target.value})} placeholder="Local test output, file reference, calculation or reviewed response"/></label>
 <p role="status">{saved}. No evidence text means zero points for this dimension.</p>
 <div className="kt-actions"><button type="button" disabled={step===0} onClick={()=>setStep(s=>s-1)}>Previous step</button><button type="button" disabled={step===5} onClick={()=>setStep(s=>s+1)}>Next step</button></div></article>
 {step===5&&card&&<ScenarioRecall questions={card.questions}/>}
 <div className="kt-scores">{([['Interview',results.interview],['Independent coding',results.coding],['System building',results.building]] as const).map(([name,g])=><div key={name}><strong>{name}: {g.points}/{g.max}</strong><progress aria-label={name} value={g.points} max={g.max}/><span>{g.ready?'Independent practice claimed on all required skills':'Practice or evidence still needed'}</span></div>)}</div>
 <p>Self-reported practice indicators only. A score is not objective competence or certification. Require independently checked code, tests and interview answers for acceptance.</p>
 </section>
}

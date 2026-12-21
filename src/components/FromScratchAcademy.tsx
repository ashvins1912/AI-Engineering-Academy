import {AcademyQuiz,LessonReplay} from './AcademyPractice'
import academyOnly from '../data/academyQuizOnly.json'
import { useEffect, useMemo, useState } from 'react'
import catalog from '../data/fromScratchCatalog.json'
import guides from '../data/fromScratchPhaseGuide.json'
import FromScratchPhaseLab from './FromScratchPhaseLab'
import FromScratchExitChallenge from './FromScratchExitChallenge'
import FromScratchStudyReader from './FromScratchStudyReader'
import FromScratchCoverage from './FromScratchCoverage'
import FromScratchEvidenceNotebook from './FromScratchEvidenceNotebook'
import './FromScratchAcademy.css'
import IndianIntuition from './IndianIntuition'

const source = 'https://github.com/' + catalog.source
const raw = 'https://raw.githubusercontent.com/' + catalog.source + '/' + catalog.commit + '/'
const checklist = ['Explain the problem and prerequisites','Trace input, computation and output','Reproduce the worked example','Implement and run the source exercise','Inject a failure and verify recovery','Submit tests, limitations and evidence']
type Lesson = typeof catalog.phases[number]['lessons'][number]
type Reading = { id: string; text: string; origin: string; kind: 'docs'|'quiz' } 
const storageKey = 'academy.from-scratch.study.v1.' + catalog.commit
function readProgress(): Record<string,string[]> {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(storageKey) || '{}')
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {}
    const valid = new Set(catalog.phases.flatMap(p => p.lessons.map(l => l.id)))
    return Object.fromEntries(Object.entries(data).filter(([id, v]) => valid.has(id) && Array.isArray(v)).map(([id,v]) => [id, (v as unknown[]).filter((x): x is string => typeof x === 'string' && checklist.includes(x))]))
  } catch { return {} }
}
export default function FromScratchAcademy({initialId=''}:{initialId?:string}={}) {
  const start=catalog.phases.find(p=>p.lessons.some(l=>l.id===initialId))??catalog.phases[0]
  const [mode,setMode] = useState<'study'|'visualize'|'practice'|'evidence'>('study')
  const [phaseId,setPhaseId] = useState(start.id)
  const [query,setQuery] = useState('')
  const [selected,setSelected] = useState<Lesson>(start.lessons.find(l=>l.id===initialId)??start.lessons[0])
  const [academyQuiz,setAcademyQuiz]=useState(false)
  const [reading,setReading] = useState<Reading|null>(null)
  const [status,setStatus] = useState('')
  const [request,setRequest] = useState<{id:string;path:string;kind:'docs'|'quiz';seq:number}|null>(null)
  const [progress,setProgress] = useState(readProgress)
  const [step,setStep] = useState(0)
  const [playing,setPlaying] = useState(false)
  const [speed,setSpeed] = useState(1500)
  const phase = catalog.phases.find(p=>p.id===phaseId) ?? catalog.phases[0]
  const guide = guides.find(g=>g.id===phase.id)!
  const flow = guide.flow.split(' → ')
  const filtered = useMemo(()=>catalog.phases.flatMap(p=>p.lessons.filter(l=>!query.trim()?p.id===phaseId:[l.title,l.path,l.languages,l.kind].some(s=>s.toLowerCase().includes(query.trim().toLowerCase())))),[phaseId,query])
  const allLessons = useMemo(()=>catalog.phases.flatMap(p=>p.lessons),[])
  const lessonPosition=allLessons.findIndex(l=>l.id===selected.id)
  const checked = progress[selected.id] || []
  const finished = catalog.phases.flatMap(p=>p.lessons).filter(l=>checklist.every(c=>progress[l.id]?.includes(c))).length
  useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(progress))}catch{/* local-only progress */}},[progress])
  useEffect(()=>{
    if(!playing || step>=flow.length-1) return
    const t=window.setTimeout(()=>setStep(s=>s+1),speed)
    return ()=>window.clearTimeout(t)
  },[playing,step,speed,flow.length])
  useEffect(()=>{
    if(!request)return
    const controller = new AbortController()
    let active=true
    const run=async()=>{
      const suffix=request.kind==='docs'?'docs/en.md':'quiz.json'
      const local= '/from-scratch-source/' + catalog.commit + '/' + request.id + '/' + (request.kind==='docs'?'lesson.txt':'quiz.txt')
      for(const [url,origin] of [[local,'Local source pack'],[raw+request.path+'/'+suffix,'Pinned upstream source']]){
        try {
          const res=await fetch(url,{signal:controller.signal,credentials:'omit',redirect:'error'})
          if(!res.ok || res.headers.get('content-type')?.includes('text/html')) continue
          const text=await res.text()
          if(text.length>2_000_000 || !text.trim() || /^\s*(<!doctype html|<html)/i.test(text))continue
          if(active){setReading({id:request.id,text,origin,kind:request.kind});setStatus('Loaded '+origin)}
          return
        } catch { if(controller.signal.aborted)return }
      }
      if(active)setStatus('Source unavailable in reader. Open the pinned source directory; quiz or English documentation may not exist for this lesson.')
    }
    void run()
    return()=>{active=false;controller.abort()}
  },[request])
  const choose=(lesson:Lesson)=>{
    setAcademyQuiz(false);setSelected(lesson);setPhaseId(Number(lesson.id.slice(0,2)));setReading(null);setRequest(null);setStatus('');setStep(0);setPlaying(false);setMode('study')
  }
  const load=(kind:'docs'|'quiz')=>{setAcademyQuiz(false);setReading(null);setStatus('Loading source…');setRequest(prev=>({id:selected.id,path:selected.path,kind,seq:(prev?.seq??0)+1}))}
  return <section className="dsde-shell fs-academy" aria-label="AI engineering from scratch curriculum">
    <header className="dsde-header"><div><span className="dsde-kicker">Pinned source curriculum · 20 phases · 542 lesson entries</span><h2>AI Engineering from Scratch — Complete Source Pathway</h2>
      <p>Study the original lesson text and exercises alongside Academy phase guides. Every indexed lesson has a pinned source directory. Index coverage is not evidence of local implementation or mastery.</p>
      <p>Source: <a href={source+'/tree/'+catalog.commit} target="_blank" rel="noreferrer">Rohit Ghumare · MIT license · source snapshot {catalog.commit.slice(0,12)}</a></p>
    </div></header>
    <div className="fs-workspace">
      <aside className="fs-sidebar" aria-label="Choose your learning topic">
      <article className="dsde-card"><h3>Coverage and learning progress</h3><p>{catalog.indexedLessons} / 542 published lesson entries indexed. {finished} / {catalog.indexedLessons} learner checklists completed (self-reported, browser-local).</p><progress max={catalog.indexedLessons} value={finished} aria-label="Self-reported study progress" style={{width:'100%'}}/>
      <label className="fs-field">Phase <select value={phaseId} onChange={e=>{const p=catalog.phases.find(x=>x.id===Number(e.target.value))!;setQuery('');choose(p.lessons[0])}} style={{maxWidth:'100%'}}>
        {catalog.phases.map(p=><option key={p.id} value={p.id}>{p.id}. {p.title} ({p.lessons.length})</option>)}</select></label>
      <p><label htmlFor="fs-search">Search every lesson</label></p><input id="fs-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Attention, MCP, Rust..." style={{width:'100%'}}/>
      <p aria-live="polite">{filtered.length} matching lessons</p><label className="fs-field">Choose lesson <select value={filtered.some(l=>l.id===selected.id)?selected.id:''} onChange={e=>{const l=filtered.find(x=>x.id===e.target.value);if(l)choose(l)}} style={{width:'100%'}}>
      <option value="" disabled>Select a result</option>{filtered.map(l=><option key={l.id} value={l.id}>{l.id} · {l.title}</option>)}</select></label>
      <div className="fs-navigation"><button type="button" className="bc-btn-secondary" disabled={lessonPosition===0} onClick={()=>{setQuery('');choose(allLessons[lessonPosition-1])}}>Previous lesson</button><button type="button" className="bc-btn-secondary" disabled={lessonPosition===allLessons.length-1} onClick={()=>{setQuery('');choose(allLessons[lessonPosition+1])}}>Next lesson</button></div>
      </article></aside>
      <div className="fs-main">
      <article className="dsde-card fs-lesson-title"><span className="dsde-kicker">Phase {phase.id} · Lesson {lessonPosition+1} of {allLessons.length}</span><h3>{selected.title}</h3><p>{phase.title} · {checked.length}/{checklist.length} self-reported study tasks</p>
      <nav className="fs-modes" aria-label="Lesson learning modes">{(['study','visualize','practice','evidence'] as const).map(m=><button key={m} type="button" aria-pressed={mode===m} onClick={()=>{setMode(m);if(m!=='visualize')setPlaying(false)}}>{{study:'Study & quiz',visualize:'Visualize',practice:'Playground',evidence:'Evidence'}[m]}</button>)}</nav>
      </article>
      <div className="fs-mode-panel" hidden={mode!=='visualize'}>
      <LessonReplay key={selected.id} id={'fs:'+selected.id}/>
      <article className="dsde-card"><h3>{phase.title}: teacher-guided phase study</h3><p>{guide.goal}</p><p>Phase-level conceptual flow; not a lesson-specific execution simulation.</p>
      <ol className="ac-flow">{flow.map((node,i)=><li key={i}><button type="button" className={'ac-node '+(i===step?'ac-active':'')} aria-current={i===step?'step':undefined} onClick={()=>{setPlaying(false);setStep(i)}}>{node}</button></li>)}</ol>
      <p role="status">Step {step+1} of {flow.length}: {flow[step]}</p>
      <div className="ac-controls"><button type="button" className="bc-btn-secondary" disabled={step===0} onClick={()=>{setPlaying(false);setStep(s=>s-1)}}>Previous</button><button type="button" className="bc-btn-primary" onClick={()=>{if(step===flow.length-1){setStep(0);setPlaying(true)}else setPlaying(v=>!v)}}>{playing&&step<flow.length-1?'Pause':step===flow.length-1?'Replay':'Play'}</button><button type="button" className="bc-btn-secondary" disabled={step===flow.length-1} onClick={()=>{setPlaying(false);setStep(s=>s+1)}}>Next</button><button type="button" className="bc-btn-secondary" onClick={()=>{setPlaying(false);setStep(0)}}>Reset</button><label>Speed <select value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value={2500}>Slow</option><option value={1500}>Normal</option><option value={700}>Fast</option></select></label></div>
      <h4>Phase practice</h4><p>{guide.practice}</p><h4>Expected evidence</h4><p>{guide.evidence}</p></article>
      </div>
      <div className="fs-mode-panel" hidden={mode!=='practice'}><FromScratchExitChallenge key={'exit-'+phase.id} phase={phase.id}/><FromScratchPhaseLab key={phase.id} phase={phase.id} /></div>
      <div className="fs-mode-panel" hidden={mode!=='evidence'}><FromScratchCoverage lessonId={selected.id} /><FromScratchEvidenceNotebook key={selected.id} lessonId={selected.id} title={selected.title}/></div>
      <div className="fs-mode-panel" hidden={mode!=='study'}>
      <IndianIntuition key={selected.id} lessonId={'fs:'+selected.id}/>
      <article className="dsde-card"><h3>{selected.id} · {selected.title}</h3><p>Source track: {selected.kind} · Languages: {selected.languages}</p>
        <p><a href={source+'/tree/'+catalog.commit+'/'+selected.path} target="_blank" rel="noreferrer">Open pinned lesson folder (documentation, code, tests and other available artifacts)</a></p>
        <p>Read the source lesson before running examples in your own disposable environment. Source files are untrusted; no code, plugins or commands are executed by this reader.</p>
        <div className="ac-controls"><button type="button" className="bc-btn-primary" onClick={()=>load('docs')}>Read original lesson</button>{!academyOnly.includes(selected.id)&&<button type="button" className="bc-btn-secondary" onClick={()=>load('quiz')}>Read source quiz (if available)</button>}
        <button type="button" className="bc-btn-secondary" onClick={()=>{setReading(null);setRequest(null);setStatus('');setAcademyQuiz(true)}}>Open Academy quiz</button></div>
        {academyOnly.includes(selected.id)&&<p>This snapshot has no source quiz. Use the four Academy questions for this lesson.</p>}
        {academyQuiz&&<AcademyQuiz key={selected.id} id={'fs:'+selected.id}/>}
        {status&&<p className="fs-status" role="status">{status}</p>}{reading?.id===selected.id&&<><p>{reading.origin} · displayed as inert plain text</p><FromScratchStudyReader key={reading.id+':'+reading.kind+':'+request?.seq} text={reading.text} kind={reading.kind} lessonId={'fs:'+selected.id}/></>}
        <h4>Study and implementation checklist</h4>{checklist.map(c=><label key={c} className="fs-check"><input type="checkbox" checked={checked.includes(c)} onChange={e=>{const value=e.target.checked;setProgress(old=>({...old,[selected.id]:value?[...new Set([...(old[selected.id]||[]),c])]:(old[selected.id]||[]).filter(x=>x!==c)}))}}/> {c}</label>)}
        <p>Checklist completion is not objective mastery or tested implementation. Save actual outputs and code separately.</p>
      </article>
      </div>
      <details className="dsde-card"><summary>Additional source learning resources</summary><p>Browse the pinned upstream tree for projects, focused pathways, practice, certifications, skills, interview preparation, manuals, book volumes, and research. These resources have not been individually imported or certified.</p><p><a href={source+'/tree/'+catalog.commit} target="_blank" rel="noreferrer">Full source repository snapshot</a></p></details>
      </div>
    </div>
  </section>
}

import { useState } from 'react'
import careers from '../data/careerLearningPaths.json'
import paths from '../data/knowledgeTransferPaths.json'
import './KnowledgeTransfer.css'
export default function KnowledgeTransferPaths({onOpenStage}:{onOpenStage:(stageId:string)=>void}){
 const [index,setIndex]=useState(0)
 const [career,setCareer]=useState(0)
 const chosen=careers[career]
 const path=paths[index]
 const startingStages=['stage-1','stage-2','stage-3','stage-4','stage-5','stage-6','stage-9','stage-11']
 return <section className="kt-shell" aria-label="Beginner to advanced learning roadmap"><header><h3>Choose a learning pathway</h3><p>New to coding? Start with foundations. Already experienced? Attempt the gate for a track; revisit prerequisites if you cannot reproduce the result independently.</p></header><nav className="kt-steps" aria-label="Knowledge pathways">{paths.map((p,i)=><button type="button" key={p.track} aria-pressed={i===index} onClick={()=>setIndex(i)}>{i+1}. {p.title.split(' — ')[0]}</button>)}</nav><article className="kt-panel"><h4>{path.title}</h4><p><strong>Before starting:</strong> {path.prerequisites}</p><p><strong>Study:</strong> {path.topics}</p><p><strong>Build:</strong> {path.build}</p><p><strong>Independent exit gate:</strong> {path.gate}</p><p>This pathway is a recommended sequence, not an automatic placement test.</p><button type="button" onClick={()=>onOpenStage(startingStages[index])}>Start this pathway</button></article><details className="kt-pathways"><summary>Choose a career specialization</summary><label>Target role<select value={career} onChange={e=>setCareer(Number(e.target.value))}>{careers.map((p,i)=><option key={p.role} value={i}>{p.role}</option>)}</select></label><p><strong>Portfolio exit goal:</strong> {chosen.goal}</p><p>Recommended stages (check individual prerequisites before skipping a topic):</p><div className="kt-actions">{chosen.stages.map(s=><button key={s} type="button" onClick={()=>onOpenStage('stage-'+s)}>Stage {s}</button>)}</div></details></section>
}

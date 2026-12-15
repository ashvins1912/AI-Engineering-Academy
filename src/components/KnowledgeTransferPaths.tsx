import { useState } from 'react'
import paths from '../data/knowledgeTransferPaths.json'
import './KnowledgeTransfer.css'
export default function KnowledgeTransferPaths({onOpenStage}:{onOpenStage:(stageId:string)=>void}){
 const [index,setIndex]=useState(0)
 const path=paths[index]
 const startingStages=['stage-1','stage-2','stage-3','stage-4','stage-5','stage-6','stage-9','stage-11']
 return <section className="kt-shell" aria-label="Beginner to advanced learning roadmap"><header><h3>Choose a learning pathway</h3><p>New to coding? Start with foundations. Already experienced? Attempt the gate for a track; revisit prerequisites if you cannot reproduce the result independently.</p></header><nav className="kt-steps" aria-label="Knowledge pathways">{paths.map((p,i)=><button type="button" key={p.track} aria-pressed={i===index} onClick={()=>setIndex(i)}>{i+1}. {p.title.split(' — ')[0]}</button>)}</nav><article className="kt-panel"><h4>{path.title}</h4><p><strong>Before starting:</strong> {path.prerequisites}</p><p><strong>Study:</strong> {path.topics}</p><p><strong>Build:</strong> {path.build}</p><p><strong>Independent exit gate:</strong> {path.gate}</p><p>This pathway is a recommended sequence, not an automatic placement test.</p><button type="button" onClick={()=>onOpenStage(startingStages[index])}>Start this pathway</button></article></section>
}

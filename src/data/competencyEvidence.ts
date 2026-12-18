import {assessReadiness,dimensions,normalizeReadiness,type Readiness} from './knowledgeTransfer'
export const practicePrefix='academy.knowledge-transfer.v1.'
export const checkpointPrefix='academy.competency.checkpoint.v1.'
export type Checkpoint={version:1;unit:string;kind:'source-key'|'academy-quiz'|'phase-fixture'|'self-review';correct:number;total:number;at:string}
export type PracticeUnit={id:string;practice:Readiness;checkpoint:Checkpoint|null}
export function parseCheckpoint(raw:unknown,id:string):Checkpoint|null{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return null
 const x=raw as Partial<Checkpoint>
 if(x.version!==1||x.unit!==id||!['source-key','academy-quiz','phase-fixture','self-review'].includes(x.kind??'')||!Number.isInteger(x.correct)||!Number.isInteger(x.total)||typeof x.total!=='number'||x.total<1||x.total>100||typeof x.correct!=='number'||x.correct<0||x.correct>x.total||typeof x.at!=='string'||!Number.isFinite(Date.parse(x.at)))return null
 return x as Checkpoint
}
export function readUnits(storage:Pick<Storage,'length'|'key'|'getItem'>):PracticeUnit[]{
 const ids=new Set<string>()
 for(let i=0;i<storage.length;i++){const key=storage.key(i);if(key?.startsWith(practicePrefix))ids.add(key.slice(practicePrefix.length));if(key?.startsWith(checkpointPrefix))ids.add(key.slice(checkpointPrefix.length))}
 const read=(key:string):unknown=>{try{return JSON.parse(storage.getItem(key)??'null')}catch{return null}}
 return [...ids].filter(id=>id.length>0&&id.length<=256).sort().map(id=>({id,practice:normalizeReadiness(read(practicePrefix+id)),checkpoint:parseCheckpoint(read(checkpointPrefix+id),id)})).filter(x=>Object.values(x.practice).some(e=>e.level>0&&e.artifact.trim())||x.checkpoint!==null)
}
export function summarizeUnits(units:PracticeUnit[]){
 const counts={explored:units.length,selfIndependent:0,checkpointPassed:0,reviewDue:0}
 const weak=Object.fromEntries(dimensions.map(d=>[d,0])) as Record<typeof dimensions[number],number>
 for(const u of units){
 const s=assessReadiness(u.practice)
 if(s.allIndependent)counts.selfIndependent++
 for(const d of dimensions)if(s.observed[d]<3)weak[d]++
 if(u.checkpoint&&u.checkpoint.kind!=='self-review'&&u.checkpoint.correct===u.checkpoint.total)counts.checkpointPassed++
 }
 return {counts,weak}
}
export function reviewInterval(correct:number,total:number):number{
 if(!Number.isInteger(correct)||!Number.isInteger(total)||total<=0||correct<0||correct>total)return 1
 return correct===total?7:correct/total>=.8?3:1
}
export function nextReview(c:Checkpoint):string{
 return new Date(Date.parse(c.at)+reviewInterval(c.correct,c.total)*86400000).toISOString()
}
export function recordCheckpoint(unit:string,kind:Checkpoint['kind'],correct:number,total:number){
 const candidate={version:1,unit,kind,correct,total,at:new Date().toISOString()}
 if(!parseCheckpoint(candidate,unit))return false
 try{localStorage.setItem(checkpointPrefix+unit,JSON.stringify(candidate));return true}catch{return false}
}

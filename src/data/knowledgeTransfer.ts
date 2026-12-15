export const dimensions = ['explain','trace','write','debug','build','interview'] as const
export type Dimension = typeof dimensions[number]
export const levelLabels=['Not attempted','With full guidance','With some guidance','Independent on familiar task','Independent on unfamiliar task'] as const
export type Evidence = {level:number;artifact:string}
export type Readiness = Partial<Record<Dimension,Evidence>>
export function normalizeReadiness(value:unknown):Readiness{
 if(!value||typeof value!=='object'||Array.isArray(value))return {}
 const result:Readiness={}
 for(const d of dimensions){
  const entry=(value as Record<string,unknown>)[d]
  if(!entry||typeof entry!=='object'||Array.isArray(entry))continue
  const e=entry as Partial<Evidence>
  if(typeof e.level!=='number'||!Number.isInteger(e.level)||e.level<0||e.level>4||typeof e.artifact!=='string')continue
  result[d]={level:e.level,artifact:e.artifact.slice(0,2000)}
 }
 return result
}
export function assessReadiness(value:unknown){
 const normalized=normalizeReadiness(value)
 const observed=Object.fromEntries(dimensions.map(d=>{
  const e=normalized[d]
  return [d,e?.artifact.trim()?e.level:0]
 })) as Record<Dimension,number>
 const group=(keys:Dimension[])=>({points:keys.reduce((n,k)=>n+observed[k],0),max:keys.length*4,ready:keys.every(k=>observed[k]>=3)})
 return {observed,interview:group(['explain','trace','interview']),coding:group(['trace','write','debug']),building:group(['write','debug','build']),allIndependent:dimensions.every(d=>observed[d]>=3)}
}

export const stageTracks = ['foundation','ml','deep','models','retrieval','agents','agents','agents','production','production','advanced','advanced'] as const
// Phase-level guidance only: an individual topic may have additional prerequisites.
export const sourceTracks = ['foundation','foundation','ml','deep','deep','deep','deep','models','models','ml','models','retrieval','models','agents','agents','agents','agents','production','advanced','advanced'] as const
export function recommendedTrack(id:string):string|undefined {
 const stage=id.match(/^stage-(\d+):/)
 if(stage)return stageTracks[Number(stage[1])-1]
 const phase=id.match(/^fs:(\d{2})-/)
 if(phase)return sourceTracks[Number(phase[1])]
 if(/^agentic:\d{2}$/.test(id))return 'agents'
 return undefined
}

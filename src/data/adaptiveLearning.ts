import graph from './canonicalPrerequisites.json'
export const prerequisiteGraph:Record<string,string[]>=graph
export const recoveryOptions=[
 {id:'concept',label:'Basic concept is unclear',step:0,action:'Start with the analogy. Explain the problem before naming the technology.'},
 {id:'math',label:'Mathematics or data flow is confusing',step:1,action:'Use one small input; write every intermediate value and compare with the worked result.'},
 {id:'code',label:'Cannot write the implementation',step:2,action:'Translate the steps into pseudocode, then implement a minimal function without copying.'},
 {id:'debug',label:'Cannot diagnose the failure',step:3,action:'Reproduce one failure with a small fixture, isolate the failing operation, and rerun a regression test.'},
 {id:'architecture',label:'Cannot connect the components',step:4,action:'Define one component boundary, its inputs and outputs, then integrate and test the next component.'},
 {id:'interview',label:'Cannot explain in an interview',step:5,action:'Give a 60-second explanation, a deeper technical explanation and one defended trade-off.'}
] as const
export function prerequisitesFor(id:string){return prerequisiteGraph[id]??null}
export function validatePrerequisites(graph:Record<string,string[]>,expected:string[]){
 const keys=Object.keys(graph),known=new Set(expected),visited=new Set<string>(),active=new Set<string>()
 if(keys.length!==known.size||keys.some(k=>!known.has(k)))throw Error('Prerequisite inventory mismatch')
 function visit(id:string){
  if(active.has(id))throw Error('Prerequisite cycle: '+id)
  if(visited.has(id))return
  active.add(id)
  const dependencies=graph[id]
  if(!Array.isArray(dependencies)||new Set(dependencies).size!==dependencies.length)throw Error('Invalid prerequisites: '+id)
  for(const dep of dependencies){if(!known.has(dep))throw Error('Unknown prerequisite: '+dep);visit(dep)}
  active.delete(id);visited.add(id)
 }
 for(const id of keys)visit(id)
 return visited.size
}

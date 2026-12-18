import cards from './indianIntuitionLessons.json'
import cases from './lessonCases.json'

export const fields=['Title','Concepts','Worked steps','Scenario','Failure cases','Practice'] as const
const skip=new Set('the and how what for this that with from when which are why hai hain kya mein par aur kare karo kaise karein hoga kitna kitne karna liye pehle wala chahiye nahi toh'.split(' '))
const words=(s:string)=>[...new Set(s.toLowerCase().normalize('NFKC').match(/[\p{L}\p{N}]+/gu)??[])]
  .filter(w=>w.length>1&&!skip.has(w)&&!/^[0-9]+$/.test(w))

const byId = new Map(cards.flatMap(c=>c.targets.map(id=>[id,c] as const)))
export const documents=Object.entries(cases).map(([id,item])=>{
  const c=byId.get(id)!
  return {id,title:item.title,question:item.question,practice:c.practice,
    tokens:[item.title,c.mapping.flat().join(' '),c.steps.join(' '),c.scenario,c.failures.flat().join(' '),c.practice].map(words)}
})
const postings=new Map<string,Map<number,number[]>>()
documents.forEach((d,i)=>d.tokens.forEach((field,j)=>field.forEach(w=>{
  if(!postings.has(w))postings.set(w,new Map())
  const rows=postings.get(w)!
  if(!rows.has(i))rows.set(i,[])
  rows.get(i)!.push(j)
})))

export function candidates(text:string){
  const query=words(text.slice(0,400))
  const matches=new Map<number,{x:number[],hits:string[]}>()
  for(const word of query){
    const rows=postings.get(word)
    if(!rows)continue
    const idf=Math.log((documents.length+1)/(rows.size+1))
    for(const [i,columns] of rows){
      if(!matches.has(i)) matches.set(i,{x:fields.map(()=>0),hits:[]})
      const row=matches.get(i)!
      row.hits.push(word)
      for(const j of columns)row.x[j]+=idf/Math.sqrt(query.length*documents[i].tokens[j].length)
    }
  }
  return [...matches].map(([i,r])=>({doc:documents[i],...r}))
}
export function rank(text:string,weights:readonly number[]){
  return candidates(text).map(row=>{
    const contributions=row.x.map((v,i)=>v*weights[i])
    return {...row,contributions,score:contributions.reduce((a,b)=>a+b,0)}
  }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score||(a.doc.id<b.doc.id?-1:a.doc.id>b.doc.id?1:0))
}

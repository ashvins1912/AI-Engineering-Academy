import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {documents,fields,rank,candidates} from '../src/data/lessonRanker'
import cards from '../src/data/indianIntuitionLessons.json'

// Group shared analogies before splitting so different targets of one card stay together.
const testIds=new Set(cards.filter(c=>createHash('sha256').update(c.id).digest()[0]<52).flatMap(c=>c.targets))
const train=documents.filter(d=>!testIds.has(d.id))
const test=documents.filter(d=>testIds.has(d.id))
const weights=fields.map(()=>1)
const groups:number[][][]=[]
for(const d of train){
  const rows=rank(d.question,weights)
  const pos=rows.find(r=>r.doc.id===d.id)
  if(!pos) continue
  groups.push(rows.map(neg=>pos.x.map((x,i)=>x-neg.x[i])))
}
function epoch(rate:number){
  let loss=0
  for(const deltas of groups){
    const scores=deltas.map(d=>-d.reduce((sum,v,i)=>sum+v*weights[i],0))
    const peak=Math.max(...scores)
    const exps=scores.map(s=>Math.exp(s-peak))
    const total=exps.reduce((a,b)=>a+b,0)
    loss+=peak+Math.log(total)
    const gradient=weights.map(()=>0)
    deltas.forEach((d,j)=>d.forEach((x,i)=>{gradient[i]+=x*exps[j]/total}))
    weights.forEach((w,i)=>{weights[i]=Math.max(0,w+rate*(gradient[i]-.001*w))})
  }
  return loss/groups.length
}
function measure(w:number[]){
  const positions=test.map(d=>rank(d.question,w).findIndex(row=>row.doc.id===d.id)+1)
  return {top1:positions.filter(p=>p===1).length,top3:positions.filter(p=>p>0&&p<=3).length,
    noCandidate:positions.filter(p=>!p).length}
}
const baseline=measure(weights)
const initial=epoch(0)
for(let i=0;i<30;i++)epoch(.04/(1+i/10))
const final=epoch(0)
const trained=measure(weights)
assert.ok(final<initial&&test.length>=100&&groups.length>0)
assert.equal(candidates('zzzzzzzzzzzz').length,0)
const artifact={corpus:createHash("sha256").update(JSON.stringify(documents)).digest("hex"),weights:weights.map(w=>+w.toFixed(8)),train:train.length,test:test.length,groups:groups.length,
  initial:+initial.toFixed(6),final:+final.toFixed(6),baseline,trained}
assert.deepEqual(measure(artifact.weights),trained)
const file='src/data/rankerWeights.json'
if(process.argv.includes('--check'))assert.deepEqual(JSON.parse(readFileSync(file,'utf8')),artifact)
else writeFileSync(file,JSON.stringify(artifact,null,2)+'\n')
console.log(artifact)

assert.equal(documents.length,678)
assert.ok(weights.every(w=>Number.isFinite(w)&&w>=0))
for(const doc of documents){
  assert.ok(rank(doc.title,artifact.weights).some(r=>r.doc.id===doc.id),doc.id)
  const rows=rank(doc.question,artifact.weights)
  assert.ok(rows.every((r,i)=>Number.isFinite(r.score)&&r.score>0&&(!i||rows[i-1].score>=r.score)))
}
const typed=rank('retrieval recall',artifact.weights)
assert.match(typed[0].doc.title,/RAG Evaluation/)
const sample=typed[0]
assert.ok(Math.abs(sample.score-sample.x.reduce((n,x,j)=>n+x*artifact.weights[j],0))<1e-9)
assert.equal(rank(' '.repeat(400)+'retrieval',weights).length,0)
assert.equal(rank('???',weights).length,0)
console.log('All 678 titles retrievable, question scores finite and ordered, empty inputs handled')

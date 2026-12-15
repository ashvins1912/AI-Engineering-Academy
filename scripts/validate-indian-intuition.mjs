import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
const cards=JSON.parse(read('src/data/indianIntuitionLessons.json'))
const catalog=JSON.parse(read('src/data/fromScratchCatalog.json'))
const agentic=JSON.parse(read('src/data/agenticCodingLessons.json'))
const keys={source:catalog.phases.flatMap(p=>p.lessons.map(l=>'fs:'+l.id)),agentic:agentic.map(l=>'agentic:'+l.id),canonical:[]}
let stage=''
for(const line of read('src/data/curriculum.ts').split('\n')){
 const match=line.match(/id:'(stage-\d+)'/)
 if(match)stage=match[1]
 const lesson=line.match(/lesson\('([^']+)'/)
 if(lesson){assert.ok(stage);keys.canonical.push(stage+':'+lesson[1])}
}
assert.equal(keys.canonical.length,106)
assert.equal(keys.source.length,542)
assert.equal(keys.agentic.length,30)
const known=new Set(Object.values(keys).flat())
assert.equal(known.size,678)
const used=new Set(),cardIds=new Set()
const text=x=>typeof x==='string'&&x.trim().length>0
for(const card of cards){
 assert.ok(text(card.id)&&!cardIds.has(card.id));cardIds.add(card.id)
 for(const key of ['scenario','need','useCase','practice','limits'])assert.ok(text(card[key]),card.id+':'+key)
 assert.ok(card.targets.length>0)
 for(const id of card.targets){assert.ok(known.has(id)&&!used.has(id),'Unknown or duplicate target: '+id);used.add(id)}
 assert.ok(card.steps.length>=3&&card.steps.every(text))
 for(const key of ['mapping','failures','questions'])assert.ok(Array.isArray(card[key])&&card[key].every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(text)),card.id+':'+key)
 assert.ok(card.mapping.length>=3&&new Set(card.mapping.map(pair=>pair[0])).size===card.mapping.length)
 assert.ok(card.failures.length>=2&&card.failures.length<=3)
 assert.equal(card.questions.length,2)
}
for(const path of ['src/components/FromScratchAcademy.tsx','src/components/AgenticCodingMasterclass.tsx','src/components/AtlasLessonShell.tsx','src/App.tsx'])assert.ok(read(path).includes('<IndianIntuition'),path)
console.log(JSON.stringify({cards:cards.length,lessonEntries:used.size,coverage:Object.fromEntries(Object.entries(keys).map(([name,ids])=>[name,{total:ids.length,enriched:ids.filter(id=>used.has(id)).length,remaining:ids.filter(id=>!used.has(id))}]))},null,2))
assert.deepEqual([...known].filter(id=>!used.has(id)), [], 'Unenriched lesson IDs')
assert.equal(used.size,known.size)
console.log('Structural and ID validation only; not semantic review, runtime, learning-time or mastery certification.')

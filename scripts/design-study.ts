import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { designs, trace, diagram, estimate } from '../src/data/designFlow'
import { assignment, grade, evidence } from '../src/data/designAssessment'
import catalog from '../src/data/architectures.json'

assert.equal(new Set(designs.map(d=>d.title)).size,30)
assert.deepEqual(new Set(designs.flatMap(d=>d.nodes.map(n=>n.key))),new Set(Object.keys(catalog.parts)))
const chapters=designs.map((d,i)=>{
  const normal=trace(d,'normal')
  const failed=trace(d,'failure')
  const recovered=trace(d,'recovery')
  const graph=diagram(d)
  assert.equal(failed.at(-1)?.id,'ERR')
  assert.equal(failed.length,d.faultIndex+2)
  assert.equal(recovered[d.faultIndex+2].id,'FIX')
  assert.equal(recovered[d.faultIndex+3].id,'S'+d.faultIndex)
  assert.equal(recovered.at(-1)?.id,'DONE')
  for(const step of recovered){
    assert.ok(step.role && step.metric && step.input && step.output && graph.labels[step.id])
  }
  const base=estimate(d,10,2)
  assert.ok(base.capacity>0)
  assert.equal(estimate(d,10,4).capacity,base.capacity*2)
  assert.equal(estimate(d,10,4).baseline,base.baseline)
  for(let seed=0;seed<148;seed++){
    const t=assignment(i,seed)
    assert.ok(t.copies*t.budget*10>=t.ms*t.load)
    assert.ok((t.copies-1)*t.budget*10<t.ms*t.load)
    assert.deepEqual(grade(t,[String(t.baseline),String(t.copies)]),[true,true])
    assert.deepEqual(grade(t,['','NaN']),[false,false])
    assert.equal(evidence(t,['1','1'],'','').independentReview,'Pending')
  }
  return [
    '## '+(i+1)+'. '+d.title,'**Design brief** — '+d.question,d.when,'**State to preserve** — '+d.state,
    '```mermaid\n'+graph.syntax+'\n```',
    ['| Component | Responsibility | Payload out | Observe | Example time |','|---|---|---|---|---:|',
    ...normal.slice(0,-1).map(s=>'| '+[s.label,s.role,s.output,s.metric,s.ms+' ms'].join(' | ')+' |')].join('\n'),
    '### Diagnose and recover','**Simulated failure** — '+d.impact,'**Repair** — '+d.recovery,'**Verification** — '+d.verify,
    '### Interview answer',
    'I would first agree on the target for '+d.metric+'. With two copies of each component, the largest service demand comes from '+base.slow+' at '+base.ms+' ms per request. My ideal capacity estimate is 2000 / '+base.ms+' = '+base.capacity.toFixed(2)+' requests/s. The serial path takes '+base.baseline+' ms before queueing. I would measure both under realistic load.',
    d.tradeoff,'**Follow-up** — '+d.followUp,d.defense
  ].join('\n\n')
})
const intro = [
  '# AI system design · 30 interview studies',
  'Open the Academy, choose **System design & production → System design lab**, then select a case. Use **Play flow**, **Inject fault** and **Replay recovery**. Each diagram is a teaching design. Product names describe a familiar use case. Timings are invented for arithmetic practice.',
  '## How to study',
  'Pehle user ka goal aur deadline bolo. Arrow par kya data jaata hai? Kaun read ya write kar sakta hai? Agar reply late aaye toh same action do baar hoga? Ab diagram band karke apna flow draw karo. Compare the missing checks before reading the answer.',
  'For a 45-minute interview, spend 5 minutes clarifying scope, 5 estimating demand, 10 drawing the path, 10 on the bottleneck, 10 on failure and recovery, then 5 defending trade-offs. State assumptions as assumptions. Ask about peak requests, data access, latency percentiles and acceptable errors.',
  '## Reading the capacity model',
  'A worker handling one 200 ms job at a time can complete at most five such jobs per second. Two copies can complete ten. At 12 requests/s the backlog grows by about two per second. For at most 80% utilization, round 12 × 0.2 / 0.8 up to three copies. Add repeated visits to the same pool. The examples treat joined branches as one timed stage and omit real queues, human decision time, batching and network overhead. Never report these numbers as production benchmarks.',
  '## Reported failures and practice ideas',
  '- [OpenAI · March 2023](https://openai.com/index/march-20-chatgpt-outage/) describes cancellation and cached data crossing request boundaries. Test ownership after a cancelled lookup.\n- [Anthropic · September 2025](https://www.anthropic.com/research/a-postmortem-of-three-recent-issues) describes context routing and numerical problems. Compare a fixed prompt across serving pools.\n- [Cloudflare · November 2025](https://blog.cloudflare.com/18-november-2025-outage/) describes an oversized generated feature file. Check dimensions and rehearse restoring a known-good version.',
  '## Suggested route',
  'Start with 1–4 for model internals, 5–10 for evidence and modalities, 11–18 for agents and protocols, 19–25 for training and serving, and 26–30 for specialist applications. The simulated faults below are exercises.'
]
const text=[...intro,...chapters].join('\n\n')+'\n'
const path='docs/AI-System-Design.md'
if(process.argv.includes('--write')) writeFileSync(path,text)
else assert.ok(readFileSync(path,'utf8')===text,'Regenerate the design handbook with --write')
console.log(designs.length,'designs,',Object.keys(catalog.parts).length,'components,',designs.length*148,'graded scenarios validated')

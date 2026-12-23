import {StudioGame,match} from '../context/StudioGame'
import LiveRanking from './LiveRanking'
import DesignAssessment from './DesignAssessment'
import {useEffect, useMemo, useState} from 'react'
import { designs, diagram, estimate, trace, type Mode } from '../data/designFlow'
import MermaidDiagram from './MermaidDiagram'
import './DesignStudio.css'

export default function DesignStudio() {
  const [index,setIndex] = useState(0)
  return <section className="design-studio" aria-label="AI system design lab">
    <small>Architecture · {designs.length} design studies</small>
    <h2>Ek request ka safar</h2>
    <a href="?playground=mini">Build your own architecture · 50 systems</a>
    <p>Follow the data, break one component, then explain your recovery plan. These are teaching designs with illustrative timings. Named products are references. Their private implementations can differ.</p>
    <label>Choose a system
      <select value={index} onChange={e=>setIndex(Number(e.target.value))}>
        {designs.map((d,i)=><option value={i} key={d.title}>{i+1}. {d.title}</option>)}
      </select>
    </label>
    <StudioGame key={designs[index].title} round={{checks:[match('Which recovery matches this incident? '+designs[index].impact,designs[index].recovery,designs.map(d=>d.recovery),designs[index].verify)]}}/>
    <Walkthrough key={index} index={index}/>
    <LiveRanking key={"ranking"+index} example={designs[index].question}/>
    <Incidents/>
  </section>
}

function Walkthrough({index}:{index:number}) {
  const d=designs[index]
  const [mode,setMode]=useState<Mode>('normal')
  const [pos,setPos]=useState(0)
  const [playing,play]=useState(false)
  const [rps,load]=useState(10)
  const [copies,scale]=useState(2)
  const [answer,write]=useState('')
  const graph=useMemo(()=>diagram(d),[d])
  const path=useMemo(()=>trace(d,mode),[d,mode])
  const step=path[pos]
  const cost=estimate(d,rps,copies)
  const last=path.length-1
  const jump=(n:number)=>{play(false);setPos(n)}
  useEffect(()=>{
    if(!playing)return
    if(pos===last){play(false);return}
    const timer=window.setTimeout(()=>setPos(pos+1),2200)
    return ()=>window.clearTimeout(timer)
  },[playing,pos,last])
  return <>
    <article><h3>{d.title}</h3><p>{d.question}</p><strong>When and why</strong><p>{d.when}</p><strong>State and storage</strong><p>{d.state}</p></article>
    <details><summary>Read the diagram · DFD kaise samjhein?</summary>
      <p>Each box performs one operation. An arrow label names the data crossing the boundary. The dotted branch shows a possible failure and replay. In normal mode follow the numbered boxes. In fault mode the simulated request stops. In recovery mode the failed step runs again after repair.</p>
      <p>ms means milliseconds. A request spends time at each step. Throughput measures how many can finish per second. p95 is the value at or below which 95% of observed timings fall. The simulator uses illustrative service times. It cannot predict a real p95.</p>
      <p>Practice · Draw one storage boundary and one trust boundary. Identify which component owns the state, who may read it, and what happens if a reply arrives twice.</p>
    </details>
    <div className="design-controls">
      {(['normal','failure','recovery'] as const).map((m,i)=>
        <button type="button" key={m} aria-pressed={mode===m} onClick={()=>{setMode(m);jump(0)}}>
          {['Normal flow','Inject fault','Replay recovery'][i]}</button>)}
    </div>
    <div className="design-controls">
      <button type="button" onClick={()=>jump(0)}>Reset</button>
      <button type="button" disabled={!pos} onClick={()=>jump(pos-1)}>Back</button>
      <button type="button" onClick={()=>{if(pos===last)setPos(0);play(!playing)}}>{playing?'Pause':'Play flow'}</button>
      <button type="button" disabled={pos===last} onClick={()=>jump(pos+1)}>Next step</button>
    </div>
    <div className="design-columns">
      <div className="design-map">
        <MermaidDiagram syntax={graph.syntax} diagramType="flowchart" nodeLabels={graph.labels} highlightNode={step.id}/>
      </div>
      <div>
        <article className="design-detail" aria-live="polite">
          <small>Step {pos+1} of {path.length}</small>
          <h3>{step.label}</h3>
          <div className="design-packet" aria-hidden="true" key={mode+pos}><span/></div>
          <progress value={pos+1} max={path.length} aria-label="Trace position"/>
          <dl>
            <dt>Input</dt><dd>{step.input}</dd>
            <dt>Kaise kaam karta hai?</dt><dd>{step.role}</dd>
            <dt>Output</dt><dd>{step.output}</dd>
            <dt>Monitor</dt><dd>{step.metric}</dd>
          </dl>
        </article>
        <div className="design-path">{path.map((s,i)=><button type="button" key={i} aria-current={pos===i?'step':undefined}
          onClick={()=>jump(i)}>{i+1}. {s.label} {s.ms>0 && '· '+s.ms+' ms'}</button>)}</div>
      </div>
    </div>
    <details><summary>Mermaid source · copy into your design notes</summary><pre>{graph.syntax}</pre></details>
    <div className="design-columns">
      <article><h3>Simulated incident</h3><p>{d.impact}</p>
        <strong>Recovery</strong><p>{d.recovery}</p><strong>How to prove the fix</strong><p>{d.verify}</p>
        <button type="button" onClick={()=>{setMode('failure');jump(d.faultIndex+1)}}>Inspect fault in trace</button>
      </article>
      <article><h3>Capacity experiment</h3>
        <label>Arrivals per second · {rps}<input type="range" min="1" max="100" value={rps} onChange={e=>load(e.target.valueAsNumber)}/></label>
        <label>Copies per component · {copies}<input type="range" min="1" max="16" value={copies} onChange={e=>scale(e.target.valueAsNumber)}/></label>
        <output>Serial time {cost.baseline} ms · bottleneck {cost.slow} · {cost.capacity.toFixed(2)} requests/s · queue grows by {cost.backlog.toFixed(2)}/s</output>
        <p>Capacity = {copies} × 1000 / {cost.ms}. At this load the slowest component needs at least {cost.required} copies before headroom.</p>
        <p>Normal path only. One job per copy, no batching. A repeated visit adds work to the same pool. Extra copies help throughput. They do not shorten a single serial request. Measure real traffic before sizing hardware.</p>
      </article>
    </div>
    <article>

      <h3>Interview practice · defend this design</h3>
      <p>Design for {rps} requests/s. Pehle data sensitivity, peak load aur deadline clarify karo. Sketch the happy path. What fails first if the load doubles?</p>
      <label>Your 90-second answer<textarea rows={4} value={answer} maxLength={3000} onChange={e=>write(e.target.value)} placeholder="Goal, flow, limits, failure, evidence…" /></label>
      <small>Temporary notes clear when you switch systems.</small>
      <details><summary>Compare with a worked answer</summary>
        <p>I would start with this user need. {d.question} I would agree on the target for {d.metric} before picking infrastructure.</p>
        <p>{d.when} My request passes through {pathForAnswer(d)}. I would log timings and IDs at each boundary, keeping private payloads out of traces.</p>
        <p>With {copies} copies per component my estimate is {cost.capacity.toFixed(2)} requests/s. At {2*rps} requests/s the bottleneck needs at least {estimate(d,2*rps,copies).required} copies before headroom. I would load-test the estimate. {d.tradeoff}</p>
        <p>My main risk is this failure. {d.impact} {d.recovery} {d.verify}</p>
        <h4>Interviewer · {d.followUp}</h4><p>{d.defense}</p>
        <p>Self-check · Could you justify a simpler alternative, name the owner of each write and show evidence that recovery worked?</p>
      </details>
    </article>
    <DesignAssessment index={index}/>
  </>
}

function pathForAnswer(d:typeof designs[number]) {
  return trace(d,'normal').slice(0,-1).map(s=>s.label).join(', then ')
}

function Incidents(){
  return <article><h3>Industry postmortems · reported incidents</h3>
    <details><summary>Cloudflare · Bot Management feature file · November 2025</summary>
      <p>A database permission change caused duplicate entries in a generated feature file. The oversized file exceeded a limit in software handling traffic. Cloudflare stopped distributing the bad file and restored a previous version.</p>
      <p>Our design exercise · Feature file ko release artifact ki tarah validate karo. Reject duplicate keys and excessive sizes before promotion. Verify a known-good rollback while measuring request errors.</p>
      <a href="https://blog.cloudflare.com/18-november-2025-outage/">Read Cloudflare’s incident report</a></details>
    <details><summary>OpenAI · ChatGPT history and Redis · March 2023</summary>
      <p>A cancelled operation could leave a pooled Redis connection with a reply intended for a different request. Some users could see another user’s chat titles. OpenAI fixed the client bug and added checks to confirm the returned data belonged to the requesting user.</p>
      <p>Interview mein cache speed ke saath ownership bhi explain karo. Our exercise tests cancellation between send and receive using fictional users.</p>
      <a href="https://openai.com/index/march-20-chatgpt-outage/">Read OpenAI’s incident report</a></details>
    <details><summary>Anthropic · context routing and token selection · September 2025</summary>
      <p>Routing sent some requests to the wrong context pool. Separate numerical issues affected token selection. Anthropic corrected the routing and switched to exact top-k with higher precision in relevant operations.</p>
      <p>Our exercise compares identical prompts across pools and lengths. Aggregate score theek lag sakta hai jab sirf ek route affected ho. Compare output quality alongside latency.</p>
      <a href="https://www.anthropic.com/research/a-postmortem-of-three-recent-issues">Read Anthropic’s postmortem</a></details>
  </article>
}

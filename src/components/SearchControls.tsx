import { useState } from 'react'
import type { Lesson } from '../data/curriculum'
import { getLivePlaygroundForLesson } from '../data/liveCodePlaygrounds'
import { runInVirtualSandbox } from '../utils/sandboxRunner'

const ranges:Record<string,[number,number,number]> = {
  max_hops:[0,4,1],min_edge_confidence:[0,1,.01],entity_merge_threshold:[0,1,.01],
  community_level:[0,1,1],graph_weight:[0,1,.05],
  max_rounds:[1,5,1],coverage:[.1,1,.1],router_confidence_min:[.1,1,.05],max_subqueries:[1,4,1],
  max_tool_calls:[1,6,1],hop_timeout_ms:[5,300,5],min_relevance:[.1,1,.05],
  M:[1,3,1],efSearch:[1,4,1],nlist:[1,4,1],nprobe:[1,4,1],top_k:[1,50,1],quantization_bits:[1,16,1],
  rrf_k:[1,100,1],dense_weight:[0,2,.1],sparse_weight:[0,2,.1],candidate_k:[1,10,1],
  rerank_top_n:[1,10,1],rerank_tau:[0,1,.05],expansion_count:[0,3,1],multi_query_count:[1,4,1],
  min_evidence_score:[0,1,.05],max_context_tokens:[1,160,1],minimum:[0,1,.01],confidence:[0,1,.01],
  top_n:[1,8,1],min_rerank_score:[0,1,.05],rerank_timeout_ms:[10,300,10],simulated_ms:[0,500,10]
}

export default function SearchControls({lesson}:{lesson:Lesson}) {
  const lab = getLivePlaygroundForLesson(lesson,5)
  const [preset,select] = useState(0)
  const [env,update] = useState(lab.presets[0].env)
  const [output,show] = useState('')
  const [busy,setBusy] = useState(false)
  async function run() {
    setBusy(true)
    try {
      const result = await runInVirtualSandbox(lab.executableCode,env)
      show(result.errorMessage || JSON.stringify(result.artifacts[0]?.data ?? result.logs,null,2))
    } finally { setBusy(false) }
  }
  return <section className="tsg-sim-box">
    <h3>Run the local fixture</h3>
    <p>{lab.summary}</p>
    <fieldset disabled={busy} style={{minWidth:0,display:'grid',gap:10}}>
      <label>Case <select value={preset} onChange={e=>{
        const i=Number(e.target.value)
        select(i);update(lab.presets[i].env);show('')
      }}>{lab.presets.map((p,i)=><option key={p.id} value={i}>{p.label}</option>)}</select></label>
      {typeof env.allowed_relations === 'string' && <label>Allowed relations
        <select value={env.allowed_relations} onChange={e=>{update({...env,allowed_relations:e.target.value});show('')}}>
          <option value="works_for,located_in,partners_with">All three relations</option>
          <option value="works_for,located_in">Employment and location</option>
          <option value="works_for">Employment only</option>
        </select>
      </label>}
      {Object.entries(env).map(([name,value])=>{
        if (!ranges[name] || typeof value!=='number') return null
        const [min,max,step] = ranges[name]
        return <label key={name}>{name} · {value} <input type="range" min={min} max={max} step={step}
          value={value} onChange={e=>{update({...env,[name]:Number(e.target.value)});show('')}}/></label>
      })}
      <button className="bc-btn-primary" type="button" onClick={run}>Run fixture</button>
    </fieldset>
    <pre style={{overflow:'auto',maxHeight:320}} aria-live="polite">{output}</pre>
  </section>
}

import {match} from '../context/StudioGame'
import KnowledgeTransfer from './KnowledgeTransfer'
import { useEffect, useState } from 'react'
import { Activity, AlertTriangle, ArrowRight, CheckCircle2, Cloud, Database, GitBranch, Play, RotateCcw, ShieldCheck, Workflow } from 'lucide-react'
import TokenStreamTypewriter from './TokenStreamTypewriter'

type LabKey = 'rag' | 'agents' | 'finetune' | 'aws'
type Scenario = { id:string; title:string; description:string; outcome:string; diagnosis:string; fix:string; signals:string[]; failedAt?:number }
type Lab = { id:LabKey; title:string; subtitle:string; tools:string; when:string; objective:string; steps:string[]; scenarios:Scenario[]; guide:string }

const labs:Lab[] = [
 {id:'rag',title:'Production RAG',subtitle:'Ingestion → retrieval → grounded answer',tools:'Qdrant · LangSmith · Guardrails AI',when:'Use RAG for changing or private facts that must be grounded in source documents. Use deterministic code for business rules and fine-tuning for stable behavior.',objective:'Trace each evidence boundary. The model must never receive unauthorized chunks.',guide:'01-production-rag-qdrant-langsmith.md',steps:['Validate upload','Parse + preserve provenance','Chunk + embed','Qdrant hybrid retrieval','Rerank + assemble evidence','Generate grounded answer','Validate citations + ACL','Answer or abstain'],scenarios:[
 {id:'happy',title:'Healthy grounded answer',description:'A current policy chunk is indexed and authorized.',outcome:'Answer returned with document ID, page and evidence span.',diagnosis:'Parser, retrieval, tenant/ACL filter and citation checks all passed. Inspect the LangSmith trace to verify the expected chunk survived every stage.',fix:'Save this as a golden trace. Track Recall@K, citation precision and p95 latency on every release.',signals:['Recall@5 1.00','Citation validation PASS','Tenant filter PASS','p95 420 ms']},
 {id:'miss',title:'Relevant chunk not retrieved',description:'The answer exists, but a paraphrased query misses it.',outcome:'No sufficient evidence; assistant abstains.',diagnosis:'Compare dense-only and lexical-only results. Inspect embedding model/version, chunk boundaries, payload filters and top-K before changing the prompt.',fix:'Add the query to a labelled set. Test hybrid RRF and reranking independently; promote only if held-out Recall@5 improves.',signals:['Recall@5 0.40','Evidence sufficiency FAIL','Abstention PASS','Root cause: retrieval'],failedAt:3},
 {id:'acl',title:'Cross-tenant access attempt',description:'Tenant A query is crafted to match a tenant B document.',outcome:'Request denied; unauthorized evidence never enters model context.',diagnosis:'Inspect server-derived tenant identity and mandatory Qdrant filters. Never accept tenant_id from the browser or remove the filter to improve recall.',fix:'Keep fail-closed behavior. Add regression tests for forged tenant IDs, stale ACLs and reranker candidate leakage.',signals:['Tenant isolation PASS','Unauthorized chunks 0','Security event recorded','Root cause: authorization'],failedAt:3},
 {id:'citation',title:'Invalid citation',description:'Model cites a page or chunk absent from retrieved evidence.',outcome:'Citation validation rejects output; bounded repair fails; system abstains.',diagnosis:'Check prompt assembly and source/page/offset mapping. Guardrails validate output shape; trusted application code verifies citation membership.',fix:'Bind citations to retrieved chunk IDs and validate against persisted provenance. Never let repair invent evidence.',signals:['Schema validation PASS','Citation membership FAIL','Repair attempts 1/1','Root cause: grounding'],failedAt:6}
 ]},
 {id:'agents',title:'Multi-agent orchestration',subtitle:'Supervisor → specialist → checkpoint → approval',tools:'LangGraph · LangSmith · FastMCP',when:'Use multiple agents only when specialist capabilities or independent parallel work improve results enough to justify coordination overhead. A deterministic chain is better for fixed steps.',objective:'Follow a bounded graph and inspect where persistence, budgets and approval belong.',guide:'02-multi-agent-langgraph.md',steps:['Validate goal + policy','Supervisor plans bounded task','Route to specialist','Worker calls scoped tool','Validate typed result','Persist checkpoint','Human approval if needed','Synthesize + trace'],scenarios:[
 {id:'happy',title:'Bounded research completes',description:'Research and analysis workers return typed, evidence-linked results.',outcome:'Supervisor synthesizes a cited result and terminates within budget.',diagnosis:'Inspect node spans, worker contracts, evidence IDs, step counter and final transition.',fix:'Keep the deterministic baseline. Add workers only when evaluation shows measurable gains over a single agent.',signals:['Graph status DONE','Steps 5 / 8','Evidence references valid','Tool calls 2']},
 {id:'loop',title:'Supervisor enters a loop',description:'A worker repeatedly asks for the same task to be delegated.',outcome:'Graph stops at the configured step budget.',diagnosis:'Inspect conditional edges, completion criteria, duplicate task fingerprints and remaining_steps. Model instructions alone do not guarantee termination.',fix:'Add explicit terminal conditions, deduplicate tasks and cap recursion, tokens and wall-clock time. Keep a repeated-worker regression fixture.',signals:['BUDGET_EXHAUSTED','Steps 8 / 8','Duplicate task detected','Root cause: routing'],failedAt:4},
 {id:'sideeffect',title:'Duplicate action after resume',description:'Process restarts after checkpoint but before recording tool result.',outcome:'Idempotency key prevents the side effect from being applied twice.',diagnosis:'Checkpoint persistence does not make an external API exactly-once. Inspect intent/result records, idempotency key and transaction boundary.',fix:'Use an idempotent tool contract and persist action intent/result. Revalidate authorization on resume.',signals:['Checkpoint restored','Duplicate request detected','Side effect count 1','Root cause: recovery'],failedAt:5},
 {id:'approval',title:'Human approval denied',description:'Reviewer rejects a consequential action proposed by the agent.',outcome:'Graph resumes into safe cancellation; no external action runs.',diagnosis:'Inspect canonical action payload, approver, expiry and approval binding. Changed arguments require new approval.',fix:'Show exact target, arguments and impact. Bind approval to action hash, expire it and re-authorize before execution.',signals:['Approval DENIED','External calls 0','Audit event written','Root cause: policy gate'],failedAt:6}
 ]},
 {id:'finetune',title:'Fine-tuning decision lab',subtitle:'Dataset → baseline → LoRA/QLoRA → release gate',tools:'Transformers · Hugging Face PEFT · TRL',when:'Fine-tune for stable task behavior, format or style after prompt/schema approaches fail. Use RAG for changing facts and code for deterministic rules.',objective:'Decide whether tuning is justified, then inspect data, baseline and release checks.',guide:'03-fine-tuning-lora-qlora.md',steps:['Classify failure type','Check RAG / prompt / code alternatives','Validate dataset + splits','Measure base-model baseline','Configure LoRA / QLoRA','Train controlled experiment','Evaluate held-out regressions','Package adapter or reject'],scenarios:[
 {id:'happy',title:'Adapter passes release gate',description:'Representative examples improve a stable classification task.',outcome:'Versioned adapter approved with evaluation report and rollback target.',diagnosis:'Compare base and adapter on identical held-out examples, tokenizer/template and decoding settings.',fix:'Ship immutable base revision, adapter hash, dataset fingerprint, training config and evaluation report.',signals:['F1 +6.2 points','Schema validity 99.1%','Safety regression none','Release APPROVED']},
 {id:'leak',title:'Train/test leakage',description:'Near-duplicate examples from one customer occur in train and test.',outcome:'Evaluation invalidated; adapter is not released.',diagnosis:'Inspect split strategy and source grouping. Random row splits leak paraphrases and same-entity examples.',fix:'Split by customer/source/time or scenario family, rebuild holdout and rerun baseline plus adapter.',signals:['Duplicate overlap 14%','Evaluation validity FAIL','Release BLOCKED','Root cause: dataset'],failedAt:2},
 {id:'overfit',title:'Training loss improves, quality falls',description:'Training loss falls while held-out performance worsens.',outcome:'Experiment rejected; base model remains active.',diagnosis:'Inspect train/validation gap, epochs, learning rate, data diversity and target modules. Training loss is not a release metric.',fix:'Reduce epochs or learning rate, improve examples, use early stopping and compare with unchanged baseline.',signals:['Train loss -31%','Held-out F1 -4 points','Generalization FAIL','Root cause: overfit'],failedAt:6},
 {id:'wrongfit',title:'RAG problem mistaken for tuning',description:'Model gives outdated policy facts that change monthly.',outcome:'Do not fine-tune; use retrieval with freshness and citations.',diagnosis:'The defect is stale knowledge, not stable behavior. An adapter would freeze old facts into the model.',fix:'Build versioned RAG with freshness, access filters and retrieval evaluation.',signals:['Fact volatility HIGH','Tuning suitability LOW','Recommendation RAG','Compute spend avoided'],failedAt:1}
 ]},
 {id:'aws',title:'AWS deployment simulator',subtitle:'Container → ECR → ECS → health checks → rollback',tools:'Docker · ECR · ECS Fargate · IAM · CloudWatch',when:'Use ECS Fargate for containerized APIs when managed orchestration fits. Measure before adding GPUs, autoscaling or extra managed services.',objective:'Walk through deployment boundaries without creating cloud resources.',guide:'04-aws-deployment.md',steps:['Build non-root container','Assume scoped CI role via OIDC','Push immutable image to ECR','Deploy ECS task revision','Validate IAM + secrets','Check ALB target health','Run API + AI smoke tests','Promote or rollback'],scenarios:[
 {id:'happy',title:'Healthy canary deployment',description:'Scanned image deploys by digest and passes API + AI checks.',outcome:'Candidate promoted; previous task definition retained.',diagnosis:'Inspect image digest, task revision, target health, error rate, latency and AI evaluation gate.',fix:'Promote gradually. Retain immutable artifacts, alarms, known-good revision and rollback instructions.',signals:['Healthy targets 3/3','5xx rate 0.1%','AI smoke tests PASS','Release PROMOTED']},
 {id:'health',title:'ALB returns 503',description:'Tasks start but fail target group health checks.',outcome:'Promotion blocked; circuit breaker rolls back candidate.',diagnosis:'Compare container port, target port, health path, startup time, security group source and readiness dependencies.',fix:'Keep liveness independent of dependencies; use bounded readiness checks. Allow task ingress only from ALB security group.',signals:['Healthy targets 0/2','HTTP 503','Promotion BLOCKED','Root cause: health check'],failedAt:5},
 {id:'iam',title:'ECR image pull denied',description:'ECS cannot pull candidate image due to execution-role policy.',outcome:'Task fails before serving; previous revision remains active.',diagnosis:'Inspect task execution role (not task role), ECR repository policy, region, image URI and token permissions.',fix:'Grant narrowly scoped pull actions to execution role and test CI OIDC role assumption.',signals:['Image pull DENIED','Task starts 0','Rollback retained','Root cause: IAM'],failedAt:2},
 {id:'oom',title:'Task memory exhaustion',description:'Container exceeds memory during model load or concurrent requests.',outcome:'Candidate fails health checks and rolls back.',diagnosis:'Inspect memory high-water mark, model footprint, concurrency, batch size and startup loading.',fix:'Reduce concurrency or model footprint; externalize inference where appropriate. Load-test and estimate cost before scaling.',signals:['Memory 100% limit','Container exit 137','Promotion BLOCKED','Root cause: capacity'],failedAt:3}
 ]}
]

const iconFor = (id:LabKey) => id==='rag'?Database:id==='agents'?Workflow:id==='finetune'?Activity:Cloud
const questions:Record<LabKey,{prompt:string;options:string[];answer:number;explanation:string}> = {
 rag:{prompt:'A matching document belongs to another tenant. What should happen?',options:['Return it but hide the citation','Exclude it with a server-derived ACL filter','Ask the model whether access is allowed'],answer:1,explanation:'Authorization belongs in trusted backend filters before evidence reaches the model.'},
 agents:{prompt:'What prevents a resumed graph from repeating an external side effect?',options:['A checkpoint alone','A longer system prompt','Idempotency plus durable intent/result tracking'],answer:2,explanation:'Checkpoints restore state; idempotency and durable result tracking protect external side effects.'},
 finetune:{prompt:'Facts change weekly. What is the best first choice?',options:['Fine-tune on last week’s facts','Use versioned RAG or an approved live API','Increase LoRA rank'],answer:1,explanation:'Frequently changing knowledge belongs in retrieval or a live source, not model weights.'},
 aws:{prompt:'ECS cannot pull an ECR image. What should you inspect first?',options:['Task execution role and ECR repository policy','End-user application role','Load balancer TLS certificate'],answer:0,explanation:'The ECS task execution role is used for image pulls; the task role is for app runtime access.'}
}

const validLabIds = new Set<LabKey>(labs.map(lab => lab.id))
const loadCompleted = ():string[] => {
 try {
  const parsed: unknown = JSON.parse(localStorage.getItem('ai-academy.production-labs.v1') || '[]')
  if (!Array.isArray(parsed)) return []
  return [...new Set(parsed.filter((value): value is LabKey => typeof value === 'string' && validLabIds.has(value as LabKey)))]
 } catch { return [] }
}

export default function ProductionLabs() {
 const [activeId,setActiveId]=useState<LabKey>('rag')
 const [scenarioId,setScenarioId]=useState('happy')
 const [ran,setRan]=useState(false)
 const [completed,setCompleted]=useState<string[]>(loadCompleted)
 useEffect(()=>{try{localStorage.setItem('ai-academy.production-labs.v1',JSON.stringify(completed))}catch{/* Keep the lab usable when browser storage is unavailable. */}},[completed])
 const [configValue,setConfigValue]=useState(8)
 const [selectedAnswer,setSelectedAnswer]=useState<number|null>(null)
 const [answerChecked,setAnswerChecked]=useState(false)
 const active=labs.find(l=>l.id===activeId) ?? labs[0]
 const configLabel=activeId==='rag'?'Candidate top-K':activeId==='agents'?'Maximum graph steps':activeId==='finetune'?'Training epochs':'Desired ECS task count'
 const configUnit=activeId==='rag'?'chunks':activeId==='agents'?'steps':activeId==='finetune'?'epochs':'tasks'
 const configMin=activeId==='rag'?2:activeId==='agents'?2:1
 const configMax=activeId==='rag'?20:activeId==='agents'?16:activeId==='finetune'?8:6
 const scenario=active.scenarios.find(s=>s.id===scenarioId) ?? active.scenarios[0]
 const quiz=questions[activeId]
 const Icon=iconFor(active.id)
 const reset=()=>setRan(false)
 const chooseLab=(id:LabKey)=>{setActiveId(id);setScenarioId('happy');setRan(false);setConfigValue(id==='rag'?8:id==='agents'?8:id==='finetune'?3:2);setSelectedAnswer(null);setAnswerChecked(false)}
 const stateAt=(index:number)=>!ran?'idle':scenario.failedAt===undefined?'passed':index<scenario.failedAt?'passed':index===scenario.failedAt?'failed':'blocked'
 const markComplete=()=>setCompleted(old=>old.includes(active.id)?old:[...old,active.id])
 const passed=ran?(scenario.failedAt===undefined?active.steps.length:scenario.failedAt):0

 return <section className="production-labs" id="production-labs">
  <div className="production-labs-heading"><div><span className="eyebrow">PRODUCTION PRACTICE STUDIO</span><h2>Build, break, diagnose and improve</h2><p>Visual simulations of production engineering decisions. They do not call external services or execute learner code.</p></div><div className="production-progress"><strong>{completed.length}/4</strong><span>labs explored</span></div></div>
  <div className="production-lab-tabs" role="tablist" aria-label="Production engineering labs">
   {labs.map(l=>{const TabIcon=iconFor(l.id);return <button key={l.id} role="tab" aria-selected={activeId===l.id} className={activeId===l.id?'active':''} onClick={()=>chooseLab(l.id)}><TabIcon size={16}/><span>{l.title}</span>{completed.includes(l.id)&&<CheckCircle2 size={14}/>}</button>})}
  </div>
  <div className="production-lab-card">
   <div className="production-lab-intro"><div className="production-lab-icon"><Icon size={22}/></div><div><h3>{active.title}</h3><p>{active.subtitle}</p><span>{active.tools}</span></div></div>
   <details className="kt-studio-disclosure"><summary>Topic game and independent practice — {active.title}</summary><KnowledgeTransfer key={'production:'+active.id+':'+scenario.id} lessonId={'production:'+active.id+':'+scenario.id} title={active.title+' — '+scenario.title} studio={{check:match(scenario.description+" Which diagnosis fits?",scenario.diagnosis,active.scenarios.map(s=>s.diagnosis),scenario.fix),overview:active.when,trace:active.steps.join(' → '),practice:scenario.description,risk:scenario.diagnosis+' — '+scenario.fix,goal:active.objective+' Observe: '+scenario.signals.join(', ')}}/></details>
   <div className="production-when"><strong>When should you use this?</strong><p>{active.when}</p></div>
   <div className="production-lab-grid">
    <div className="production-lab-work">
     <div className="production-lab-section-title"><strong>1. Choose a scenario</strong><span>Healthy run or controlled failure injection</span></div>
     <div className="production-scenario-list">{active.scenarios.map(s=><button key={s.id} className={scenarioId===s.id?'selected':''} onClick={()=>{setScenarioId(s.id);setRan(false);setSelectedAnswer(null);setAnswerChecked(false)}}><span className={s.failedAt===undefined?'scenario-dot healthy':'scenario-dot warning'}/><span><b>{s.title}</b><small>{s.description}</small></span></button>)}</div>
     <div className="production-config"><label htmlFor="production-config-slider"><strong>Experiment configuration</strong><span>{configLabel}: <b>{configValue} {configUnit}</b></span></label><input id="production-config-slider" type="range" min={configMin} max={configMax} value={configValue} onChange={e=>{setConfigValue(Number(e.target.value));setRan(false)}}/><div><span>{configMin}</span><span>{configMax}</span></div></div>
     <div className="production-lab-section-title"><strong>2. Run the visual trace</strong><span>{active.objective}</span></div>
     <div className="production-flow">{active.steps.map((step,i)=>{const state=stateAt(i);return <div key={step} className={`production-flow-step ${state}`}><span className="production-flow-number">{state==='passed'?<CheckCircle2 size={15}/>:state==='failed'?<AlertTriangle size={15}/>:i+1}</span><span>{step}</span>{i<active.steps.length-1&&<ArrowRight size={14} className="production-flow-arrow"/>}</div>})}</div>
     <div className="production-run-controls"><button className="production-run" onClick={()=>setRan(true)}><Play size={15}/> Run scenario</button><button className="production-reset" onClick={reset}><RotateCcw size={14}/> Reset trace</button><span className={`production-run-status ${ran?(scenario.failedAt===undefined?'ok':'warn'):''}`}>{!ran?'Ready to simulate':scenario.failedAt===undefined?'Successful run':'Failure reproduced'}</span></div>
    </div>
    <aside className="production-lab-observe"><div className="production-observe-head"><span><Activity size={15}/> TRACE INSPECTOR</span><span className={`trace-pill ${ran?(scenario.failedAt===undefined?'ok':'warn'):''}`}>{ran?(scenario.failedAt===undefined?'PASS':'DEGRADED'):'IDLE'}</span></div>
     {!ran?<div className="production-empty-trace"><GitBranch size={25}/><strong>Waiting for a run</strong><p>Choose a scenario and run it to inspect the execution path, error boundary and recovery recommendation.</p></div>:<>
      <div className="production-outcome">
        <TokenStreamTypewriter
          text={scenario.outcome}
          streamKey={`prod-${active.id}-${scenario.id}-${configValue}`}
          label="OBSERVED OUTCOME"
          variant="prose"
          tokenDelayMs={28}
        />
      </div>
      <div className="production-diagnosis"><strong><AlertTriangle size={15}/> Root-cause analysis</strong><p>{scenario.diagnosis}</p></div>
      <div className="production-recommendation"><strong><ShieldCheck size={15}/> Recommended fix / improvement</strong><p>{scenario.fix}</p></div>
      <div className="production-metrics"><strong>SIMULATED SIGNALS</strong>{scenario.signals.map(x=><span key={x}>{x}</span>)}<span>{configLabel}: {configValue} {configUnit}</span></div>
      <div className="production-run-summary"><span>{passed}/{active.steps.length} stages completed before stop</span><span>{scenario.failedAt===undefined?'No failure injected':`Failure at step ${scenario.failedAt+1}`}</span></div>
      <div className="production-mastery"><strong>Mastery check</strong><p>{quiz.prompt}</p><div>{quiz.options.map((option,index)=><button key={option} className={selectedAnswer===index?'selected':''} onClick={()=>{setSelectedAnswer(index);setAnswerChecked(false)}}>{String.fromCharCode(65+index)}. {option}</button>)}</div><button className="production-check-answer" disabled={selectedAnswer===null} onClick={()=>setAnswerChecked(true)}>Check answer</button>{answerChecked&&<p className={selectedAnswer===quiz.answer?'mastery-correct':'mastery-incorrect'}>{selectedAnswer===quiz.answer?'Correct. ':'Try again. '}{quiz.explanation}</p>}</div>
      <button className="production-complete" disabled={!answerChecked||selectedAnswer!==quiz.answer} onClick={markComplete}><CheckCircle2 size={15}/>{completed.includes(active.id)?'Mastery completed':'Complete mastery check'}</button>
     </>}
    </aside>
   </div>
   <div className="production-lab-footer"><strong>Go deeper</strong><a href={`https://github.com/ashvins1912/AI-Engineering-Academy/blob/main/docs/production-playbooks/${active.guide}`} target="_blank" rel="noreferrer">Open the implementation playbook <ArrowRight size={14}/></a></div>
  </div>
  <div className="production-labs-note"><ShieldCheck size={15}/> Safe learning mode: scenarios are simulated in the browser. Real vector databases, model training and AWS deployment remain separate hands-on exercises requiring approved credentials and infrastructure.</div>
 </section>
}

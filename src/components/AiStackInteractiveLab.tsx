import KnowledgeTransfer from './KnowledgeTransfer'
import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  Download,
  Eye,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Send,
  Terminal,
  Wrench,
  Zap
} from 'lucide-react'
import {
  AI_STACK_MODULES,
  JARGON_DICTIONARY,
  type StackModuleData,
  type StackModuleId
} from '../data/aiStackModules'

function buildStandaloneSimulatorHtml(mod: StackModuleData): string {
  const safeTitle = mod.title.replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const payload = JSON.stringify({
    title: mod.title,
    analogyTheme: mod.analogyTheme,
    nodes: mod.simulatorNodes,
    edges: mod.simulatorEdges,
    codeLines: mod.pythonCode.split('\n'),
    normalSteps: mod.normalSteps,
    failureRetrySteps: mod.failureRetrySteps,
    defaultPrompt: mod.defaultPrompt
  }).replace(/<\/script/gi, '<\\/script')

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${safeTitle} — Interactive Visual Simulator</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #090D16; color: #F1F5F9; padding: 24px; }
  .wrap { max-width: 1180px; margin: 0 auto; display: grid; gap: 18px; }
  .card { background: #0F172A; border: 1px solid #1E293B; border-radius: 14px; padding: 18px; }
  h1 { margin: 0 0 6px; font-size: 22px; }
  p { margin: 0; color: #94A3B8; font-size: 14px; line-height: 1.6; }
  .controls { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 12px; }
  input { flex: 1; min-width: 240px; padding: 9px 12px; border-radius: 8px; border: 1px solid #334155; background: #090D16; color: #F8FAFC; font-size: 13px; }
  button { padding: 9px 14px; border-radius: 8px; border: 1px solid #334155; background: #131E33; color: #E2E8F0; font-weight: 600; font-size: 12.5px; cursor: pointer; }
  button.primary { background: #38BDF8; color: #090D16; border-color: #38BDF8; }
  button.warn { border-color: #F59E0B; color: #FDE68A; }
  svg { width: 100%; height: auto; display: block; background: #090D16; border: 1px solid #1E293B; border-radius: 12px; }
  .split { display: grid; grid-template-columns: 1.25fr 1fr; gap: 16px; }
  @media (max-width: 860px) { .split { grid-template-columns: 1fr; } }
  .code-box { background: #090D16; border: 1px solid #1E293B; border-radius: 10px; padding: 12px; max-height: 360px; overflow: auto; font: 12px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace; }
  .line { display: flex; gap: 10px; padding: 1px 6px; border-radius: 4px; white-space: pre; }
  .line.hl { background: rgba(56, 189, 248, 0.18); color: #F8FAFC; }
  .ln { color: #64748B; min-width: 24px; text-align: right; user-select: none; }
  pre.json { margin: 0; background: #090D16; border: 1px solid #1E293B; border-radius: 10px; padding: 12px; color: #BAE6FD; font: 12px/1.55 ui-monospace, monospace; overflow: auto; }
  .narration { margin-top: 12px; padding: 12px 14px; border: 1px solid #334155; border-radius: 10px; background: #0B1323; font-size: 13.5px; line-height: 1.6; }
  .narration strong { color: #38BDF8; display: block; margin-bottom: 4px; }
  .spans { display: grid; gap: 8px; margin-top: 12px; }
  .span-row { padding: 8px 10px; border: 1px solid #1E293B; border-radius: 8px; background: #090D16; font: 12px/1.5 ui-monospace, monospace; }
</style>
</head>
<body>
<div class="wrap">
  <div class="card">
    <h1 id="title"></h1>
    <p id="subtitle"></p>
    <div class="controls">
      <input id="promptInput" type="text" />
      <button class="primary" id="playBtn">Send Prompt (Auto-Play)</button>
      <button id="prevBtn">Prev</button>
      <button id="nextBtn">Next Step</button>
      <button class="warn" id="failBtn">Simulate Failure / Retry</button>
      <button id="resetBtn">Reset</button>
    </div>
  </div>
  <div class="card">
    <svg id="canvas" viewBox="0 0 900 300"></svg>
    <div class="narration" id="narration"></div>
  </div>
  <div class="split">
    <div class="card">
      <strong style="display:block;margin-bottom:8px;font-size:13px;">Live Executing Python Code</strong>
      <div class="code-box" id="codeBox"></div>
    </div>
    <div class="card">
      <strong style="display:block;margin-bottom:8px;font-size:13px;">Live JSON State &amp; Observability Trace</strong>
      <pre class="json" id="stateBox"></pre>
      <div class="spans" id="spanList"></div>
    </div>
  </div>
</div>
<script>
const DATA = ${payload};
let mode = "normal";
let stepIdx = 0;
let timer = null;
const promptInput = document.getElementById("promptInput");
document.getElementById("title").textContent = DATA.title;
document.getElementById("subtitle").textContent = "Everyday Analogy: " + DATA.analogyTheme + " — Step through data flow, code highlights, and live traces.";
promptInput.value = DATA.defaultPrompt;

function getSteps() { return mode === "failure" ? DATA.failureRetrySteps : DATA.normalSteps; }

function render() {
  const steps = getSteps();
  const cur = steps[Math.min(stepIdx, steps.length - 1)];
  const svg = document.getElementById("canvas");
  const nodeMap = Object.fromEntries(DATA.nodes.map(n => [n.id, n]));
  let html = "";
  DATA.edges.forEach(e => {
    const a = nodeMap[e.from], b = nodeMap[e.to];
    if (!a || !b) return;
    const active = cur.edgeFrom === e.from && cur.edgeTo === e.to;
    html += '<line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'" stroke="'+(active ? '#38BDF8' : '#334155')+'" stroke-width="'+(active ? 3 : 1.5)+'" stroke-dasharray="'+(active ? '6 4' : '')+'" />';
    if (active) {
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - 10;
      html += '<circle cx="'+mx+'" cy="'+(my+10)+'" r="6" fill="#38BDF8" />';
      html += '<text x="'+mx+'" y="'+my+'" text-anchor="middle" fill="#7DD3FC" font-size="11" font-family="monospace">'+cur.packetLabel+'</text>';
    }
  });
  DATA.nodes.forEach(n => {
    const active = n.id === cur.activeNodeId;
    const stroke = active ? (cur.traceSpan.status === "RETRY" ? "#F59E0B" : "#38BDF8") : "#334155";
    const fill = active ? "#16243E" : "#0F172A";
    html += '<g transform="translate('+(n.x-76)+','+(n.y-32)+')">';
    html += '<rect width="152" height="64" rx="10" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+(active ? 2.5 : 1.2)+'" />';
    html += '<text x="76" y="25" text-anchor="middle" fill="#F8FAFC" font-size="12.5" font-weight="700">'+n.label+'</text>';
    html += '<text x="76" y="42" text-anchor="middle" fill="#94A3B8" font-size="10.5">'+n.sublabel+'</text>';
    html += '<text x="76" y="56" text-anchor="middle" fill="#38BDF8" font-size="9.5" font-family="monospace">'+n.analogy+'</text>';
    html += '</g>';
  });
  svg.innerHTML = html;

  document.getElementById("narration").innerHTML = '<strong>'+cur.title+'</strong><div>'+cur.plainNarration+'</div><div style="color:#7DD3FC;margin-top:4px;font-size:12.5px;">'+cur.analogyCaption+'</div>';

  const hl = new Set(cur.highlightLines);
  document.getElementById("codeBox").innerHTML = DATA.codeLines.map((line, i) => {
    const num = i + 1;
    const esc = line.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
    return '<div class="line '+(hl.has(num) ? 'hl' : '')+'"><span class="ln">'+num+'</span><span>'+esc+'</span></div>';
  }).join("");

  const stateObj = Object.assign({}, cur.stateSnapshot, { live_prompt: promptInput.value });
  document.getElementById("stateBox").textContent = JSON.stringify(stateObj, null, 2);

  document.getElementById("spanList").innerHTML = steps.slice(0, stepIdx + 1).map(s =>
    '<div class="span-row"><strong>['+s.traceSpan.status+']</strong> '+s.traceSpan.span+' — '+s.traceSpan.latencyMs+'ms | '+s.traceSpan.costUsd+'<br><span style="color:#94A3B8;">'+s.traceSpan.note+'</span></div>'
  ).join("");
}

function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
document.getElementById("playBtn").onclick = () => {
  stopTimer(); mode = "normal"; stepIdx = 0; render();
  timer = setInterval(() => {
    if (stepIdx < getSteps().length - 1) { stepIdx++; render(); } else { stopTimer(); }
  }, 1900);
};
document.getElementById("failBtn").onclick = () => {
  stopTimer(); mode = "failure"; stepIdx = 0; render();
  timer = setInterval(() => {
    if (stepIdx < getSteps().length - 1) { stepIdx++; render(); } else { stopTimer(); }
  }, 2100);
};
document.getElementById("prevBtn").onclick = () => { stopTimer(); stepIdx = Math.max(0, stepIdx - 1); render(); };
document.getElementById("nextBtn").onclick = () => { stopTimer(); stepIdx = Math.min(getSteps().length - 1, stepIdx + 1); render(); };
document.getElementById("resetBtn").onclick = () => { stopTimer(); mode = "normal"; stepIdx = 0; render(); };
promptInput.oninput = () => render();
render();
</script>
</body>
</html>`
}

interface AiStackInteractiveLabProps {
  initialModuleId?: StackModuleId
  onLaunchVirtualLab?: () => void
  onOpenPlainEnglishGuides?: () => void
}

const MASTERY_STORAGE_KEY = 'ai-academy.stack-modules-done.v1'

function readMasteredModules(): StackModuleId[] {
  try {
    const raw = localStorage.getItem(MASTERY_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const valid = new Set(AI_STACK_MODULES.map(m => m.id))
    return [...new Set(parsed.filter((v): v is StackModuleId => typeof v === 'string' && valid.has(v as StackModuleId)))]
  } catch {
    return []
  }
}

export default function AiStackInteractiveLab({
  initialModuleId,
  onLaunchVirtualLab,
  onOpenPlainEnglishGuides
}: AiStackInteractiveLabProps) {
  const [activeModuleId, setActiveModuleId] = useState<StackModuleId>(
    initialModuleId ?? 'module-1-big-picture'
  )
  const [masteredIds, setMasteredIds] = useState<StackModuleId[]>(() => readMasteredModules())
  const [osTab, setOsTab] = useState<'mac' | 'win'>('mac')
  const [simMode, setSimMode] = useState<'normal' | 'failure'>('normal')
  const [cameraMode, setCameraMode] = useState<'langfuse' | 'langsmith'>('langfuse')
  const [stepIdx, setStepIdx] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [customPrompt, setCustomPrompt] = useState(AI_STACK_MODULES[0].defaultPrompt)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  // Interactive Jargon Translator input
  const [jargonInput, setJargonInput] = useState('')
  const [showTranslator, setShowTranslator] = useState(false)

  useEffect(() => {
    if (initialModuleId) {
      setActiveModuleId(initialModuleId)
    }
  }, [initialModuleId])

  useEffect(() => {
    try {
      localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(masteredIds))
    } catch {
      // Storage may be unavailable; keep in-memory progress functional.
    }
  }, [masteredIds])

  const mod = useMemo(
    () => AI_STACK_MODULES.find(m => m.id === activeModuleId) ?? AI_STACK_MODULES[0],
    [activeModuleId]
  )

  const isMastered = masteredIds.includes(mod.id)
  const toggleMastered = (id: StackModuleId) => {
    setMasteredIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  const steps = simMode === 'failure' ? mod.failureRetrySteps : mod.normalSteps
  const activeStep = steps[Math.min(stepIdx, steps.length - 1)]
  const codeLines = useMemo(() => mod.pythonCode.split('\n'), [mod.pythonCode])
  const nodeMap = useMemo(
    () => Object.fromEntries(mod.simulatorNodes.map(n => [n.id, n])),
    [mod.simulatorNodes]
  )

  // Reset simulator state cleanly when switching modules
  useEffect(() => {
    setSimMode('normal')
    setStepIdx(0)
    setIsPlaying(false)
    setCustomPrompt(mod.defaultPrompt)
  }, [mod])

  // Auto-advance simulator animation
  useEffect(() => {
    if (!isPlaying) return
    const timer = window.setInterval(() => {
      setStepIdx(prev => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false)
          return prev
        }
        return prev + 1
      })
    }, 2000)
    return () => window.clearInterval(timer)
  }, [isPlaying, steps.length])

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(key)
      window.setTimeout(() => setCopiedId(prev => (prev === key ? null : prev)), 1800)
    } catch {
      setCopiedId(null)
    }
  }

  const handleDownloadStandalone = () => {
    const html = buildStandaloneSimulatorHtml(mod)
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${mod.id}-simulator.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleTriggerToolStep = () => {
    setIsPlaying(false)
    setSimMode('normal')
    const actionNodes = new Set([
      'mcp',
      'http',
      'retriever',
      'hitl',
      'pydantic',
      'tools',
      'backend',
      'stream',
      'eval',
      'observe',
      'embed'
    ])
    const toolIdx = mod.normalSteps.findIndex(s => actionNodes.has(s.activeNodeId))
    setStepIdx(toolIdx >= 0 ? toolIdx : Math.min(2, mod.normalSteps.length - 1))
  }

  const handleSimulateFailure = () => {
    setSimMode('failure')
    setStepIdx(0)
    setIsPlaying(true)
  }

  const handleSendPromptPlay = () => {
    setSimMode('normal')
    setStepIdx(0)
    setIsPlaying(true)
  }

  const liveStateJson = useMemo(() => {
    const merged = {
      ...activeStep.stateSnapshot,
      ...(customPrompt.trim() ? { live_user_prompt: customPrompt.trim() } : {}),
      observability_camera:
        cameraMode === 'langfuse'
          ? 'Langfuse (Self-Hosted · 100% Private VPC)'
          : 'LangSmith (Cloud · 30s API Key Setup)'
    }
    return JSON.stringify(merged, null, 2)
  }, [activeStep.stateSnapshot, customPrompt, cameraMode])

  const detectedJargon = useMemo(() => {
    const q = jargonInput.trim().toLowerCase()
    if (!q) return []
    return JARGON_DICTIONARY.filter(entry =>
      entry.keywords.some(kw => q.includes(kw))
    )
  }, [jargonInput])

  const highlightSet = useMemo(
    () => new Set(activeStep.highlightLines),
    [activeStep.highlightLines]
  )

  return (
    <div className="a5-studio">
      {/* Studio Intro Header */}
      <header className="a5-header">
        <div className="a5-header-copy">
          <div className="bc-meta-line">
            <span>5-Step Interactive AI Architecture Studio · 10 Modules (100% Coverage)</span>
            <span aria-hidden="true">·</span>
            <span>LangChain · LangGraph · MCP · Gradio · LangSmith · Langfuse · RAG · Agents · LLMs</span>
          </div>
          <h2>From Dense AI Jargon to Everyday Analogies, Runnable Code &amp; Live Visual Simulation</h2>
          <p>
            All 10 core AI orchestration &amp; observability topics follow our exact 5-step method:
            (1) Everyday Translation, (2) Correlated Real-Life Story, (3) Virtual Environment &amp;
            Commented Live Code, (4) Animated Visual Simulator with Line-by-Line Code Highlighting &amp;
            Live JSON Traces, and (5) Ecosystem Connection.
          </p>
        </div>
        <div className="a5-header-actions">
          <button
            type="button"
            className={`pe-seg-btn ${showTranslator ? 'active' : ''}`}
            onClick={() => setShowTranslator(v => !v)}
          >
            <Zap size={14} />
            <span>{showTranslator ? 'Hide Jargon Translator' : 'Translate Any Code / Jargon'}</span>
          </button>
          {onOpenPlainEnglishGuides && (
            <button type="button" className="pe-seg-btn" onClick={onOpenPlainEnglishGuides}>
              <span>5 Field Guides</span>
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      </header>

      {/* Optional Interactive Jargon / Code Paste Translator */}
      {showTranslator && (
        <section className="a5-translator" aria-label="Paste technical text or code for plain-English translation">
          <div className="a5-translator-head">
            <div>
              <span className="pe-kicker sky">Instant Jargon-to-Everyday Translator</span>
              <h3>Paste Any Technical Snippet or Concept Terms (e.g., StateGraph, MultiServerMCPClient, Langfuse, RBAC)</h3>
            </div>
            <div className="pe-btn-row">
              <button
                type="button"
                className="pe-seg-btn"
                onClick={() =>
                  setJargonInput(
                    'StateGraph with MemorySaver checkpointer calling MultiServerMCPClient tools over stdio, wrapped in Gradio UI and traced in Langfuse'
                  )
                }
              >
                Load Sample Snippet
              </button>
              {jargonInput && (
                <button type="button" className="pe-seg-btn" onClick={() => setJargonInput('')}>
                  Clear
                </button>
              )}
            </div>
          </div>
          <textarea
            className="a5-textarea"
            rows={3}
            value={jargonInput}
            onChange={e => setJargonInput(e.target.value)}
            placeholder="Paste technical text or Python code here (e.g., Gradio, LangGraph, MCP, LCEL, Pydantic, LangSmith, Langfuse, RAG, ReAct, Ollama, Eval, SSE)..."
          />
          {jargonInput.trim().length > 0 && (
            <div className="a5-translator-results">
              {detectedJargon.length > 0 ? (
                <div className="a5-trans-grid">
                  {detectedJargon.map(item => (
                    <div key={item.term} className="a5-trans-card">
                      <div className="a5-trans-top">
                        <strong>{item.term}</strong>
                        <span>{item.teamRole}</span>
                      </div>
                      <p>
                        <strong>Plain English:</strong> {item.plainEnglish}
                      </p>
                      <p className="a5-analogy-line">
                        <strong>Everyday Analogy:</strong> {item.analogy}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="pe-helper-text">
                  Try mentioning terms like <code>LangGraph</code>, <code>MCP</code>, <code>LCEL</code>,{' '}
                  <code>Pydantic</code>, <code>Gradio</code>, <code>Langfuse</code>, <code>LangSmith</code>,{' '}
                  <code>RAG</code>, <code>RBAC</code>, <code>Agent</code>, <code>Ollama</code>, or{' '}
                  <code>Eval</code> to see instant plain-English translations and analogies.
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {/* 10-Module Mastery Progress Bar */}
      <div className="a5-mastery-bar" role="region" aria-label="10-module stack mastery">
        <div className="a5-mastery-meta">
          <strong>Complete AI Stack Coverage (10 End-to-End Modules)</strong>
          <span className="bc-tabular">
            {masteredIds.length} / {AI_STACK_MODULES.length} Mastered ·{' '}
            {Math.round((masteredIds.length / AI_STACK_MODULES.length) * 100)}%
          </span>
        </div>
        <progress
          className="ux-progress"
          value={masteredIds.length}
          max={AI_STACK_MODULES.length}
        />
      </div>

      {/* 10-Module Selector Grid */}
      <nav className="a5-module-grid" role="tablist" aria-label="10 AI Stack learning modules">
        {AI_STACK_MODULES.map(m => {
          const done = masteredIds.includes(m.id)
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={m.id === mod.id}
              className={`a5-module-tab ${m.id === mod.id ? 'active' : ''} ${done ? 'done' : ''}`}
              onClick={() => setActiveModuleId(m.id)}
            >
              <span className="a5-module-tab-label">{m.shortLabel}</span>
              {done && <Check size={13} aria-label="Mastered" />}
            </button>
          )
        })}
      </nav>

      {/* Active Module Title Banner */}
      <section className="pe-analogy-hero">
        <div className="a5-step-head-row">
          <div>
            <div className="bc-meta-line">
              <span>{mod.moduleNumber}</span>
              <span aria-hidden="true">·</span>
              <span>Everyday Analogy: {mod.analogyTheme}</span>
            </div>
            <h3>{mod.title}</h3>
            <details className="kt-studio-disclosure"><summary>Topic game and independent practice</summary><KnowledgeTransfer key={'ai-stack:'+mod.id} lessonId={'ai-stack:'+mod.id} title={mod.title} studio={{overview:mod.storyIntro,trace:mod.storySteps.map(s=>s.softwareComponent).join(' → '),practice:'Recreate the selected module’s Python reference and compare its normal and failure traces.',risk:mod.failureRetrySteps.map(s=>s.title).join(' → '),goal:mod.ecosystemSummary}}/></details>
            <p className="pe-analogy-lead">{mod.subtitle}</p>
          </div>
          <button
            type="button"
            className={`pe-seg-btn ${isMastered ? 'active' : ''}`}
            onClick={() => toggleMastered(mod.id)}
          >
            <CheckCircle2 size={14} />
            <span>{isMastered ? 'Module Mastered' : 'Mark Module Mastered'}</span>
          </button>
        </div>
      </section>

      {/* ====================================================================
          STEP 1: EVERYDAY TRANSLATION (JARGON TO PLAIN ENGLISH)
         ==================================================================== */}
      <section className="a5-step-card">
        <div className="a5-step-head">
          <span className="pe-kicker sky">Step 1 · Everyday Translation (Jargon to Plain English)</span>
          <h3>What Each Tool Actually Means in Normal Everyday Language</h3>
        </div>
        <div className="pe-table-wrap">
          <table className="pe-table">
            <thead>
              <tr>
                <th>Technical Name</th>
                <th>Plain-English Meaning</th>
                <th>Real-World Everyday Analogy</th>
                <th>Role on the Team</th>
              </tr>
            </thead>
            <tbody>
              {mod.jargonTable.map(row => (
                <tr key={row.term}>
                  <td className="pe-td-lead">{row.term}</td>
                  <td>{row.plainEnglish}</td>
                  <td>{row.analogy}</td>
                  <td className="a5-role-cell">{row.teamRole}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ====================================================================
          STEP 2: CORRELATED REAL-LIFE EXAMPLE
         ==================================================================== */}
      <section className="a5-step-card">
        <div className="a5-step-head">
          <span className="pe-kicker indigo">Step 2 · Correlated Real-Life Example</span>
          <h3>{mod.storyTitle}</h3>
          <p>{mod.storyIntro}</p>
        </div>
        <div className="a5-story-list">
          {mod.storySteps.map(s => (
            <div key={s.step} className="a5-story-row">
              <div className="a5-story-num bc-tabular">{s.step}</div>
              <div className="a5-story-col">
                <span className="a5-mini-label">Real-Life Moment</span>
                <p>{s.realLifeEvent}</p>
              </div>
              <div className="a5-story-arrow" aria-hidden="true">
                <ArrowRight size={15} />
              </div>
              <div className="a5-story-col">
                <span className="a5-mini-label sky">{s.softwareComponent}</span>
                <p>{s.underTheHood}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ====================================================================
          STEP 4 (PROMINENT LIVE PLAYGROUND): INTERACTIVE VISUAL SIMULATOR
         ==================================================================== */}
      <section className="a5-step-card a5-sim-shell" aria-label="Interactive visual simulator playground">
        <div className="a5-sim-top">
          <div>
            <span className="pe-kicker sky">Step 4 · Interactive Visual Simulator Playground</span>
            <h3>Watch Prompts, Checkpoints, MCP Tool Calls &amp; Traces Move in Real Time</h3>
          </div>
          <div className="pe-btn-row">
            <button
              type="button"
              className={`pe-seg-btn ${cameraMode === 'langfuse' ? 'active' : ''}`}
              onClick={() => setCameraMode('langfuse')}
            >
              Camera: Langfuse (Private)
            </button>
            <button
              type="button"
              className={`pe-seg-btn ${cameraMode === 'langsmith' ? 'active' : ''}`}
              onClick={() => setCameraMode('langsmith')}
            >
              Camera: LangSmith (Cloud)
            </button>
            <button type="button" className="pe-copy-btn" onClick={handleDownloadStandalone}>
              <Download size={13} />
              <span>Download Single-File HTML</span>
            </button>
          </div>
        </div>

        {/* Interactive Prompt Input + Action Controls */}
        <div className="a5-sim-controls">
          <label className="a5-prompt-field">
            <span>User Prompt Input</span>
            <input
              type="text"
              value={customPrompt}
              onChange={e => setCustomPrompt(e.target.value)}
              placeholder="Type a prompt to send through the AI team..."
            />
          </label>
          <div className="a5-action-bar">
            <button
              type="button"
              className="a5-primary-btn"
              onClick={() => (isPlaying ? setIsPlaying(false) : handleSendPromptPlay())}
            >
              {isPlaying ? <Pause size={14} /> : <Send size={14} />}
              <span>{isPlaying ? 'Pause Flow' : 'Send Prompt'}</span>
            </button>
            <button type="button" className="pe-seg-btn" onClick={handleTriggerToolStep}>
              <Wrench size={14} />
              <span>Trigger Tool Call</span>
            </button>
            <button
              type="button"
              className={`pe-seg-btn a5-warn-btn ${simMode === 'failure' ? 'active' : ''}`}
              onClick={handleSimulateFailure}
            >
              <AlertTriangle size={14} />
              <span>Simulate Failure / Retry</span>
            </button>
            <button
              type="button"
              className="pe-seg-btn"
              disabled={stepIdx === 0}
              onClick={() => {
                setIsPlaying(false)
                setStepIdx(v => Math.max(0, v - 1))
              }}
            >
              <ChevronLeft size={14} />
              <span>Prev</span>
            </button>
            <button
              type="button"
              className="pe-seg-btn"
              disabled={stepIdx >= steps.length - 1}
              onClick={() => {
                setIsPlaying(false)
                setStepIdx(v => Math.min(steps.length - 1, v + 1))
              }}
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
            <button
              type="button"
              className="pe-seg-btn"
              onClick={() => {
                setIsPlaying(false)
                setSimMode('normal')
                setStepIdx(0)
              }}
            >
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Animated SVG Data Flow Canvas */}
        <div className="a5-svg-frame">
          <svg
            viewBox="0 0 900 300"
            className="a5-svg"
            role="img"
            aria-label={`Animated architecture flow for ${mod.title}`}
          >
            <defs>
              <marker id="a5-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
              </marker>
              <marker id="a5-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
              </marker>
            </defs>

            {/* Edges & Moving Data Packet */}
            {mod.simulatorEdges.map(edge => {
              const a = nodeMap[edge.from]
              const b = nodeMap[edge.to]
              if (!a || !b) return null
              const isActiveEdge = activeStep.edgeFrom === edge.from && activeStep.edgeTo === edge.to
              const mx = (a.x + b.x) / 2
              const my = (a.y + b.y) / 2
              const strokeColor = isActiveEdge
                ? activeStep.traceSpan.status === 'RETRY'
                  ? '#F59E0B'
                  : '#38BDF8'
                : '#334155'

              return (
                <g key={`${edge.from}-${edge.to}`}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={strokeColor}
                    strokeWidth={isActiveEdge ? 3 : 1.5}
                    strokeDasharray={isActiveEdge ? '7 5' : undefined}
                    className={isActiveEdge ? 'a5-wire-active' : undefined}
                    markerEnd={isActiveEdge ? 'url(#a5-arrow-active)' : 'url(#a5-arrow)'}
                  />
                  <rect
                    x={mx - 58}
                    y={my - 11}
                    width={116}
                    height={20}
                    rx={5}
                    fill="#090D16"
                    stroke={isActiveEdge ? strokeColor : '#1E293B'}
                    strokeWidth={1}
                  />
                  <text
                    x={mx}
                    y={my + 3}
                    textAnchor="middle"
                    fill={isActiveEdge ? '#E0F2FE' : '#94A3B8'}
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {isActiveEdge ? activeStep.packetLabel : edge.label}
                  </text>
                  {isActiveEdge && (
                    <circle r="5.5" fill={strokeColor}>
                      <animateMotion
                        dur="1.4s"
                        repeatCount="indefinite"
                        path={`M ${a.x} ${a.y} L ${b.x} ${b.y}`}
                      />
                    </circle>
                  )}
                </g>
              )
            })}

            {/* Architecture Nodes */}
            {mod.simulatorNodes.map(node => {
              const isActive = node.id === activeStep.activeNodeId
              const isRetry = isActive && activeStep.traceSpan.status === 'RETRY'
              const isPaused = isActive && activeStep.traceSpan.status === 'PAUSED'
              const stroke = isRetry
                ? '#F59E0B'
                : isPaused
                  ? '#A5B4FC'
                  : isActive
                    ? '#38BDF8'
                    : '#334155'
              const fill = isActive ? '#14233D' : '#0F172A'

              return (
                <g key={node.id} transform={`translate(${node.x - 78}, ${node.y - 34})`}>
                  <rect
                    width="156"
                    height="68"
                    rx="11"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isActive ? 2.4 : 1.2}
                  />
                  <text
                    x="78"
                    y="23"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="12.5"
                    fontWeight="700"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {node.label}
                  </text>
                  <text
                    x="78"
                    y="40"
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="10.5"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {node.sublabel}
                  </text>
                  <text
                    x="78"
                    y="56"
                    textAnchor="middle"
                    fill={isRetry ? '#FDE68A' : '#38BDF8'}
                    fontSize="9.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {isActive ? (isRetry ? 'RETRY / GUARD' : isPaused ? 'PAUSED HITL' : 'ACTIVE') : node.analogy}
                  </text>
                </g>
              )
            })}
          </svg>

          {/* Active Step Plain-English Narrator */}
          <div className="a5-narrator" aria-live="polite">
            <div className="a5-narrator-top">
              <strong>{activeStep.title}</strong>
              <span className="bc-tabular">
                Step {stepIdx + 1} of {steps.length} · Mode: {simMode === 'failure' ? 'Failure & Retry' : 'Normal Flow'}
              </span>
            </div>
            <p>{activeStep.plainNarration}</p>
            <div className="a5-analogy-caption">{activeStep.analogyCaption}</div>
          </div>
        </div>

        {/* Side-by-Side Live Highlighted Python Code & Live JSON State / Trace Inspector */}
        <div className="a5-inspector-grid">
          <div className="pe-code-pane">
            <div className="pe-pane-top">
              <span>
                <Code2 size={13} /> Live Executing Python Code (Highlighted Lines Match Current Step)
              </span>
              <button
                type="button"
                className="pe-copy-btn"
                onClick={() => copyText('py', mod.pythonCode)}
              >
                {copiedId === 'py' ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedId === 'py' ? 'Copied' : 'Copy Python'}</span>
              </button>
            </div>
            <div className="a5-code-viewer" role="region" aria-label="Executing Python code">
              {codeLines.map((line, idx) => {
                const lineNum = idx + 1
                const isHl = highlightSet.has(lineNum)
                return (
                  <div key={lineNum} className={`a5-code-line ${isHl ? 'is-hl' : ''}`}>
                    <span className="a5-ln bc-tabular">{lineNum}</span>
                    <code>{line || ' '}</code>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="a5-state-col">
            <div className="pe-trace-pane">
              <div className="pe-pane-top">
                <span>
                  <Layers size={13} /> Live JSON State Snapshot (Thread Memory)
                </span>
              </div>
              <pre className="a5-json-pre">
                <code>{liveStateJson}</code>
              </pre>
            </div>

            <div className="pe-trace-pane">
              <div className="pe-pane-top">
                <span>
                  <Eye size={13} /> Live {cameraMode === 'langfuse' ? 'Langfuse' : 'LangSmith'} Trace Timeline
                </span>
              </div>
              <div className="a5-span-list">
                {steps.slice(0, stepIdx + 1).map((s, idx) => (
                  <div
                    key={s.id}
                    className={`a5-span-item ${idx === stepIdx ? 'current' : ''} status-${s.traceSpan.status.toLowerCase()}`}
                  >
                    <div className="a5-span-top">
                      <strong>
                        [{s.traceSpan.status}] {s.traceSpan.span}
                      </strong>
                      <span className="bc-tabular">
                        {s.traceSpan.latencyMs}ms · {s.traceSpan.costUsd}
                      </span>
                    </div>
                    <p>{s.traceSpan.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          STEP 3: VIRTUAL ENVIRONMENT & PRODUCTION-READY SETUP
         ==================================================================== */}
      <section className="a5-step-card">
        <div className="a5-step-head-row">
          <div>
            <span className="pe-kicker sky">Step 3 · Isolated Virtual Environment Setup</span>
            <h3>Run This Exact Python Code Locally in 60 Seconds</h3>
          </div>
          <div className="pe-btn-row">
            <button
              type="button"
              className={`pe-seg-btn ${osTab === 'mac' ? 'active' : ''}`}
              onClick={() => setOsTab('mac')}
            >
              macOS / Linux
            </button>
            <button
              type="button"
              className={`pe-seg-btn ${osTab === 'win' ? 'active' : ''}`}
              onClick={() => setOsTab('win')}
            >
              Windows (PowerShell)
            </button>
            <button
              type="button"
              className="pe-copy-btn"
              onClick={() =>
                copyText('venv', osTab === 'mac' ? mod.venvCommands.macLinux : mod.venvCommands.windows)
              }
            >
              {copiedId === 'venv' ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedId === 'venv' ? 'Copied' : 'Copy Commands'}</span>
            </button>
          </div>
        </div>
        <pre className="pe-pre a5-venv-pre">
          <code>{osTab === 'mac' ? mod.venvCommands.macLinux : mod.venvCommands.windows}</code>
        </pre>
        <p className="a5-venv-note">
          <Terminal size={14} aria-hidden="true" />
          <span>{mod.venvCommands.packagesNote}</span>
        </p>
      </section>

      {/* ====================================================================
          STEP 5: DEEP-DIVE CONCEPT CONNECTION
         ==================================================================== */}
      <section className="a5-step-card">
        <div className="a5-step-head">
          <span className="pe-kicker indigo">Step 5 · Deep-Dive Concept Connection</span>
          <h3>How This Fits Into the Broader Production AI Ecosystem</h3>
          <p>{mod.ecosystemSummary}</p>
        </div>

        <div className="a5-eco-grid">
          {mod.ecosystemLinks.map(link => (
            <div key={link.component} className="a5-eco-card">
              <div className="a5-eco-top">
                <CheckCircle2 size={15} />
                <strong>{link.component}</strong>
              </div>
              <span className="a5-eco-target">{link.connectsTo}</span>
              <p>{link.how}</p>
            </div>
          ))}
        </div>

        <div className="a5-footer-actions">
          <button
            type="button"
            className={`pe-seg-btn ${isMastered ? 'active' : ''}`}
            onClick={() => toggleMastered(mod.id)}
          >
            <CheckCircle2 size={14} />
            <span>{isMastered ? 'Mastered' : 'Mark Module Mastered'}</span>
          </button>
          <button
            type="button"
            className="pe-seg-btn"
            onClick={() => {
              const curIdx = AI_STACK_MODULES.findIndex(m => m.id === mod.id)
              const next = AI_STACK_MODULES[(curIdx + 1) % AI_STACK_MODULES.length]
              setActiveModuleId(next.id)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          >
            <BookOpen size={14} />
            <span>Continue to Next Module</span>
            <ArrowRight size={14} />
          </button>
          {onLaunchVirtualLab && (
            <button type="button" className="pe-seg-btn" onClick={onLaunchVirtualLab}>
              <Play size={14} />
              <span>Open Full Sandbox Virtual Lab</span>
            </button>
          )}
        </div>
      </section>
    </div>
  )
}

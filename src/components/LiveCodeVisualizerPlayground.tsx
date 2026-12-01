import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Cpu,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  XCircle
} from 'lucide-react'
import type { LiveCodePlaygroundSpec } from '../data/liveCodePlaygrounds'
import { runInVirtualSandbox, type SandboxRunResult } from '../utils/sandboxRunner'
import TokenStreamTypewriter from './TokenStreamTypewriter'

type ViewTab = 'walkthrough' | 'playground' | 'python'

interface Props {
  spec: LiveCodePlaygroundSpec
  compact?: boolean
}

export default function LiveCodeVisualizerPlayground({ spec, compact = false }: Props) {
  const [viewTab, setViewTab] = useState<ViewTab>('walkthrough')
  const [presetId, setPresetId] = useState<string>(spec.presets[0]?.id ?? 'default')
  const [codeDraft, setCodeDraft] = useState<string>(spec.executableCode)
  const [activeStageIdx, setActiveStageIdx] = useState<number>(0)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)
  const [speed, setSpeed] = useState<number>(1)
  const [running, setRunning] = useState<boolean>(false)
  const [runNonce, setRunNonce] = useState<number>(0)
  const [runResult, setRunResult] = useState<SandboxRunResult | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const activePreset = useMemo(
    () => spec.presets.find(p => p.id === presetId) ?? spec.presets[0],
    [spec.presets, presetId]
  )

  const activeExplanation =
    spec.codeExplanations[activeStageIdx] ?? spec.codeExplanations[0]
  const activeVisualNode =
    spec.visualStages[activeStageIdx] ?? spec.visualStages[0]

  const codeLines = useMemo(() => codeDraft.split('\n'), [codeDraft])
  const pythonLines = useMemo(() => spec.pythonReference.split('\n'), [spec.pythonReference])

  const executeCode = useCallback(
    async (source: string, env: Record<string, number | string | boolean>, animateSweep: boolean) => {
      setRunning(true)
      const res = await runInVirtualSandbox(source, env)
      setRunResult(res)
      setRunNonce(n => n + 1)
      setRunning(false)
      if (animateSweep) {
        setActiveStageIdx(0)
        setIsPlaying(true)
      }
    },
    []
  )

  const initialEnvJson = JSON.stringify(spec.presets[0]?.env ?? {})
  const initialPresetId = spec.presets[0]?.id ?? 'default'

  // Reset editor and auto-run once whenever the lesson/topic spec identity changes
  useEffect(() => {
    setPresetId(initialPresetId)
    setCodeDraft(spec.executableCode)
    setActiveStageIdx(0)
    setIsPlaying(false)
    const parsedEnv = JSON.parse(initialEnvJson) as Record<string, number | string | boolean>
    void executeCode(spec.executableCode, parsedEnv, false)
  }, [spec.id, spec.executableCode, initialPresetId, initialEnvJson, executeCode])

  // Virtual execution animation playback timer
  useEffect(() => {
    if (!isPlaying) return
    const delay = Math.round(1450 / speed)
    const timer = window.setInterval(() => {
      setActiveStageIdx(prev => {
        if (prev >= spec.visualStages.length - 1) {
          setIsPlaying(false)
          return prev
        }
        return prev + 1
      })
    }, delay)
    return () => window.clearInterval(timer)
  }, [isPlaying, speed, spec.visualStages.length])

  const handleSelectPreset = (nextPresetId: string) => {
    setPresetId(nextPresetId)
    const found = spec.presets.find(p => p.id === nextPresetId)
    if (found) {
      void executeCode(codeDraft, found.env, true)
    }
  }

  const handleRunLive = () => {
    void executeCode(codeDraft, activePreset?.env ?? {}, true)
  }

  const handleResetCode = () => {
    setCodeDraft(spec.executableCode)
    void executeCode(spec.executableCode, activePreset?.env ?? {}, false)
  }

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      window.setTimeout(() => setCopiedKey(null), 1500)
    } catch {
      setCopiedKey(null)
    }
  }

  const findExplanationForLine = (lineNum: number): number => {
    const idx = spec.codeExplanations.findIndex(
      ex => lineNum >= ex.startLine && lineNum <= ex.endLine
    )
    return idx === -1 ? activeStageIdx : idx
  }

  const stdoutText = useMemo(() => {
    if (!runResult) return ''
    if (runResult.logs.length > 0) {
      return runResult.logs
        .map(line => `[+${line.atMs.toFixed(1)}ms] ${line.text}`)
        .join('\n')
    }
    if (runResult.errorMessage) return `RuntimeError: ${runResult.errorMessage}`
    return 'Execution completed with no stdout lines.'
  }, [runResult])

  const passedAssertions = runResult
    ? runResult.assertions.filter(a => a.passed).length
    : 0
  const totalAssertions = runResult ? runResult.assertions.length : 0

  return (
    <section
      className={`lcv-shell ${compact ? 'is-compact' : ''}`}
      aria-label={`Live Code Explainer and Visual Playground for ${spec.title}`}
    >
      {/* HEADER BAR */}
      <div className="lcv-header">
        <div className="lcv-header-copy">
          <div className="lcv-kicker-row">
            <span className="lcv-kicker">
              <Sparkles size={12} />
              <span>{spec.stageLabel}</span>
            </span>
            <span className="lcv-runtime-pill bc-tabular">
              <Cpu size={12} />
              <span>In-Browser Web Worker · Instant Output</span>
            </span>
          </div>
          <h4>Live Code Snippet, Code-Level Explainer &amp; Animated Playground</h4>
          <p>{spec.summary}</p>
        </div>

        <div className="lcv-mode-tabs" role="tablist" aria-label="Playground view mode">
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'walkthrough'}
            className={viewTab === 'walkthrough' ? 'active' : ''}
            onClick={() => setViewTab('walkthrough')}
          >
            <Layers size={14} />
            <span>Code Walkthrough</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'playground'}
            className={viewTab === 'playground' ? 'active' : ''}
            onClick={() => setViewTab('playground')}
          >
            <Terminal size={14} />
            <span>Edit &amp; Run Live</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewTab === 'python'}
            className={viewTab === 'python' ? 'active' : ''}
            onClick={() => setViewTab('python')}
          >
            <Code2 size={14} />
            <span>Python Reference</span>
          </button>
        </div>
      </div>

      {/* INTERACTIVE SCENARIO PRESETS + RUN CONTROLS */}
      <div className="lcv-toolbar">
        <div className="lcv-presets" role="group" aria-label="Live input scenarios">
          <span className="lcv-toolbar-label">Scenario Input:</span>
          {spec.presets.map(preset => (
            <button
              key={preset.id}
              type="button"
              className={`lcv-preset-btn ${presetId === preset.id ? 'active' : ''}`}
              onClick={() => handleSelectPreset(preset.id)}
              title={preset.summary}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="lcv-run-actions">
          <button
            type="button"
            className="lcv-run-primary"
            onClick={handleRunLive}
            disabled={running}
          >
            <Play size={14} />
            <span>{running ? 'Running…' : 'Run & Animate'}</span>
          </button>
          <button
            type="button"
            className="lcv-icon-btn"
            onClick={handleResetCode}
            title="Reset code to starter snippet"
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {activePreset && (
        <div className="lcv-preset-strip">
          <strong>Active Scenario ({activePreset.label}):</strong>{' '}
          <span>{activePreset.summary}</span>
          <code className="lcv-env-inline">
            ENV = {JSON.stringify(activePreset.env)}
          </code>
        </div>
      )}

      {/* ANIMATED VIRTUAL EXECUTION PIPELINE VISUALIZER */}
      <div className="lcv-viz-card">
        <div className="lcv-viz-head">
          <div className="lcv-viz-title">
            <Activity size={15} />
            <span>Virtual Execution Animation Pipeline</span>
            {activeVisualNode && (
              <span className="lcv-viz-line-tag bc-tabular">
                Lines L{activeVisualNode.lineStart}–L{activeVisualNode.lineEnd}
              </span>
            )}
          </div>

          <div className="lcv-anim-controls">
            <button
              type="button"
              className="lcv-ctrl-btn"
              disabled={activeStageIdx === 0}
              onClick={() => {
                setIsPlaying(false)
                setActiveStageIdx(i => Math.max(0, i - 1))
              }}
              aria-label="Previous execution stage"
            >
              <ArrowLeft size={13} />
            </button>
            <button
              type="button"
              className={`lcv-ctrl-play ${isPlaying ? 'playing' : ''}`}
              onClick={() => {
                if (isPlaying) {
                  setIsPlaying(false)
                } else {
                  if (activeStageIdx >= spec.visualStages.length - 1) setActiveStageIdx(0)
                  setIsPlaying(true)
                }
              }}
            >
              {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              <span>
                {isPlaying
                  ? 'Pause'
                  : activeStageIdx >= spec.visualStages.length - 1
                    ? 'Replay Flow'
                    : 'Animate Code'}
              </span>
            </button>
            <button
              type="button"
              className="lcv-ctrl-btn"
              disabled={activeStageIdx >= spec.visualStages.length - 1}
              onClick={() => {
                setIsPlaying(false)
                setActiveStageIdx(i => Math.min(spec.visualStages.length - 1, i + 1))
              }}
              aria-label="Next execution stage"
            >
              <ArrowRight size={13} />
            </button>
            <select
              className="lcv-speed-select"
              aria-label="Execution animation speed"
              value={speed}
              onChange={e => setSpeed(Number(e.target.value))}
            >
              <option value={0.75}>0.75×</option>
              <option value={1}>1×</option>
              <option value={1.5}>1.5×</option>
            </select>
          </div>
        </div>

        {/* Connected Animated Nodes */}
        <div className="lcv-pipeline-track" role="tablist" aria-label="Animated execution stages">
          {spec.visualStages.map((node, idx) => {
            const isActive = idx === activeStageIdx
            const isVisited = idx < activeStageIdx
            const badge = spec.codeExplanations[idx]?.badge ?? 'COMPUTE'
            return (
              <div className="lcv-node-wrap" key={node.id}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`lcv-node badge-${badge.toLowerCase()} ${
                    isActive ? 'active' : isVisited ? 'visited' : ''
                  }`}
                  onClick={() => {
                    setIsPlaying(false)
                    setActiveStageIdx(idx)
                  }}
                >
                  <div className="lcv-node-top">
                    <span className="lcv-node-step bc-tabular">0{idx + 1}</span>
                    <span className={`lcv-badge badge-${badge.toLowerCase()}`}>{badge}</span>
                  </div>
                  <strong>{node.label}</strong>
                  <small>{node.sublabel}</small>
                  <span className="lcv-node-shape bc-tabular">{node.dataShape}</span>
                </button>
                {idx < spec.visualStages.length - 1 && (
                  <div
                    className={`lcv-connector ${isActive || isVisited ? 'active' : ''}`}
                    aria-hidden="true"
                  >
                    <span className="lcv-pulse-dot" />
                    <ArrowRight size={14} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* MAIN INTERACTIVE WORKSPACE BY TAB */}
      {viewTab === 'walkthrough' && (
        <div className="lcv-split-grid">
          {/* Left: Line-Numbered Highlighted Live Code Snippet */}
          <div className="lcv-code-pane">
            <div className="lcv-pane-bar">
              <span>
                <Code2 size={14} />
                <span>Executable Code Snippet (click any line to inspect)</span>
              </span>
              <button
                type="button"
                className="lcv-copy-btn"
                onClick={() => handleCopy('js', codeDraft)}
              >
                {copiedKey === 'js' ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedKey === 'js' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="lcv-code-lines" role="region" aria-label="Annotated live code lines">
              {codeLines.map((lineText, idx) => {
                const lineNum = idx + 1
                const inActiveBlock =
                  activeExplanation &&
                  lineNum >= activeExplanation.startLine &&
                  lineNum <= activeExplanation.endLine
                return (
                  <button
                    key={lineNum}
                    type="button"
                    className={`lcv-code-row ${inActiveBlock ? 'highlighted' : ''}`}
                    onClick={() => {
                      setIsPlaying(false)
                      setActiveStageIdx(findExplanationForLine(lineNum))
                    }}
                  >
                    <span className="lcv-line-num bc-tabular">{lineNum}</span>
                    <code className="lcv-line-text">{lineText || ' '}</code>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Right: Synchronized Code-Level Explanation Deck */}
          <div className="lcv-explain-pane">
            {activeExplanation && (
              <div className="lcv-explain-active" aria-live="polite">
                <div className="lcv-explain-top">
                  <span className={`lcv-badge badge-${activeExplanation.badge.toLowerCase()}`}>
                    {activeExplanation.badge}
                  </span>
                  <span className="lcv-line-range bc-tabular">
                    Lines {activeExplanation.startLine}–{activeExplanation.endLine}
                  </span>
                  <span className="lcv-complexity bc-tabular">{activeExplanation.complexity}</span>
                </div>
                <h5>{activeExplanation.title}</h5>

                <div className="lcv-explain-field">
                  <span>What This Code Executes</span>
                  <p>{activeExplanation.whatItDoes}</p>
                </div>

                <div className="lcv-explain-field why">
                  <span>Why Senior Engineers Write It This Way</span>
                  <p>{activeExplanation.whyItMatters}</p>
                </div>
              </div>
            )}

            <div className="lcv-block-list">
              <span className="lcv-list-kicker">All Code Blocks (Jump to Line Range)</span>
              {spec.codeExplanations.map((ex, idx) => (
                <button
                  key={ex.id}
                  type="button"
                  className={`lcv-block-item ${idx === activeStageIdx ? 'active' : ''}`}
                  onClick={() => {
                    setIsPlaying(false)
                    setActiveStageIdx(idx)
                  }}
                >
                  <span className="lcv-block-lines bc-tabular">
                    L{ex.startLine}–{ex.endLine}
                  </span>
                  <span className="lcv-block-title">{ex.title}</span>
                  <span className={`lcv-badge badge-${ex.badge.toLowerCase()}`}>{ex.badge}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {viewTab === 'playground' && (
        <div className="lcv-editor-pane">
          <div className="lcv-pane-bar">
            <span>
              <Terminal size={14} />
              <span>Editable Sandbox (modify values, formulas, or guards &amp; click Run &amp; Animate)</span>
            </span>
            <button
              type="button"
              className="lcv-copy-btn"
              onClick={() => handleCopy('edit', codeDraft)}
            >
              {copiedKey === 'edit' ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedKey === 'edit' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <textarea
            className="lcv-textarea"
            aria-label={`Editable live code playground for ${spec.title}`}
            value={codeDraft}
            onChange={e => setCodeDraft(e.target.value)}
            rows={15}
            spellCheck={false}
          />
          <div className="lcv-editor-foot">
            <span>
              Available runtime helpers: <code>ENV</code>, <code>console.log()</code>,{' '}
              <code>emitMetric(label, val, unit, status)</code>, <code>assert(cond, msg)</code>,{' '}
              <code>emitArtifact(title, data)</code>
            </span>
          </div>
        </div>
      )}

      {viewTab === 'python' && (
        <div className="lcv-split-grid">
          <div className="lcv-code-pane">
            <div className="lcv-pane-bar">
              <span>
                <Code2 size={14} />
                <span>Production Python Blueprint</span>
              </span>
              <button
                type="button"
                className="lcv-copy-btn"
                onClick={() => handleCopy('py', spec.pythonReference)}
              >
                {copiedKey === 'py' ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedKey === 'py' ? 'Copied Python' : 'Copy Python'}</span>
              </button>
            </div>
            <div className="lcv-code-lines">
              {pythonLines.map((lineText, idx) => (
                <div key={idx} className="lcv-code-row static">
                  <span className="lcv-line-num bc-tabular">{idx + 1}</span>
                  <code className="lcv-line-text">{lineText || ' '}</code>
                </div>
              ))}
            </div>
          </div>

          <div className="lcv-explain-pane">
            <div className="lcv-block-list">
              <span className="lcv-list-kicker">Architecture Mapping (Python ↔ Live Sandbox)</span>
              {spec.codeExplanations.map(ex => (
                <div key={ex.id} className="lcv-py-map-card">
                  <div className="lcv-explain-top">
                    <span className={`lcv-badge badge-${ex.badge.toLowerCase()}`}>{ex.badge}</span>
                    <strong>{ex.title}</strong>
                  </div>
                  <p>{ex.whatItDoes}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* LIVE EXECUTION OUTPUT, METRICS, ASSERTIONS & ARTIFACT VISUALIZER */}
      <div className="lcv-output-shell">
        <div className="lcv-output-head">
          <div className="lcv-output-title">
            <Terminal size={15} />
            <strong>Live Execution Output &amp; Telemetry</strong>
          </div>
          {runResult && (
            <div className="lcv-output-status bc-tabular">
              <span className={`lcv-status-chip ${runResult.ok ? 'ok' : 'fail'}`}>
                {runResult.ok ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                <span>{runResult.ok ? 'ALL INVARIANTS PASS' : 'CHECK FAILED / ERROR'}</span>
              </span>
              <span>{runResult.durationMs} ms</span>
              {totalAssertions > 0 && (
                <span>
                  {passedAssertions}/{totalAssertions} assertions
                </span>
              )}
            </div>
          )}
        </div>

        {runResult?.errorMessage && (
          <div className="lcv-error-banner">
            <XCircle size={15} />
            <span>{runResult.errorMessage}</span>
          </div>
        )}

        {/* Live Computed KPI Cards */}
        {runResult && runResult.metrics.length > 0 && (
          <div className="lcv-kpi-row">
            {runResult.metrics.map(m => (
              <div key={m.label} className={`lcv-kpi-card status-${m.status ?? 'optimal'}`}>
                <span>{m.label}</span>
                <strong className="bc-tabular">{m.value}</strong>
                {m.unit && <small>{m.unit}</small>}
              </div>
            ))}
          </div>
        )}

        {/* Live Verified Invariant Assertions */}
        {runResult && runResult.assertions.length > 0 && (
          <div className="lcv-assertions">
            {runResult.assertions.map((a, idx) => (
              <div key={`${a.label}-${idx}`} className={`lcv-assert-chip ${a.passed ? 'pass' : 'fail'}`}>
                {a.passed ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                <span>{a.label}</span>
              </div>
            ))}
          </div>
        )}

        {/* Streamed Live Stdout Console + JSON Artifact Grid */}
        <div className="lcv-console-grid">
          <div className="lcv-stdout-box">
            <TokenStreamTypewriter
              text={stdoutText || 'Click "Run & Animate" to execute this snippet live.'}
              streamKey={`${spec.id}-${presetId}-${runNonce}`}
              label="LIVE STDOUT STREAM"
              variant="code"
              tokenDelayMs={18}
            />
          </div>

          {runResult && runResult.artifacts.length > 0 && (
            <div className="lcv-artifact-box">
              {runResult.artifacts.map((art, idx) => (
                <div key={`${art.title}-${idx}`} className="lcv-artifact-card">
                  <div className="lcv-artifact-head">
                    <span>LIVE EXECUTION ARTIFACT · {art.title.toUpperCase()}</span>
                  </div>
                  <pre className="lcv-artifact-pre">
                    <code>{JSON.stringify(art.data, null, 2)}</code>
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

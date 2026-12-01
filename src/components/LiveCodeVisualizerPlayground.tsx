import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Braces,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Cpu,
  Eye,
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
  const [artifactView, setArtifactView] = useState<'visual' | 'json'>('visual')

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
              {runResult.artifacts.map((art, idx) => {
                const hasVisuals = hasRenderableVisualArtifact(art.data)
                return (
                  <div key={`${art.title}-${idx}`} className="lcv-artifact-card">
                    <div className="lcv-artifact-head">
                      <span>LIVE VIRTUAL OUTPUT · {art.title.toUpperCase()}</span>
                      {hasVisuals && (
                        <div className="lcv-art-toggle" role="group" aria-label="Artifact output mode">
                          <button
                            type="button"
                            className={artifactView === 'visual' ? 'active' : ''}
                            onClick={() => setArtifactView('visual')}
                          >
                            <Eye size={12} />
                            <span>Visual</span>
                          </button>
                          <button
                            type="button"
                            className={artifactView === 'json' ? 'active' : ''}
                            onClick={() => setArtifactView('json')}
                          >
                            <Braces size={12} />
                            <span>JSON</span>
                          </button>
                        </div>
                      )}
                    </div>
                    {hasVisuals && artifactView === 'visual' ? (
                      <LiveArtifactVisualizer data={art.data as Record<string, unknown>} />
                    ) : (
                      <pre className="lcv-artifact-pre">
                        <code>{JSON.stringify(art.data, null, 2)}</code>
                      </pre>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

interface VisualBarItem {
  label: string
  value: number
  display: string
  tone?: string
}

interface VisualTokenItem {
  text: string
  tag?: string
}

function isNumericMatrix(val: unknown): val is number[][] {
  return (
    Array.isArray(val) &&
    val.length > 0 &&
    val.every(
      row =>
        Array.isArray(row) &&
        row.length > 0 &&
        row.every(cell => typeof cell === 'number' && Number.isFinite(cell))
    )
  )
}

function isNumberArray(val: unknown): val is number[] {
  return (
    Array.isArray(val) &&
    val.length >= 2 &&
    val.every(v => typeof v === 'number' && Number.isFinite(v))
  )
}

function hasRenderableVisualArtifact(data: unknown): boolean {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false
  const rec = data as Record<string, unknown>
  return (
    isNumericMatrix(rec.matrix) ||
    isNumericMatrix(rec.weights) ||
    isNumericMatrix(rec.secondaryMatrix) ||
    Array.isArray(rec.bars) ||
    Array.isArray(rec.tokens) ||
    isNumberArray(rec.lossCurve)
  )
}

function heatBucketClass(val: number, minVal: number, maxVal: number): string {
  const span = maxVal - minVal
  const norm = span <= 1e-9 ? (val > 0 ? 1 : 0) : (val - minVal) / span
  const bucket = Math.max(0, Math.min(5, Math.round(norm * 5)))
  return `heat-${bucket}`
}

function tokenTagTone(tag?: string): string {
  if (!tag) return 'tone-default'
  if (tag.includes('ORG') || tag.includes('MODEL')) return 'tone-sky'
  if (tag.includes('LOC') || tag.includes('METRIC')) return 'tone-emerald'
  if (tag.includes('STEP') || tag.includes('%')) return 'tone-indigo'
  if (tag === 'O') return 'tone-muted'
  return 'tone-sky'
}

function MatrixHeatmapView({
  title,
  matrix,
  rowLabels,
  colLabels
}: {
  title: string
  matrix: number[][]
  rowLabels?: string[]
  colLabels?: string[]
}) {
  const flat = matrix.flat()
  const minVal = Math.min(...flat)
  const maxVal = Math.max(...flat)

  return (
    <div className="lcv-viz-block">
      <div className="lcv-viz-block-label">{title}</div>
      <div className="lcv-matrix-scroll">
        <table className="lcv-heatmap-table bc-tabular">
          {colLabels && colLabels.length === matrix[0].length && (
            <thead>
              <tr>
                {rowLabels && <th aria-hidden="true" />}
                {colLabels.map((c, idx) => (
                  <th key={`${c}-${idx}`}>{c}</th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {matrix.map((row, rIdx) => (
              <tr key={rIdx}>
                {rowLabels && rowLabels[rIdx] && (
                  <th scope="row" className="lcv-hm-rowhead">
                    {rowLabels[rIdx]}
                  </th>
                )}
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`lcv-hm-cell ${heatBucketClass(cell, minVal, maxVal)}`}
                    title={`[${rIdx}, ${cIdx}] = ${cell}`}
                  >
                    {Number.isInteger(cell) ? cell : cell.toFixed(2)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function SparklineCurveView({
  title,
  primary,
  secondary
}: {
  title: string
  primary: number[]
  secondary?: number[]
}) {
  const allVals = secondary ? [...primary, ...secondary] : primary
  const minVal = Math.min(...allVals)
  const maxVal = Math.max(...allVals)
  const span = Math.max(1e-6, maxVal - minVal)
  const w = 280
  const h = 76
  const padX = 10
  const padY = 8

  const toPoints = (arr: number[]) =>
    arr
      .map((v, i) => {
        const x = padX + (i / Math.max(1, arr.length - 1)) * (w - padX * 2)
        const y = h - padY - ((v - minVal) / span) * (h - padY * 2)
        return `${x.toFixed(1)},${y.toFixed(1)}`
      })
      .join(' ')

  return (
    <div className="lcv-viz-block">
      <div className="lcv-viz-block-label">
        <span>{title}</span>
        <span className="lcv-spark-range bc-tabular">
          start {primary[0].toFixed(3)} → end {primary[primary.length - 1].toFixed(3)}
        </span>
      </div>
      <svg
        className="lcv-spark-svg"
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label={title}
      >
        <line x1={padX} y1={h - padY} x2={w - padX} y2={h - padY} className="lcv-spark-axis" />
        <line x1={padX} y1={padY} x2={w - padX} y2={padY} className="lcv-spark-grid" />
        {secondary && secondary.length >= 2 && (
          <polyline fill="none" className="lcv-spark-line-secondary" points={toPoints(secondary)} />
        )}
        <polyline fill="none" className="lcv-spark-line-primary" points={toPoints(primary)} />
      </svg>
    </div>
  )
}

function LiveArtifactVisualizer({ data }: { data: Record<string, unknown> }) {
  const primaryMatrix = isNumericMatrix(data.matrix)
    ? data.matrix
    : isNumericMatrix(data.weights)
      ? data.weights
      : null
  const secondaryMatrix = isNumericMatrix(data.secondaryMatrix) ? data.secondaryMatrix : null
  const rowLabels = Array.isArray(data.rowLabels)
    ? data.rowLabels.map(String)
    : undefined
  const colLabels = Array.isArray(data.colLabels)
    ? data.colLabels.map(String)
    : undefined

  const tokens: VisualTokenItem[] = Array.isArray(data.tokens)
    ? data.tokens
        .map(item => {
          if (typeof item === 'string') return { text: item }
          if (item && typeof item === 'object' && 'text' in item) {
            const rec = item as { text: unknown; tag?: unknown }
            return { text: String(rec.text), tag: rec.tag ? String(rec.tag) : undefined }
          }
          return null
        })
        .filter((x): x is VisualTokenItem => x !== null)
    : []

  const bars: VisualBarItem[] = Array.isArray(data.bars)
    ? data.bars
        .filter(
          (b): b is VisualBarItem =>
            Boolean(b && typeof b === 'object' && 'label' in b && 'value' in b)
        )
        .map(b => ({
          label: String(b.label),
          value: Math.max(0, Math.min(1, Number(b.value) || 0)),
          display: String(b.display ?? b.value),
          tone: b.tone ? String(b.tone) : 'optimal'
        }))
    : []

  const lossCurve = isNumberArray(data.lossCurve) ? data.lossCurve : null
  const compareCurve = isNumberArray(data.compareCurve) ? data.compareCurve : undefined

  return (
    <div className="lcv-viz-output">
      {tokens.length > 0 && (
        <div className="lcv-viz-block">
          <div className="lcv-viz-block-label">Live Token / Entity Sequence ({tokens.length})</div>
          <div className="lcv-token-strip">
            {tokens.map((tok, i) => (
              <span key={`${tok.text}-${i}`} className={`lcv-tok-chip ${tokenTagTone(tok.tag)}`}>
                <span className="lcv-tok-text">{tok.text}</span>
                {tok.tag && <small className="lcv-tok-tag bc-tabular">{tok.tag}</small>}
              </span>
            ))}
          </div>
        </div>
      )}

      {lossCurve && (
        <SparklineCurveView
          title={String(data.curveTitle ?? 'Live Convergence Trajectory')}
          primary={lossCurve}
          secondary={compareCurve}
        />
      )}

      {primaryMatrix && (
        <MatrixHeatmapView
          title={String(data.matrixTitle ?? 'Live Computed Matrix')}
          matrix={primaryMatrix}
          rowLabels={rowLabels}
          colLabels={colLabels}
        />
      )}

      {secondaryMatrix && (
        <MatrixHeatmapView
          title={String(data.secondaryMatrixTitle ?? 'Reference Matrix')}
          matrix={secondaryMatrix}
        />
      )}

      {bars.length > 0 && (
        <div className="lcv-viz-block">
          <div className="lcv-viz-block-label">
            {String(data.barsTitle ?? 'Live Computed Distribution')}
          </div>
          <div className="lcv-bar-list">
            {bars.map((bar, idx) => (
              <div key={`${bar.label}-${idx}`} className="lcv-bar-row">
                <div className="lcv-bar-meta">
                  <span>{bar.label}</span>
                  <strong className="bc-tabular">{bar.display}</strong>
                </div>
                <progress
                  className={`lcv-progress tone-${bar.tone ?? 'optimal'}`}
                  value={bar.value}
                  max={1}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}


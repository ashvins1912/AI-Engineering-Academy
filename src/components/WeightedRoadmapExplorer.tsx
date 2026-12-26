import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Compass, Layers, Sparkles } from 'lucide-react'
import taxonomy from '../data/weightedCurriculumTaxonomy.json'
import { getStudyHrefForSlug } from '../data/topicMasteryGuides'
import { InlineCodeText } from './shared/InlineCodeText'
import './WeightedRoadmapExplorer.css'

const PILLAR_COLORS: Record<string, string> = {
  'foundations-genai': '#38bdf8',
  'retrieval-knowledge': '#34d399',
  'agentic-orchestration': '#818cf8',
  'llmops-eval': '#f59e0b',
  'fde-production': '#f43f5e'
}

interface WeightedRoadmapExplorerProps {
  onExit?: () => void
}

export default function WeightedRoadmapExplorer({ onExit }: WeightedRoadmapExplorerProps) {
  const [activeId, setActiveId] = useState<string>('3.4')
  const [pillarFilter, setPillarFilter] = useState<string>('all')
  const [levelFilter, setLevelFilter] = useState<string>('all')

  const pillarMap = useMemo(
    () => new Map(taxonomy.pillars.map(p => [p.id, p])),
    []
  )

  const current = useMemo(
    () => taxonomy.topics.find(t => t.id === activeId) ?? taxonomy.topics[0],
    [activeId]
  )

  const upstream = useMemo(() => new Set(current.prerequisites), [current])
  const downstream = useMemo(
    () => new Set(taxonomy.topics.filter(t => t.prerequisites.includes(current.id)).map(t => t.id)),
    [current]
  )

  const visibleNodes = useMemo(
    () =>
      taxonomy.topics.filter(t => {
        if (pillarFilter !== 'all' && t.pillarId !== pillarFilter) return false
        const lvl = t.difficultyTier.split(':')[0].replace('Level ', 'L')
        if (levelFilter !== 'all' && lvl !== levelFilter) return false
        return true
      }),
    [pillarFilter, levelFilter]
  )

  const currentPillar = pillarMap.get(current.pillarId)

  return (
    <div className="wre-shell">
      <header className="wre-header">
        <div className="wre-header-top">
          <div>
            <span className="wre-kicker">
              <Compass size={13} /> Weighted Curriculum DAG · Verified Acyclic · {taxonomy.topics.length} Nodes · {taxonomy.totalHours}h
            </span>
            <h1>AI Engineering, Agentic AI &amp; FDE Roadmap</h1>
            <p>
              Click any node to inspect its upstream <strong>prerequisites</strong>, downstream <strong>unlocked modules</strong>,
              real-world ROI, 4-step interactive learning flow, and direct links into live Academy lessons.
            </p>
          </div>
          <div className="wre-actions">
            <a className="wre-btn" href="?multi-agent=1">Multi-Agent Studio</a>
            <a className="wre-btn" href="?dag-vs-cyclic=1">DAG vs. Cyclic Guide</a>
            <a
              className="wre-btn is-primary"
              href={window.location.pathname}
              onClick={e => {
                if (onExit) {
                  e.preventDefault()
                  onExit()
                }
              }}
            >
              <ArrowLeft size={14} /> Back to Academy
            </a>
          </div>
        </div>

        <div className="wre-weight-bar" aria-label="Pillar weightage distribution">
          {taxonomy.pillars.map(p => (
            <div
              key={p.id}
              style={{ width: `${p.weightPct}%`, background: PILLAR_COLORS[p.id] ?? '#38bdf8' }}
              title={`${p.number}. ${p.name} — ${p.weightPct}% (${p.targetHours}h)`}
            />
          ))}
        </div>
        <div className="wre-legend">
          {taxonomy.pillars.map(p => (
            <span key={p.id}>
              <i style={{ background: PILLAR_COLORS[p.id] ?? '#38bdf8' }} />
              <strong>{p.weightPct}%</strong> {p.name} ({p.targetHours}h)
            </span>
          ))}
        </div>
      </header>

      <div className="wre-filters" role="group" aria-label="Filter roadmap nodes">
        <button
          type="button"
          className={pillarFilter === 'all' ? 'active' : ''}
          onClick={() => setPillarFilter('all')}
        >
          All Pillars
        </button>
        {taxonomy.pillars.map(p => (
          <button
            key={p.id}
            type="button"
            className={pillarFilter === p.id ? 'active' : ''}
            onClick={() => setPillarFilter(p.id)}
          >
            P{p.number} · {p.weightPct}%
          </button>
        ))}
        <span className="wre-sep" aria-hidden="true">|</span>
        {['all', 'L1', 'L2', 'L3', 'L4'].map(lvl => (
          <button
            key={lvl}
            type="button"
            className={levelFilter === lvl ? 'active' : ''}
            onClick={() => setLevelFilter(lvl)}
          >
            {lvl === 'all' ? 'All Levels' : lvl}
          </button>
        ))}
      </div>

      <main className="wre-layout">
        <section className="wre-nodes-grid" aria-label="Curriculum DAG nodes">
          {visibleNodes.map(node => {
            const color = PILLAR_COLORS[node.pillarId] ?? '#38bdf8'
            const lvl = node.difficultyTier.split(':')[0].replace('Level ', 'L')
            const isSelected = node.id === current.id
            const isPrereq = upstream.has(node.id)
            const isUnlock = downstream.has(node.id)
            const dimmed = !isSelected && !isPrereq && !isUnlock
            const tag = isSelected ? 'SELECTED' : isPrereq ? 'PREREQ' : isUnlock ? 'UNLOCKS' : `${node.estimatedHours}h`
            return (
              <button
                key={node.id}
                type="button"
                className={`wre-node ${isSelected ? 'is-selected' : isPrereq ? 'is-prereq' : isUnlock ? 'is-unlock' : ''} ${dimmed ? 'is-dim' : ''}`}
                style={{ '--wre-accent': color } as React.CSSProperties}
                onClick={() => setActiveId(node.id)}
              >
                <div className="wre-node-top">
                  <span><i style={{ background: color }} /> <strong>{node.id}</strong> · {lvl}</span>
                  <small>{tag}</small>
                </div>
                <h3>{node.name}</h3>
                <p>{node.prerequisites.length ? `Needs: ${node.prerequisites.join(', ')}` : 'Entry node'}</p>
              </button>
            )
          })}
        </section>

        <aside className="wre-detail" aria-live="polite">
          <div className="wre-detail-head">
            <span style={{ color: PILLAR_COLORS[current.pillarId] ?? '#38bdf8' }}>
              {currentPillar?.name} · {current.difficultyTier} · {current.estimatedHours}h
            </span>
            <h2>{current.id} — {current.name}</h2>
            <div className="wre-stack">
              {current.techStack.map(s => <code key={s}>{s}</code>)}
            </div>
          </div>

          <div className="wre-edge-group">
            <div>
              <strong>Prerequisites ({current.prerequisites.length})</strong>
              <div className="wre-edge-chips">
                {current.prerequisites.length ? (
                  current.prerequisites.map(id => (
                    <button key={id} type="button" className="is-pre" onClick={() => setActiveId(id)}>
                      {id}
                    </button>
                  ))
                ) : (
                  <small>Entry node — no prerequisites</small>
                )}
              </div>
            </div>
            <div>
              <strong>Unlocks ({downstream.size})</strong>
              <div className="wre-edge-chips">
                {downstream.size ? (
                  [...downstream].map(id => (
                    <button key={id} type="button" className="is-next" onClick={() => setActiveId(id)}>
                      {id} <ArrowRight size={10} />
                    </button>
                  ))
                ) : (
                  <small>Terminal capstone node</small>
                )}
              </div>
            </div>
          </div>

          <div className="wre-block">
            <strong><Layers size={12} /> Core Concepts</strong>
            <ul>
              {current.coreConcepts.map(c => (
                <li key={c}><InlineCodeText text={c} /></li>
              ))}
            </ul>
          </div>

          <div className="wre-block">
            <strong><Sparkles size={12} /> Where It Is Used</strong>
            <ul>
              {current.realWorldApplications.map(a => (
                <li key={a}><InlineCodeText text={a} /></li>
              ))}
            </ul>
          </div>

          <div className="wre-flow">
            <strong>4-Step Interactive Learning Flow</strong>
            <div><b>1. Mental Model:</b> <InlineCodeText text={current.learningFlow.mentalModel} /></div>
            <div><b>2. Guided Lab:</b> <InlineCodeText text={current.learningFlow.guidedLab} /></div>
            <div className="is-fail"><b>3. Failure Simulation:</b> <InlineCodeText text={current.learningFlow.failureSimulation} /></div>
            <div className="is-art"><b>4. Capstone Artifact:</b> <InlineCodeText text={current.learningFlow.capstoneArtifact} /></div>
          </div>

          <div className="wre-links">
            <strong>Open Linked Academy Lessons</strong>
            <div>
              {current.academyLinks.map(link => {
                const slug = link.includes(':') ? link.split(':')[1] : link
                return (
                  <a key={link} href={getStudyHrefForSlug(slug)}>
                    {slug} <ArrowRight size={11} />
                  </a>
                )
              })}
            </div>
          </div>
        </aside>
      </main>
    </div>
  )
}

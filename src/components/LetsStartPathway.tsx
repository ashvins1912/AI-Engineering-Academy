import { ArrowRight, Compass, GitBranch, Layers, Network, Play, Sparkles } from 'lucide-react'
import taxonomy from '../data/weightedCurriculumTaxonomy.json'
import './LetsStartPathway.css'

const PILLAR_COLORS: Record<string, string> = {
  'foundations-genai': '#38bdf8',
  'retrieval-knowledge': '#34d399',
  'agentic-orchestration': '#818cf8',
  'llmops-eval': '#f59e0b',
  'fde-production': '#f43f5e'
}

const PILLAR_QUICK_LINK: Record<string, { label: string; href: string }> = {
  'foundations-genai': { label: 'Start 1.1 · Tokenization', href: '?study=stage-4%3Atokenization' },
  'retrieval-knowledge': { label: 'Start 2.1 · Ingestion & RAG', href: '?study=stage-5%3Aingestion' },
  'agentic-orchestration': { label: 'Open Multi-Agent Studio', href: '?multi-agent=1' },
  'llmops-eval': { label: 'Start 4.1 · Evals & CI', href: '?study=stage-9%3Aeval-ci' },
  'fde-production': { label: 'Open 50-System Playground', href: '?playground=mini' }
}

interface LetsStartPathwayProps {
  onOpenStudy?: (id: string) => void
  onOpenRagSim?: () => void
}

export default function LetsStartPathway({ onOpenStudy, onOpenRagSim }: LetsStartPathwayProps) {
  return (
    <section className="lsp-shell" id="lets-start" aria-label="Let's Start ordered learning pathway">
      <div className="lsp-head">
        <div>
          <span className="lsp-kicker">
            <Compass size={13} /> Let&apos;s Start · Ordered Taxonomy Positioning (DAG)
          </span>
          <h2>Follow the 5-Pillar AI &amp; FDE Path in Prerequisite Order</h2>
          <p>
            No random jumping: start at <strong>Level 1 Foundations</strong> and unlock each pillar cleanly
            using the industry-weighted syllabus (<strong>20% / 20% / 30% / 15% / 15%</strong> · {taxonomy.topics.length} nodes · {taxonomy.totalHours}h).
          </p>
        </div>
        <div className="lsp-quick-tools">
          <a className="lsp-tool-chip" href="?roadmap=fde">
            <Compass size={13} /> Interactive DAG Explorer
          </a>
          <a className="lsp-tool-chip" href="?dag-vs-cyclic=1">
            <GitBranch size={13} /> DAG vs. Cyclic Guide
          </a>
          <a className="lsp-tool-chip" href="?multi-agent=1">
            <Network size={13} /> Multi-Agent Studio
          </a>
          <a className="lsp-tool-chip" href="?playground=mini">
            <Layers size={13} /> 50-System Playground
          </a>
        </div>
      </div>

      {/* Exact weighted allocation bar */}
      <div className="lsp-weight-bar" aria-label="Curriculum weightage bar">
        {taxonomy.pillars.map(p => (
          <div
            key={p.id}
            style={{
              width: `${p.weightPct}%`,
              background: PILLAR_COLORS[p.id] ?? '#38bdf8'
            }}
            title={`${p.number}. ${p.name} — ${p.weightPct}% (${p.targetHours}h)`}
          />
        ))}
      </div>

      {/* Ordered 5-pillar cards */}
      <ol className="lsp-grid">
        {taxonomy.pillars.map(pillar => {
          const nodes = taxonomy.topics.filter(t => t.pillarId === pillar.id)
          const color = PILLAR_COLORS[pillar.id] ?? '#38bdf8'
          const cta = PILLAR_QUICK_LINK[pillar.id]
          const firstLink = nodes[0]?.academyLinks[0]
          return (
            <li
              key={pillar.id}
              className="lsp-card"
              style={{ '--lsp-accent': color } as React.CSSProperties}
            >
              <div className="lsp-card-top">
                <span className="lsp-step">Step 0{pillar.number}</span>
                <span className="lsp-weight">{pillar.weightPct}% · {pillar.targetHours}h</span>
              </div>
              <h3>{pillar.name}</h3>
              <p className="lsp-focus">{pillar.focus}</p>

              <ul className="lsp-nodes">
                {nodes.map(node => (
                  <li key={node.id}>
                    <span className="lsp-nid">{node.id}</span>
                    <span className="lsp-nname">{node.name}</span>
                    <small>{node.difficultyTier.split(':')[0].replace('Level ', 'L')}</small>
                  </li>
                ))}
              </ul>

              <div className="lsp-card-foot">
                {pillar.id === 'retrieval-knowledge' && onOpenRagSim ? (
                  <button type="button" className="lsp-cta" onClick={onOpenRagSim}>
                    <Play size={12} /> Open RAG Simulator <ArrowRight size={12} />
                  </button>
                ) : cta ? (
                  <a
                    className="lsp-cta"
                    href={cta.href}
                    onClick={e => {
                      if (cta.href.startsWith('?study=') && onOpenStudy && firstLink) {
                        e.preventDefault()
                        onOpenStudy(firstLink)
                      }
                    }}
                  >
                    <Sparkles size={12} /> {cta.label} <ArrowRight size={12} />
                  </a>
                ) : null}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

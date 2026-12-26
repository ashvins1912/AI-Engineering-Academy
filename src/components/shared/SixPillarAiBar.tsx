import { ArrowLeft, ArrowRight, BookOpen, Eye, Layers, Play, Sliders, Sparkles } from 'lucide-react'
import { SIX_PILLAR_AI_MAP, type PillarId } from '../../data/sixPillarAiMap'
import './SixPillarAiBar.css'

interface SixPillarAiBarProps {
  topicKey: keyof typeof SIX_PILLAR_AI_MAP
  activePillar?: PillarId
  onSelectTab?: (tab: string) => void
}

const PILLAR_ORDER: Array<{ id: PillarId; icon: React.ReactNode }> = [
  { id: 'explain', icon: <BookOpen size={13} /> },
  { id: 'understand', icon: <Sparkles size={13} /> },
  { id: 'visualize', icon: <Layers size={13} /> },
  { id: 'animate', icon: <Play size={13} /> },
  { id: 'simulate', icon: <Sliders size={13} /> },
  { id: 'practice', icon: <Eye size={13} /> }
]

export default function SixPillarAiBar({
  topicKey,
  activePillar,
  onSelectTab
}: SixPillarAiBarProps) {
  const entry = SIX_PILLAR_AI_MAP[topicKey]
  if (!entry) return null

  return (
    <nav className="spb-shell" aria-label={`6-pillar learning path for ${entry.title}`}>
      <div className="spb-links-row">
        <a className="spb-edge" href={entry.prerequisiteHref}>
          <ArrowLeft size={12} />
          <span>
            <small>Prerequisite</small>
            <strong>{entry.prerequisiteLabel}</strong>
          </span>
        </a>
        <span className="spb-stage-pill">{entry.stageLabel}</span>
        <a className="spb-edge is-next" href={entry.nextHref}>
          <span>
            <small>Next Topic</small>
            <strong>{entry.nextLabel}</strong>
          </span>
          <ArrowRight size={12} />
        </a>
      </div>

      <div className="spb-pillars">
        {PILLAR_ORDER.map(({ id, icon }, idx) => {
          const item = entry.pillars[id]
          const isActive = activePillar === id
          return (
            <button
              key={id}
              type="button"
              className={`spb-pill ${isActive ? 'active' : ''}`}
              onClick={() => {
                if (item.tabTarget && onSelectTab) onSelectTab(item.tabTarget)
                else if (item.href) window.location.href = item.href
              }}
              title={item.shortNote}
            >
              <span className="spb-step">{idx + 1}</span>
              {icon}
              <span className="spb-label">{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

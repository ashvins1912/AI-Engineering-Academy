export type PillarId =
  | 'explain'
  | 'understand'
  | 'visualize'
  | 'animate'
  | 'simulate'
  | 'practice'

export interface SixPillarEntry {
  id: string
  title: string
  stageLabel: string
  prerequisiteLabel: string
  prerequisiteHref: string
  nextLabel: string
  nextHref: string
  pillars: Record<
    PillarId,
    {
      label: string
      shortNote: string
      tabTarget?: string
      href?: string
    }
  >
}

/**
 * Bidirectional 6-pillar learning progression map:
 * Explain -> Understand -> Visualize -> Animate -> Simulate -> Practice
 * coupled with explicit Prerequisite <-> Next Topic navigation.
 */
export const SIX_PILLAR_AI_MAP: Record<string, SixPillarEntry> = {
  'multi-agent': {
    id: 'multi-agent',
    title: 'Multi-Agent Systems & Orchestration',
    stageLabel: 'Stage 06 · Agents & Orchestration',
    prerequisiteLabel: 'Stage 6.1–6.5 · Loop, Memory & HITL',
    prerequisiteHref: '?study=stage-6%3Aagent-loop',
    nextLabel: 'Stage 6.7 · LangGraph Orchestration',
    nextHref: '?study=stage-6%3Alanggraph',
    pillars: {
      explain: {
        label: 'Explain',
        shortNote: 'Single vs. multi-agent trade-offs & 4 building blocks',
        tabTarget: 'overview'
      },
      understand: {
        label: 'Understand',
        shortNote: 'Depth levels, analogies, math & prerequisites',
        tabTarget: 'overview'
      },
      visualize: {
        label: 'Visualize',
        shortNote: 'Interactive architecture & comparison matrix',
        tabTarget: 'patterns'
      },
      animate: {
        label: 'Animate',
        shortNote: 'Live SVG packet flow across 4 topologies',
        tabTarget: 'patterns'
      },
      simulate: {
        label: 'Simulate',
        shortNote: 'Order #8841 Refund & Fraud + Chaos labs',
        tabTarget: 'refund-sim'
      },
      practice: {
        label: 'Practice',
        shortNote: 'Custom playground, Python code & mastery quiz',
        tabTarget: 'playground'
      }
    }
  }
}

import type { Note } from './catalog'
import type { SubjectKey } from './subjects'

// This is a browsing classification. It never changes the course, lesson ID or prerequisite graph.
export function topicSubject({ id, section, group }: Note): SubjectKey {
  switch (group) {
    case 'FDE':
    case 'Field game':
      return 'field'
    case 'Agent interviews':
      return 'interviews'
    case 'Incident game':
      return id.startsWith('incident:fde-') ? 'field' : 'systems'
    case 'Engine notes':
    case 'Agentic coding':
    case 'Spring AI':
      return 'agents'
    case 'Handbook':
      return id.startsWith('hub:ml-') ? 'data' : /^hub:(llm|rag)-/.test(id) ? 'models' : 'agents'
    case 'Patterns':
      if (id === 'hub:pat-react-agent') return 'agents'
      if (/^hub:pat-(transformer|hybrid-rag|lora|ragas-eval|quantization)$/.test(id)) return 'models'
      return section.startsWith('Phase 5') ? 'systems' : 'data'
    case 'AI systems':
      if (id === 'hub:weights' || id.startsWith('hub:phase-1-')) return 'foundations'
      if (id.startsWith('hub:phase-4-')) return 'models'
      return id.startsWith('hub:phase-5-') ? 'systems' : 'data'
    case 'Core': {
      const stage = Number(id.split(':')[0].slice(6))
      if (stage === 1) return 'foundations'
      if (stage <= 3) return 'data'
      if (stage <= 5) return 'models'
      if (stage <= 8) return 'agents'
      return 'systems'
    }
    case 'AI & ML': {
      const phase = Number(section.slice(0, 2))
      if (phase === 1) return 'foundations'
      if (phase === 7 || id === 'hub:agents-tools') return 'agents'
      if ([2, 3, 8].includes(phase)) return 'data'
      if ([4, 6, 11].includes(phase)) return 'models'
      return 'systems'
    }
    case 'From Scratch': {
      const [phase, index] = id.slice(3).split('-').map(Number)
      if (phase < 2) return 'foundations'
      if ([2, 3, 4, 6, 9].includes(phase)) return 'data'
      if (phase === 11 && [9, 14, 16, 17].includes(index)) return 'agents'
      if ([5, 7, 8, 10, 11, 12].includes(phase)) return 'models'
      if (phase >= 13 && phase <= 16) return 'agents'
      if (phase === 19) {
        if (
          [1, 3, 5, 9, 10, 13, 16, 17].includes(index) ||
          (index >= 20 && index <= 29) ||
          (index >= 50 && index <= 57)
        )
          return 'agents'
        if (
          [2, 4, 7, 8, 12, 14].includes(index) ||
          (index >= 30 && index <= 49) ||
          (index >= 58 && index <= 69)
        )
          return 'models'
      }
      return 'systems'
    }
    default:
      throw Error('Unclassified topic ' + id)
  }
}

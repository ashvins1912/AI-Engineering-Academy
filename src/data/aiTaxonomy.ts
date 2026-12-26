import { curriculum } from './curriculum'
import type { SubjectKey } from '../context/subjects'

export type AiDomainId =
  | 'foundations-math'
  | 'classical-ml'
  | 'deep-learning-llms'
  | 'rag-retrieval'
  | 'agents-orchestration'
  | 'protocols-automation'
  | 'mlops-production-gov'

export type ProgressionTier =
  | 'Foundation (Beginner)'
  | 'Core Engineering (Intermediate)'
  | 'Production & Scale (Advanced)'

export interface AiDomainSpec {
  id: AiDomainId
  order: number
  label: string
  shortLabel: string
  tier: ProgressionTier
  summary: string
  stages: number[]
  subjects: SubjectKey[]
  primarySurfaces: string[]
  accent: string
}

/**
 * Single canonical 7-domain AI Engineering taxonomy mirroring the normalized
 * multi-surface pattern: pure lookup maps bridge all 12 stages, 108 canonical
 * topics, 7 subjects, and studio destinations without duplicating lesson arrays.
 */
export const AI_DOMAINS: AiDomainSpec[] = [
  {
    id: 'foundations-math',
    order: 1,
    label: 'Python, Math & Data Foundations',
    shortLabel: 'Foundations',
    tier: 'Foundation (Beginner)',
    summary: 'Python contracts, vectors, matrices, calculus, probability, and clean ingestion pipelines.',
    stages: [1],
    subjects: ['foundations'],
    primarySurfaces: ['studio:foundations', 'studio:ai-stack-5step', 'frontier-ops:from-scratch'],
    accent: '#38BDF8'
  },
  {
    id: 'classical-ml',
    order: 2,
    label: 'Data Science & Classical ML',
    shortLabel: 'Classical ML',
    tier: 'Foundation (Beginner)',
    summary: 'Feature pipelines, regression, trees, boosting, clustering, validation splits, and error analysis.',
    stages: [2],
    subjects: ['data'],
    primarySurfaces: ['studio:ml-2026', 'studio:ds-de'],
    accent: '#34D399'
  },
  {
    id: 'deep-learning-llms',
    order: 3,
    label: 'Deep Learning, Transformers & LLMs',
    shortLabel: 'DL & LLMs',
    tier: 'Core Engineering (Intermediate)',
    summary: 'Backpropagation, self-attention, pretraining, SFT, preference tuning, LoRA, quantization, and vLLM serving.',
    stages: [3, 4],
    subjects: ['models'],
    primarySurfaces: ['studio:visual-dl', 'frontier-ops:llm-masterclass', 'frontier-ops:frontier'],
    accent: '#818CF8'
  },
  {
    id: 'rag-retrieval',
    order: 4,
    label: 'Embeddings, Search & Production RAG',
    shortLabel: 'RAG & Search',
    tier: 'Core Engineering (Intermediate)',
    summary: 'Chunking, hybrid dense/BM25 retrieval, reranking, ACL enforcement, GraphRAG, multimodal RAG, and evals.',
    stages: [5],
    subjects: ['models'],
    primarySurfaces: ['vlab:rag-sim', 'frontier-ops:ai-tools', 'frontier-ops:build-ai'],
    accent: '#22D3EE'
  },
  {
    id: 'agents-orchestration',
    order: 5,
    label: 'AI Agents & Multi-Agent Systems',
    shortLabel: 'Agents',
    tier: 'Core Engineering (Intermediate)',
    summary: 'Tool loops, planning, memory, durable state, HITL, routers, hierarchical supervisors, reflection loops, and LangGraph.',
    stages: [6],
    subjects: ['agents'],
    primarySurfaces: ['multi-agent:studio', 'frontier-ops:agentic-coding', 'frontier-ops:harness'],
    accent: '#A78BFA'
  },
  {
    id: 'protocols-automation',
    order: 6,
    label: 'Protocols, MCP, A2A & Workflows',
    shortLabel: 'Protocols',
    tier: 'Production & Scale (Advanced)',
    summary: 'MCP architecture/primitives/transports/security, A2A, ACP migration, event-driven sagas, and durable automation.',
    stages: [7, 8],
    subjects: ['agents', 'field'],
    primarySurfaces: ['frontier-ops:ai-tools', 'study:Spring AI'],
    accent: '#F59E0B'
  },
  {
    id: 'mlops-production-gov',
    order: 7,
    label: 'MLOps, Observability, Red Teaming & Scale',
    shortLabel: 'Prod & Gov',
    tier: 'Production & Scale (Advanced)',
    summary: 'CI/CD eval gates, containers, IaC, SLOs, tracing, cost routing, tenant isolation, prompt injection defense, and capstones.',
    stages: [9, 10, 11, 12],
    subjects: ['systems', 'interviews'],
    primarySurfaces: ['frontier-ops:design', 'frontier-ops:labs', 'playground:mini', 'vlab:runtime'],
    accent: '#F43F5E'
  }
]

const STAGE_TO_DOMAIN = new Map<number, AiDomainSpec>()
for (const domain of AI_DOMAINS) {
  for (const stage of domain.stages) {
    STAGE_TO_DOMAIN.set(stage, domain)
  }
}

const TOPIC_TO_DOMAIN = new Map<string, AiDomainSpec>()
curriculum.forEach((stage, idx) => {
  const stageNumber = idx + 1
  const domain = STAGE_TO_DOMAIN.get(stageNumber)
  if (!domain) return
  for (const mod of stage.modules) {
    for (const lesson of mod.lessons) {
      const slug = lesson.id.includes(':') ? lesson.id.split(':')[1] : lesson.id
      TOPIC_TO_DOMAIN.set(slug, domain)
      TOPIC_TO_DOMAIN.set(lesson.id, domain)
    }
  }
})

export const getDomainForStage = (stageNumber: number): AiDomainSpec | undefined =>
  STAGE_TO_DOMAIN.get(stageNumber)

export const getDomainForTopic = (topicId: string): AiDomainSpec | undefined =>
  TOPIC_TO_DOMAIN.get(topicId)

export const getDomainsForSubject = (subject: SubjectKey): AiDomainSpec[] =>
  AI_DOMAINS.filter(d => d.subjects.includes(subject))

export const getTopicCountByDomain = (): Record<AiDomainId, number> => {
  const counts = Object.fromEntries(AI_DOMAINS.map(d => [d.id, 0])) as Record<AiDomainId, number>
  curriculum.forEach((stage, idx) => {
    const domain = STAGE_TO_DOMAIN.get(idx + 1)
    if (!domain) return
    const n = stage.modules.reduce((acc, m) => acc + m.lessons.length, 0)
    counts[domain.id] += n
  })
  return counts
}

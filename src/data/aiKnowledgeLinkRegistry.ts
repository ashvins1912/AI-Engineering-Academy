import type { AiDomainId, ProgressionTier } from './aiTaxonomy'

export type LinkRelation = 'prerequisite' | 'deep-dive' | 'applies-in' | 'next'

export interface KnowledgeEdge {
  targetId: string
  label: string
  relation: LinkRelation
  reason: string
  href: string
}

export interface StudioKnowledgeProfile {
  id: string
  title: string
  domainId: AiDomainId
  tier: ProgressionTier
  summary: string
  prerequisites: string[]
  edges: KnowledgeEdge[]
}

/**
 * Cross-studio knowledge graph defining typed learning edges (Prerequisite,
 * Deep Dive, Applies In, Next) and progression tiers across major AI Engineering
 * Academy destinations without duplicating lesson content.
 */
export const STUDIO_KNOWLEDGE_PROFILES: Record<string, StudioKnowledgeProfile> = {
  'multi-agent-studio': {
    id: 'multi-agent-studio',
    title: 'Multi-Agent Systems & Orchestration Studio',
    domainId: 'agents-orchestration',
    tier: 'Core Engineering (Intermediate)',
    summary:
      'Animated comparison of single vs. multi-agent teams, 4 topologies, live Order #8841 Refund & Fraud investigation, build-your-own playground, and chaos labs.',
    prerequisites: [
      'Agent loop & control flow (Stage 6.1)',
      'Structured JSON outputs & tool calling',
      'Basic latency, cost & retry budgeting'
    ],
    edges: [
      {
        targetId: 'stage-6:agent-loop',
        label: 'Agent Loop & Control Flow',
        relation: 'prerequisite',
        reason: 'Understand single-agent Observe → Reason → Act bounds before coordinating multiple workers.',
        href: '?study=stage-6%3Aagent-loop'
      },
      {
        targetId: 'stage-6:memory',
        label: 'Memory & Context Engineering',
        relation: 'prerequisite',
        reason: 'Shared state whiteboards depend on disciplined context scoping and summarization.',
        href: '?study=stage-6%3Amemory'
      },
      {
        targetId: 'stage-6:langgraph',
        label: 'Graph-Based Orchestration (LangGraph)',
        relation: 'deep-dive',
        reason: 'Translate Supervisor, fan-out, and reflection loops into cyclic state graphs with checkpoints.',
        href: '?study=stage-6%3Alanggraph'
      },
      {
        targetId: 'stage-7:mcp-security',
        label: 'MCP Security & Least-Privilege Tools',
        relation: 'deep-dive',
        reason: 'Enforce isolated tool scopes and prompt-injection guards across multi-agent boundaries.',
        href: '?study=stage-7%3Amcp-security'
      },
      {
        targetId: 'stage-6:agent-eval',
        label: 'Agent Evaluation & Trajectories',
        relation: 'next',
        reason: 'Benchmark task success, tool accuracy, latency, and cost before promoting multi-agent flows.',
        href: '?study=stage-6%3Aagent-eval'
      },
      {
        targetId: 'playground:mini',
        label: '50-System Architecture Playground',
        relation: 'applies-in',
        reason: 'Stress-test multi-agent orchestration alongside queues, RAG indices, caches, and guardrails.',
        href: '?playground=mini'
      },
      {
        targetId: 'dag-vs-cyclic-guide',
        label: 'DAGs vs. Cyclic Graphs Guide',
        relation: 'deep-dive',
        reason: 'Compare one-way Airflow/LCEL DAGs vs. bounded LangGraph cyclic state machines, recursion_limit, state bloat, and oscillation.',
        href: '?dag-vs-cyclic=1'
      },
      {
        targetId: 'weighted-roadmap-fde',
        label: 'Weighted AI & FDE DAG Roadmap',
        relation: 'next',
        reason: 'Trace how multi-agent orchestration (30% weight) connects to retrieval, evals, and production FDE milestones across 20 acyclic nodes.',
        href: '?roadmap=fde'
      }
    ]
  },
  'rag-sim': {
    id: 'rag-sim',
    title: 'Interactive RAG Simulator',
    domainId: 'rag-retrieval',
    tier: 'Core Engineering (Intermediate)',
    summary: 'Explore dense + BM25 retrieval, top-k, reranking, threshold gating, and grounded token citations.',
    prerequisites: ['Embeddings & cosine similarity', 'Chunking strategies'],
    edges: [
      {
        targetId: 'stage-1:vectors',
        label: 'Vectors & Similarity',
        relation: 'prerequisite',
        reason: 'Dot product and cosine distance drive dense embedding retrieval.',
        href: '?study=stage-1%3Avectors'
      },
      {
        targetId: 'stage-6:patterns',
        label: 'Agent Design Patterns',
        relation: 'applies-in',
        reason: 'Specialist agents frequently call hybrid RAG as a scoped read-only retrieval tool.',
        href: '?multi-agent=1'
      }
    ]
  },
  'system-playground': {
    id: 'system-playground',
    title: '50-System Architecture Playground',
    domainId: 'mlops-production-gov',
    tier: 'Production & Scale (Advanced)',
    summary: 'Interactive component canvas with local tutoring, fault stress tests, and blueprint exports.',
    prerequisites: ['RAG & retrieval fundamentals', 'Agent loops & durability', 'SLOs & latency budgets'],
    edges: [
      {
        targetId: 'multi-agent-studio',
        label: 'Multi-Agent Systems Studio',
        relation: 'prerequisite',
        reason: 'Learn orchestration trade-offs, fan-out latency, and guardrail policies before composing full systems.',
        href: '?multi-agent=1'
      },
      {
        targetId: 'company-agent',
        label: 'Company Coding Agent Practice',
        relation: 'applies-in',
        reason: 'Apply approval traces and deterministic cart assertions in a realistic coding-agent workflow.',
        href: '?study=agentic%3A30&play=company'
      }
    ]
  }
}

export const getKnowledgeProfile = (id: string): StudioKnowledgeProfile | undefined =>
  STUDIO_KNOWLEDGE_PROFILES[id]

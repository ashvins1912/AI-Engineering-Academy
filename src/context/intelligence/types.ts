export type KnowledgeEdgeRelation =
  | 'prerequisite'
  | 'applies_in'
  | 'deep_dive'
  | 'links_to'
  | 'practice_game'
  | 'teaches_concept'
  | 'shared_cluster'
  | 'same_domain'
  | 'keyword_overlap';

export interface KnowledgeNode<TAction = unknown> {
  id: string;
  title: string;
  subtitle?: string;
  summary: string;
  domain: string;
  sourceLabel: string;
  tags: string[];
  /** Optional extra text used for NLP indexing (formulas, invariants, analogies, notes) */
  content?: string;
  /** Optional structured metadata preserved through the pipeline */
  metadata?: Record<string, string | number | boolean | undefined>;
  /** Optional static priority / authority prior (0..20 typical) */
  baseAuthority?: number;
  /** Optional navigation / execution payload carried transparently to callers */
  action?: TAction;
  /** True when added dynamically at runtime by the user or another engine */
  isCustom?: boolean;
}

export interface KnowledgeEdge {
  source: string;
  target: string;
  relation: KnowledgeEdgeRelation;
  /** Positive strength multiplier in (0, 10]; higher = stronger propagation */
  weight: number;
  label?: string;
  bidirectional?: boolean;
}

export type PassId =
  | 'nlp'
  | 'cag'
  | 'lexicalNgram'
  | 'knowledgeGraph'
  | 'kag'
  | 'reliabilityFusion';

export interface PassToggleConfig {
  nlp: boolean;
  cag: boolean;
  lexicalNgram: boolean;
  knowledgeGraph: boolean;
  kag: boolean;
  reliabilityFusion: boolean;
  enableMmrDiversity: boolean;
  /** Random-walk restart probability for Personalized PageRank (0.1..0.75) */
  pprAlpha: number;
  /** Power-iteration steps for Personalized PageRank (6..30) */
  pprIterations: number;
  /** Max graph hops expanded by KAG grounding (1..3) */
  maxHops: number;
}

export const DEFAULT_PASS_CONFIG: PassToggleConfig = {
  nlp: true,
  cag: true,
  lexicalNgram: true,
  knowledgeGraph: true,
  kag: true,
  reliabilityFusion: true,
  enableMmrDiversity: true,
  pprAlpha: 0.32,
  pprIterations: 14,
  maxHops: 2,
};

export interface QueryOptions {
  domain?: string;
  limit?: number;
  passes?: Partial<PassToggleConfig>;
  /** Optional anchor node ID to bias graph propagation (e.g. currently open study topic) */
  seedNodeIds?: string[];
  /** Skip writing the output into the CAG cache */
  skipCacheWrite?: boolean;
}

export interface NlpTransformOutput {
  rawQuery: string;
  normalized: string;
  rawTokens: string[];
  activeTokens: string[];
  stemmedTokens: string[];
  bigrams: string[];
  charBigrams: string[];
  charTrigrams: string[];
  matchedClusterIds: number[];
  expandedTerms: string[];
  typoCorrections: Array<{ from: string; to: string }>;
  detectedDomains: string[];
}

export type CagLookupStatus = 'EXACT_HIT' | 'NEAR_HIT' | 'MISS' | 'BYPASSED';

export interface CagEntry {
  canonicalKey: string;
  domain: string;
  originalQuery: string;
  tokenSignature: string[];
  trigrams: string[];
  topNodeIds: string[];
  priorScores: Record<string, number>;
  anchorSummary: string;
  hitCount: number;
  createdAtMs: number;
  lastAccessedAtMs: number;
  corpusVersion: number;
}

export interface CagLookupResult {
  status: CagLookupStatus;
  canonicalKey: string;
  similarity: number;
  matchedQuery?: string;
  cachedNodeIds: string[];
  priorScores: Record<string, number>;
  cacheSize: number;
}

export interface PassExecutionTrace {
  id: PassId;
  order: number;
  title: string;
  enabled: boolean;
  durationMs: number;
  status: 'ran' | 'hit' | 'near_hit' | 'skipped' | 'bypassed';
  inputSummary: string;
  outputSummary: string;
  metricLabel: string;
}

export type ReliabilityLabel = 'High' | 'Medium' | 'Emerging';
export type PrimarySignalLabel =
  | 'Exact'
  | 'Lexical'
  | 'N-Gram'
  | 'Graph'
  | 'KAG'
  | 'CAG'
  | 'Multi-Pass';

export interface ScoreBreakdown {
  exactScore: number;
  bm25Score: number;
  tfidfScore: number;
  ngramFuzzyScore: number;
  globalAuthorityScore: number;
  graphPprScore: number;
  kagSupportScore: number;
  cagPriorScore: number;
  feedbackBoost: number;
  rrfScore: number;
  finalScore: number;
  confidencePct: number;
  agreementCount: number;
  agreementTotal: number;
  reliabilityLabel: ReliabilityLabel;
  hopDistance: number;
  primarySignal: PrimarySignalLabel;
  matchedTerms: string[];
  explanationPath: string[];
}

export interface NeighborLink {
  nodeId: string;
  title: string;
  domain: string;
  relation: KnowledgeEdgeRelation;
  weight: number;
  direction: 'out' | 'in';
}

export interface RankedKnowledgeResult<TAction = unknown> {
  node: KnowledgeNode<TAction>;
  rank: number;
  breakdown: ScoreBreakdown;
  neighbors: NeighborLink[];
}

export interface SubgraphNode {
  id: string;
  title: string;
  domain: string;
  role: 'center' | 'anchor' | 'prerequisite' | 'applies_in' | 'deep_dive' | 'game' | 'neighbor';
  weight: number;
  hop: number;
  isCustom?: boolean;
}

export interface SubgraphEdge {
  source: string;
  target: string;
  relation: KnowledgeEdgeRelation;
  weight: number;
}

export interface SubgraphView {
  centerNodeId: string;
  nodes: SubgraphNode[];
  edges: SubgraphEdge[];
}

export interface KagSynthesisLink {
  nodeId: string;
  title: string;
  sourceLabel: string;
  relation: KnowledgeEdgeRelation;
  reason: string;
}

export interface KagSynthesisBrief {
  headline: string;
  reliabilityLabel: ReliabilityLabel;
  overallConfidencePct: number;
  anchorSummary: string;
  keyTerms: string[];
  prerequisites: KagSynthesisLink[];
  deepDives: KagSynthesisLink[];
  practiceLinks: KagSynthesisLink[];
  relatedBridges: KagSynthesisLink[];
  reasoningPaths: string[];
  coverageNotes: string[];
}

export interface IntelligenceQueryResult<TAction = unknown> {
  query: string;
  domain: string;
  corpusVersion: number;
  totalDurationMs: number;
  passConfig: PassToggleConfig;
  nlp: NlpTransformOutput;
  cag: CagLookupResult;
  traces: PassExecutionTrace[];
  results: RankedKnowledgeResult<TAction>[];
  subgraph: SubgraphView;
  synthesis: KagSynthesisBrief;
  activePassCount: number;
  /** Nodes ranked highest purely by graph authority (PageRank) for diagnostics */
  candidateCount: number;
}

export interface EngineTelemetry {
  nodeCount: number;
  edgeCount: number;
  customNodeCount: number;
  clusterCount: number;
  corpusVersion: number;
  pageRankIterations: number;
  pageRankDelta: number;
  cacheEntries: number;
  cacheHits: number;
  cacheNearHits: number;
  cacheMisses: number;
  cacheHitRatePct: number;
  feedbackCount: number;
  edgesByRelation: Record<string, number>;
  domains: Array<{ name: string; count: number }>;
}

export interface FeedbackEntry {
  nodeId: string;
  title: string;
  delta: number;
  updates: number;
}

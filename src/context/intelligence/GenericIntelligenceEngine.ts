import { buildLearningPlan } from './learningPlan';
import { ContextAugmentedCache } from './cagCache';
import { formatRelation, WeightedKnowledgeGraph } from './knowledgeGraph';
import {
  buildCanonicalCacheKey,
  buildCharNGrams,
  buildWordBigrams,
  containmentSimilarity,
  diceSimilarity,
  editDistance,
  extractSalientKeywords,
  getClusterLabel,
  matchSemanticClusters,
  normalizeText,
  runNlpTransformPass,
  stemToken,
  tokenize,
} from './nlpTransforms';
import {
  DEFAULT_PASS_CONFIG,
  type CagEntry,
  type EngineTelemetry,
  type FeedbackEntry,
  type IntelligenceQueryResult,
  type KagSynthesisBrief,
  type KagSynthesisLink,
  type KnowledgeEdge,
  type KnowledgeNode,
  type NeighborLink,
  type PassExecutionTrace,
  type PassToggleConfig,
  type PrimarySignalLabel,
  type QueryOptions,
  type RankedKnowledgeResult,
  type ReliabilityLabel,
  type ScoreBreakdown,
} from './types';

interface IndexedNode<TAction> {
  node: KnowledgeNode<TAction>;
  titleNorm: string;
  subtitleNorm: string;
  tagsNorm: string;
  summaryNorm: string;
  fullNorm: string;
  titleTokens: string[];
  tagTokens: string[];
  bodyTokens: string[];
  tokenFreq: Map<string, number>;
  stemmedTokenSet: Set<string>;
  docLen: number;
  bigrams: Set<string>;
  titleTrigrams: Set<string>;
  titleBigrams: Set<string>;
  tagTrigrams: Set<string>;
  clusterIds: number[];
  tfidfNorm: number;
  tfidfWeights: Map<string, number>;
}

function nowMs(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function pickPrimarySignal(scores: {
  exactScore: number;
  bm25Score: number;
  ngramFuzzyScore: number;
  graphPprScore: number;
  kagSupportScore: number;
  cagPriorScore: number;
  agreementCount: number;
}): PrimarySignalLabel {
  if (scores.agreementCount >= 3) return 'Multi-Pass';
  if (scores.exactScore >= 72) return 'Exact';
  const ranked: Array<[PrimarySignalLabel, number]> = [
    ['Lexical', scores.bm25Score],
    ['N-Gram', scores.ngramFuzzyScore],
    ['Graph', scores.graphPprScore],
    ['KAG', scores.kagSupportScore],
    ['CAG', scores.cagPriorScore],
  ];
  ranked.sort((a, b) => b[1] - a[1]);
  return ranked[0][1] > 0 ? ranked[0][0] : 'Lexical';
}

/**
 * Generic Zero-LLM Multi-Pass Intelligence Engine.
 *
 * Chains 6 deterministic algorithmic passes where each pass consumes the prior pass's
 * structured output to maximize both relevance and reliability:
 *
 *   Pass 1 (NLP Transforms)       -> normalized tokens, stems, bigrams, n-grams, typo & cluster expansion
 *   Pass 2 (CAG Context Cache)    -> L1 exact / L2 near-duplicate cache lookup + warm prior boosts
 *   Pass 3 (BM25/TF-IDF + N-Gram) -> lexical + fuzzy edit-distance candidate retrieval & seed vector
 *   Pass 4 (Knowledge Graph PPR)  -> global PageRank + Personalized PageRank + multi-hop activation paths
 *   Pass 5 (KAG Grounding)        -> ego/bridge subgraph extraction + prerequisite/deep-dive/practice brief
 *   Pass 6 (RRF + Reliability)    -> Reciprocal Rank Fusion, inter-pass agreement score, optional MMR diversity
 *
 * Zero LLM / zero external model / zero network calls.
 */
export class GenericIntelligenceEngine<TAction = unknown> {
  private nodes = new Map<string, KnowledgeNode<TAction>>();
  private explicitEdges: KnowledgeEdge[] = [];
  private indexed = new Map<string, IndexedNode<TAction>>();
  private graph = new WeightedKnowledgeGraph();
  private cache = new ContextAugmentedCache({ maxEntries: 72, nearHitThreshold: 0.66 });

  private wordPostings = new Map<string, string[]>();
  private stemPostings = new Map<string, string[]>();
  private trigramPostings = new Map<string, string[]>();
  private clusterPostings = new Map<number, string[]>();
  private docFreq = new Map<string, number>();
  private avgDocLen = 1;
  private domains: string[] = [];

  private feedbackWeights = new Map<string, { delta: number; updates: number }>();
  private corpusVersion = 1;
  private dirty = true;

  public registerNode(node: KnowledgeNode<TAction>): void {
    this.nodes.set(node.id, node);
    this.dirty = true;
  }

  public registerNodes(nodes: KnowledgeNode<TAction>[]): void {
    for (const node of nodes) {
      this.nodes.set(node.id, node);
    }
    this.dirty = true;
  }

  public registerEdge(edge: KnowledgeEdge): void {
    this.explicitEdges.push(edge);
    this.dirty = true;
  }

  public registerEdges(edges: KnowledgeEdge[]): void {
    for (const edge of edges) {
      this.explicitEdges.push(edge);
    }
    this.dirty = true;
  }

  /**
   * Generic domain-agnostic text ingestion: converts arbitrary plain text into
   * a first-class KnowledgeNode with automatically extracted NLP keywords so
   * the graph immediately links it to related existing or newly ingested nodes.
   */
  public ingestPlainText(input: {
    id?: string;
    title: string;
    text: string;
    domain?: string;
    tags?: string[];
    sourceLabel?: string;
  }): KnowledgeNode<TAction> {
    const cleanTitle = input.title.trim();
    const cleanText = input.text.trim();
    if (!cleanTitle || !cleanText) {
      throw new Error('Both title and text are required to ingest a custom knowledge item.');
    }

    const slug =
      (input.id?.trim() || cleanTitle)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-|-$/g, '') || `custom-${Date.now()}`;

    const autoTags = extractSalientKeywords(`${cleanTitle} ${cleanText}`, 8);
    const mergedTags = Array.from(
      new Set([...(input.tags ?? []).map((t) => t.trim().toLowerCase()).filter(Boolean), ...autoTags])
    ).slice(0, 12);

    const node: KnowledgeNode<TAction> = {
      id: `custom:${slug}`,
      title: cleanTitle,
      subtitle: 'Custom Ingested Knowledge',
      summary: cleanText.length > 260 ? `${cleanText.slice(0, 257)}…` : cleanText,
      content: cleanText,
      domain: input.domain?.trim() || 'custom',
      sourceLabel: input.sourceLabel?.trim() || 'Custom Corpus',
      tags: mergedTags,
      baseAuthority: 8,
      isCustom: true,
    };

    this.registerNode(node);
    this.rebuildIndex();
    return node;
  }

  public removeCustomNodes(): number {
    let removed = 0;
    for (const [id, node] of this.nodes.entries()) {
      if (node.isCustom) {
        this.nodes.delete(id);
        this.feedbackWeights.delete(id);
        removed++;
      }
    }
    this.explicitEdges = this.explicitEdges.filter(
      (e) => this.nodes.has(e.source) && this.nodes.has(e.target)
    );
    if (removed > 0) {
      this.dirty = true;
      this.rebuildIndex();
    }
    return removed;
  }

  /**
   * Deterministic relevance feedback loop: boosts or dampens a node's weight
   * and invalidates cached entries so subsequent queries immediately reflect it.
   */
  public recordFeedback(nodeId: string, delta: number): number {
    if (!this.nodes.has(nodeId)) return 0;
    const prev = this.feedbackWeights.get(nodeId) ?? { delta: 0, updates: 0 };
    const nextDelta = Math.max(-25, Math.min(35, prev.delta + delta));
    this.feedbackWeights.set(nodeId, { delta: nextDelta, updates: prev.updates + 1 });
    this.corpusVersion++;
    this.cache.invalidateVersion(this.corpusVersion);
    return nextDelta;
  }

  public clearFeedback(): void {
    this.feedbackWeights.clear();
    this.corpusVersion++;
    this.cache.invalidateVersion(this.corpusVersion);
  }

  public listFeedback(): FeedbackEntry[] {
    return Array.from(this.feedbackWeights.entries())
      .map(([nodeId, entry]) => ({
        nodeId,
        title: this.nodes.get(nodeId)?.title ?? nodeId,
        delta: entry.delta,
        updates: entry.updates,
      }))
      .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  }

  public getNode(nodeId: string): KnowledgeNode<TAction> | undefined {
    return this.nodes.get(nodeId);
  }

  public listNodes(): KnowledgeNode<TAction>[] {
    return Array.from(this.nodes.values());
  }

  public learningPlan() {
    return buildLearningPlan(this.listNodes(), this.explicitEdges);
  }

  public listDomains(): string[] {
    this.ensureReady();
    return [...this.domains];
  }

  public clearCache(): void {
    this.cache.clear();
  }

  public inspectCache(limit = 12): CagEntry[] {
    return this.cache.listRecent(limit);
  }

  public getTopAuthorityNodes(limit = 12): Array<{ node: KnowledgeNode<TAction>; authority: number }> {
    this.ensureReady();
    return Array.from(this.graph.globalPageRank.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([id, authority]) => ({ node: this.nodes.get(id)!, authority }))
      .filter((entry) => Boolean(entry.node));
  }

  public findRelatedNodes(nodeId: string, limit = 8): NeighborLink[] {
    this.ensureReady();
    return this.collectNeighbors(nodeId, limit);
  }

  public getTelemetry(): EngineTelemetry {
    this.ensureReady();
    const domainCounts = new Map<string, number>();
    let customNodeCount = 0;
    for (const node of this.nodes.values()) {
      domainCounts.set(node.domain, (domainCounts.get(node.domain) ?? 0) + 1);
      if (node.isCustom) customNodeCount++;
    }

    return {
      nodeCount: this.nodes.size,
      edgeCount: this.graph.edgeCount,
      customNodeCount,
      clusterCount: this.clusterPostings.size,
      corpusVersion: this.corpusVersion,
      pageRankIterations: this.graph.lastGlobalIterations,
      pageRankDelta: Number(this.graph.lastGlobalDelta.toExponential(2)),
      cacheEntries: this.cache.size,
      cacheHits: this.cache.hits,
      cacheNearHits: this.cache.nearHits,
      cacheMisses: this.cache.misses,
      cacheHitRatePct: this.cache.hitRatePct,
      feedbackCount: this.feedbackWeights.size,
      edgesByRelation: this.graph.countEdgesByRelation(),
      domains: Array.from(domainCounts.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    };
  }

  public ensureReady(): void {
    if (this.dirty) {
      this.rebuildIndex();
    }
  }

  /**
   * Builds inverted indexes, BM25/TF-IDF statistics, semantic cluster postings,
   * auto-discovered NLP keyword/cluster edges, and global PageRank weights.
   */
  public rebuildIndex(): void {
    this.indexed.clear();
    this.wordPostings.clear();
    this.stemPostings.clear();
    this.trigramPostings.clear();
    this.clusterPostings.clear();
    this.docFreq.clear();
    this.graph.clear();

    const domainSet = new Set<string>();
    let totalDocLen = 0;

    // 1. Tokenize & compute term frequencies per node
    for (const node of this.nodes.values()) {
      this.graph.addNode(node.id);
      domainSet.add(node.domain);

      const titleNorm = normalizeText(node.title);
      const subtitleNorm = normalizeText(node.subtitle ?? '');
      const tagsNorm = normalizeText(node.tags.join(' '));
      const summaryNorm = normalizeText(`${node.summary} ${node.content ?? ''}`);
      const fullNorm = `${titleNorm} ${subtitleNorm} ${tagsNorm} ${summaryNorm}`.trim();

      const titleTokens = tokenize(`${titleNorm} ${subtitleNorm}`);
      const tagTokens = tokenize(tagsNorm);
      const bodyTokens = tokenize(summaryNorm);

      // Field-weighted term frequency for BM25 / TF-IDF
      const tokenFreq = new Map<string, number>();
      const addWeighted = (tok: string, w: number) => {
        if (tok.length < 2) return;
        tokenFreq.set(tok, (tokenFreq.get(tok) ?? 0) + w);
      };
      for (const t of titleTokens) addWeighted(t, 2.4);
      for (const t of tagTokens) addWeighted(t, 1.8);
      for (const t of bodyTokens) addWeighted(t, 1.0);

      const stemmedTokenSet = new Set<string>();
      for (const tok of tokenFreq.keys()) {
        stemmedTokenSet.add(stemToken(tok));
      }

      const docLen = Math.max(1, titleTokens.length + tagTokens.length + bodyTokens.length);
      totalDocLen += docLen;

      const titleTrigrams = buildCharNGrams(`${titleNorm} ${subtitleNorm}`, 3);
      const titleBigrams = buildCharNGrams(`${titleNorm} ${subtitleNorm}`, 2);
      const tagTrigrams = buildCharNGrams(tagsNorm, 3);
      const bigrams = new Set<string>([
        ...buildWordBigrams(titleTokens),
        ...buildWordBigrams(tagTokens),
      ]);
      const clusterIds = matchSemanticClusters(fullNorm, Array.from(tokenFreq.keys()));

      const entry: IndexedNode<TAction> = {
        node,
        titleNorm,
        subtitleNorm,
        tagsNorm,
        summaryNorm,
        fullNorm,
        titleTokens,
        tagTokens,
        bodyTokens,
        tokenFreq,
        stemmedTokenSet,
        docLen,
        bigrams,
        titleTrigrams,
        titleBigrams,
        tagTrigrams,
        clusterIds,
        tfidfNorm: 1,
        tfidfWeights: new Map<string, number>(),
      };

      this.indexed.set(node.id, entry);

      // Document frequency per unique token
      for (const tok of tokenFreq.keys()) {
        this.docFreq.set(tok, (this.docFreq.get(tok) ?? 0) + 1);
        let wp = this.wordPostings.get(tok);
        if (!wp) {
          wp = [];
          this.wordPostings.set(tok, wp);
        }
        wp.push(node.id);
      }

      for (const stem of stemmedTokenSet) {
        if (stem.length < 2) continue;
        let sp = this.stemPostings.get(stem);
        if (!sp) {
          sp = [];
          this.stemPostings.set(stem, sp);
        }
        sp.push(node.id);
      }

      const unionGrams = new Set<string>([...titleTrigrams, ...tagTrigrams]);
      for (const gram of unionGrams) {
        let gp = this.trigramPostings.get(gram);
        if (!gp) {
          gp = [];
          this.trigramPostings.set(gram, gp);
        }
        gp.push(node.id);
      }

      for (const cid of clusterIds) {
        let cp = this.clusterPostings.get(cid);
        if (!cp) {
          cp = [];
          this.clusterPostings.set(cid, cp);
        }
        cp.push(node.id);
      }
    }

    const numDocs = Math.max(1, this.nodes.size);
    this.avgDocLen = totalDocLen / numDocs;
    this.domains = Array.from(domainSet).sort();

    // 2. Compute TF-IDF vectors (for cosine similarity & MMR diversity)
    for (const entry of this.indexed.values()) {
      let sqSum = 0;
      for (const [tok, tf] of entry.tokenFreq.entries()) {
        const df = this.docFreq.get(tok) ?? 1;
        const idf = Math.log(1 + (numDocs - df + 0.5) / (df + 0.5));
        const w = (1 + Math.log(tf)) * Math.max(0.05, idf);
        entry.tfidfWeights.set(tok, w);
        sqSum += w * w;
      }
      entry.tfidfNorm = Math.sqrt(sqSum) || 1;
    }

    // 3. Add all explicit typed edges
    for (const edge of this.explicitEdges) {
      this.graph.addEdge(edge);
    }

    // 4. Add bounded auto-discovered semantic cluster edges (links high-authority hubs + siblings)
    for (const memberIds of this.clusterPostings.values()) {
      if (memberIds.length < 2) continue;
      // Pick up to 3 top-authority hub anchors per cluster so every member connects in O(M) not O(M^2)
      const sorted = memberIds
        .slice()
        .sort((a, b) => (this.nodes.get(b)?.baseAuthority ?? 0) - (this.nodes.get(a)?.baseAuthority ?? 0));
      const hubs = sorted.slice(0, 3);
      for (const memberId of sorted.slice(0, 36)) {
        for (const hubId of hubs) {
          if (memberId === hubId) continue;
          this.graph.addEdge({
            source: memberId,
            target: hubId,
            relation: 'shared_cluster',
            weight: 0.34,
            bidirectional: true,
          });
        }
      }
    }

    // 5. Add bounded keyword-overlap edges specifically connecting custom ingested nodes (or small graphs)
    const allIds = Array.from(this.indexed.keys());
    const linkKeywordNeighbors = (sourceId: string, weightScale = 1.0) => {
      const src = this.indexed.get(sourceId);
      if (!src) return;
      const overlapScores = new Map<string, number>();
      // Iterate over rare/informative tokens first
      const srcTerms = Array.from(src.tokenFreq.entries())
        .filter(([tok]) => tok.length >= 4 && (this.docFreq.get(tok) ?? 0) <= Math.max(24, numDocs * 0.35))
        .sort((a, b) => b[1] - a[1])
        .slice(0, 12);

      for (const [tok] of srcTerms) {
        const df = this.docFreq.get(tok) ?? 1;
        const idf = Math.log(1 + numDocs / df);
        const postings = this.wordPostings.get(tok) ?? [];
        if (postings.length > 80) continue;
        for (const otherId of postings) {
          if (otherId === sourceId) continue;
          overlapScores.set(otherId, (overlapScores.get(otherId) ?? 0) + idf);
        }
      }

      const topMatches = Array.from(overlapScores.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4);

      for (const [otherId, score] of topMatches) {
        if (score < 2.2) continue;
        this.graph.addEdge({
          source: sourceId,
          target: otherId,
          relation: 'keyword_overlap',
          weight: Math.min(2.2, 0.5 + score * 0.14) * weightScale,
          bidirectional: true,
        });
      }
    };

    if (allIds.length <= 120) {
      for (const id of allIds) linkKeywordNeighbors(id, 1.0);
    } else {
      for (const id of allIds) {
        if (this.nodes.get(id)?.isCustom) linkKeywordNeighbors(id, 1.2);
      }
    }

    // 6. Compute global PageRank authority across the complete weighted graph
    this.graph.computeGlobalPageRank(0.85, 24, 1e-6);
    this.corpusVersion++;
    this.cache.invalidateVersion(this.corpusVersion);
    this.dirty = false;
  }

  /**
   * Executes the full multi-pass zero-LLM intelligence pipeline.
   * Each pass explicitly consumes the prior pass's output and records telemetry traces.
   */
  public query(rawQuery: string, options?: QueryOptions): IntelligenceQueryResult<TAction> {
    this.ensureReady();
    const overallStart = nowMs();

    const passConfig: PassToggleConfig = {
      ...DEFAULT_PASS_CONFIG,
      ...options?.passes,
    };
    const domain = options?.domain?.trim() || 'all';
    const limit = Math.max(1, Math.min(50, options?.limit ?? 18));
    const traces: PassExecutionTrace[] = [];

    const passMask = [
      passConfig.nlp ? 'N' : '-',
      passConfig.cag ? 'C' : '-',
      passConfig.lexicalNgram ? 'L' : '-',
      passConfig.knowledgeGraph ? 'G' : '-',
      passConfig.kag ? 'K' : '-',
      passConfig.reliabilityFusion ? 'R' : '-',
      passConfig.enableMmrDiversity ? 'M' : '-',
    ].join('');

    // =========================================================================
    // PASS 1 — NLP Transforms, Tokenization, Stemming & Intent Expansion
    // =========================================================================
    const t1 = nowMs();
    const nlp = passConfig.nlp
      ? runNlpTransformPass(rawQuery, this.domains, true)
      : runNlpTransformPass(rawQuery, [], false);
    const pass1Ms = round2(nowMs() - t1);

    traces.push({
      id: 'nlp',
      order: 1,
      title: 'NLP Transform & Intent',
      enabled: passConfig.nlp,
      durationMs: pass1Ms,
      status: passConfig.nlp ? 'ran' : 'bypassed',
      inputSummary: rawQuery.trim() ? `Raw query "${rawQuery.trim()}"` : 'Empty query (authority browse)',
      outputSummary: passConfig.nlp
        ? `${nlp.activeTokens.length} tokens · ${nlp.stemmedTokens.length} stems · ${nlp.matchedClusterIds.length} clusters${
            nlp.typoCorrections.length > 0
              ? ` · typo fix: ${nlp.typoCorrections.map((c) => `${c.from}→${c.to}`).join(', ')}`
              : ''
          }`
        : `Raw tokens only (${nlp.activeTokens.length}) — expansion disabled`,
      metricLabel: `${nlp.charTrigrams.length} trigrams`,
    });

    const isEmptyQuery = !nlp.normalized;

    // Empty query: surface highest PageRank authority nodes cleanly across domains
    if (isEmptyQuery) {
      return this.buildAuthorityOverview(rawQuery, domain, limit, passConfig, nlp, traces, overallStart);
    }

    // =========================================================================
    // PASS 2 — CAG (Context-Augmented Cache) Exact & Near-Duplicate Lookup
    // =========================================================================
    const t2 = nowMs();
    const canonicalKey = buildCanonicalCacheKey(
      passConfig.nlp ? nlp.stemmedTokens : nlp.activeTokens,
      domain,
      passMask
    );
    const cag = this.cache.lookup(
      canonicalKey,
      domain,
      nlp.stemmedTokens,
      nlp.charTrigrams,
      this.corpusVersion,
      passConfig.cag
    );
    const pass2Ms = round2(nowMs() - t2);

    traces.push({
      id: 'cag',
      order: 2,
      title: 'CAG Context Cache',
      enabled: passConfig.cag,
      durationMs: pass2Ms,
      status:
        cag.status === 'EXACT_HIT'
          ? 'hit'
          : cag.status === 'NEAR_HIT'
            ? 'near_hit'
            : cag.status === 'BYPASSED'
              ? 'bypassed'
              : 'ran',
      inputSummary: `Key: ${nlp.stemmedTokens.slice(0, 4).join(' + ') || nlp.normalized} · scope=${domain}`,
      outputSummary:
        cag.status === 'EXACT_HIT'
          ? `Exact L1 hit (${cag.cachedNodeIds.length} warm anchors reused)`
          : cag.status === 'NEAR_HIT'
            ? `Near L2 hit (${Math.round(cag.similarity * 100)}% similar to "${cag.matchedQuery}")`
            : cag.status === 'BYPASSED'
              ? 'Cache disabled — forcing cold compute'
              : 'Cache miss — will warm after Pass 6',
      metricLabel: `${this.cache.hitRatePct}% hit rate`,
    });

    // =========================================================================
    // PASS 3 — Multi-Signal Lexical + Fuzzy Retrieval (BM25 + TF-IDF + N-Gram)
    // =========================================================================
    const t3 = nowMs();
    const lexicalScores = new Map<
      string,
      {
        exact: number;
        bm25: number;
        tfidf: number;
        ngram: number;
        clusterScore: number;
        tokenCoverage: number;
        matchedQueryTokens: number;
        matchedTerms: Set<string>;
      }
    >();
    const candidateIds = new Set<string>();
    const numDocs = Math.max(1, this.nodes.size);

    // Seed explicit anchors + CAG warm nodes into candidate pool
    for (const sid of options?.seedNodeIds ?? []) {
      if (this.indexed.has(sid)) candidateIds.add(sid);
    }
    for (const cid of cag.cachedNodeIds) {
      if (this.indexed.has(cid)) candidateIds.add(cid);
    }

    if (passConfig.lexicalNgram) {
      if (nlp.normalized.length <= 2) {
        for (const id of this.indexed.keys()) candidateIds.add(id);
      } else {
        for (const tok of nlp.activeTokens) {
          for (const id of this.wordPostings.get(tok) ?? []) candidateIds.add(id);
        }
        for (const stem of nlp.stemmedTokens) {
          for (const id of this.stemPostings.get(stem) ?? []) candidateIds.add(id);
        }
        for (const gram of nlp.charTrigrams) {
          for (const id of this.trigramPostings.get(gram) ?? []) candidateIds.add(id);
        }
        if (passConfig.nlp) {
          for (const cid of nlp.matchedClusterIds) {
            for (const id of this.clusterPostings.get(cid) ?? []) candidateIds.add(id);
          }
          // Include expanded synonym terms from Pass 1
          for (const exp of nlp.expandedTerms.slice(0, 6)) {
            if (!exp.includes(' ')) {
              for (const id of this.wordPostings.get(exp) ?? []) candidateIds.add(id);
            }
          }
        }
        // Prefix safety net for short partial queries
        if (candidateIds.size < 35) {
          for (const [id, entry] of this.indexed.entries()) {
            if (
              entry.titleNorm.includes(nlp.normalized) ||
              entry.tagsNorm.includes(nlp.normalized) ||
              nlp.activeTokens.some((t) => t.length >= 2 && entry.titleNorm.includes(t))
            ) {
              candidateIds.add(id);
            }
          }
        }
      }

      const qTriSet = new Set(nlp.charTrigrams);
      const qBiSet = new Set(nlp.charBigrams);
      const k1 = 1.4;
      const b = 0.72;

      for (const id of candidateIds) {
        const entry = this.indexed.get(id);
        if (!entry) continue;
        if (domain !== 'all' && entry.node.domain !== domain) continue;

        const matchedTerms = new Set<string>();

        // 3a. Exact / phrase substring signal
        let exact = 0;
        if (entry.titleNorm === nlp.normalized) {
          exact = 100;
          matchedTerms.add(nlp.normalized);
        } else if (entry.titleNorm.startsWith(nlp.normalized)) {
          exact = 88;
          matchedTerms.add(nlp.normalized);
        } else if (entry.titleNorm.includes(nlp.normalized)) {
          exact = 76;
          matchedTerms.add(nlp.normalized);
        } else if (entry.subtitleNorm.includes(nlp.normalized)) {
          exact = 66;
          matchedTerms.add(nlp.normalized);
        } else if (entry.tagsNorm.includes(nlp.normalized)) {
          exact = 62;
          matchedTerms.add(nlp.normalized);
        } else if (entry.summaryNorm.includes(nlp.normalized)) {
          exact = 46;
          matchedTerms.add(nlp.normalized);
        }

        // Bigram phrase bonus
        for (const bg of nlp.bigrams) {
          if (entry.bigrams.has(bg) || entry.titleNorm.includes(bg)) {
            exact = Math.min(100, exact + 12);
            matchedTerms.add(bg);
          }
        }

        // 3b. BM25 scoring across active + stemmed tokens (track multi-token coverage)
        let bm25Raw = 0;
        let queryNormSq = 0;
        let dotProduct = 0;
        let matchedQueryTokens = 0;
        for (let i = 0; i < nlp.activeTokens.length; i++) {
          const qt = nlp.activeTokens[i];
          const qStem = stemToken(qt);
          let tf = entry.tokenFreq.get(qt) ?? 0;
          if (tf === 0 && entry.stemmedTokenSet.has(qStem)) {
            tf = 1.1;
          }
          if (tf === 0 && qt.length >= 3 && entry.titleTokens.some((w) => w.startsWith(qt))) {
            tf = 1.3;
          }
          const df = Math.max(1, this.docFreq.get(qt) ?? this.stemPostings.get(qStem)?.length ?? 1);
          const idf = Math.log(1 + (numDocs - df + 0.5) / (df + 0.5));
          queryNormSq += idf * idf;

          if (tf > 0) {
            const denom = tf + k1 * (1 - b + b * (entry.docLen / this.avgDocLen));
            bm25Raw += idf * ((tf * (k1 + 1)) / denom);
            dotProduct += idf * (entry.tfidfWeights.get(qt) ?? idf * 0.7);
            matchedTerms.add(qt);
            matchedQueryTokens++;
          } else if (qt.length >= 4 && entry.fullNorm.includes(qt)) {
            matchedQueryTokens++;
          }
        }

        const tokenCoverage = nlp.activeTokens.length > 0 ? matchedQueryTokens / nlp.activeTokens.length : 1;
        const coverageFactor =
          nlp.activeTokens.length >= 2 ? 0.38 + 0.62 * tokenCoverage : 1;
        const multiTokenBonus =
          nlp.activeTokens.length >= 2 && matchedQueryTokens >= 2
            ? Math.min(18, (matchedQueryTokens - 1) * 9)
            : 0;

        const bm25 = Math.min(100, bm25Raw * 16.5 * coverageFactor + multiTokenBonus);
        const tfidf =
          queryNormSq > 0
            ? Math.min(100, (dotProduct / (Math.sqrt(queryNormSq) * entry.tfidfNorm)) * 185 * coverageFactor)
            : 0;

        // 3c. Character N-Gram + Levenshtein fuzzy score
        const triDice = diceSimilarity(qTriSet, entry.titleTrigrams);
        const triContain = containmentSimilarity(qTriSet, entry.titleTrigrams);
        const biDice = diceSimilarity(qBiSet, entry.titleBigrams);
        const tagContain = containmentSimilarity(qTriSet, entry.tagTrigrams);

        let bestFuzzySim = 0;
        for (const qt of nlp.activeTokens) {
          if (qt.length < 3) continue;
          const maxEdits = qt.length <= 4 ? 1 : 2;
          for (const dt of entry.titleTokens) {
            if (Math.abs(dt.length - qt.length) > maxEdits) continue;
            const d = editDistance(qt, dt);
            if (d <= maxEdits) {
              const sim = 1 - d / Math.max(qt.length, dt.length);
              if (sim > bestFuzzySim) {
                bestFuzzySim = sim;
                matchedTerms.add(dt);
              }
            }
          }
          if (bestFuzzySim < 0.85) {
            for (const kt of entry.tagTokens) {
              if (Math.abs(kt.length - qt.length) > maxEdits) continue;
              const d = editDistance(qt, kt);
              if (d <= maxEdits) {
                const sim = (1 - d / Math.max(qt.length, kt.length)) * 0.9;
                if (sim > bestFuzzySim) {
                  bestFuzzySim = sim;
                  matchedTerms.add(kt);
                }
              }
            }
          }
        }

        const rawNgram = Math.max(
          triDice * 0.65 + triContain * 0.35,
          biDice * 0.78,
          tagContain * 0.7,
          bestFuzzySim * 0.96
        );
        const ngramBase = rawNgram >= 0.24 ? Math.min(96, rawNgram * 90 + (bestFuzzySim >= 0.72 ? 12 : 0)) : 0;
        const ngram =
          nlp.activeTokens.length >= 2 && matchedQueryTokens <= 1 && exact < 60
            ? ngramBase * 0.62
            : ngramBase;

        // 3d. Semantic cluster overlap from Pass 1
        let clusterScore = 0;
        if (passConfig.nlp && nlp.matchedClusterIds.length > 0) {
          let shared = 0;
          for (const cid of nlp.matchedClusterIds) {
            if (entry.clusterIds.includes(cid)) shared++;
          }
          if (shared > 0) {
            clusterScore = Math.min(62, (shared / nlp.matchedClusterIds.length) * 48 + 14);
          }
        }

        if (exact > 0 || bm25 >= 12 || tfidf >= 14 || ngram >= 22 || clusterScore > 0) {
          lexicalScores.set(id, {
            exact,
            bm25,
            tfidf,
            ngram,
            clusterScore,
            tokenCoverage,
            matchedQueryTokens,
            matchedTerms,
          });
        }
      }
    } else {
      // Pass 3 disabled: fall back to direct substring scan only so graph/CAG passes can still run
      for (const [id, entry] of this.indexed.entries()) {
        if (domain !== 'all' && entry.node.domain !== domain) continue;
        if (entry.fullNorm.includes(nlp.normalized) || (options?.seedNodeIds ?? []).includes(id)) {
          lexicalScores.set(id, {
            exact: entry.titleNorm.includes(nlp.normalized) ? 65 : 35,
            bm25: 0,
            tfidf: 0,
            ngram: 0,
            clusterScore: 0,
            tokenCoverage: 1,
            matchedQueryTokens: nlp.activeTokens.length,
            matchedTerms: new Set([nlp.normalized]),
          });
        }
      }
    }

    const pass3Ms = round2(nowMs() - t3);
    traces.push({
      id: 'lexicalNgram',
      order: 3,
      title: 'BM25 · TF-IDF · N-Gram',
      enabled: passConfig.lexicalNgram,
      durationMs: pass3Ms,
      status: passConfig.lexicalNgram ? 'ran' : 'bypassed',
      inputSummary: `${candidateIds.size} candidates from Pass 1 + Pass 2`,
      outputSummary: passConfig.lexicalNgram
        ? `${lexicalScores.size} scored hits (BM25 + Cosine TF-IDF + Edit Distance)`
        : `${lexicalScores.size} basic substring hits (scoring bypassed)`,
      metricLabel: `${lexicalScores.size} hits`,
    });

    // =========================================================================
    // PASS 4 — Knowledge Graph Node Weight Propagation (PageRank + PPR)
    // =========================================================================
    const t4 = nowMs();
    const seedWeights = new Map<string, number>();

    // Feed Pass-3 top lexical matches into the graph teleport vector
    const sortedLexSeeds = Array.from(lexicalScores.entries())
      .map(([id, s]) => ({
        id,
        strength: Math.max(s.exact, s.bm25 * 0.92 + s.tfidf * 0.2, s.ngram, s.clusterScore * 0.8),
      }))
      .sort((a, b) => b.strength - a.strength)
      .slice(0, 20);

    for (const seed of sortedLexSeeds) {
      if (seed.strength >= 18) seedWeights.set(seed.id, seed.strength);
    }
    // Feed Pass-2 CAG warm anchors gently into seed distribution
    if (passConfig.cag && cag.status !== 'MISS' && cag.status !== 'BYPASSED') {
      for (const [id, prior] of Object.entries(cag.priorScores)) {
        if (this.indexed.has(id)) {
          seedWeights.set(id, (seedWeights.get(id) ?? 0) + prior * 0.25 * cag.similarity);
        }
      }
    }
    // Feed explicit caller seed node IDs (e.g. currently open lesson)
    for (const sid of options?.seedNodeIds ?? []) {
      if (this.indexed.has(sid)) {
        seedWeights.set(sid, (seedWeights.get(sid) ?? 0) + 45);
      }
    }
    // Apply deterministic relevance feedback boosts into teleport prior
    for (const [id, fb] of this.feedbackWeights.entries()) {
      if (fb.delta > 0 && seedWeights.has(id)) {
        seedWeights.set(id, (seedWeights.get(id) ?? 0) + fb.delta * 1.4);
      }
    }

    let pprScores = new Map<string, number>();
    let hopDistance = new Map<string, number>();
    let parentEdge = new Map<string, { from: string; relation: KnowledgeEdge['relation'] }>();
    let pprIters = 0;

    if (passConfig.knowledgeGraph && seedWeights.size > 0) {
      const pprResult = this.graph.runPersonalizedPageRank(seedWeights, {
        alpha: passConfig.pprAlpha,
        iterations: passConfig.pprIterations,
        maxHops: passConfig.maxHops,
      });
      pprScores = pprResult.scores;
      hopDistance = pprResult.hopDistance;
      parentEdge = pprResult.parentEdge;
      pprIters = pprResult.iterationsRun;
    }

    // Normalize global PageRank & PPR into readable 0..100 scales
    let maxGlobalPr = 0;
    for (const v of this.graph.globalPageRank.values()) {
      if (v > maxGlobalPr) maxGlobalPr = v;
    }
    let maxPpr = 0;
    for (const v of pprScores.values()) {
      if (v > maxPpr) maxPpr = v;
    }

    // Include top graph-discovered nodes even if they had ZERO lexical overlap!
    const pool = new Set<string>(lexicalScores.keys());
    if (passConfig.knowledgeGraph) {
      const topGraphNodes = Array.from(pprScores.entries())
        .filter(([id]) => domain === 'all' || this.nodes.get(id)?.domain === domain)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 32);
      for (const [id] of topGraphNodes) pool.add(id);
    }

    const graphDiscoveredCount = Array.from(pool).filter((id) => !lexicalScores.has(id)).length;
    const pass4Ms = round2(nowMs() - t4);

    traces.push({
      id: 'knowledgeGraph',
      order: 4,
      title: 'KG Node Weight & PPR',
      enabled: passConfig.knowledgeGraph,
      durationMs: pass4Ms,
      status: passConfig.knowledgeGraph ? 'ran' : 'bypassed',
      inputSummary: `${seedWeights.size} weighted seeds over ${this.graph.edgeCount.toLocaleString()} edges`,
      outputSummary: passConfig.knowledgeGraph
        ? `${pprIters} iterations · +${graphDiscoveredCount} multi-hop bridge nodes surfaced`
        : 'Graph random walk bypassed — lexical nodes only',
      metricLabel: `${pprIters} iters`,
    });

    // =========================================================================
    // PASS 5 — KAG (Knowledge-Augmented Graph) Grounding & Structural Support
    // =========================================================================
    const t5 = nowMs();
    const kagSupport = new Map<string, number>();
    const topAnchorSet = new Set<string>(sortedLexSeeds.slice(0, 10).map((s) => s.id));

    if (passConfig.kag) {
      for (const id of pool) {
        let support = 0;
        const outEdges = this.graph.getOutEdges(id);
        const inEdges = this.graph.getInEdges(id);

        // Reward nodes strongly connected to top anchors via typed pedagogical/structural edges
        for (const e of outEdges) {
          if (topAnchorSet.has(e.target)) {
            const typeBoost =
              e.relation === 'prerequisite' || e.relation === 'deep_dive' || e.relation === 'applies_in'
                ? 22
                : e.relation === 'practice_game' || e.relation === 'teaches_concept'
                  ? 20
                  : e.relation === 'links_to'
                    ? 14
                    : 8;
            support += typeBoost + e.weight * 2.5;
          }
        }
        for (const e of inEdges) {
          if (topAnchorSet.has(e.source)) {
            const typeBoost =
              e.relation === 'prerequisite' || e.relation === 'deep_dive' || e.relation === 'applies_in'
                ? 20
                : e.relation === 'practice_game' || e.relation === 'teaches_concept'
                  ? 18
                  : e.relation === 'links_to'
                    ? 12
                    : 6;
            support += typeBoost + e.weight * 2;
          }
        }

        // Small structural bonus for richly grounded hub nodes
        const richTypedDegree =
          outEdges.filter((e) => e.relation !== 'shared_cluster').length +
          inEdges.filter((e) => e.relation !== 'shared_cluster').length;
        support += Math.min(20, richTypedDegree * 3.2);

        kagSupport.set(id, Math.min(100, support));
      }
    }

    const pass5Ms = round2(nowMs() - t5);
    traces.push({
      id: 'kag',
      order: 5,
      title: 'KAG Subgraph Grounding',
      enabled: passConfig.kag,
      durationMs: pass5Ms,
      status: passConfig.kag ? 'ran' : 'bypassed',
      inputSummary: `${topAnchorSet.size} anchor concepts · max ${passConfig.maxHops} hops`,
      outputSummary: passConfig.kag
        ? `Grounded ${kagSupport.size} nodes with typed prerequisites, deep dives & games`
        : 'KAG structural grounding bypassed',
      metricLabel: `${pool.size} grounded`,
    });

    // =========================================================================
    // PASS 6 — RRF Rank Fusion, Reliability Agreement & MMR Diversity
    // =========================================================================
    const t6 = nowMs();

    // Build independent per-signal rankings for Reciprocal Rank Fusion (RRF, k=30)
    const rrfK = 30;
    const rankMaps: Array<Map<string, number>> = [];
    const buildRankMap = (pairs: Array<[string, number]>) => {
      const m = new Map<string, number>();
      pairs
        .filter(([, v]) => v > 0)
        .sort((a, b) => b[1] - a[1])
        .forEach(([id], idx) => m.set(id, idx + 1));
      return m;
    };

    const lexList: Array<[string, number]> = [];
    const ngramList: Array<[string, number]> = [];
    const pprList: Array<[string, number]> = [];
    const kagList: Array<[string, number]> = [];

    for (const id of pool) {
      const lex = lexicalScores.get(id);
      lexList.push([id, lex ? Math.max(lex.exact, lex.bm25 * 0.9 + lex.tfidf * 0.25) : 0]);
      ngramList.push([id, lex ? lex.ngram : 0]);
      pprList.push([id, passConfig.knowledgeGraph ? (pprScores.get(id) ?? 0) : 0]);
      kagList.push([id, passConfig.kag ? (kagSupport.get(id) ?? 0) : 0]);
    }

    const lexRank = buildRankMap(lexList);
    const ngramRank = buildRankMap(ngramList);
    const pprRank = buildRankMap(pprList);
    const kagRank = buildRankMap(kagList);
    if (passConfig.lexicalNgram) {
      rankMaps.push(lexRank, ngramRank);
    }
    if (passConfig.knowledgeGraph) rankMaps.push(pprRank);
    if (passConfig.kag) rankMaps.push(kagRank);

    const agreementTotal = Math.max(
      1,
      (passConfig.lexicalNgram ? 2 : 0) +
        (passConfig.knowledgeGraph ? 1 : 0) +
        (passConfig.kag ? 1 : 0)
    );

    const scoredCandidates: Array<{
      node: KnowledgeNode<TAction>;
      breakdown: ScoreBreakdown;
    }> = [];

    for (const id of pool) {
      const entry = this.indexed.get(id);
      if (!entry) continue;
      if (domain !== 'all' && entry.node.domain !== domain) continue;

      const lex = lexicalScores.get(id);
      const exactScore = lex?.exact ?? 0;
      const bm25Score = lex?.bm25 ?? 0;
      const tfidfScore = lex?.tfidf ?? 0;
      const ngramFuzzyScore = lex?.ngram ?? 0;
      const clusterScore = lex?.clusterScore ?? 0;

      const globalAuthorityScore =
        maxGlobalPr > 0 ? Math.min(100, ((this.graph.globalPageRank.get(id) ?? 0) / maxGlobalPr) * 100) : 0;
      const graphPprScore =
        passConfig.knowledgeGraph && maxPpr > 0
          ? Math.min(100, ((pprScores.get(id) ?? 0) / maxPpr) * 100)
          : 0;
      const kagSupportScore = passConfig.kag ? (kagSupport.get(id) ?? 0) : 0;
      const cagPriorScore =
        passConfig.cag && cag.status !== 'MISS' && cag.status !== 'BYPASSED'
          ? (cag.priorScores[id] ?? 0) * cag.similarity
          : 0;
      const feedbackBoost = this.feedbackWeights.get(id)?.delta ?? 0;

      // Count how many independent algorithmic signals endorse this node
      let agreementCount = 0;
      if (passConfig.lexicalNgram && (exactScore >= 25 || bm25Score >= 18 || tfidfScore >= 18)) agreementCount++;
      if (passConfig.lexicalNgram && (ngramFuzzyScore >= 26 || clusterScore >= 20)) agreementCount++;
      if (passConfig.knowledgeGraph && graphPprScore >= 14) agreementCount++;
      if (passConfig.kag && kagSupportScore >= 22) agreementCount++;

      // Reciprocal Rank Fusion score normalized to 0..100
      let rrfRaw = 0;
      for (const rm of rankMaps) {
        const r = rm.get(id);
        if (r !== undefined) rrfRaw += 1 / (rrfK + r);
      }
      const maxPossibleRrf = rankMaps.length / (rrfK + 1);
      const rrfScore = maxPossibleRrf > 0 ? Math.min(100, (rrfRaw / maxPossibleRrf) * 100) : 0;

      // Weighted blend balancing precision (lexical/exact/n-gram) + recall/reliability (graph/KAG/RRF)
      let finalScore = 0;
      if (passConfig.reliabilityFusion) {
        const primaryLex = Math.max(
          exactScore,
          bm25Score * 0.94 + tfidfScore * 0.24,
          ngramFuzzyScore,
          clusterScore * 0.72
        );
        finalScore =
          primaryLex * 0.56 +
          rrfScore * 0.20 +
          graphPprScore * 0.12 +
          kagSupportScore * 0.05 +
          globalAuthorityScore * 0.02 +
          cagPriorScore * 0.05 +
          (entry.node.baseAuthority ?? 0) * 0.30 +
          feedbackBoost;
      } else {
        finalScore =
          Math.max(exactScore, bm25Score, ngramFuzzyScore, graphPprScore * 0.85, kagSupportScore * 0.65) +
          (entry.node.baseAuthority ?? 0) * 0.25 +
          feedbackBoost;
      }

      if (finalScore < 8) continue;

      const agreementRatio = agreementCount / agreementTotal;
      const confidencePct = Math.max(
        14,
        Math.min(99, Math.round(finalScore * 0.72 + agreementRatio * 28))
      );
      const reliabilityLabel: ReliabilityLabel =
        agreementCount >= Math.max(3, agreementTotal) || (agreementCount >= 2 && confidencePct >= 78)
          ? 'High'
          : agreementCount >= 2 || confidencePct >= 52
            ? 'Medium'
            : 'Emerging';

      const primarySignal = pickPrimarySignal({
        exactScore,
        bm25Score,
        ngramFuzzyScore,
        graphPprScore,
        kagSupportScore,
        cagPriorScore,
        agreementCount,
      });

      const hop = hopDistance.get(id) ?? (lex ? 0 : 2);
      const explanationPath = this.graph.buildExplanationPath(
        id,
        parentEdge,
        (nid) => this.nodes.get(nid)?.title ?? nid,
        3
      );

      scoredCandidates.push({
        node: entry.node,
        breakdown: {
          exactScore: round2(exactScore),
          bm25Score: round2(bm25Score),
          tfidfScore: round2(tfidfScore),
          ngramFuzzyScore: round2(ngramFuzzyScore),
          globalAuthorityScore: round2(globalAuthorityScore),
          graphPprScore: round2(graphPprScore),
          kagSupportScore: round2(kagSupportScore),
          cagPriorScore: round2(cagPriorScore),
          feedbackBoost: round2(feedbackBoost),
          rrfScore: round2(rrfScore),
          finalScore: round2(finalScore),
          confidencePct,
          agreementCount,
          agreementTotal,
          reliabilityLabel,
          hopDistance: hop,
          primarySignal,
          matchedTerms: Array.from(lex?.matchedTerms ?? []).slice(0, 6),
          explanationPath,
        },
      });
    }

    scoredCandidates.sort(
      (a, b) => b.breakdown.finalScore - a.breakdown.finalScore || a.node.title.localeCompare(b.node.title)
    );

    // Optional MMR (Maximal Marginal Relevance) diversity reranking to avoid near-duplicate clutter
    const finalSelection = passConfig.enableMmrDiversity
      ? this.applyMmrDiversity(scoredCandidates, limit, 0.78)
      : scoredCandidates.slice(0, limit);

    const results: RankedKnowledgeResult<TAction>[] = finalSelection.map((item, idx) => ({
      node: item.node,
      rank: idx + 1,
      breakdown: item.breakdown,
      neighbors: this.collectNeighbors(item.node.id, 6),
    }));

    // Build KAG Ego-Subgraph centered on top result (or explicit seed node)
    const centerNodeId =
      (options?.seedNodeIds && options.seedNodeIds.find((id) => this.nodes.has(id))) ||
      results[0]?.node.id ||
      '';
    const scoreLookup = new Map<string, number>();
    for (const r of results) scoreLookup.set(r.node.id, r.breakdown.confidencePct / 100);
    const subgraph = this.graph.extractSubgraph(
      centerNodeId,
      (id) => this.nodes.get(id),
      (id) => scoreLookup.get(id) ?? (this.graph.globalPageRank.get(id) ?? 0) * 8,
      { maxNodes: 12, maxHops: passConfig.maxHops }
    );

    // Build structured zero-LLM KAG synthesis brief from grounded results + graph edges
    const synthesis = this.buildKagSynthesisBrief(rawQuery, nlp, results, graphDiscoveredCount, passConfig);

    // Write distilled output back into CAG cache for instant reuse on repeated/similar queries
    if (passConfig.cag && !options?.skipCacheWrite && results.length > 0 && cag.status !== 'EXACT_HIT') {
      const priorScores: Record<string, number> = {};
      for (const r of results.slice(0, 12)) {
        priorScores[r.node.id] = round2(Math.min(100, r.breakdown.finalScore));
      }
      this.cache.store({
        canonicalKey,
        domain,
        originalQuery: rawQuery.trim(),
        tokenSignature: nlp.stemmedTokens,
        trigrams: nlp.charTrigrams,
        topNodeIds: results.slice(0, 12).map((r) => r.node.id),
        priorScores,
        anchorSummary: synthesis.anchorSummary,
        corpusVersion: this.corpusVersion,
      });
    }

    const pass6Ms = round2(nowMs() - t6);
    traces.push({
      id: 'reliabilityFusion',
      order: 6,
      title: 'RRF · Reliability · MMR',
      enabled: passConfig.reliabilityFusion,
      durationMs: pass6Ms,
      status: passConfig.reliabilityFusion ? 'ran' : 'bypassed',
      inputSummary: `${scoredCandidates.length} fused candidates · MMR ${passConfig.enableMmrDiversity ? 'ON' : 'OFF'}`,
      outputSummary: `${results.length} final results · ${
        results.filter((r) => r.breakdown.reliabilityLabel === 'High').length
      } high-agreement`,
      metricLabel: `${results[0]?.breakdown.confidencePct ?? 0}% top`,
    });

    const activePassCount = traces.filter((tr) => tr.enabled).length;

    return {
      query: rawQuery,
      domain,
      corpusVersion: this.corpusVersion,
      totalDurationMs: round2(nowMs() - overallStart),
      passConfig,
      nlp,
      cag,
      traces,
      results,
      subgraph,
      synthesis,
      activePassCount,
      candidateCount: pool.size,
    };
  }

  private buildAuthorityOverview(
    rawQuery: string,
    domain: string,
    limit: number,
    passConfig: PassToggleConfig,
    nlp: IntelligenceQueryResult<TAction>['nlp'],
    traces: PassExecutionTrace[],
    overallStart: number
  ): IntelligenceQueryResult<TAction> {
    const maxPr = Math.max(1e-9, ...this.graph.globalPageRank.values());
    const ranked = Array.from(this.nodes.values())
      .filter((n) => domain === 'all' || n.domain === domain)
      .map((node) => {
        const pr = this.graph.globalPageRank.get(node.id) ?? 0;
        const auth = Math.min(100, (pr / maxPr) * 100);
        const fb = this.feedbackWeights.get(node.id)?.delta ?? 0;
        return { node, auth, final: auth * 0.72 + (node.baseAuthority ?? 0) * 2.2 + fb, fb };
      })
      .sort((a, b) => b.final - a.final || a.node.title.localeCompare(b.node.title))
      .slice(0, limit);

    const results: RankedKnowledgeResult<TAction>[] = ranked.map((r, i) => ({
      node: r.node,
      rank: i + 1,
      breakdown: {
        exactScore: 0,
        bm25Score: 0,
        tfidfScore: 0,
        ngramFuzzyScore: 0,
        globalAuthorityScore: round2(r.auth),
        graphPprScore: round2(r.auth),
        kagSupportScore: 0,
        cagPriorScore: 0,
        feedbackBoost: round2(r.fb),
        rrfScore: 0,
        finalScore: round2(r.final),
        confidencePct: Math.max(30, Math.min(99, Math.round(r.final))),
        agreementCount: 1,
        agreementTotal: 1,
        reliabilityLabel: r.auth >= 65 ? 'High' : 'Medium',
        hopDistance: 0,
        primarySignal: 'Graph',
        matchedTerms: [],
        explanationPath: [],
      },
      neighbors: this.collectNeighbors(r.node.id, 6),
    }));

    const centerId = results[0]?.node.id ?? '';
    const subgraph = this.graph.extractSubgraph(
      centerId,
      (id) => this.nodes.get(id),
      (id) => (this.graph.globalPageRank.get(id) ?? 0) / maxPr,
      { maxNodes: 12, maxHops: passConfig.maxHops }
    );

    const restPasses: PassExecutionTrace[] = [
      {
        id: 'cag',
        order: 2,
        title: 'CAG Context Cache',
        enabled: passConfig.cag,
        durationMs: 0,
        status: 'skipped',
        inputSummary: 'Awaiting query tokens',
        outputSummary: `${this.cache.size} entries ready in cache`,
        metricLabel: `${this.cache.hitRatePct}% hit rate`,
      },
      {
        id: 'lexicalNgram',
        order: 3,
        title: 'BM25 · TF-IDF · N-Gram',
        enabled: passConfig.lexicalNgram,
        durationMs: 0,
        status: 'skipped',
        inputSummary: 'No query terms supplied',
        outputSummary: 'Falling back to global graph authority hubs',
        metricLabel: `${this.nodes.size} indexed`,
      },
      {
        id: 'knowledgeGraph',
        order: 4,
        title: 'KG Node Weight & PPR',
        enabled: passConfig.knowledgeGraph,
        durationMs: 0,
        status: 'ran',
        inputSummary: `Global PageRank over ${this.nodes.size} nodes · ${this.graph.edgeCount} edges`,
        outputSummary: `Converged in ${this.graph.lastGlobalIterations} iterations`,
        metricLabel: `${this.graph.lastGlobalIterations} iters`,
      },
      {
        id: 'kag',
        order: 5,
        title: 'KAG Subgraph Grounding',
        enabled: passConfig.kag,
        durationMs: 0,
        status: 'ran',
        inputSummary: `Center hub: ${results[0]?.node.title ?? 'None'}`,
        outputSummary: `${subgraph.nodes.length} nodes · ${subgraph.edges.length} edges extracted`,
        metricLabel: `${subgraph.nodes.length} hub nodes`,
      },
      {
        id: 'reliabilityFusion',
        order: 6,
        title: 'RRF · Reliability · MMR',
        enabled: passConfig.reliabilityFusion,
        durationMs: 0,
        status: 'ran',
        inputSummary: `${ranked.length} highest-authority hubs`,
        outputSummary: 'Ranked by PageRank authority + base weight + feedback',
        metricLabel: `${results.length} hubs`,
      },
    ];

    const synthesis = this.buildKagSynthesisBrief(rawQuery, nlp, results, 0, passConfig);

    return {
      query: rawQuery,
      domain,
      corpusVersion: this.corpusVersion,
      totalDurationMs: round2(nowMs() - overallStart),
      passConfig,
      nlp,
      cag: {
        status: 'BYPASSED',
        canonicalKey: '',
        similarity: 0,
        cachedNodeIds: [],
        priorScores: {},
        cacheSize: this.cache.size,
      },
      traces: [...traces, ...restPasses],
      results,
      subgraph,
      synthesis,
      activePassCount: traces.length + restPasses.filter((t) => t.enabled).length,
      candidateCount: ranked.length,
    };
  }

  private applyMmrDiversity(
    candidates: Array<{ node: KnowledgeNode<TAction>; breakdown: ScoreBreakdown }>,
    limit: number,
    lambda: number
  ): Array<{ node: KnowledgeNode<TAction>; breakdown: ScoreBreakdown }> {
    const selected: Array<{ node: KnowledgeNode<TAction>; breakdown: ScoreBreakdown }> = [];
    const remaining = candidates.slice(0, Math.min(candidates.length, limit * 3));
    if (remaining.length === 0) return selected;

    const maxScore = Math.max(1, remaining[0].breakdown.finalScore);

    while (selected.length < limit && remaining.length > 0) {
      let bestIdx = 0;
      let bestMmr = -Infinity;

      for (let i = 0; i < remaining.length; i++) {
        const cand = remaining[i];
        const rel = cand.breakdown.finalScore / maxScore;
        let maxSim = 0;
        for (const picked of selected) {
          const sim = this.computePairSimilarity(cand.node.id, picked.node.id);
          if (sim > maxSim) maxSim = sim;
        }
        const mmr = lambda * rel - (1 - lambda) * maxSim;
        if (mmr > bestMmr) {
          bestMmr = mmr;
          bestIdx = i;
        }
      }

      selected.push(remaining.splice(bestIdx, 1)[0]);
    }
    return selected;
  }

  private computePairSimilarity(idA: string, idB: string): number {
    const a = this.indexed.get(idA);
    const b = this.indexed.get(idB);
    if (!a || !b) return 0;

    let dot = 0;
    const [smaller, larger] = a.tfidfWeights.size <= b.tfidfWeights.size ? [a, b] : [b, a];
    for (const [tok, w] of smaller.tfidfWeights.entries()) {
      const other = larger.tfidfWeights.get(tok);
      if (other) dot += w * other;
    }
    return dot / (a.tfidfNorm * b.tfidfNorm);
  }

  private collectNeighbors(nodeId: string, limit: number): NeighborLink[] {
    const links: NeighborLink[] = [];
    const seen = new Set<string>();

    for (const e of this.graph.getOutEdges(nodeId)) {
      const target = this.nodes.get(e.target);
      if (!target || seen.has(e.target)) continue;
      seen.add(e.target);
      links.push({
        nodeId: target.id,
        title: target.title,
        domain: target.domain,
        relation: e.relation,
        weight: round2(e.weight),
        direction: 'out',
      });
    }
    for (const e of this.graph.getInEdges(nodeId)) {
      const src = this.nodes.get(e.source);
      if (!src || seen.has(e.source)) continue;
      seen.add(e.source);
      links.push({
        nodeId: src.id,
        title: src.title,
        domain: src.domain,
        relation: e.relation,
        weight: round2(e.weight),
        direction: 'in',
      });
    }

    return links.sort((a, b) => b.weight - a.weight).slice(0, limit);
  }

  private buildKagSynthesisBrief(
    rawQuery: string,
    nlp: IntelligenceQueryResult<TAction>['nlp'],
    results: RankedKnowledgeResult<TAction>[],
    graphDiscoveredCount: number,
    passConfig: PassToggleConfig
  ): KagSynthesisBrief {
    if (results.length === 0) {
      return {
        headline: rawQuery.trim()
          ? `No grounded nodes found for "${rawQuery.trim()}"`
          : 'Knowledge Graph ready',
        reliabilityLabel: 'Emerging',
        overallConfidencePct: 0,
        anchorSummary: 'Try enabling NLP Expansion and Knowledge Graph passes, broadening the domain filter, or ingesting custom text for this topic.',
        keyTerms: nlp.activeTokens,
        prerequisites: [],
        deepDives: [],
        practiceLinks: [],
        relatedBridges: [],
        reasoningPaths: [],
        coverageNotes: ['0 nodes matched active filters.'],
      };
    }

    const top = results[0];
    const prerequisites: KagSynthesisLink[] = [];
    const deepDives: KagSynthesisLink[] = [];
    const practiceLinks: KagSynthesisLink[] = [];
    const relatedBridges: KagSynthesisLink[] = [];
    const seenLinkIds = new Set<string>([top.node.id]);

    const pushLink = (bucket: KagSynthesisLink[], n: NeighborLink, reason: string) => {
      if (seenLinkIds.has(n.nodeId) || bucket.length >= 4) return;
      const node = this.nodes.get(n.nodeId);
      if (!node) return;
      seenLinkIds.add(n.nodeId);
      bucket.push({
        nodeId: node.id,
        title: node.title,
        sourceLabel: node.sourceLabel,
        relation: n.relation,
        reason,
      });
    };

    for (const r of results.slice(0, 4)) {
      for (const n of r.neighbors) {
        if (n.relation === 'prerequisite') {
          pushLink(prerequisites, n, `Foundation for ${r.node.title}`);
        } else if (n.relation === 'deep_dive' || n.relation === 'applies_in') {
          pushLink(deepDives, n, `${formatRelation(n.relation)} from ${r.node.title}`);
        } else if (n.relation === 'practice_game' || n.relation === 'teaches_concept') {
          pushLink(practiceLinks, n, `Linked via ${formatRelation(n.relation)}`);
        } else if (n.relation === 'links_to' || n.relation === 'keyword_overlap') {
          pushLink(relatedBridges, n, `Connected by ${formatRelation(n.relation)}`);
        }
      }
    }

    // Fallback: include any top-ranked game nodes from results directly
    for (const r of results) {
      if (practiceLinks.length >= 4) break;
      if (r.node.id.startsWith('game-') && !seenLinkIds.has(r.node.id)) {
        seenLinkIds.add(r.node.id);
        practiceLinks.push({
          nodeId: r.node.id,
          title: r.node.title,
          sourceLabel: r.node.sourceLabel,
          relation: 'practice_game',
          reason: `Matched in top ${r.rank} results`,
        });
      }
    }

    const reasoningPaths = Array.from(
      new Set(
        results
          .flatMap((r) => r.breakdown.explanationPath)
          .filter(Boolean)
      )
    ).slice(0, 5);

    const avgConf = Math.round(
      results.slice(0, Math.min(5, results.length)).reduce((sum, r) => sum + r.breakdown.confidencePct, 0) /
        Math.min(5, results.length)
    );
    const highCount = results.filter((r) => r.breakdown.reliabilityLabel === 'High').length;
    const reliabilityLabel: ReliabilityLabel =
      highCount >= 2 || top.breakdown.reliabilityLabel === 'High'
        ? 'High'
        : avgConf >= 55
          ? 'Medium'
          : 'Emerging';

    const clusterLabels = nlp.matchedClusterIds.slice(0, 3).map(getClusterLabel);
    const coverageNotes: string[] = [];
    if (clusterLabels.length > 0) {
      coverageNotes.push(`Expanded clusters: ${clusterLabels.join(', ')}`);
    }
    if (nlp.typoCorrections.length > 0) {
      coverageNotes.push(
        `Typo recovery: ${nlp.typoCorrections.map((c) => `"${c.from}" → "${c.to}"`).join(', ')}`
      );
    }
    if (passConfig.knowledgeGraph && graphDiscoveredCount > 0) {
      coverageNotes.push(`${graphDiscoveredCount} indirect bridge nodes added via Knowledge Graph PPR`);
    }
    coverageNotes.push(`${highCount}/${results.length} returned items achieved high multi-pass agreement`);

    const headline = rawQuery.trim()
      ? `Best grounded match for "${rawQuery.trim()}": ${top.node.title}`
      : `Top authority hub: ${top.node.title}`;

    const second = results[1]?.node.title;
    const anchorSummary = second
      ? `${top.node.summary} Closely reinforced in the graph by "${second}".`
      : top.node.summary;

    return {
      headline,
      reliabilityLabel,
      overallConfidencePct: avgConf,
      anchorSummary,
      keyTerms: Array.from(new Set([...nlp.activeTokens, ...top.breakdown.matchedTerms])).slice(0, 8),
      prerequisites,
      deepDives,
      practiceLinks,
      relatedBridges,
      reasoningPaths,
      coverageNotes,
    };
  }
}

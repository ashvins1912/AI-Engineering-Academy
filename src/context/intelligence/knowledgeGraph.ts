import type {
  KnowledgeEdge,
  KnowledgeEdgeRelation,
  KnowledgeNode,
  SubgraphEdge,
  SubgraphNode,
  SubgraphView,
} from './types';

export interface StoredEdge {
  source: string;
  target: string;
  relation: KnowledgeEdgeRelation;
  weight: number;
  label?: string;
}

const RELATION_PRIORITY: Record<KnowledgeEdgeRelation, number> = {
  prerequisite: 10,
  applies_in: 9,
  deep_dive: 9,
  practice_game: 8,
  teaches_concept: 8,
  links_to: 7,
  keyword_overlap: 5,
  shared_cluster: 4,
  same_domain: 2,
};

/**
 * Pure algorithmic Knowledge Graph supporting:
 * - Typed weighted multi-edges (deduplicated per pair keeping strongest relation)
 * - Global PageRank authority power iteration
 * - Query-seeded Personalized PageRank (PPR) with restart probability
 * - Spreading activation with hop-distance & explanation-path tracing
 * - Grounded ego/bridge subgraph extraction for KAG & SVG visualization
 */
export class WeightedKnowledgeGraph {
  private nodeIds = new Set<string>();
  private outEdges = new Map<string, StoredEdge[]>();
  private inEdges = new Map<string, StoredEdge[]>();
  private outWeightSum = new Map<string, number>();
  private pairIndex = new Map<string, StoredEdge>();

  public globalPageRank = new Map<string, number>();
  public lastGlobalIterations = 0;
  public lastGlobalDelta = 0;
  public edgeCount = 0;

  public clear(): void {
    this.nodeIds.clear();
    this.outEdges.clear();
    this.inEdges.clear();
    this.outWeightSum.clear();
    this.pairIndex.clear();
    this.globalPageRank.clear();
    this.lastGlobalIterations = 0;
    this.lastGlobalDelta = 0;
    this.edgeCount = 0;
  }

  public addNode(id: string): void {
    if (this.nodeIds.has(id)) return;
    this.nodeIds.add(id);
    this.outEdges.set(id, []);
    this.inEdges.set(id, []);
    this.outWeightSum.set(id, 0);
  }

  public addEdge(edge: KnowledgeEdge): void {
    if (edge.source === edge.target) return;
    if (!this.nodeIds.has(edge.source) || !this.nodeIds.has(edge.target)) return;

    this.insertDirected(edge.source, edge.target, edge.relation, edge.weight, edge.label);
    if (edge.bidirectional) {
      this.insertDirected(edge.target, edge.source, edge.relation, edge.weight * 0.92, edge.label);
    }
  }

  private insertDirected(
    source: string,
    target: string,
    relation: KnowledgeEdgeRelation,
    rawWeight: number,
    label?: string
  ): void {
    const weight = Math.max(0.05, Math.min(10, rawWeight));
    const key = `${source}\u0000${target}`;
    const existing = this.pairIndex.get(key);

    if (existing) {
      // Keep higher priority relation and combine weight gently without runaway growth
      const prevSum = this.outWeightSum.get(source) ?? 0;
      const nextWeight = Math.min(10, Math.max(existing.weight, weight) + Math.min(existing.weight, weight) * 0.15);
      if (RELATION_PRIORITY[relation] > RELATION_PRIORITY[existing.relation]) {
        existing.relation = relation;
        if (label) existing.label = label;
      }
      this.outWeightSum.set(source, prevSum - existing.weight + nextWeight);
      existing.weight = nextWeight;
      return;
    }

    const stored: StoredEdge = { source, target, relation, weight, label };
    this.pairIndex.set(key, stored);
    this.outEdges.get(source)!.push(stored);
    this.inEdges.get(target)!.push(stored);
    this.outWeightSum.set(source, (this.outWeightSum.get(source) ?? 0) + weight);
    this.edgeCount++;
  }

  public getOutEdges(nodeId: string): StoredEdge[] {
    return this.outEdges.get(nodeId) ?? [];
  }

  public getInEdges(nodeId: string): StoredEdge[] {
    return this.inEdges.get(nodeId) ?? [];
  }

  public countEdgesByRelation(): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const edge of this.pairIndex.values()) {
      counts[edge.relation] = (counts[edge.relation] ?? 0) + 1;
    }
    return counts;
  }

  /**
   * Computes global PageRank node authority weights via power iteration.
   * Dangling nodes redistribute their mass uniformly so total mass sums to 1.0.
   */
  public computeGlobalPageRank(damping = 0.85, maxIterations = 24, tolerance = 1e-6): void {
    const ids = Array.from(this.nodeIds);
    const n = ids.length;
    this.globalPageRank.clear();
    if (n === 0) {
      this.lastGlobalIterations = 0;
      this.lastGlobalDelta = 0;
      return;
    }

    let scores = new Map<string, number>();
    const uniform = 1 / n;
    for (const id of ids) scores.set(id, uniform);

    let iter = 0;
    let delta = 0;

    while (iter < maxIterations) {
      iter++;
      let danglingMass = 0;
      for (const id of ids) {
        if ((this.outWeightSum.get(id) ?? 0) === 0) {
          danglingMass += scores.get(id) ?? 0;
        }
      }

      const next = new Map<string, number>();
      const base = (1 - damping) / n + (damping * danglingMass) / n;
      for (const id of ids) next.set(id, base);

      for (const id of ids) {
        const wSum = this.outWeightSum.get(id) ?? 0;
        if (wSum === 0) continue;
        const share = damping * (scores.get(id) ?? 0);
        for (const edge of this.outEdges.get(id) ?? []) {
          const prev = next.get(edge.target) ?? 0;
          next.set(edge.target, prev + share * (edge.weight / wSum));
        }
      }

      delta = 0;
      for (const id of ids) {
        delta += Math.abs((next.get(id) ?? 0) - (scores.get(id) ?? 0));
      }
      scores = next;
      if (delta < tolerance) break;
    }

    this.globalPageRank = scores;
    this.lastGlobalIterations = iter;
    this.lastGlobalDelta = delta;
  }

  /**
   * Computes query-seeded Personalized PageRank (PPR) and traces hop distances
   * + strongest explanation path back to a seed node.
   */
  public runPersonalizedPageRank(
    seedWeights: Map<string, number>,
    options?: { alpha?: number; iterations?: number; maxHops?: number }
  ): {
    scores: Map<string, number>;
    hopDistance: Map<string, number>;
    parentEdge: Map<string, { from: string; relation: KnowledgeEdgeRelation }>;
    iterationsRun: number;
  } {
    const alpha = Math.max(0.08, Math.min(0.85, options?.alpha ?? 0.32));
    const iterations = Math.max(4, Math.min(35, options?.iterations ?? 14));
    const maxHops = Math.max(1, Math.min(3, options?.maxHops ?? 2));

    // Normalize teleport seed distribution
    const teleport = new Map<string, number>();
    let totalSeed = 0;
    for (const [id, w] of seedWeights.entries()) {
      if (this.nodeIds.has(id) && w > 0) totalSeed += w;
    }

    const scores = new Map<string, number>();
    const hopDistance = new Map<string, number>();
    const parentEdge = new Map<string, { from: string; relation: KnowledgeEdgeRelation }>();

    if (totalSeed <= 0) {
      return { scores, hopDistance, parentEdge, iterationsRun: 0 };
    }

    const seedQueue: string[] = [];
    for (const [id, w] of seedWeights.entries()) {
      if (this.nodeIds.has(id) && w > 0) {
        const prob = w / totalSeed;
        teleport.set(id, prob);
        scores.set(id, prob);
        hopDistance.set(id, 0);
        seedQueue.push(id);
      }
    }

    // BFS over top seeds to record hop distances and best explanatory bridge paths
    const sortedSeeds = seedQueue
      .sort((a, b) => (teleport.get(b) ?? 0) - (teleport.get(a) ?? 0))
      .slice(0, 18);

    const frontier: Array<{ id: string; hop: number }> = sortedSeeds.map((id) => ({ id, hop: 0 }));
    let fIdx = 0;
    while (fIdx < frontier.length) {
      const curr = frontier[fIdx++];
      if (curr.hop >= maxHops) continue;
      const edges = (this.outEdges.get(curr.id) ?? [])
        .slice()
        .sort((a, b) => b.weight - a.weight)
        .slice(0, 12);

      for (const edge of edges) {
        const nextHop = curr.hop + 1;
        const prevHop = hopDistance.get(edge.target);
        if (prevHop === undefined) {
          hopDistance.set(edge.target, nextHop);
          parentEdge.set(edge.target, { from: curr.id, relation: edge.relation });
          if (frontier.length < 400) {
            frontier.push({ id: edge.target, hop: nextHop });
          }
        }
      }
    }

    // Sparse Personalized PageRank power iterations (fast even on 1000+ node graphs)
    let current = scores;
    let iter = 0;
    for (iter = 0; iter < iterations; iter++) {
      const next = new Map<string, number>();
      for (const [id, p] of teleport.entries()) {
        next.set(id, alpha * p);
      }

      let danglingMass = 0;
      for (const [id, mass] of current.entries()) {
        if (mass < 1e-6) continue;
        const wSum = this.outWeightSum.get(id) ?? 0;
        if (wSum === 0) {
          danglingMass += mass;
          continue;
        }
        const flow = (1 - alpha) * mass;
        const edges = this.outEdges.get(id);
        if (!edges) continue;
        for (const edge of edges) {
          const prev = next.get(edge.target) ?? 0;
          next.set(edge.target, prev + flow * (edge.weight / wSum));
        }
      }

      if (danglingMass > 0) {
        const redistribute = (1 - alpha) * danglingMass;
        for (const [id, p] of teleport.entries()) {
          next.set(id, (next.get(id) ?? 0) + redistribute * p);
        }
      }

      current = next;
    }

    return { scores: current, hopDistance, parentEdge, iterationsRun: iter };
  }

  /** Reconstructs human-readable path from a seed node to `targetId`. */
  public buildExplanationPath(
    targetId: string,
    parentEdge: Map<string, { from: string; relation: KnowledgeEdgeRelation }>,
    getTitle: (id: string) => string,
    maxSteps = 3
  ): string[] {
    const steps: string[] = [];
    let cursor = targetId;
    const seen = new Set<string>();
    while (steps.length < maxSteps && !seen.has(cursor)) {
      seen.add(cursor);
      const link = parentEdge.get(cursor);
      if (!link) break;
      steps.push(`${getTitle(link.from)} —${formatRelation(link.relation)}→ ${getTitle(cursor)}`);
      cursor = link.from;
    }
    return steps.reverse();
  }

  /** Extracts a compact, visually readable KAG ego-subgraph centered on `centerNodeId`. */
  public extractSubgraph<TAction>(
    centerNodeId: string,
    nodeLookup: (id: string) => KnowledgeNode<TAction> | undefined,
    weightLookup: (id: string) => number,
    options?: { maxNodes?: number; maxHops?: number }
  ): SubgraphView {
    const maxNodes = options?.maxNodes ?? 12;
    const center = nodeLookup(centerNodeId);
    if (!center) {
      return { centerNodeId, nodes: [], edges: [] };
    }

    const picked = new Map<string, SubgraphNode>();
    picked.set(center.id, {
      id: center.id,
      title: center.title,
      domain: center.domain,
      role: 'center',
      weight: weightLookup(center.id),
      hop: 0,
      isCustom: center.isCustom,
    });

    const edgesCollected: SubgraphEdge[] = [];
    const edgeSeen = new Set<string>();

    const classifyRole = (relation: KnowledgeEdgeRelation, direction: 'out' | 'in'): SubgraphNode['role'] => {
      if (relation === 'prerequisite') return direction === 'out' ? 'prerequisite' : 'deep_dive';
      if (relation === 'deep_dive') return 'deep_dive';
      if (relation === 'applies_in') return 'applies_in';
      if (relation === 'practice_game') return 'game';
      if (relation === 'teaches_concept') return 'anchor';
      return 'neighbor';
    };

    // Prioritize high-signal typed edges first, then high-weight neighbors
    const candidates: Array<{ edge: StoredEdge; neighborId: string; dir: 'out' | 'in'; priority: number }> = [];
    for (const edge of this.getOutEdges(center.id)) {
      candidates.push({
        edge,
        neighborId: edge.target,
        dir: 'out',
        priority: RELATION_PRIORITY[edge.relation] * 10 + edge.weight * 4 + weightLookup(edge.target) * 3,
      });
    }
    for (const edge of this.getInEdges(center.id)) {
      candidates.push({
        edge,
        neighborId: edge.source,
        dir: 'in',
        priority: RELATION_PRIORITY[edge.relation] * 9 + edge.weight * 3.5 + weightLookup(edge.source) * 2.5,
      });
    }

    candidates.sort((a, b) => b.priority - a.priority);

    for (const item of candidates) {
      if (picked.size >= maxNodes) break;
      const n = nodeLookup(item.neighborId);
      if (!n) continue;
      if (!picked.has(n.id)) {
        picked.set(n.id, {
          id: n.id,
          title: n.title,
          domain: n.domain,
          role: classifyRole(item.edge.relation, item.dir),
          weight: weightLookup(n.id),
          hop: 1,
          isCustom: n.isCustom,
        });
      }
      const ek = `${item.edge.source}->${item.edge.target}`;
      if (!edgeSeen.has(ek)) {
        edgeSeen.add(ek);
        edgesCollected.push({
          source: item.edge.source,
          target: item.edge.target,
          relation: item.edge.relation,
          weight: item.edge.weight,
        });
      }
    }

    // Add 2-hop bridges if space remains (or cross-links between picked nodes)
    if ((options?.maxHops ?? 2) >= 2 && picked.size < maxNodes) {
      const firstHopIds = Array.from(picked.keys()).filter((id) => id !== center.id).slice(0, 4);
      for (const hid of firstHopIds) {
        if (picked.size >= maxNodes) break;
        const hopEdges = this.getOutEdges(hid)
          .filter((e) => !picked.has(e.target) && RELATION_PRIORITY[e.relation] >= 7)
          .sort((a, b) => b.weight - a.weight)
          .slice(0, 2);
        for (const e of hopEdges) {
          if (picked.size >= maxNodes) break;
          const n = nodeLookup(e.target);
          if (!n) continue;
          picked.set(n.id, {
            id: n.id,
            title: n.title,
            domain: n.domain,
            role: classifyRole(e.relation, 'out'),
            weight: weightLookup(n.id),
            hop: 2,
            isCustom: n.isCustom,
          });
          const ek = `${e.source}->${e.target}`;
          if (!edgeSeen.has(ek)) {
            edgeSeen.add(ek);
            edgesCollected.push({
              source: e.source,
              target: e.target,
              relation: e.relation,
              weight: e.weight,
            });
          }
        }
      }
    }

    // Include cross-edges connecting already selected nodes for richer structural context
    const pickedIds = Array.from(picked.keys());
    for (const id of pickedIds) {
      for (const e of this.getOutEdges(id)) {
        if (picked.has(e.target)) {
          const ek = `${e.source}->${e.target}`;
          if (!edgeSeen.has(ek) && edgesCollected.length < 28) {
            edgeSeen.add(ek);
            edgesCollected.push({
              source: e.source,
              target: e.target,
              relation: e.relation,
              weight: e.weight,
            });
          }
        }
      }
    }

    return {
      centerNodeId: center.id,
      nodes: Array.from(picked.values()),
      edges: edgesCollected,
    };
  }
}

export function formatRelation(relation: KnowledgeEdgeRelation): string {
  switch (relation) {
    case 'prerequisite':
      return 'prerequisite';
    case 'applies_in':
      return 'applies in';
    case 'deep_dive':
      return 'deep dive';
    case 'practice_game':
      return 'practice game';
    case 'teaches_concept':
      return 'teaches';
    case 'links_to':
      return 'links to';
    case 'keyword_overlap':
      return 'shared terms';
    case 'shared_cluster':
      return 'same concept';
    case 'same_domain':
      return 'same domain';
  }
}

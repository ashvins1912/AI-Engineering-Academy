import { jaccardSimilarity } from './nlpTransforms';
import type { CagEntry, CagLookupResult } from './types';

/**
 * Deterministic Context-Augmented Cache (CAG) — zero LLM.
 * Provides:
 * - L1 exact canonical token-signature lookup
 * - L2 near-duplicate trigram Jaccard lookup (catches reordered / slightly varied queries)
 * - LRU eviction + corpus-version invalidation
 * - Exact/near/miss telemetry for reliability and efficiency measurement
 */
export class ContextAugmentedCache {
  private entries = new Map<string, CagEntry>();
  private maxEntries: number;
  private nearHitThreshold: number;

  public hits = 0;
  public nearHits = 0;
  public misses = 0;

  constructor(options?: { maxEntries?: number; nearHitThreshold?: number }) {
    this.maxEntries = options?.maxEntries ?? 64;
    this.nearHitThreshold = options?.nearHitThreshold ?? 0.66;
  }

  public get size(): number {
    return this.entries.size;
  }

  public get hitRatePct(): number {
    const total = this.hits + this.nearHits + this.misses;
    if (total === 0) return 0;
    return Math.round(((this.hits + this.nearHits) / total) * 100);
  }

  public lookup(
    canonicalKey: string,
    domain: string,
    tokenSignature: string[],
    trigrams: string[],
    corpusVersion: number,
    enabled = true
  ): CagLookupResult {
    if (!enabled) {
      return {
        status: 'BYPASSED',
        canonicalKey,
        similarity: 0,
        cachedNodeIds: [],
        priorScores: {},
        cacheSize: this.entries.size,
      };
    }

    // L1 exact canonical key lookup
    const exact = this.entries.get(canonicalKey);
    if (exact && exact.corpusVersion === corpusVersion) {
      exact.hitCount++;
      exact.lastAccessedAtMs = Date.now();
      this.hits++;
      return {
        status: 'EXACT_HIT',
        canonicalKey,
        similarity: 1,
        matchedQuery: exact.originalQuery,
        cachedNodeIds: [...exact.topNodeIds],
        priorScores: { ...exact.priorScores },
        cacheSize: this.entries.size,
      };
    }

    // L2 near-duplicate lookup across same domain and corpus version
    const qTriSet = new Set(trigrams);
    const qTokSet = new Set(tokenSignature);
    let bestEntry: CagEntry | null = null;
    let bestSim = 0;

    for (const entry of this.entries.values()) {
      if (entry.corpusVersion !== corpusVersion || entry.domain !== domain) continue;
      const triSim = jaccardSimilarity(qTriSet, new Set(entry.trigrams));
      const tokSim = jaccardSimilarity(qTokSet, new Set(entry.tokenSignature));
      const combined = Math.max(triSim, tokSim * 0.96, triSim * 0.6 + tokSim * 0.4);
      if (combined >= this.nearHitThreshold && combined > bestSim) {
        bestSim = combined;
        bestEntry = entry;
      }
    }

    if (bestEntry) {
      bestEntry.hitCount++;
      bestEntry.lastAccessedAtMs = Date.now();
      this.nearHits++;
      return {
        status: 'NEAR_HIT',
        canonicalKey: bestEntry.canonicalKey,
        similarity: Number(bestSim.toFixed(3)),
        matchedQuery: bestEntry.originalQuery,
        cachedNodeIds: [...bestEntry.topNodeIds],
        priorScores: { ...bestEntry.priorScores },
        cacheSize: this.entries.size,
      };
    }

    this.misses++;
    return {
      status: 'MISS',
      canonicalKey,
      similarity: 0,
      cachedNodeIds: [],
      priorScores: {},
      cacheSize: this.entries.size,
    };
  }

  public store(entry: Omit<CagEntry, 'hitCount' | 'createdAtMs' | 'lastAccessedAtMs'>): void {
    const now = Date.now();
    if (this.entries.has(entry.canonicalKey)) {
      const existing = this.entries.get(entry.canonicalKey)!;
      existing.topNodeIds = entry.topNodeIds;
      existing.priorScores = entry.priorScores;
      existing.anchorSummary = entry.anchorSummary;
      existing.corpusVersion = entry.corpusVersion;
      existing.lastAccessedAtMs = now;
      return;
    }

    if (this.entries.size >= this.maxEntries) {
      let oldestKey: string | null = null;
      let oldestAt = Infinity;
      for (const [k, v] of this.entries.entries()) {
        if (v.lastAccessedAtMs < oldestAt) {
          oldestAt = v.lastAccessedAtMs;
          oldestKey = k;
        }
      }
      if (oldestKey) this.entries.delete(oldestKey);
    }

    this.entries.set(entry.canonicalKey, {
      ...entry,
      hitCount: 0,
      createdAtMs: now,
      lastAccessedAtMs: now,
    });
  }

  public invalidateVersion(currentVersion: number): void {
    for (const [k, entry] of this.entries.entries()) {
      if (entry.corpusVersion !== currentVersion) {
        this.entries.delete(k);
      }
    }
  }

  public clear(): void {
    this.entries.clear();
    this.hits = 0;
    this.nearHits = 0;
    this.misses = 0;
  }

  public listRecent(limit = 12): CagEntry[] {
    return Array.from(this.entries.values())
      .sort((a, b) => b.lastAccessedAtMs - a.lastAccessedAtMs)
      .slice(0, limit);
  }
}

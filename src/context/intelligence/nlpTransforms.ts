import type { NlpTransformOutput } from './types';

export const ENGINE_STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'and', 'or',
  'as', 'but', 'if', 'then', 'than', 'so', 'such', 'no', 'not', 'only',
  'how', 'what', 'why', 'when', 'where', 'which', 'who', 'whom', 'can',
  'could', 'should', 'would', 'do', 'does', 'did', 'it', 'its', 'this',
  'that', 'these', 'those', 'vs', 'into', 'over', 'under', 'about', 'after',
  'before', 'between', 'during', 'through', 'using', 'used', 'use', 'make',
  'need', 'want', 'show', 'give', 'explain', 'learn', 'find', 'get', 'way',
  'like', 'more', 'most', 'some', 'any', 'all', 'each', 'very', 'just',
]);

/**
 * Domain-bridging semantic synonym & concept clusters.
 * Used both for NLP query expansion and for building weighted Knowledge Graph edges
 * across documents that share underlying conceptual intent even with different wording.
 */
export const SEMANTIC_CLUSTERS: string[][] = [
  ['array', 'two pointers', 'sliding window', 'subarray', 'prefix sum', 'kadane', 'contiguous', 'in-place'],
  ['hash', 'hashmap', 'hashset', 'dictionary', 'frequency', 'counting', 'anagram', 'collision', 'bucket', 'o(1)'],
  ['linked list', 'pointer', 'cycle', 'floyd', 'tortoise', 'hare', 'fast slow', 'reverse list', 'lru', 'lfu'],
  ['stack', 'queue', 'deque', 'monotonic stack', 'monotonic queue', 'next greater', 'parentheses', 'histogram', 'lifo', 'fifo'],
  ['binary search', 'sorted', 'bisect', 'lower bound', 'upper bound', 'search space', 'monotonic', 'rotated array'],
  ['tree', 'binary tree', 'bst', 'avl', 'red black', 'traversal', 'inorder', 'preorder', 'postorder', 'lca', 'diameter'],
  ['trie', 'prefix tree', 'autocomplete', 'typeahead', 'dictionary search', 'word search', 'radix'],
  ['segment tree', 'fenwick', 'binary indexed tree', 'range query', 'lazy propagation', 'rmq', 'sparse table'],
  ['heap', 'priority queue', 'top k', 'kth largest', 'median stream', 'merge k', 'min heap', 'max heap', 'heapq'],
  ['graph', 'bfs', 'dfs', 'shortest path', 'dijkstra', 'bellman ford', 'floyd warshall', 'astar', 'weighted graph'],
  ['topological sort', 'dag', 'kahn', 'dependency', 'course schedule', 'cycle detection', 'scc', 'tarjan', 'kosaraju'],
  ['union find', 'dsu', 'disjoint set', 'connected components', 'kruskal', 'prim', 'mst', 'spanning tree'],
  ['dp', 'dynamic programming', 'memoization', 'tabulation', 'knapsack', 'lis', 'lcs', 'coin change', 'edit distance', 'srtbot', 'subproblem'],
  ['recursion', 'backtracking', 'permutations', 'combinations', 'subsets', 'n-queens', 'sudoku', 'call stack'],
  ['greedy', 'interval', 'merge intervals', 'meeting rooms', 'scheduling', 'activity selection', 'huffman'],
  ['sorting', 'quicksort', 'mergesort', 'heapsort', 'timsort', 'counting sort', 'radix sort', 'bucket sort', 'stable sort'],
  ['string', 'kmp', 'rabin karp', 'z algorithm', 'manacher', 'aho corasick', 'rolling hash', 'palindrome', 'substring'],
  ['fuzzy', 'ngram', 'n-gram', 'trigram', 'bigram', 'levenshtein', 'damerau', 'jaccard', 'dice', 'cosine', 'bm25', 'tfidf', 'bk-tree', 'minhash', 'lsh', 'simhash', 'bloom filter', 'typo', 'misspelling'],
  ['bit manipulation', 'xor', 'bitmask', 'power of two', 'shift', 'hamming'],
  ['os', 'operating system', 'kernel', 'syscall', 'system call', 'interrupt', 'trap', 'von neumann'],
  ['process', 'thread', 'pcb', 'context switch', 'fork', 'exec', 'zombie', 'ipc', 'pipe', 'shared memory', 'multithreading'],
  ['cpu scheduling', 'round robin', 'sjf', 'srtf', 'fcfs', 'cfs', 'priority scheduling', 'preemptive', 'starvation', 'convoy effect'],
  ['deadlock', 'mutex', 'semaphore', 'monitor', 'race condition', 'critical section', 'banker', 'coffman', 'lock', 'synchronization'],
  ['virtual memory', 'paging', 'page table', 'tlb', 'page fault', 'thrashing', 'lru replacement', 'segmentation', 'mmu'],
  ['file system', 'inode', 'ext4', 'disk scheduling', 'nvme', 'raid', 'journaling', 'vfs'],
  ['database', 'sql', 'postgres', 'postgresql', 'mysql', 'rdbms', 'table', 'schema', 'ddl', 'dml', 'dql', 'normalization'],
  ['index', 'b+ tree', 'b-tree', 'btree', 'lsm', 'lsm-tree', 'sstable', 'memtable', 'compaction', 'gin', 'gist', 'covering index', 'slow query', 'explain', 'query planner'],
  ['join', 'nested loop', 'hash join', 'merge join', 'inner join', 'left join', 'window function', 'cte', 'subquery', 'aggregation'],
  ['transaction', 'acid', 'mvcc', 'wal', 'aries', 'write ahead log', 'isolation', 'serializable', 'snapshot', 'phantom read', 'pitr', 'crash recovery', 'vacuum'],
  ['rls', 'row level security', 'cdc', 'debezium', 'replication', 'sharding', 'partitioning', 'consistent hashing', 'read replica', 'pgbouncer', 'hikaricp', 'connection pool'],
  ['nosql', 'mongodb', 'mongoose', 'dynamodb', 'cassandra', 'document store', 'key value', 'wide column'],
  ['cache', 'caching', 'redis', 'memcached', 'cdn', 'cache aside', 'write through', 'write back', 'stampede', 'thundering herd', 'eviction', 'ttl', 'invalidation'],
  ['system design', 'hld', 'architecture', 'scalability', 'high availability', 'fault tolerance', 'cap', 'pacelc', 'raft', 'paxos', 'consensus', 'leader election', 'quorum'],
  ['load balancer', 'alb', 'nlb', 'nginx', 'envoy', 'reverse proxy', 'api gateway', 'rate limiter', 'token bucket', 'leaky bucket', 'backpressure'],
  ['microservices', 'saga', 'cqrs', 'event sourcing', 'outbox', 'circuit breaker', 'bulkhead', 'retry', 'idempotency', 'service mesh', 'istio', 'grpc', 'protobuf'],
  ['kafka', 'rabbitmq', 'sqs', 'pub sub', 'event driven', 'message queue', 'broker', 'consumer group', 'dead letter queue', 'dlq', 'stream'],
  ['payment', 'upi', 'npci', 'fintech', 'banking', 'double payment', 'idempotent', 'ledger', 'double entry', 'settlement'],
  ['ticket', 'bookmyshow', 'seat lock', 'flash sale', 'inventory', 'distributed lock', 'redlock', 'hotstar', 'spike'],
  ['feed', 'timeline', 'fanout', 'instagram', 'twitter', 'whatsapp', 'chat', 'uber', 'swiggy', 'netflix', 'youtube', 'url shortener'],
  ['cloud', 'aws', 'gcp', 'vpc', 'subnet', 'route 53', 'cloudfront', 'waf', 's3', 'eks', 'gke', 'cloud run', 'iam', 'zero trust'],
  ['devops', 'docker', 'container', 'kubernetes', 'k8s', 'pod', 'deployment', 'helm', 'ingress', 'hpa', 'terraform', 'iac', 'ansible'],
  ['cicd', 'ci cd', 'pipeline', 'github actions', 'jenkins', 'argocd', 'gitops', 'canary', 'blue green', 'rolling update', 'rollback', 'feature flag'],
  ['observability', 'prometheus', 'grafana', 'opentelemetry', 'jaeger', 'logging', 'metrics', 'tracing', 'sre', 'slo', 'sli', 'sla', 'error budget', 'incident', 'runbook'],
  ['network', 'networking', 'internet', 'lan', 'wan', 'isp', 'fiber', 'router', 'switch', 'osi', 'tcpip', 'packet switching'],
  ['ip', 'ipv4', 'ipv6', 'cidr', 'subnetting', 'nat', 'vlan', 'arp', 'dhcp', 'icmp', 'mac address'],
  ['routing', 'bgp', 'ospf', 'anycast', 'peering', 'traceroute', 'ping'],
  ['tcp', 'udp', 'handshake', 'syn', 'ack', 'congestion control', 'quic', 'http', 'http2', 'http3', 'websocket', 'sse', 'tls', 'ssl', 'https', 'dns', 'resolver'],
  ['vpn', 'wireguard', 'ipsec', 'openvpn', 'tunnel', 'encryption', 'firewall', 'bastion', 'ssh', 'ddos'],
  ['browser', 'crp', 'critical rendering path', 'dom', 'cssom', 'render tree', 'hydration', 'crawler', 'indexer', 'pagerank', 'inverted index'],
  ['knowledge graph', 'kag', 'cag', 'rag', 'retrieval', 'reranking', 'hybrid search', 'vector', 'hnsw', 'chunking', 'grounding', 'graph traversal'],
  ['ai', 'llm', 'genai', 'transformer', 'attention', 'weights', 'tokenizer', 'bpe', 'embeddings', 'softmax', 'fine tuning', 'lora', 'rlhf', 'dpo'],
  ['agent', 'agentic', 'tool calling', 'function calling', 'mcp', 'multi agent', 'memory', 'planning', 'orchestration', 'langgraph'],
  ['spring ai', 'chatclient', 'chatmodel', 'advisor', 'structured output', 'vectorstore', 'ollama', 'spring boot'],
  ['gpu', 'vllm', 'pagedattention', 'kv cache', 'hbm3', 'quantization', 'tensor parallelism', 'inference', 'streaming'],
  ['oop', 'ood', 'solid', 'srp', 'ocp', 'lsp', 'isp', 'dip', 'encapsulation', 'inheritance', 'polymorphism', 'abstraction', 'lld', 'uml'],
  ['design pattern', 'gof', 'singleton', 'factory', 'builder', 'adapter', 'decorator', 'facade', 'proxy', 'strategy', 'observer', 'command', 'state', 'chain of responsibility'],
  ['python', 'cpython', 'gil', 'asyncio', 'generator', 'mro', 'pydantic', 'fastapi', 'django', 'uvicorn'],
  ['java', 'jvm', 'gc', 'zgc', 'g1gc', 'virtual threads', 'loom', 'record', 'sealed class', 'stream api', 'concurrenthashmap', 'tomcat', 'netty'],
  ['desi', 'analogy', 'mental model', 'irctc', 'tatkal', 'dabbawala', 'kirana', 'shaadi', 'chai', 'mumbai local', 'tiffin', 'bahi khata', 'biryani'],
];

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/b\+\s*tree/g, 'btree b+tree')
    .replace(/c\+\+/g, 'cpp')
    .replace(/ci\/cd/g, 'cicd ci cd')
    .replace(/tcp\/ip/g, 'tcp ip tcpip')
    .replace(/tf-?idf/g, 'tfidf')
    .replace(/n-?grams?/g, 'ngram')
    .replace(/[^a-z0-9+.#*\s-]/g, ' ')
    .replace(/[-_/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(normalized: string): string[] {
  if (!normalized) return [];
  return normalized
    .split(/\s+/)
    .map((w) => w.replace(/^\.+|\.+$/g, ''))
    .filter((w) => w.length > 0);
}

/** Deterministic light English stemmer suitable for technical terminology. */
export function stemToken(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith('ization') && word.length > 8) return `${word.slice(0, -7)}ize`;
  if (word.endsWith('ational') && word.length > 8) return `${word.slice(0, -5)}e`;
  if (word.endsWith('tion') && word.length > 6) return `${word.slice(0, -3)}t`;
  if (word.endsWith('ment') && word.length > 6) return word.slice(0, -4);
  if (word.endsWith('ness') && word.length > 6) return word.slice(0, -4);
  if (word.endsWith('ing') && word.length > 5) {
    const base = word.slice(0, -3);
    if (base.length >= 3 && base[base.length - 1] === base[base.length - 2]) {
      return base.slice(0, -1);
    }
    return base;
  }
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith('es') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('ed') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('ly') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss') && word.length > 3) return word.slice(0, -1);
  return word;
}

export function buildWordBigrams(tokens: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < tokens.length - 1; i++) {
    out.push(`${tokens[i]} ${tokens[i + 1]}`);
  }
  return out;
}

export function buildCharNGrams(text: string, n: number): Set<string> {
  const grams = new Set<string>();
  const words = tokenize(text);
  const pad = '_'.repeat(n - 1);
  for (const w of words) {
    if (w.length < 2) continue;
    const padded = `${pad}${w}${pad}`;
    for (let i = 0; i <= padded.length - n; i++) {
      grams.add(padded.slice(i, i + n));
    }
  }
  const compact = text.replace(/\s+/g, '');
  if (compact.length >= n && compact.length <= 48) {
    for (let i = 0; i <= compact.length - n; i++) {
      grams.add(compact.slice(i, i + n));
    }
  }
  return grams;
}

export function jaccardSimilarity(setA: Set<string>, setB: Set<string>): number {
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  const [smaller, larger] = setA.size <= setB.size ? [setA, setB] : [setB, setA];
  for (const item of smaller) {
    if (larger.has(item)) inter++;
  }
  const union = setA.size + setB.size - inter;
  return union === 0 ? 0 : inter / union;
}

export function diceSimilarity(setA: Set<string>, setB: Set<string>): number {
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  const [smaller, larger] = setA.size <= setB.size ? [setA, setB] : [setB, setA];
  for (const item of smaller) {
    if (larger.has(item)) inter++;
  }
  return (2 * inter) / (setA.size + setB.size);
}

export function containmentSimilarity(queryGrams: Set<string>, docGrams: Set<string>): number {
  if (queryGrams.size === 0 || docGrams.size === 0) return 0;
  let inter = 0;
  for (const g of queryGrams) {
    if (docGrams.has(g)) inter++;
  }
  return inter / queryGrams.size;
}

/** Space-efficient Levenshtein edit distance with early length check. */
export function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  let prev = new Array<number>(n + 1);
  let curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const del = prev[j] + 1;
      const ins = curr[j - 1] + 1;
      const sub = prev[j - 1] + cost;
      curr[j] = del < ins ? (del < sub ? del : sub) : ins < sub ? ins : sub;
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[n];
}

const NORMALIZED_CLUSTERS: string[][] = SEMANTIC_CLUSTERS.map((terms) =>
  terms.map((t) => normalizeText(t)).filter(Boolean)
);

const SINGLE_CLUSTER_TERMS: Array<{ term: string; stem: string; cid: number }> = [];
NORMALIZED_CLUSTERS.forEach((terms, cid) => {
  for (const term of terms) {
    if (!term.includes(' ') && term.length >= 4) {
      SINGLE_CLUSTER_TERMS.push({ term, stem: stemToken(term), cid });
    }
  }
});

export function getClusterLabel(cid: number): string {
  const terms = NORMALIZED_CLUSTERS[cid];
  if (!terms || terms.length === 0) return 'concept';
  return terms.slice(0, 2).join(' / ');
}

export function matchSemanticClusters(normalizedText: string, tokens: string[]): number[] {
  const matched = new Set<number>();
  const tokenSet = new Set(tokens);
  const stemmedSet = new Set(tokens.map(stemToken));

  for (let cid = 0; cid < NORMALIZED_CLUSTERS.length; cid++) {
    const cluster = NORMALIZED_CLUSTERS[cid];
    for (const term of cluster) {
      if (term.includes(' ')) {
        if (normalizedText.includes(term)) {
          matched.add(cid);
          break;
        }
      } else if (tokenSet.has(term) || stemmedSet.has(stemToken(term))) {
        matched.add(cid);
        break;
      }
    }
  }
  return Array.from(matched);
}

/**
 * Pass 1: Pure algorithmic NLP Transform Pipeline.
 * Zero LLM / zero external model. Produces tokens, stems, bigrams, n-grams,
 * semantic cluster expansions, and typo corrections for downstream passes.
 */
export function runNlpTransformPass(
  rawQuery: string,
  knownDomains: string[] = [],
  enableExpansion = true
): NlpTransformOutput {
  const normalized = normalizeText(rawQuery);
  const rawTokens = tokenize(normalized);
  const filtered = rawTokens.filter((t) => !ENGINE_STOP_WORDS.has(t));
  const activeTokens = filtered.length > 0 ? filtered : rawTokens;
  const stemmedTokens = Array.from(new Set(activeTokens.map(stemToken)));
  const bigrams = buildWordBigrams(activeTokens);
  const charBigrams = Array.from(buildCharNGrams(normalized, 2));
  const charTrigrams = Array.from(buildCharNGrams(normalized, 3));

  const matchedClusters = new Set<number>(matchSemanticClusters(normalized, activeTokens));
  const typoCorrections: Array<{ from: string; to: string }> = [];

  if (enableExpansion) {
    // 1-edit typo recovery against single-word semantic vocabulary
    for (const qt of activeTokens) {
      if (qt.length < 4) continue;
      let bestMatch: { term: string; cid: number; dist: number } | null = null;
      const maxEdits = qt.length >= 7 ? 2 : 1;
      for (const entry of SINGLE_CLUSTER_TERMS) {
        if (entry.term === qt) {
          bestMatch = null;
          break;
        }
        if (Math.abs(entry.term.length - qt.length) > maxEdits) continue;
        const d = editDistance(qt, entry.term);
        if (d > 0 && d <= maxEdits && (!bestMatch || d < bestMatch.dist)) {
          bestMatch = { term: entry.term, cid: entry.cid, dist: d };
        }
      }
      if (bestMatch) {
        matchedClusters.add(bestMatch.cid);
        if (!typoCorrections.some((c) => c.from === qt)) {
          typoCorrections.push({ from: qt, to: bestMatch.term });
        }
      }
    }
  }

  const matchedClusterIds = Array.from(matchedClusters);
  const expandedSet = new Set<string>();
  if (enableExpansion) {
    const existing = new Set(activeTokens);
    for (const cid of matchedClusterIds.slice(0, 4)) {
      for (const term of NORMALIZED_CLUSTERS[cid].slice(0, 5)) {
        if (!existing.has(term)) expandedSet.add(term);
      }
    }
  }

  const detectedDomains = knownDomains.filter((domain) => {
    const dNorm = normalizeText(domain);
    if (!dNorm) return false;
    return activeTokens.some((t) => t.length >= 3 && dNorm.includes(t));
  });

  return {
    rawQuery,
    normalized,
    rawTokens,
    activeTokens,
    stemmedTokens,
    bigrams,
    charBigrams,
    charTrigrams,
    matchedClusterIds,
    expandedTerms: Array.from(expandedSet).slice(0, 14),
    typoCorrections: typoCorrections.slice(0, 5),
    detectedDomains,
  };
}

/**
 * Extracts salient keywords from arbitrary plain text (for generic domain ingestion).
 * Uses term frequency + length/position weighting with stop-word removal.
 */
export function extractSalientKeywords(text: string, limit = 10): string[] {
  const tokens = tokenize(normalizeText(text)).filter(
    (t) => t.length >= 3 && !ENGINE_STOP_WORDS.has(t) && !/^\d+$/.test(t)
  );
  const scores = new Map<string, number>();
  tokens.forEach((tok, idx) => {
    const positionBoost = idx < 8 ? 1.35 : 1.0;
    const lengthBoost = tok.length >= 6 ? 1.15 : 1.0;
    scores.set(tok, (scores.get(tok) ?? 0) + positionBoost * lengthBoost);
  });

  return Array.from(scores.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([tok]) => tok);
}

/** Canonical sorted-stem fingerprint for CAG cache exact lookup. */
export function buildCanonicalCacheKey(stemmedTokens: string[], domain: string, passMask: string): string {
  const uniqueSorted = Array.from(new Set(stemmedTokens)).sort();
  return `${domain.toLowerCase()}::${passMask}::${uniqueSorted.join('|')}`;
}

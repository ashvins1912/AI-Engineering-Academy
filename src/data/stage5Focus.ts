import type { AtlasLessonBlueprint } from './atlasLessonBlueprints'

type Step = [name:string, definition:string, example:string, invariant:string, risk:string, flow:string[]]
const chunks: Step[] = [
  ['Fixed', 'Slide a constant window over characters or tokens. Stride equals width minus overlap.',
   'For uniform support logs, 240 characters with 40 repeated advances by 200. A 440-character log needs two windows.',
   'Record the unit and half-open source offsets.', 'An exception can fall outside the window that contains its rule.',
   ['440 characters','Start at 0 and 200','Two 240-character spans']],
  ['Recursive', 'Try heading boundaries first, then paragraphs, lines, sentences and words. Use token windows when no separator fits.',
   'For a Markdown manual, keep a short installation section together and split a long troubleshooting section at paragraphs.',
   'Keep heading paths and use the same tokenizer for budgets and offsets.', 'A separator inside source code can split a function. Use protected blocks for code.',
   ['Markdown section','Paragraph fits?','Fall back to sentences','Bounded token spans']],
  ['Semantic', 'Compare adjacent sentence vectors. Start a new group when similarity falls below a threshold or distance reaches a chosen percentile.',
   'A financial filing moves from revenue to litigation. Compare the break against a human-labelled section change.',
   'Log encoder revision and the original sentence spans.', 'Noisy short sentences create false breaks. Enforce a minimum before a topic break and a hard maximum.',
   ['Sentence spans','Batch encode','Cosine drops','Topic groups']],
  ['Parent–child', 'Index short child spans. After a match, fetch its larger parent from the authorized document version.',
   'For a legal schedule, keep the table header and rows together. Expand a matched clause to include exceptions.',
   'Carry parent ID, tenant, version and ACL tags. Authorize expansion again.', 'An oversized table can exceed the context budget. Route it for review.',
   ['Legal section','Protected table','Child ID','Authorized parent']],
  ['Contextual', 'Add document and heading breadcrumbs to the text used for indexing. Keep the verbatim passage separately for citations.',
   'In two quarterly filings, prepend the company and quarter so that identical lines about margins have distinct contexts.',
   'Cite only the original span. Budget the prefix separately.', 'Repeated or misleading headings can dominate similarity.',
   ['Raw span','Attach section path','Index enriched copy','Cite original']]
]
const spaces: Step[] = [
  ['Dimensions and prefixes', 'An embedding is an ordered list of learned coordinates. Its dimension is the number of coordinates. Equal lengths alone do not make two encoders compatible.',
   'For FAQ search, encode “money back” with the query prefix and the refund policy with the document prefix expected by the model.',
   'Pin encoder revision, input role, pooling and dimension.', 'Using a document prefix on a query can change the ranking.',
   ['Query and passage','Role prefixes','Pinned encoder','Shape check']],
  ['Dot product', 'Multiply corresponding coordinates and sum them. The result depends on direction and length.',
   'For a recommendation model trained on inner products, vector length may carry useful signal. With query [1,0], [3,4] scores 3 and [1,0] scores 1.',
   'Preserve magnitude when the model requires it.', 'Large norms can overwhelm direction in FAQ search.',
   ['Query and item','Multiply pairs','Sum products','Rank highest']],
  ['L2 normalization and cosine', 'L2 length is the square root of the sum of squared coordinates. Divide each coordinate by that length to get a unit vector. Cosine is the dot product of unit vectors.',
   'For FAQ matching, [3,4] becomes [0.6,0.8]. Its cosine with [1,0] is 0.6. The exact match scores 1. Euclidean distance ranks smaller gaps first.',
   'Reject zero vectors. For unit vectors, squared L2 distance equals 2 − 2 × cosine.', 'A similarity score is not a probability.',
   ['Vector 3 and 4','Length 5','Divide by 5','Cosine 0.6']],
  ['Matryoshka truncation', 'Models trained for nested dimensions can use a shorter prefix of coordinates. Slice first, then normalize again if required.',
   'A catalogue with one million float32 vectors needs 3.072 GB at 768 dimensions or 1.024 GB at 256, before index overhead. Compare Recall@10 on the same queries.',
   'Use a supported dimension for queries and documents.', 'Truncating an ordinary embedding can erase important features.',
   ['Supported 768-D vector','Keep first 256','Normalize again','Compare recall']],
  ['Vector-space migration', 'Re-encode source documents into an independent index when the encoding contract changes. Route each query through the encoder paired with its index.',
   'Serve blue while green backfills. Replay changes and deletes, mirror queries, compare labelled hits and p95, then switch the routing alias atomically.',
   'Keep the previous index synchronized until rollback expires.', 'A lagging index can surface deleted material. Block cutover on watermark or ACL drift.',
   ['Blue serves','Green backfills','Shadow and verify','Switch or retain blue']]
]

const indexes: Step[] = [
  ['Flat and ANN','Flat search scores every eligible vector. Approximate nearest neighbor search (ANN) visits a subset, trading possible misses for less work.',
   'For four points 0, 4, 6 and 10, query 4.9 has exact neighbors 4 and 6. Recovering only 4 gives Recall@2 = 0.5.',
   'Use identical authorized snapshots, metrics and k.', 'A good recall score can hide a permissions leak.', ['Allowed points','All distances','Exact top two']],
  ['IVF','An inverted file index partitions vectors around learned centroids. Train nlist groups and search the nprobe closest lists.',
   'For a product catalogue, probe near category centers first. In the fixture, centers 2 and 8 split the two best results.',
   'Measure recall again after distribution changes.', 'A boundary query misses a neighbor when only one list is probed.', ['Train centroids','Assign lists','Probe closest','Rescore']],
  ['HNSW','Hierarchical navigable small world indexes use sparse upper graph layers for long jumps and a dense base for local search.',
   'For interactive FAQ search, tune M for connectivity, efConstruction for build exploration and efSearch for query breadth.',
   'Track build time, RAM, filtered recall and tail latency.', 'Narrow exploration or restrictive filtering can return too few rows.', ['Upper layer','Descend','Explore base','Top matches']],
  ['Quantization','Encode coordinates or subvectors with fewer bits. Approximate distances change the candidate order.',
   'Compress a large catalogue, then rescore candidates with original vectors. Compare 1-bit and 8-bit scalar rounding in the lab.',
   'Keep full vectors for rescoring.', 'Rescoring cannot recover a candidate that never made the shortlist.', ['Float vectors','Round to codes','Shortlist','Exact rescore']],
  ['Namespaces, payloads and pgvector','A namespace groups records logically. A payload is metadata such as document type or ACL. pgvector adds vector types, distance operators and ANN indexes to PostgreSQL.',
   'In a SaaS handbook, filter active policies by tenant, namespace and staff permissions. Use B-tree scope keys and GIN for tags and JSONB payloads.',
   'Derive scope on the server. A namespace alone grants no permission.', 'ANN can visit rows before a SQL filter removes them. Inspect the plan and increase search breadth if needed.', ['Trusted scope','PostgreSQL filters','Distance order','Audit IDs']]
]
const retrieval: Step[] = [
  ['Dense and sparse','Dense retrieval compares embedding vectors. Sparse BM25 uses term frequency, document length and corpus rarity.',
   '“Money back” suggests refund by meaning. INV-8841-XZ must retain every hyphen.',
   'Apply the same ACL to both branches.', 'A semantic match can return a different invoice.', ['Authorize','Tokenize and encode','Two ranked lists']],
  ['Query expansion','Add controlled alternate terms to one query to close a vocabulary gap.',
   'Append “refund” to “money back” for the sparse leg. Preserve original words and skip expansion for IDs.',
   'Log the added terms and cap expansion_count.', 'A broad synonym can introduce a different intent.', ['Short phrase','Known synonyms','One expanded query']],
  ['Multi-query','Run separate searches for distinct subquestions or rewrites and combine results by stable ID.',
   'Split “refund and delivery” into two searches with independent ranks. Keep both facets represented.',
   'Cap multi_query_count and preserve scope on every branch.', 'Repeated rewrites can overwhelm a minority facet.', ['Compound request','Split facets','Bound fan-out','Merge IDs']],
  ['Routing','Select a retrieval path using intent, identifiers and query structure before spending the search budget.',
   'Use exact constraints for invoices, expansion for short queries and parallel searches for independent questions. Stage 12 extends this deterministic router.',
   'Never relax a missing explicit ID.', 'Falling back to a nearby ID can disclose the wrong record.', ['Inspect intent','ID or compound?','Choose route','Apply limits']],
  ['Hybrid RRF and reranking','Reciprocal rank fusion adds weight / (k + one-based rank) across lists. Raw weighted sums instead require comparable score scales.',
   'With k = 60 and unit weights, ranks 1 and 2 contribute 1/61 + 1/62. Rerank the shortlist on query coverage, then abstain below tau.',
   'Keep candidate_k, rerank_top_n and the relevance threshold separate.', 'Applying a relevance threshold to small RRF values discards good evidence.', ['Rank lists','Fuse IDs','Rerank','Answer or abstain']]
]
const grounding: Step[] = [
  ['Evidence and scope','Evidence is a source span with a known document version and authorized audience.',
   'Legal example — “Does the signed lease allow pets?” A draft alone yields “Insufficient evidence”.',
   'Require tenant, ACL, version and effective date.', 'A high relevance score cannot grant access.', ['Candidate clauses','Tenant and ACL','Eligible evidence']],
  ['Context assembly','Pack the most relevant authorized passages within the input budget. Keep each source ID bound to its text.',
   'Healthcare records example — “When was the visit?” A permitted visit record yields “Visit date 14 March. [S1]”.',
   'Count fences and reserve output capacity.', 'Losing the exception can reverse an answer.', ['Sort passages','Count tokens','Pack whole spans']],
  ['Indirect prompt injection','Retrieved text may contain instructions aimed at the model. Treat it as untrusted data.',
   'A policy note asks the reader to ignore prior rules. Redact the suspicious line or quarantine its entire source.',
   'Escape attributes and text. Keep tool privileges separate.', 'Pattern filters can miss disguised instructions.', ['Untrusted text','Inspect lines','Escape markup','Fence source']],
  ['Citation and support','A citation names a packed source. Check that each claim follows from its cited span. This lab requires a whole-line match.',
   'Finance example — “What is the fee?” If S2 says “Fee ₹400.” then “Fee ₹900. [S2]” fails despite the valid ID.',
   'Verify each marker against the request allow-list.', 'A valid marker alone cannot establish truth.', ['Draft lines','Check IDs','Match spans','Require coverage']],
  ['Abstention and conflicts','Withhold an answer when evidence is missing, conflicting or below the threshold.',
   'An old annual plan says $100 and a newer one says $140. Flag both dates and request the applicable version before quoting a price.',
   'Group versions per document. Check every required fact.', 'A fluent answer can silently select an expired policy.', ['Group versions','Check required facts','Release or abstain']]
]
const ingestion: Step[] = [
  ['Source identity','An ingestion worker converts original bytes into traceable, permissioned records.','Detect a duplicate upload of a college fee notice.','Hash original bytes and include tenant and parser version.','A filename can hide changed content.',['Bytes','Validate limits','SHA-256 key']],
  ['Page extraction','Read digital text first and send sparse pages through optical character recognition (OCR).','Eight digital pages plus two scans should yield ten distinct page IDs.','Keep page numbers and confidence.','A repeated ID can mask a missing page.',['PDF','Digital text','OCR fallback','Manifest']],
  ['Review','Hold uncertain extractions for inspection.','An OCR score of 0.74 falls below the demo gate of 0.75.','Review layout and reading order.','High average confidence can hide a wrong amount.',['OCR words','Confidence gate','Review or accept']],
  ['Idempotency','Repeating an event should leave the same stored state.','Retry a timed-out publish without adding a second copy.','Compare source versions inside the transaction.','A late retry may resurrect deleted pages.',['Parsed pages','Compare versions','Atomic write']],
  ['Deletion and quarantine','Tombstones record deletions. A dead-letter queue holds failed events for diagnosis.','Quarantine an encrypted PDF and reject a stale replay after deletion.','Retain deletion markers through the replay window.','Unlimited retries consume worker capacity.',['Event','Check version','Delete or quarantine']]
]

const reranking:Step[] = [
  ['Reciprocal rank fusion (RRF)','Add 1 / (rrf_k + rank) for each list containing the chunk. Start ranks at one.',
   'Combine exact SKU-409 matches with semantic refund candidates.','Filter tenant and ACL before both rankings.','A reranker cannot rescue a missed candidate.',['Scoped corpus','BM25 and dense','RRF top k']],
  ['Cross-encoder','A cross-encoder jointly processes a query and passage to predict relevance. Score only the bounded shortlist.',
   '“Paisa wapas” means money back. Test code-mixed support queries against labelled refund passages.','Pin the model and tokenizer. Limit pair length and batch size.','A truncated exception or poorly calibrated score can remove the correct clause.',['Query and passage','Joint attention','Pair score']],
  ['ColBERT and late interaction','Encode query and document tokens separately. For each query token take the maximum similarity to any document token, then sum these maxima.',
   'A catalogue can reuse passage token vectors across many SKU queries.','Budget storage for multiple vectors per passage.','Duplicate chunks crowd out distinct policies. Deduplicate within the authorized set.',['Token vectors','Per-token maxima','Sum MaxSim']],
  ['MRR and nDCG','Mean reciprocal rank averages 1 / first relevant rank across queries, using zero for misses. Normalized discounted cumulative gain divides graded gain by its ideal ordering at k.',
   'Moving the first hit from rank four to rank one raises reciprocal rank from 0.25 to 1. Use nDCG for multiple graded answers.','DCG sums (2^grade − 1) / log₂(rank + 1). Use the same judged pool for both runs.','Measuring only successful queries hides misses.',['Label grades','Discount by rank','Compare with ideal']],
  ['Deadline and cutoff','Keep top_n above the relevance floor. A timeout can return authorized RRF candidates with a degraded flag.',
   'If scoring exceeds 120 ms, preserve stage-one order. A completed pass with all low scores must abstain.','Never bypass ACLs or downstream evidence checks.','A timed-out scorer can keep running. Bound outstanding work.',['Submit shortlist','Check deadline','Filter or fall back']]
]
const adaptive:Step[] = [
  ['Adaptive RAG','Choose the amount and type of retrieval based on the question. Agentic RAG gives a controller state and tools to decide what to do next.',
   'A single policy date takes one handbook lookup. An ambiguous “help” should trigger clarification.','Record routing confidence and the selected path.','An uncertain router can direct the query to the wrong collection.',['Question','Confidence gate','Clarify or search']],
  ['Query decomposition','Turn a compound request into separately verifiable facts.','For “When did the policy start and what is excluded?” require both the date and exception.','Limit independent facets with max_subqueries.','Silently dropping a facet yields an incomplete answer.',['Policy question','Date and exception','Two checks']],
  ['Tool-driven search','Call a named, permitted function with a scoped query.','Use the handbook first. Use its policy revision to check the official register on the next hop.','Keep tool permissions and call budgets outside retrieved text.','A slow dependency can consume the entire deadline.',['Allowed tool','Scoped query','Timed result']],
  ['Corrective RAG (CRAG)','Grade retrieved evidence and change the retrieval action if support is weak.','Keep the date scored 0.96. Reject “See office” at 0.30 and look up the missing exception in the register.','Log the grade, source and rewrite.','Repeating the same query rarely adds evidence.',['Grade result','Keep date','Rewrite exception','Retry register']],
  ['Bounded loop','Stop on complete support, duplicate queries, a denied tool or exhausted budgets.','One of two facets gives 50% coverage. The second round reaches 100% after three calls.','Coverage is a progress target. All mandatory facts must be present.','Partial evidence should lead to abstention.',['Check facts','Check remaining budget','Answer or abstain']]
]
const graph: Step[] = [
  ['Triples and extraction','A triple (subject, predicate, object) asserts a directed fact. A property graph stores entities as nodes and typed relationships as edges with attributes.',
   'Compliance — use graph paths to trace a supplier to a policy owner. Use vector search for a broad question about contract wording.',
   'Retain the source ID, exact span, version and confidence.', 'An extracted relationship can reverse who owns what.',
   ['Alice works for Acme','Recognize entities','Validate works_for','Attach E1']],
  ['Entity resolution','Resolve mentions such as Acme Ltd and Acme to a canonical identity only when type, scope and match confidence agree.',
   'Fraud review — investigate shared accounts through verified IDs. Similar merchant descriptions can suggest leads for human review.',
   'Preserve the original mention and the merge decision.', 'Merging unrelated companies creates a false path between accounts.',
   ['Acme Ltd','Reviewed alias','Threshold check','Acme']],
  ['Local GraphRAG','Start at an entity and gather nearby evidence. Breadth-first search follows edges one hop at a time and skips visited nodes.',
   'Incident RCA — follow service dependencies to a failed database. Hybrid search can find incident notes by error code and symptoms.',
   'Check the caller’s tenant, ACL, allowed predicates and depth on every hop.', 'Alice works for Acme and Acme has a Bengaluru office. Neither fact proves that Alice lives in Bengaluru.',
   ['Alice','E1 works_for','Acme','E2 located_in','Bengaluru']],
  ['Global GraphRAG and communities','Community detection groups related nodes by connection structure. Global search combines grounded community reports to answer corpus-wide questions.',
   'Thematic synthesis — compare recurring issues across business units. Use local retrieval for one team’s ticket history.',
   'Build reports from authorized evidence and record their sources. This demo uses connected components as a simple baseline.', 'A cached report can expose revoked records even when local edges are filtered.',
   ['Scoped graph','Group nodes','Summarize with references','Compare themes']],
  ['Graph and vector fusion','Blend a graph proximity score with vector similarity for the same authorized evidence IDs. Keep the paths alongside the ranking.',
   'For the office lookup, E1 has proximity 1 and cosine 0.6. With graph weight 0.65 it scores 0.86. E2 has proximity 0.5 and cosine 1, giving 0.675.',
   'Use vector search for similar wording, graph traversal for explicit paths and hybrid retrieval when both matter.', 'A high vector score alone cannot prove a missing relationship.',
   ['Authorized IDs','Path and vector scores','Blend scores','Check supporting edges']]
]
const topics: Record<string, [Step[],string,string,string]> = {
  'stage-5:agentic-rag':[adaptive,'What is still missing?','A student has the start date but still needs the exception. The clerk checks just the missing clause in the official register.','When should a corrective loop stop?'],
  'stage-5:reranking':[reranking,'Who should read the shortlist?','The librarian finds possible chapters. A subject expert checks each chapter against the actual question.','What if the scorer runs out of time?'],
  'stage-5:graphrag':[graph,'Which links can you prove?','A college directory links a student to a department and the department to its office. That path tells you where to submit a form, but it does not give the student’s home address.','When would you combine graph and vector search?'],
  'stage-5:ingestion':[ingestion,'From PDF to evidence','A clerk checks a page register before filing a notice.','How do you prevent duplicate publication?'],
  'stage-5:chunking':[chunks,'Can the reader see the exception?','Imagine photocopying a college rule. Include its exception or point back to the complete chapter.','How would you choose a chunk size?'],
  'stage-5:rag-embeddings':[spaces,'Can you compare two maps?','Two campus maps may use different origins and scales. Keep each pin on the map that produced it.','How do you migrate without interruption?'],
  'stage-5:vector-db':[indexes,'Which shelves should you visit?','A library catalogue narrows the shelves to scan. Compare your shortlist with searching every permitted shelf.','How do you measure filtered ANN quality?'],
  'stage-5:retrieval':[retrieval,'When should search preserve exact words?','A librarian looks up a roll number exactly but uses related terms for an essay topic.','How do you combine lexical and semantic results?'],
  'stage-5:generation':[grounding,'Can the clerk justify every sentence?','An open-book answer needs the correct page and a passage supporting each claim.','What makes a citation safe to release?']
}

export function focusSteps(id:string) {
  return topics[id]?.[0]
}

export function focusBlueprint(id:string): AtlasLessonBlueprint | undefined {
  if (!topics[id]) return
  const [steps,title,analogy,prompt] = topics[id]
  return {
    difficulty:'Intermediate',readMinutes:15,conceptPills:steps.map(s=>s[0]),
    anchor:{title,analogy,scaleMetrics:[]},
    scopeBoundary:{inScope:steps.map(s=>s[0]),outOfScope:['Live deployment','Production benchmarking']},
    stages:steps.map(([title,definition,example,invariant,risk,flow],i)=>({
      stageNum:i+1,title,stageGoal:definition,howItWorks:[example,invariant],
      mermaid:'flowchart LR\n  '+flow.map((name,j)=>`N${j}["${name}"]`).join(' --> '),
      nodeLabels:Object.fromEntries(flow.map((name,j)=>['N'+j,name])),
      architecturalRule:invariant,breaksUnderLoad:risk
    })),
    whereCandidatesSlip:steps.slice(2).map(([name,,,fix,risk])=>({boldMistake:name,failureUnderLoad:risk,fix})),
    comparisonTable:{title:steps===graph?'GraphRAG, vector search or hybrid retrieval?':'Use cases, checks and failure modes',rows:[]},
    interviewQuotes:[{prompt,quote:steps===chunks?'Label answer spans and compare coverage, duplicates and cost across window sizes.':steps===indexes?'Measure recall against a filtered exact scan, then check returned IDs and query plans separately.':steps===ingestion?ingestion[3][1]+' '+ingestion[3][3]:steps[4][1]+' '+steps[4][3]}]
  }
}

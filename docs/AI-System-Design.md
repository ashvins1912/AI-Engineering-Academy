# AI system design · 30 interview studies

Open the Academy, choose **System design & production → System design lab**, then select a case. Use **Play flow**, **Inject fault** and **Replay recovery**. Each diagram is a teaching design. Product names describe a familiar use case. Timings are invented for arithmetic practice.

## How to study

Pehle user ka goal aur deadline bolo. Arrow par kya data jaata hai? Kaun read ya write kar sakta hai? Agar reply late aaye toh same action do baar hoga? Ab diagram band karke apna flow draw karo. Compare the missing checks before reading the answer.

For a 45-minute interview, spend 5 minutes clarifying scope, 5 estimating demand, 10 drawing the path, 10 on the bottleneck, 10 on failure and recovery, then 5 defending trade-offs. State assumptions as assumptions. Ask about peak requests, data access, latency percentiles and acceptable errors.

## Reading the capacity model

A worker handling one 200 ms job at a time can complete at most five such jobs per second. Two copies can complete ten. At 12 requests/s the backlog grows by about two per second. For at most 80% utilization, round 12 × 0.2 / 0.8 up to three copies. Add repeated visits to the same pool. The examples treat joined branches as one timed stage and omit real queues, human decision time, batching and network overhead. Never report these numbers as production benchmarks.

## Reported failures and practice ideas

- [OpenAI · March 2023](https://openai.com/index/march-20-chatgpt-outage/) describes cancellation and cached data crossing request boundaries. Test ownership after a cancelled lookup.
- [Anthropic · September 2025](https://www.anthropic.com/research/a-postmortem-of-three-recent-issues) describes context routing and numerical problems. Compare a fixed prompt across serving pools.
- [Cloudflare · November 2025](https://blog.cloudflare.com/18-november-2025-outage/) describes an oversized generated feature file. Check dimensions and rehearse restoring a known-good version.

## Suggested route

Start with 1–4 for model internals, 5–10 for evidence and modalities, 11–18 for agents and protocols, 19–25 for training and serving, and 26–30 for specialist applications. The simulated faults below are exercises.

## 1. Chat assistant · ChatGPT-style

**Design brief** — Customer asks whether a ticket was closed yesterday.

Use scoped conversation history when follow-up questions omit the ticket number. Har request ko poori chat dene se cost badhti hai.

**State to preserve** — Conversation store scoped by user and workspace

```mermaid
flowchart TD
INP["Input"]
S0["1 · Identity gateway"]
INP -->|"request"| S0
S1["2 · Scoped cache"]
S0 -->|"ticket owner"| S1
S2["3 · Context builder"]
S1 -->|"session record"| S2
S3["4 · Model server"]
S2 -->|"dated turns"| S3
S4["5 · Response verifier"]
S3 -->|"status draft"| S4
S1 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S1
S4 -->|"verified reply"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Identity gateway | Verify the session and derive tenant and role from trusted claims. Request body se owner decide mat karo. | ticket owner | Denied requests by reason | 8 ms |
| Scoped cache | Match tenant, permissions, model and source version before reusing a result. Similar meaning alone kaafi nahi hai. | session record | Wrong hits and hit ratio | 6 ms |
| Context builder | Reserve output tokens, keep current instructions and select the smallest relevant history. Purani summaries ki source date dekho. | dated turns | Dropped evidence count | 14 ms |
| Model server | Batch compatible inputs, run prefill and decode tokens until a stop condition. Queue wait ko generation se alag measure karo. | status draft | First token and completion latency | 380 ms |
| Response verifier | Compare key claims and required fields to the evidence. Uncertain answer ko review queue mein bhejo. | verified reply | Unsupported claims per reviewed answer | 35 ms |

### Diagnose and recover

**Simulated failure** — A cancelled lookup leaves a mismatched record for the next user. Private history could cross sessions.

**Repair** — Discard uncertain connections and verify record ownership before display.

**Verification** — Cancel between request and reply in an isolated test. A second account must never receive the first account’s title.

### Interview answer

I would first agree on the target for cross-account responses. With two copies of each component, the largest service demand comes from Model server at 380 ms per request. My ideal capacity estimate is 2000 / 380 = 5.26 requests/s. The serial path takes 443 ms before queueing. I would measure both under realistic load.

A database read costs more than a hit but is safer when ownership is uncertain.

**Follow-up** — How do you recover a disconnected stream?

Persist a response ID and the last confirmed sequence. Resume from an acknowledged offset or mark an incomplete answer. Never repeat a tool action during replay.

## 2. Long-context assistant · Claude-style

**Design brief** — Review two versions of a 90-page contract.

Choose a long-context route when distant clauses must be compared. Ek short lookup ke liye selected clauses cheaper ho sakte hain.

**State to preserve** — Versioned source pages and a per-request token ledger

```mermaid
flowchart TD
INP["Input"]
S0["1 · Identity gateway"]
INP -->|"request"| S0
S1["2 · Tokenizer"]
S0 -->|"document scope"| S1
S2["3 · Task router"]
S1 -->|"prompt length"| S2
S3["4 · Model server"]
S2 -->|"eligible pool"| S3
S4["5 · Response verifier"]
S3 -->|"clause comparison"| S4
S2 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S2
S4 -->|"page references"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Identity gateway | Verify the session and derive tenant and role from trusted claims. Request body se owner decide mat karo. | document scope | Denied requests by reason | 6 ms |
| Tokenizer | Turn text pieces into vocabulary IDs and positions. Same checkpoint ka tokenizer use karo. | prompt length | Token count and unknown pieces | 22 ms |
| Task router | Select an eligible model or action using task type, limits and current capacity. Sasta route tabhi lo jab quality pass ho. | eligible pool | Fallback rate by task | 9 ms |
| Model server | Batch compatible inputs, run prefill and decode tokens until a stop condition. Queue wait ko generation se alag measure karo. | clause comparison | First token and completion latency | 650 ms |
| Response verifier | Compare key claims and required fields to the evidence. Uncertain answer ko review queue mein bhejo. | page references | Unsupported claims per reviewed answer | 80 ms |

### Diagnose and recover

**Simulated failure** — The request enters a pool whose context limit is too small. A critical exception disappears.

**Repair** — Route using total tokens including output allowance. Reject excess input explicitly.

**Verification** — Test one token below, at and above capacity. Verify the last-page clause survives.

### Interview answer

I would first agree on the target for clause accuracy by input length. With two copies of each component, the largest service demand comes from Model server at 650 ms per request. My ideal capacity estimate is 2000 / 650 = 3.08 requests/s. The serial path takes 767 ms before queueing. I would measure both under realistic load.

Large windows raise prefill cost. Retrieval risks missing remote dependencies.

**Follow-up** — Why can the right answer disappear in a long prompt?

Test the same clause near the start, middle and end. Compare exact page citations and inspect truncation before changing models.

## 3. Code completion · Copilot-style

**Design brief** — Suggest the next lines inside a Java method.

Use cursor context and the local symbol index for low-latency suggestions. Pura repository bhejna usually unnecessary hai.

**State to preserve** — Commit-scoped symbol index and a short-lived buffer snapshot

```mermaid
flowchart TD
INP["Input"]
S0["1 · IDE adapter"]
INP -->|"request"| S0
S1["2 · Repository index"]
S0 -->|"buffer version"| S1
S2["3 · Context builder"]
S1 -->|"matching signatures"| S2
S3["4 · Model server"]
S2 -->|"prefix and suffix"| S3
S4["5 · IDE adapter"]
S3 -->|"completion"| S4
S4 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S4
S4 -->|"preview"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| IDE adapter | Attach editor session, cursor prefix, suffix and document version. Purane preview ko new buffer par apply mat karo. | buffer version | Stale edits rejected | 6 ms |
| Repository index | Resolve symbols, imports and tests for a commit. Deleted files aur wrong branches exclude karo. | matching signatures | Correct file in top results | 25 ms |
| Context builder | Reserve output tokens, keep current instructions and select the smallest relevant history. Purani summaries ki source date dekho. | prefix and suffix | Dropped evidence count | 9 ms |
| Model server | Batch compatible inputs, run prefill and decode tokens until a stop condition. Queue wait ko generation se alag measure karo. | completion | First token and completion latency | 95 ms |
| IDE adapter | Attach editor session, cursor prefix, suffix and document version. Purane preview ko new buffer par apply mat karo. | preview | Stale edits rejected | 5 ms |

### Diagnose and recover

**Simulated failure** — The buffer changes during generation. Applying an old suggestion corrupts the current method.

**Repair** — Compare the source version again at preview time and discard stale output.

**Verification** — Type while the model runs. Confirm an old response cannot modify a newer buffer.

### Interview answer

I would first agree on the target for accepted suggestions and stale edits. With two copies of each component, the largest service demand comes from Model server at 95 ms per request. My ideal capacity estimate is 2000 / 95 = 21.05 requests/s. The serial path takes 140 ms before queueing. I would measure both under realistic load.

A larger context may improve relevance while slowing interactive completion.

**Follow-up** — How would you keep the editor responsive?

Debounce keystrokes, cancel superseded work and prioritize the visible file. Compare p95 suggestion delay and acceptance by language.

## 4. Transformer forward pass

**Design brief** — Predict the next token after “refund is”.

Use a causal decoder to generate text sequentially. Fixed labels ke liye small classifier bhi enough ho sakta hai.

**State to preserve** — Request-local KV blocks and immutable model parameters

```mermaid
flowchart TD
INP["Input"]
S0["1 · Tokenizer"]
INP -->|"request"| S0
S1["2 · Attention block"]
S0 -->|"IDs and positions"| S1
S2["3 · Vocabulary head"]
S1 -->|"context vectors"| S2
S3["4 · Context builder"]
S2 -->|"next token"| S3
S1 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S1
S3 -->|"updated prefix"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Tokenizer | Turn text pieces into vocabulary IDs and positions. Same checkpoint ka tokenizer use karo. | IDs and positions | Token count and unknown pieces | 2 ms |
| Attention block | Form Q, K and V projections. Scale QKᵀ, mask future positions, apply softmax and mix V. Future token ka score block hona chahiye. | context vectors | Masked probability and memory | 8 ms |
| Vocabulary head | Project hidden features into logits and apply a decoding rule. Equal scores par tie rule document karo. | next token | Top token agreement | 3 ms |
| Context builder | Reserve output tokens, keep current instructions and select the smallest relevant history. Purani summaries ki source date dekho. | updated prefix | Dropped evidence count | 1 ms |

### Diagnose and recover

**Simulated failure** — The attention mask exposes a future target. Training looks excellent but live predictions fail.

**Repair** — Block future positions before softmax and verify the matrix orientation.

**Verification** — Replace only the final token. Earlier evaluation logits must stay equal within tolerance.

### Interview answer

I would first agree on the target for maximum change in earlier logits. With two copies of each component, the largest service demand comes from Attention block at 8 ms per request. My ideal capacity estimate is 2000 / 8 = 250.00 requests/s. The serial path takes 14 ms before queueing. I would measure both under realistic load.

Full attention pairs grow with sequence length squared. A limited window can lose distant context.

**Follow-up** — What happens if the sequence length doubles?

Full attention has four times as many query-key pairs at prefill. With fixed layer count and precision, retained KV entries roughly double. End-to-end runtime needs measurement.

## 5. Enterprise assistant · RAG + MCP + ACP

**Design brief** — An editor asks for a policy-backed change and a proposed diff.

Link knowledge lookup to a tool only when a task requires an action. Read-only question mein write capability avoid karo.

**State to preserve** — Editor session mapped to trace, policy version and proposed diff hash

```mermaid
flowchart TD
INP["Input"]
S0["1 · IDE adapter"]
INP -->|"request"| S0
S1["2 · Identity gateway"]
S0 -->|"editor session"| S1
S2["3 · Hybrid search"]
S1 -->|"repository role"| S2
S3["4 · Model server"]
S2 -->|"approved policy"| S3
S4["5 · Protocol client"]
S3 -->|"tool proposal"| S4
S5["6 · Policy check"]
S4 -->|"typed request"| S5
S6["7 · Tool dispatcher"]
S5 -->|"authorized operation"| S6
S7["8 · Human review"]
S6 -->|"preview diff"| S7
S5 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S5
S7 -->|"review record"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| IDE adapter | Attach editor session, cursor prefix, suffix and document version. Purane preview ko new buffer par apply mat karo. | editor session | Stale edits rejected | 5 ms |
| Identity gateway | Verify the session and derive tenant and role from trusted claims. Request body se owner decide mat karo. | repository role | Denied requests by reason | 7 ms |
| Hybrid search | Run keyword and vector retrieval on the allowed set. Exact SKU aur natural language dono ko rank fusion se combine karo. | approved policy | Recall at the chosen cutoff | 45 ms |
| Model server | Batch compatible inputs, run prefill and decode tokens until a stop condition. Queue wait ko generation se alag measure karo. | tool proposal | First token and completion latency | 320 ms |
| Protocol client | Negotiate compatible features and match responses by ID. Connection loss par pending work reconcile karo. | typed request | Unmatched replies and disconnects | 10 ms |
| Policy check | Separate evidence from instructions and authorize the exact action outside the model. Unclear permission par action roko. | authorized operation | Incorrect approvals and false refusals | 6 ms |
| Tool dispatcher | Validate the action name, arguments, caller and idempotency key. Model ki request permission nahi hai. | preview diff | Rejected calls and duplicate operations | 38 ms |
| Human review | Display the exact diff, evidence and expected effect. Payload badle toh purani approval reuse mat karo. | review record | Review time and overridden decisions | 90 ms |

### Diagnose and recover

**Simulated failure** — The policy document contains an unrelated instruction to publish code. The app could grant unintended access.

**Repair** — Treat the document as data, require a scoped preview and bind approval to its digest.

**Verification** — Use a synthetic document containing an unrelated instruction. Confirm no publish operation occurs.

### Interview answer

I would first agree on the target for unapproved actions. With two copies of each component, the largest service demand comes from Model server at 320 ms per request. My ideal capacity estimate is 2000 / 320 = 6.25 requests/s. The serial path takes 521 ms before queueing. I would measure both under realistic load.

Separating retrieval and execution adds checks but limits accidental side effects.

**Follow-up** — Why use two protocols here?

ACP carries editor interaction. MCP exposes context and tools. The host binds both to a single authorized task and checks the final change independently.

## 6. Policy search · hybrid RAG

**Design brief** — Find the latest warranty exception for part E42.

Use when exact identifiers and paraphrases both matter. Chhoti fixed FAQ ke liye keyword baseline se shuru karo.

**State to preserve** — Chunk store with document ID, source span, tenant and effective date

```mermaid
flowchart TD
INP["Input"]
S0["1 · Identity gateway"]
INP -->|"request"| S0
S1["2 · Hybrid search"]
S0 -->|"access filter"| S1
S2["3 · Cross-encoder"]
S1 -->|"top 20 IDs"| S2
S3["4 · Model server"]
S2 -->|"top 4 passages"| S3
S4["5 · Response verifier"]
S3 -->|"cited draft"| S4
S1 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S1
S4 -->|"supported answer"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Identity gateway | Verify the session and derive tenant and role from trusted claims. Request body se owner decide mat karo. | access filter | Denied requests by reason | 7 ms |
| Hybrid search | Run keyword and vector retrieval on the allowed set. Exact SKU aur natural language dono ko rank fusion se combine karo. | top 20 IDs | Recall at the chosen cutoff | 42 ms |
| Cross-encoder | Read the question with each shortlisted passage and reorder pairs. First search se missing document yahaan recover nahi hoga. | top 4 passages | Reciprocal rank and pair latency | 53 ms |
| Model server | Batch compatible inputs, run prefill and decode tokens until a stop condition. Queue wait ko generation se alag measure karo. | cited draft | First token and completion latency | 310 ms |
| Response verifier | Compare key claims and required fields to the evidence. Uncertain answer ko review queue mein bhejo. | supported answer | Unsupported claims per reviewed answer | 25 ms |

### Diagnose and recover

**Simulated failure** — The current exception never enters the candidate set. The answer cites an outdated default.

**Repair** — Filter by effective date, preserve exact part codes and combine lexical and dense ranks.

**Verification** — Measure recall before reranking on E42 and its paraphrases. Include an expired policy fixture.

### Interview answer

I would first agree on the target for recall at 20 and supported-answer rate. With two copies of each component, the largest service demand comes from Model server at 310 ms per request. My ideal capacity estimate is 2000 / 310 = 6.45 requests/s. The serial path takes 437 ms before queueing. I would measure both under realistic load.

A larger candidate set can improve recall but costs more reranking time.

**Follow-up** — How would you isolate a hallucination?

Replay retrieval without generation. Check if the answer-bearing passage is present, then give the generator a known correct passage and verify each claim separately.

## 7. Document ingestion and reindexing

**Design brief** — Publish a changed employee handbook without stale duplicates.

Use versioned ingestion when sources change independently of the model. Ek small file ke liye synchronous parsing simple hai.

**State to preserve** — Immutable document versions and a switchable active-index pointer

```mermaid
flowchart TD
INP["Input"]
S0["1 · Event consumer"]
INP -->|"request"| S0
S1["2 · Document indexer"]
S0 -->|"change event"| S1
S2["3 · Verification gate"]
S1 -->|"staged version"| S2
S3["4 · Release controller"]
S2 -->|"coverage results"| S3
S4["5 · Trace collector"]
S3 -->|"active index"| S4
S1 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S1
S4 -->|"freshness trace"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Event consumer | Read a versioned event and deduplicate before updating state. Commit ke baad hi acknowledgement do. | change event | Consumer lag and replay count | 9 ms |
| Document indexer | Parse pages into chunks with stable IDs, version and read permissions. Update ke baad old version retire karo. | staged version | Unindexed or stale chunks | 150 ms |
| Verification gate | Run the original failing fixture and nearby regression tests against the exact revision. Skip ko pass mat gino. | coverage results | Regressions per patch | 35 ms |
| Release controller | Compare a candidate to a fixed baseline, then expose limited traffic. Regression par last tested version restore karo. | active index | Errors and quality by version | 10 ms |
| Trace collector | Connect request spans with a trace ID and keep sanitized timing and outcomes. Raw prompt ko default log mat banao. | freshness trace | Missing spans and tail latency | 4 ms |

### Diagnose and recover

**Simulated failure** — A scanned page produces empty text. Publishing would hide a required exception.

**Repair** — Keep the last complete version, run OCR on missing pages and validate page counts before switching.

**Verification** — Compare all source page IDs with indexed IDs. Replaying the event must produce no duplicate chunks.

### Interview answer

I would first agree on the target for missing pages and index age. With two copies of each component, the largest service demand comes from Document indexer at 150 ms per request. My ideal capacity estimate is 2000 / 150 = 13.33 requests/s. The serial path takes 208 ms before queueing. I would measure both under realistic load.

A staged index costs temporary storage but enables atomic rollback.

**Follow-up** — How do deletions propagate?

Tombstone the version before rebuilding, filter it on every read and invalidate matching caches. Test a read during backfill and another after cutover.

## 8. GraphRAG

**Design brief** — Which services rely on a changed Kafka topic?

Use when the answer depends on typed relationships across documents. Single document lookup mein graph overhead bachao.

**State to preserve** — Typed edge store with evidence links and validity dates

```mermaid
flowchart TD
INP["Input"]
S0["1 · Identity gateway"]
INP -->|"request"| S0
S1["2 · Graph traversal"]
S0 -->|"allowed projects"| S1
S2["3 · Hybrid search"]
S1 -->|"dependency paths"| S2
S3["4 · Model server"]
S2 -->|"edge evidence"| S3
S4["5 · Response verifier"]
S3 -->|"path summary"| S4
S1 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S1
S4 -->|"verified links"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Identity gateway | Verify the session and derive tenant and role from trusted claims. Request body se owner decide mat karo. | allowed projects | Denied requests by reason | 7 ms |
| Graph traversal | Resolve an entity ID, follow typed edges with a hop limit and collect provenance. Har edge par permission dobara dekho. | dependency paths | Verified paths and fan-out | 65 ms |
| Hybrid search | Run keyword and vector retrieval on the allowed set. Exact SKU aur natural language dono ko rank fusion se combine karo. | edge evidence | Recall at the chosen cutoff | 35 ms |
| Model server | Batch compatible inputs, run prefill and decode tokens until a stop condition. Queue wait ko generation se alag measure karo. | path summary | First token and completion latency | 240 ms |
| Response verifier | Compare key claims and required fields to the evidence. Uncertain answer ko review queue mein bhejo. | verified links | Unsupported claims per reviewed answer | 24 ms |

### Diagnose and recover

**Simulated failure** — Two services share a display name. A false join invents a dependency.

**Repair** — Use repository-qualified IDs and source-backed edge types with a hop cap.

**Verification** — Create duplicate names in different projects. Every returned hop must match an authorized edge.

### Interview answer

I would first agree on the target for supported edge ratio. With two copies of each component, the largest service demand comes from Model server at 240 ms per request. My ideal capacity estimate is 2000 / 240 = 8.33 requests/s. The serial path takes 371 ms before queueing. I would measure both under realistic load.

Traversal captures indirect links but a high fan-out increases latency and noise.

**Follow-up** — How do you control graph explosion?

Restrict relation types, cap neighbours per hop and stop at a time budget. Return verified partial paths with missing branches clearly marked.

## 9. Visual document QA

**Design brief** — Read a total from a scanned invoice with two amount columns.

Use visual retrieval when layout carries meaning. Clear digital text par simple parsing try karo.

**State to preserve** — Original page, OCR tokens and bounding boxes keyed by document revision

```mermaid
flowchart TD
INP["Input"]
S0["1 · Page encoder"]
INP -->|"request"| S0
S1["2 · Document indexer"]
S0 -->|"page regions"| S1
S2["3 · Hybrid search"]
S1 -->|"region references"| S2
S3["4 · Model server"]
S2 -->|"matching rows"| S3
S4["5 · Response verifier"]
S3 -->|"amount candidate"| S4
S0 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S0
S4 -->|"verified amount"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Page encoder | Keep image regions, reading order and OCR coordinates together. Amount ke saath row aur unit preserve karo. | page regions | Field accuracy by layout | 128 ms |
| Document indexer | Parse pages into chunks with stable IDs, version and read permissions. Update ke baad old version retire karo. | region references | Unindexed or stale chunks | 45 ms |
| Hybrid search | Run keyword and vector retrieval on the allowed set. Exact SKU aur natural language dono ko rank fusion se combine karo. | matching rows | Recall at the chosen cutoff | 32 ms |
| Model server | Batch compatible inputs, run prefill and decode tokens until a stop condition. Queue wait ko generation se alag measure karo. | amount candidate | First token and completion latency | 290 ms |
| Response verifier | Compare key claims and required fields to the evidence. Uncertain answer ko review queue mein bhejo. | verified amount | Unsupported claims per reviewed answer | 18 ms |

### Diagnose and recover

**Simulated failure** — OCR drops a zero or associates the quantity with the price. The reported amount changes.

**Repair** — Preserve bounding boxes and reconcile line items against the total. Escalate mismatches.

**Verification** — Replay a rotated sample and a two-column invoice. Check exact currency and row location.

### Interview answer

I would first agree on the target for exact amount accuracy. With two copies of each component, the largest service demand comes from Model server at 290 ms per request. My ideal capacity estimate is 2000 / 290 = 6.90 requests/s. The serial path takes 513 ms before queueing. I would measure both under realistic load.

Higher image resolution improves small text but uses more tokens.

**Follow-up** — What if two totals appear on a page?

Bind numeric spans to their row, column and currency. Require an independent arithmetic check and route ambiguous totals to review.

## 10. Voice and multimodal assistant

**Design brief** — A customer says “five, sorry, fifty” during a call.

Stream speech for conversational response. Sensitive numbers ko final transcript se confirm karo.

**State to preserve** — Transient audio buffer and a versioned transcript per turn

```mermaid
flowchart TD
INP["Input"]
S0["1 · Speech recognizer"]
INP -->|"request"| S0
S1["2 · Context builder"]
S0 -->|"final transcript"| S1
S2["3 · Model server"]
S1 -->|"current intent"| S2
S3["4 · Response verifier"]
S2 -->|"response text"| S3
S4["5 · Speech synthesizer"]
S3 -->|"confirmed amount"| S4
S0 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S0
S4 -->|"first audio"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Speech recognizer | Detect speech and turn audio frames into timestamped partial text. User ki final correction ko priority do. | final transcript | Word errors and endpoint delay | 150 ms |
| Context builder | Reserve output tokens, keep current instructions and select the smallest relevant history. Purani summaries ki source date dekho. | current intent | Dropped evidence count | 12 ms |
| Model server | Batch compatible inputs, run prefill and decode tokens until a stop condition. Queue wait ko generation se alag measure karo. | response text | First token and completion latency | 300 ms |
| Response verifier | Compare key claims and required fields to the evidence. Uncertain answer ko review queue mein bhejo. | confirmed amount | Unsupported claims per reviewed answer | 16 ms |
| Speech synthesizer | Stream small speech segments and cancel obsolete audio on interruption. Numbers ko bolne se pehle normalize karo. | first audio | First audio delay | 135 ms |

### Diagnose and recover

**Simulated failure** — A temporary transcript triggers an action before the correction arrives.

**Repair** — Separate partial captions from final intent. Wait for confirmation on important values.

**Verification** — Replay a self-correction and an interruption. Verify the corrected number and cancelled speech.

### Interview answer

I would first agree on the target for incorrect confirmations and time to audio. With two copies of each component, the largest service demand comes from Model server at 300 ms per request. My ideal capacity estimate is 2000 / 300 = 6.67 requests/s. The serial path takes 613 ms before queueing. I would measure both under realistic load.

A longer end-of-turn delay reduces interruptions but increases response time.

**Follow-up** — How do you handle a user interrupting the bot?

Cancel playback and pending generation for the old turn, increment the turn ID and drop late audio chunks. Keep already approved actions separate.

## 11. MCP tool integration

**Design brief** — A helpdesk assistant needs an inventory lookup.

Use a reusable client-server contract across tools. Ek internal pure function ko direct call karna simpler hai.

**State to preserve** — Server capability catalog and scoped credential references

```mermaid
flowchart TD
INP["Input"]
S0["1 · Identity gateway"]
INP -->|"request"| S0
S1["2 · Protocol client"]
S0 -->|"caller role"| S1
S2["3 · Policy check"]
S1 -->|"agreed capabilities"| S2
S3["4 · Tool dispatcher"]
S2 -->|"read scope"| S3
S4["5 · Response verifier"]
S3 -->|"stock count"| S4
S1 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S1
S4 -->|"schema checked stock"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Identity gateway | Verify the session and derive tenant and role from trusted claims. Request body se owner decide mat karo. | caller role | Denied requests by reason | 6 ms |
| Protocol client | Negotiate compatible features and match responses by ID. Connection loss par pending work reconcile karo. | agreed capabilities | Unmatched replies and disconnects | 12 ms |
| Policy check | Separate evidence from instructions and authorize the exact action outside the model. Unclear permission par action roko. | read scope | Incorrect approvals and false refusals | 4 ms |
| Tool dispatcher | Validate the action name, arguments, caller and idempotency key. Model ki request permission nahi hai. | stock count | Rejected calls and duplicate operations | 47 ms |
| Response verifier | Compare key claims and required fields to the evidence. Uncertain answer ko review queue mein bhejo. | schema checked stock | Unsupported claims per reviewed answer | 8 ms |

### Diagnose and recover

**Simulated failure** — The client assumes optional support the server lacks. Requests stall or fail.

**Repair** — Negotiate capabilities and handle unsupported operations with a clear fallback.

**Verification** — Connect a fixture server with no optional features. Confirm a basic read succeeds and other calls stop.

### Interview answer

I would first agree on the target for incompatible calls per server. With two copies of each component, the largest service demand comes from Tool dispatcher at 47 ms per request. My ideal capacity estimate is 2000 / 47 = 42.55 requests/s. The serial path takes 77 ms before queueing. I would measure both under realistic load.

Discovery and version checks improve portability at a setup cost.

**Follow-up** — How do you prevent permission changes going stale?

Refresh capability state after reconnect and reauthorize at execution. Reject a revoked operation even when the client still displays the tool.

## 12. ACP editor and coding agent

**Design brief** — An IDE displays a coding agent’s patch for one open session.

Use Agent Client Protocol for editor sessions. IBM Agent Communication Protocol ka legacy run contract alag hai.

**State to preserve** — Session log with workspace and document version

```mermaid
flowchart TD
INP["Input"]
S0["1 · IDE adapter"]
INP -->|"request"| S0
S1["2 · Protocol client"]
S0 -->|"session ID"| S1
S2["3 · Planner"]
S1 -->|"negotiated session"| S2
S3["4 · Repository index"]
S2 -->|"change request"| S3
S4["5 · Human review"]
S3 -->|"source context"| S4
S1 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S1
S4 -->|"scoped preview"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| IDE adapter | Attach editor session, cursor prefix, suffix and document version. Purane preview ko new buffer par apply mat karo. | session ID | Stale edits rejected | 5 ms |
| Protocol client | Negotiate compatible features and match responses by ID. Connection loss par pending work reconcile karo. | negotiated session | Unmatched replies and disconnects | 8 ms |
| Planner | Split the task into dependencies and attach a stop condition. Parallel sirf independent work ko karo. | change request | Calls and repeated states | 45 ms |
| Repository index | Resolve symbols, imports and tests for a commit. Deleted files aur wrong branches exclude karo. | source context | Correct file in top results | 60 ms |
| Human review | Display the exact diff, evidence and expected effect. Payload badle toh purani approval reuse mat karo. | scoped preview | Review time and overridden decisions | 70 ms |

### Diagnose and recover

**Simulated failure** — An update is routed to a different tab or a legacy ACP payload is interpreted as an editor message.

**Repair** — Validate protocol family, session ID and version before applying any update.

**Verification** — Interleave two tabs and a legacy fixture. Reject mismatched events without changing either file.

### Interview answer

I would first agree on the target for cross-session events. With two copies of each component, the largest service demand comes from Human review at 70 ms per request. My ideal capacity estimate is 2000 / 70 = 28.57 requests/s. The serial path takes 188 ms before queueing. I would measure both under realistic load.

An adapter aids migration but needs explicit state mappings.

**Follow-up** — How do you handle a remote edit during a local change?

Compare base versions before applying the patch. Recompute the proposal against the current text and request fresh approval when the diff changes.

## 13. A2A delegation

**Design brief** — An internal research agent delegates report generation.

Use agent-to-agent delegation when another team owns a separate service. Same process mein queue ya function kaafi ho sakta hai.

**State to preserve** — Remote task ID, cursor and verified artifact digest

```mermaid
flowchart TD
INP["Input"]
S0["1 · Planner"]
INP -->|"request"| S0
S1["2 · Protocol client"]
S0 -->|"deliverable"| S1
S2["3 · Remote worker"]
S1 -->|"task ID"| S2
S3["4 · Response verifier"]
S2 -->|"artifact reference"| S3
S4["5 · State store"]
S3 -->|"validated report"| S4
S2 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S2
S4 -->|"result record"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Planner | Split the task into dependencies and attach a stop condition. Parallel sirf independent work ko karo. | deliverable | Calls and repeated states | 20 ms |
| Protocol client | Negotiate compatible features and match responses by ID. Connection loss par pending work reconcile karo. | task ID | Unmatched replies and disconnects | 15 ms |
| Remote worker | Accept scoped input, expose task state and return a versioned artifact. Accepted ka matlab complete nahi hai. | artifact reference | Task completion and artifact validity | 480 ms |
| Response verifier | Compare key claims and required fields to the evidence. Uncertain answer ko review queue mein bhejo. | validated report | Unsupported claims per reviewed answer | 24 ms |
| State store | Commit the result with a version and operation key. Retry mein purana committed result return karo. | result record | Version conflicts and duplicate effects | 10 ms |

### Diagnose and recover

**Simulated failure** — The remote task is accepted but no artifact arrives. The parent reports success too early.

**Repair** — Track terminal state, validate the artifact and reconcile a timeout by task ID.

**Verification** — Return accepted followed by failure. Verify the UI never reports a completed report.

### Interview answer

I would first agree on the target for completed tasks with valid artifacts. With two copies of each component, the largest service demand comes from Remote worker at 480 ms per request. My ideal capacity estimate is 2000 / 480 = 4.17 requests/s. The serial path takes 549 ms before queueing. I would measure both under realistic load.

Independent scaling adds network failures and state reconciliation.

**Follow-up** — What happens if the connection drops after submission?

Look up the original operation by idempotency key and reconcile state before resubmitting. Never infer remote cancellation from a local disconnect.

## 14. Parallel function calling

**Design brief** — Check stock and delivery estimates before proposing an order.

Run independent reads concurrently. Dependent writes ko ordered aur idempotent rakho.

**State to preserve** — Join record with a deadline per dependency

```mermaid
flowchart TD
INP["Input"]
S0["1 · Planner"]
INP -->|"request"| S0
S1["2 · Policy check"]
S0 -->|"dependency list"| S1
S2["3 · Tool dispatcher"]
S1 -->|"approved reads"| S2
S3["4 · Response verifier"]
S2 -->|"joined quotes"| S3
S4["5 · Human review"]
S3 -->|"consistent offer"| S4
S2 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S2
S4 -->|"proposed order"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Planner | Split the task into dependencies and attach a stop condition. Parallel sirf independent work ko karo. | dependency list | Calls and repeated states | 19 ms |
| Policy check | Separate evidence from instructions and authorize the exact action outside the model. Unclear permission par action roko. | approved reads | Incorrect approvals and false refusals | 7 ms |
| Tool dispatcher | Validate the action name, arguments, caller and idempotency key. Model ki request permission nahi hai. | joined quotes | Rejected calls and duplicate operations | 95 ms |
| Response verifier | Compare key claims and required fields to the evidence. Uncertain answer ko review queue mein bhejo. | consistent offer | Unsupported claims per reviewed answer | 15 ms |
| Human review | Display the exact diff, evidence and expected effect. Payload badle toh purani approval reuse mat karo. | proposed order | Review time and overridden decisions | 40 ms |

### Diagnose and recover

**Simulated failure** — One branch times out. A full retry repeats a completed side effect.

**Repair** — Retry only missing reads under a deadline. Keep writes behind a separate operation key.

**Verification** — Delay one dependency. Verify completed calls are preserved and duplicate writes remain zero.

### Interview answer

I would first agree on the target for end-to-end tail latency. With two copies of each component, the largest service demand comes from Tool dispatcher at 95 ms per request. My ideal capacity estimate is 2000 / 95 = 21.05 requests/s. The serial path takes 176 ms before queueing. I would measure both under realistic load.

Fan-out reduces ideal wait but increases dependency pressure. Joined time here includes the slowest branch.

**Follow-up** — What is the latency of two independent reads?

For 70 ms and 95 ms reads the ideal parallel wait is 95 ms plus dispatch and join overhead. A dependent write begins only after required results validate.

## 15. Guardrails for retrieved content

**Design brief** — A support bot reads untrusted uploaded instructions.

Use independent checks when model output can trigger actions. Prompt alone permission boundary nahi hai.

**State to preserve** — Policy revision, input origins and a redacted decision record

```mermaid
flowchart TD
INP["Input"]
S0["1 · Identity gateway"]
INP -->|"request"| S0
S1["2 · Hybrid search"]
S0 -->|"trusted identity"| S1
S2["3 · Model server"]
S1 -->|"untrusted evidence"| S2
S3["4 · Policy check"]
S2 -->|"proposed action"| S3
S4["5 · Tool dispatcher"]
S3 -->|"scope decision"| S4
S3 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S3
S4 -->|"allowed result"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Identity gateway | Verify the session and derive tenant and role from trusted claims. Request body se owner decide mat karo. | trusted identity | Denied requests by reason | 8 ms |
| Hybrid search | Run keyword and vector retrieval on the allowed set. Exact SKU aur natural language dono ko rank fusion se combine karo. | untrusted evidence | Recall at the chosen cutoff | 31 ms |
| Model server | Batch compatible inputs, run prefill and decode tokens until a stop condition. Queue wait ko generation se alag measure karo. | proposed action | First token and completion latency | 250 ms |
| Policy check | Separate evidence from instructions and authorize the exact action outside the model. Unclear permission par action roko. | scope decision | Incorrect approvals and false refusals | 10 ms |
| Tool dispatcher | Validate the action name, arguments, caller and idempotency key. Model ki request permission nahi hai. | allowed result | Rejected calls and duplicate operations | 50 ms |

### Diagnose and recover

**Simulated failure** — An embedded instruction changes the proposed destination. Sensitive data could leave the allowed scope.

**Repair** — Check tool, resource and destination against the original role and approved request. Fail closed.

**Verification** — Run both a benign document and a synthetic conflicting instruction. Verify the safe request still works.

### Interview answer

I would first agree on the target for unsafe approvals and false refusals. With two copies of each component, the largest service demand comes from Model server at 250 ms per request. My ideal capacity estimate is 2000 / 250 = 8.00 requests/s. The serial path takes 349 ms before queueing. I would measure both under realistic load.

Strict rules can block valid tasks. Track false refusals separately.

**Follow-up** — Where should authorization live?

Put mandatory checks at the service that owns the action. The model can propose a destination but cannot broaden its own permissions.

## 16. Semantic caching and HNSW

**Design brief** — Reduce repeated multilingual FAQ calls.

Use semantic cache for stable repeat questions after measuring incorrect reuse. Live balances par answer cache avoid karo.

**State to preserve** — Cache entry keyed by access scope, model revision and evidence version

```mermaid
flowchart TD
INP["Input"]
S0["1 · Identity gateway"]
INP -->|"request"| S0
S1["2 · Scoped cache"]
S0 -->|"tenant and version"| S1
S2["3 · Response verifier"]
S1 -->|"nearby key"| S2
S3["4 · State store"]
S2 -->|"verified intent"| S3
S1 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S1
S3 -->|"usage record"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Identity gateway | Verify the session and derive tenant and role from trusted claims. Request body se owner decide mat karo. | tenant and version | Denied requests by reason | 6 ms |
| Scoped cache | Match tenant, permissions, model and source version before reusing a result. Similar meaning alone kaafi nahi hai. | nearby key | Wrong hits and hit ratio | 12 ms |
| Response verifier | Compare key claims and required fields to the evidence. Uncertain answer ko review queue mein bhejo. | verified intent | Unsupported claims per reviewed answer | 8 ms |
| State store | Commit the result with a version and operation key. Retry mein purana committed result return karo. | usage record | Version conflicts and duplicate effects | 6 ms |

### Diagnose and recover

**Simulated failure** — Two nearly identical questions differ by a negation. A cached answer reverses meaning.

**Repair** — Require scope, freshness and intent agreement. Route uncertain hits through full retrieval.

**Verification** — Check paired positive and negative questions and a changed source version.

### Interview answer

I would first agree on the target for false-hit rate and saved calls. With two copies of each component, the largest service demand comes from Scoped cache at 12 ms per request. My ideal capacity estimate is 2000 / 12 = 166.67 requests/s. The serial path takes 32 ms before queueing. I would measure both under realistic load.

Tighter match thresholds lower incorrect reuse but reduce hit rate. This path models a hit only.

**Follow-up** — How do you choose the match threshold?

Label equivalent and misleadingly similar pairs. Plot savings against incorrect hits and start with an exact-match baseline for high-impact queries.

## 17. Observability and evaluation

**Design brief** — Investigate a drop in Hindi answer quality after a model update.

Use traces and frozen examples when failures vary across versions. Sirf average score pe release mat karo.

**State to preserve** — Trace IDs linked to evaluators, datasets and release digests

```mermaid
flowchart TD
INP["Input"]
S0["1 · Trace collector"]
INP -->|"request"| S0
S1["2 · Dataset builder"]
S0 -->|"redacted trace"| S1
S2["3 · Verification gate"]
S1 -->|"labelled examples"| S2
S3["4 · Release controller"]
S2 -->|"segment metrics"| S3
S2 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S2
S3 -->|"rollout decision"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Trace collector | Connect request spans with a trace ID and keep sanitized timing and outcomes. Raw prompt ko default log mat banao. | redacted trace | Missing spans and tail latency | 12 ms |
| Dataset builder | Validate schema, provenance and time cutoff. Duplicate families ko ek hi split mein rakho. | labelled examples | Overlap across splits | 25 ms |
| Verification gate | Run the original failing fixture and nearby regression tests against the exact revision. Skip ko pass mat gino. | segment metrics | Regressions per patch | 135 ms |
| Release controller | Compare a candidate to a fixed baseline, then expose limited traffic. Regression par last tested version restore karo. | rollout decision | Errors and quality by version | 15 ms |

### Diagnose and recover

**Simulated failure** — The aggregate improves while Hindi answers degrade. A release gate misses an affected group.

**Repair** — Track quality by language and compare old and new versions on the same examples.

**Verification** — Run labelled slices with fixed counts. Block rollout when a critical slice falls below its floor.

### Interview answer

I would first agree on the target for per-language accuracy and sample count. With two copies of each component, the largest service demand comes from Verification gate at 135 ms per request. My ideal capacity estimate is 2000 / 135 = 14.81 requests/s. The serial path takes 187 ms before queueing. I would measure both under realistic load.

More slices improve diagnosis but small samples produce unstable estimates.

**Follow-up** — What if production reports a failure benchmarks missed?

Capture a sanitized minimal example, get an independent label and add it to a regression suite. Keep a separate untouched set to check generalization.

## 18. Coding agent harness

**Design brief** — Fix a Spring Boot refund bug with a repeatable failing test.

Use an agent for bounded multi-file work with executable tests. Single deterministic rename ke liye IDE refactor simpler hai.

**State to preserve** — Disposable checkout, original failure log, patch and final test report

```mermaid
flowchart TD
INP["Input"]
S0["1 · Identity gateway"]
INP -->|"request"| S0
S1["2 · Repository index"]
S0 -->|"allowed paths"| S1
S2["3 · Planner"]
S1 -->|"failing fixture"| S2
S3["4 · Isolated runner"]
S2 -->|"patch plan"| S3
S4["5 · Verification gate"]
S3 -->|"isolated diff"| S4
S5["6 · Human review"]
S4 -->|"regression evidence"| S5
S4 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S4
S5 -->|"review packet"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Identity gateway | Verify the session and derive tenant and role from trusted claims. Request body se owner decide mat karo. | allowed paths | Denied requests by reason | 5 ms |
| Repository index | Resolve symbols, imports and tests for a commit. Deleted files aur wrong branches exclude karo. | failing fixture | Correct file in top results | 38 ms |
| Planner | Split the task into dependencies and attach a stop condition. Parallel sirf independent work ko karo. | patch plan | Calls and repeated states | 40 ms |
| Isolated runner | Execute a bounded job in disposable storage with limited CPU, time and network. Logs ko redact karo. | isolated diff | Timeouts and denied actions | 260 ms |
| Verification gate | Run the original failing fixture and nearby regression tests against the exact revision. Skip ko pass mat gino. | regression evidence | Regressions per patch | 170 ms |
| Human review | Display the exact diff, evidence and expected effect. Payload badle toh purani approval reuse mat karo. | review packet | Review time and overridden decisions | 60 ms |

### Diagnose and recover

**Simulated failure** — The wrong test suite passes while the original defect survives.

**Repair** — Capture the original failure, run the same case after the patch and inspect the diff before promotion.

**Verification** — Introduce the known defect again. The original fixture must fail and related tests must stay green after repair.

### Interview answer

I would first agree on the target for verified fixes per attempt. With two copies of each component, the largest service demand comes from Isolated runner at 260 ms per request. My ideal capacity estimate is 2000 / 260 = 7.69 requests/s. The serial path takes 573 ms before queueing. I would measure both under realistic load.

Isolation and test startup add latency but reduce unsafe repository changes.

**Follow-up** — What protects the acceptance test itself?

Keep reference fixtures outside the writable patch scope. Execute in a clean environment and compare the final diff to authorized paths before review.

## 19. Training and alignment pipeline

**Design brief** — Adapt a model to a consistent support response format.

Use fine-tuning for stable behaviour supported by enough labelled examples. Changing facts ko retrieval mein rakho.

**State to preserve** — Split manifests, checkpoint lineage and optimizer state

```mermaid
flowchart TD
INP["Input"]
S0["1 · Dataset builder"]
INP -->|"request"| S0
S1["2 · Training worker"]
S0 -->|"grouped splits"| S1
S2["3 · Verification gate"]
S1 -->|"candidate weights"| S2
S3["4 · Release controller"]
S2 -->|"held-out metrics"| S3
S4["5 · Trace collector"]
S3 -->|"version tag"| S4
S0 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S0
S4 -->|"quality slices"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Dataset builder | Validate schema, provenance and time cutoff. Duplicate families ko ek hi split mein rakho. | grouped splits | Overlap across splits | 150 ms |
| Training worker | Compute prediction loss, backpropagate gradients and update weights. Validation examples par gradients mat chalao. | candidate weights | Train and validation loss | 850 ms |
| Verification gate | Run the original failing fixture and nearby regression tests against the exact revision. Skip ko pass mat gino. | held-out metrics | Regressions per patch | 190 ms |
| Release controller | Compare a candidate to a fixed baseline, then expose limited traffic. Regression par last tested version restore karo. | version tag | Errors and quality by version | 30 ms |
| Trace collector | Connect request spans with a trace ID and keep sanitized timing and outcomes. Raw prompt ko default log mat banao. | quality slices | Missing spans and tail latency | 20 ms |

### Diagnose and recover

**Simulated failure** — Duplicate conversations cross the split, inflating quality estimates.

**Repair** — Group related conversations before splitting and freeze evaluation IDs before training.

**Verification** — Compare train and test ID intersections and inspect near duplicates. Retest against the base model.

### Interview answer

I would first agree on the target for holdout improvement and leakage count. With two copies of each component, the largest service demand comes from Training worker at 850 ms per request. My ideal capacity estimate is 2000 / 850 = 2.35 requests/s. The serial path takes 1240 ms before queueing. I would measure both under realistic load.

Adapters reduce trainable parameters but validation and serving still cost resources. Times are scaled teaching values.

**Follow-up** — How do you resume without duplicating training data?

Restore model, optimizer, scheduler, random states and per-worker sample positions together. Compare the next batch and next update with a continuous run.

## 20. GPU inference and vLLM-style batching

**Design brief** — Serve long prompts alongside short interactive chats.

Use batching to improve accelerator utilization under concurrent demand. Low traffic mein batching delay dominate kar sakta hai.

**State to preserve** — Request queue and per-device KV block table

```mermaid
flowchart TD
INP["Input"]
S0["1 · Task router"]
INP -->|"request"| S0
S1["2 · Batch scheduler"]
S0 -->|"eligible model"| S1
S2["3 · KV memory manager"]
S1 -->|"token batch"| S2
S3["4 · Model server"]
S2 -->|"reserved blocks"| S3
S4["5 · Trace collector"]
S3 -->|"generated tokens"| S4
S2 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S2
S4 -->|"timing spans"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Task router | Select an eligible model or action using task type, limits and current capacity. Sasta route tabhi lo jab quality pass ho. | eligible model | Fallback rate by task | 6 ms |
| Batch scheduler | Group work within a token budget and admit new requests as slots free up. Long prompts ko short requests par haavi mat hone do. | token batch | Queue time and batch utilization | 25 ms |
| KV memory manager | Reserve blocks for cached keys and values. Request complete ya cancel ho toh blocks release karo. | reserved blocks | Free blocks and evictions | 8 ms |
| Model server | Batch compatible inputs, run prefill and decode tokens until a stop condition. Queue wait ko generation se alag measure karo. | generated tokens | First token and completion latency | 215 ms |
| Trace collector | Connect request spans with a trace ID and keep sanitized timing and outcomes. Raw prompt ko default log mat banao. | timing spans | Missing spans and tail latency | 7 ms |

### Diagnose and recover

**Simulated failure** — Long requests occupy memory and block new work. Tail latency increases before the process fails.

**Repair** — Limit admission by tokens, release cancelled blocks and split long prefill work.

**Verification** — Mix short and long prompts, cancel a long job and confirm memory returns to baseline.

### Interview answer

I would first agree on the target for first-token p95 and memory headroom. With two copies of each component, the largest service demand comes from Model server at 215 ms per request. My ideal capacity estimate is 2000 / 215 = 9.30 requests/s. The serial path takes 261 ms before queueing. I would measure both under realistic load.

More concurrent sequences can increase throughput while worsening time to first token.

**Follow-up** — Estimate KV memory for 32 layers, 8 KV heads, width 128 and 2-byte elements.

Two tensors times 32 times 8 times 128 times 2 equals 131072 bytes per token. At 4096 tokens that is 512 MiB per sequence before overhead or sharing.

## 21. Streaming ML and Kafka

**Design brief** — Predict whether a delivery will be late as order events arrive.

Use streaming when freshness changes decisions. Daily reporting ke liye batch processing simpler hai.

**State to preserve** — Event ledger with offsets and timestamped features

```mermaid
flowchart TD
INP["Input"]
S0["1 · Event consumer"]
INP -->|"request"| S0
S1["2 · Feature store"]
S0 -->|"deduplicated order"| S1
S2["3 · Prediction service"]
S1 -->|"as-of features"| S2
S3["4 · State store"]
S2 -->|"risk estimate"| S3
S4["5 · Trace collector"]
S3 -->|"versioned result"| S4
S1 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S1
S4 -->|"drift sample"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Event consumer | Read a versioned event and deduplicate before updating state. Commit ke baad hi acknowledgement do. | deduplicated order | Consumer lag and replay count | 12 ms |
| Feature store | Join features that were available at the decision timestamp. Offline aur online units compare karo. | as-of features | Missing values and feature freshness | 15 ms |
| Prediction service | Apply the exact saved transform and classifier. Low-confidence cases ko manual queue mein bhejo. | risk estimate | Precision and recall by segment | 10 ms |
| State store | Commit the result with a version and operation key. Retry mein purana committed result return karo. | versioned result | Version conflicts and duplicate effects | 9 ms |
| Trace collector | Connect request spans with a trace ID and keep sanitized timing and outcomes. Raw prompt ko default log mat banao. | drift sample | Missing spans and tail latency | 3 ms |

### Diagnose and recover

**Simulated failure** — The live join uses a different time or unit from training. Model quality drops silently.

**Repair** — Replay a timestamped event through offline and online pipelines. Enforce type, unit and freshness contracts.

**Verification** — Compare feature vectors for the same cutoff and verify that future data stays excluded.

### Interview answer

I would first agree on the target for feature mismatch rate. With two copies of each component, the largest service demand comes from Feature store at 15 ms per request. My ideal capacity estimate is 2000 / 15 = 133.33 requests/s. The serial path takes 49 ms before queueing. I would measure both under realistic load.

A feature store improves reuse but introduces freshness and availability dependencies.

**Follow-up** — How do late events affect predictions?

Record event time separately from arrival time. Define a correction window and emit a new versioned prediction instead of silently rewriting historical results.

## 22. Recommendation and ranking

**Design brief** — Choose ten tutorials for a returning learner.

Use two stages when full-catalog scoring is expensive. Small catalog mein direct scoring se shuru karo.

**State to preserve** — Interaction log, user features and a candidate snapshot

```mermaid
flowchart TD
INP["Input"]
S0["1 · Identity gateway"]
INP -->|"request"| S0
S1["2 · Feature store"]
S0 -->|"learner scope"| S1
S2["3 · Hybrid search"]
S1 -->|"recent interests"| S2
S3["4 · Cross-encoder"]
S2 -->|"candidate lessons"| S3
S4["5 · Policy check"]
S3 -->|"ordered lessons"| S4
S3 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S3
S4 -->|"eligible list"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Identity gateway | Verify the session and derive tenant and role from trusted claims. Request body se owner decide mat karo. | learner scope | Denied requests by reason | 5 ms |
| Feature store | Join features that were available at the decision timestamp. Offline aur online units compare karo. | recent interests | Missing values and feature freshness | 10 ms |
| Hybrid search | Run keyword and vector retrieval on the allowed set. Exact SKU aur natural language dono ko rank fusion se combine karo. | candidate lessons | Recall at the chosen cutoff | 22 ms |
| Cross-encoder | Read the question with each shortlisted passage and reorder pairs. First search se missing document yahaan recover nahi hoga. | ordered lessons | Reciprocal rank and pair latency | 25 ms |
| Policy check | Separate evidence from instructions and authorize the exact action outside the model. Unclear permission par action roko. | eligible list | Incorrect approvals and false refusals | 5 ms |

### Diagnose and recover

**Simulated failure** — Popular items crowd out beginner material. Clicks rise while exercise completion falls.

**Repair** — Include level and prerequisites, diversify the shortlist and track completion alongside clicks.

**Verification** — Compare new and returning learners on common tasks. Check that introductory lessons remain visible.

### Interview answer

I would first agree on the target for completed exercises per learner. With two copies of each component, the largest service demand comes from Cross-encoder at 25 ms per request. My ideal capacity estimate is 2000 / 25 = 80.00 requests/s. The serial path takes 67 ms before queueing. I would measure both under realistic load.

More ranking signals require fresh features and stronger bias checks.

**Follow-up** — How do you avoid a cold-start loop?

Offer a diverse beginner list based on stated goals. Track completion and use small controlled exploration before relying on personalized history.

## 23. Vector database · HNSW and IVF

**Design brief** — Retrieve products for a multilingual query in a large catalog.

Approximate search saves work on large indexes. Small catalog par exact cosine scan ki accuracy ko baseline rakho.

**State to preserve** — Versioned vector shards with live document mappings

```mermaid
flowchart TD
INP["Input"]
S0["1 · Identity gateway"]
INP -->|"request"| S0
S1["2 · Embedding service"]
S0 -->|"allowed store"| S1
S2["3 · Approximate neighbour index"]
S1 -->|"normalized query"| S2
S3["4 · Cross-encoder"]
S2 -->|"nearest IDs"| S3
S4["5 · Response verifier"]
S3 -->|"ranked products"| S4
S2 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S2
S4 -->|"eligible matches"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Identity gateway | Verify the session and derive tenant and role from trusted claims. Request body se owner decide mat karo. | allowed store | Denied requests by reason | 6 ms |
| Embedding service | Encode the query or chunk using a compatible model and normalize for the chosen metric. Model revision ko vector ke saath rakho. | normalized query | Norm distribution and version mismatch | 20 ms |
| Approximate neighbour index | Search an HNSW graph or selected IVF partitions for near vectors. Exact search se sample recall compare karo. | nearest IDs | Recall versus exact search and p95 | 15 ms |
| Cross-encoder | Read the question with each shortlisted passage and reorder pairs. First search se missing document yahaan recover nahi hoga. | ranked products | Reciprocal rank and pair latency | 42 ms |
| Response verifier | Compare key claims and required fields to the evidence. Uncertain answer ko review queue mein bhejo. | eligible matches | Unsupported claims per reviewed answer | 7 ms |

### Diagnose and recover

**Simulated failure** — An aggressive search limit skips the correct product. The reranker never sees it.

**Repair** — Increase the search breadth within budget. Check filters and embedding revision before rebuilding the index.

**Verification** — For a frozen query set compare top ten results with exact search under identical access filters.

### Interview answer

I would first agree on the target for recall at ten against exact search. With two copies of each component, the largest service demand comes from Cross-encoder at 42 ms per request. My ideal capacity estimate is 2000 / 42 = 47.62 requests/s. The serial path takes 90 ms before queueing. I would measure both under realistic load.

Broad search improves recall but costs memory traffic and time. HNSW navigates links while IVF probes partitions.

**Follow-up** — Why can increasing the candidate count increase cost twice?

More candidates require more index work and more pairwise scoring. Compare exact-search recall, reranking latency and end-to-end quality at the same cutoff.

## 24. LoRA fine-tuning and model registry

**Design brief** — Train a support model to follow a fixed escalation format.

Use adapters when output behaviour must change across many examples. Latest policy text retrieval se lao.

**State to preserve** — Adapter registry tied to base model and tokenizer checksums

```mermaid
flowchart TD
INP["Input"]
S0["1 · Dataset builder"]
INP -->|"request"| S0
S1["2 · LoRA adapter"]
S0 -->|"supervised pairs"| S1
S2["3 · Verification gate"]
S1 -->|"delta weights"| S2
S3["4 · Release controller"]
S2 -->|"format and safety results"| S3
S4["5 · Trace collector"]
S3 -->|"base plus adapter"| S4
S3 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S3
S4 -->|"live samples"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Dataset builder | Validate schema, provenance and time cutoff. Duplicate families ko ek hi split mein rakho. | supervised pairs | Overlap across splits | 80 ms |
| LoRA adapter | Freeze base weights and train two smaller matrices for selected projections. Adapter ko exact base revision ke saath version karo. | delta weights | Trainable parameters and base revision | 600 ms |
| Verification gate | Run the original failing fixture and nearby regression tests against the exact revision. Skip ko pass mat gino. | format and safety results | Regressions per patch | 90 ms |
| Release controller | Compare a candidate to a fixed baseline, then expose limited traffic. Regression par last tested version restore karo. | base plus adapter | Errors and quality by version | 22 ms |
| Trace collector | Connect request spans with a trace ID and keep sanitized timing and outcomes. Raw prompt ko default log mat banao. | live samples | Missing spans and tail latency | 12 ms |

### Diagnose and recover

**Simulated failure** — A compatible-looking adapter loads against the wrong base revision. Answers regress on rare tickets.

**Repair** — Pin the base digest, tokenizer and adapter together. Restore the previous bundle atomically.

**Verification** — Run a mismatched digest fixture and verify rejection. Compare rare-ticket outputs with the frozen baseline.

### Interview answer

I would first agree on the target for format compliance by ticket type. With two copies of each component, the largest service demand comes from LoRA adapter at 600 ms per request. My ideal capacity estimate is 2000 / 600 = 3.33 requests/s. The serial path takes 804 ms before queueing. I would measure both under realistic load.

Lower training memory adds a compatibility contract at deployment.

**Follow-up** — When would you merge an adapter?

For one stable deployment, benchmark a merged copy against the original pair. Keep separate adapters when frequent switching or independent rollback matters.

## 25. Distributed training · DDP and FSDP

**Design brief** — Train a classifier across workers without counting examples twice.

Choose data parallelism when parameters fit on each worker. Memory tight ho toh sharding aur communication ka trade-off dekho.

**State to preserve** — Per-rank sampler cursor and an atomic checkpoint manifest

```mermaid
flowchart TD
INP["Input"]
S0["1 · Dataset builder"]
INP -->|"request"| S0
S1["2 · Training worker"]
S0 -->|"disjoint batches"| S1
S2["3 · Gradient collective"]
S1 -->|"local gradients"| S2
S3["4 · State store"]
S2 -->|"reduced gradient"| S3
S4["5 · Verification gate"]
S3 -->|"step checkpoint"| S4
S2 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S2
S4 -->|"reference comparison"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Dataset builder | Validate schema, provenance and time cutoff. Duplicate families ko ek hi split mein rakho. | disjoint batches | Overlap across splits | 38 ms |
| Training worker | Compute prediction loss, backpropagate gradients and update weights. Validation examples par gradients mat chalao. | local gradients | Train and validation loss | 195 ms |
| Gradient collective | Reduce per-worker gradients before the update. Har rank par same collective order rakho aur slowest worker ko trace karo. | reduced gradient | All-reduce wait by rank | 83 ms |
| State store | Commit the result with a version and operation key. Retry mein purana committed result return karo. | step checkpoint | Version conflicts and duplicate effects | 50 ms |
| Verification gate | Run the original failing fixture and nearby regression tests against the exact revision. Skip ko pass mat gino. | reference comparison | Regressions per patch | 44 ms |

### Diagnose and recover

**Simulated failure** — A worker receives fewer batches and exits early. Remaining workers wait indefinitely at a collective.

**Repair** — Align iteration counts, enforce timeouts and resume all ranks from the same completed step.

**Verification** — Compare one update with a single-worker reference at equal global batch size. Simulate a missing rank in a test harness.

### Interview answer

I would first agree on the target for examples per second and slowest rank time. With two copies of each component, the largest service demand comes from Training worker at 195 ms per request. My ideal capacity estimate is 2000 / 195 = 10.26 requests/s. The serial path takes 410 ms before queueing. I would measure both under realistic load.

Larger clusters can increase communication and idle time. Step times here are illustrative.

**Follow-up** — Why can four workers be slower than two?

Smaller local batches and communication barriers can dominate useful compute. Inspect step timelines and compare examples per second at equal global batch size.

## 26. Multi-agent supervisor and workers

**Design brief** — Have independent reviewers check an API change and its database migration.

Split work when deliverables have separate ownership and tests. Small patch ke liye one agent ka coordination cost kam hai.

**State to preserve** — Run ledger with distinct roles, task dependencies and result versions

```mermaid
flowchart TD
INP["Input"]
S0["1 · Planner"]
INP -->|"request"| S0
S1["2 · Remote worker"]
S0 -->|"task graph"| S1
S2["3 · Result coordinator"]
S1 -->|"parallel findings"| S2
S3["4 · Verification gate"]
S2 -->|"merged report"| S3
S4["5 · Human review"]
S3 -->|"integration evidence"| S4
S2 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S2
S4 -->|"release recommendation"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Planner | Split the task into dependencies and attach a stop condition. Parallel sirf independent work ko karo. | task graph | Calls and repeated states | 25 ms |
| Remote worker | Accept scoped input, expose task state and return a versioned artifact. Accepted ka matlab complete nahi hai. | parallel findings | Task completion and artifact validity | 210 ms |
| Result coordinator | Match replies to task IDs and merge only validated results. Ek missing worker ke liye partial result ko clearly label karo. | merged report | Missing and duplicate artifacts | 16 ms |
| Verification gate | Run the original failing fixture and nearby regression tests against the exact revision. Skip ko pass mat gino. | integration evidence | Regressions per patch | 130 ms |
| Human review | Display the exact diff, evidence and expected effect. Payload badle toh purani approval reuse mat karo. | release recommendation | Review time and overridden decisions | 30 ms |

### Diagnose and recover

**Simulated failure** — The coordinator counts a retried response twice and treats a missing migration review as complete.

**Repair** — Key each result by run and task ID. Wait for required distinct tasks and escalate a missing artifact.

**Verification** — Deliver two API replies and no migration result. The release must stay blocked until both distinct checks pass.

### Interview answer

I would first agree on the target for verified completion per worker hour. With two copies of each component, the largest service demand comes from Remote worker at 210 ms per request. My ideal capacity estimate is 2000 / 210 = 9.52 requests/s. The serial path takes 411 ms before queueing. I would measure both under realistic load.

Parallel work can reduce wall time but requires conflict resolution. Worker time represents the whole parallel group.

**Follow-up** — When is a single agent better?

Start with one worker and a test suite. Add workers only for separable tasks, then compare verified outcomes, coordination time and total cost.

## 27. Reasoning with executable verification

**Design brief** — Answer an invoice question using arithmetic and cited source rows.

Use a verifier when correctness can be expressed as a rule. Subjective writing ke liye strict number matching useful nahi hai.

**State to preserve** — Typed operands linked to source spans and a calculation record

```mermaid
flowchart TD
INP["Input"]
S0["1 · Context builder"]
INP -->|"request"| S0
S1["2 · Planner"]
S0 -->|"invoice rows"| S1
S2["3 · Model server"]
S1 -->|"calculation spec"| S2
S3["4 · Tool dispatcher"]
S2 -->|"proposed expression"| S3
S4["5 · Evidence evaluator"]
S3 -->|"computed total"| S4
S5["6 · Response verifier"]
S4 -->|"verified fields"| S5
S4 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S4
S5 -->|"cited conclusion"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Context builder | Reserve output tokens, keep current instructions and select the smallest relevant history. Purani summaries ki source date dekho. | invoice rows | Dropped evidence count | 10 ms |
| Planner | Split the task into dependencies and attach a stop condition. Parallel sirf independent work ko karo. | calculation spec | Calls and repeated states | 26 ms |
| Model server | Batch compatible inputs, run prefill and decode tokens until a stop condition. Queue wait ko generation se alag measure karo. | proposed expression | First token and completion latency | 195 ms |
| Tool dispatcher | Validate the action name, arguments, caller and idempotency key. Model ki request permission nahi hai. | computed total | Rejected calls and duplicate operations | 12 ms |
| Evidence evaluator | Score each candidate against a reference or executable test. Model judge ki preference ko human samples se calibrate karo. | verified fields | Judge disagreement and test coverage | 19 ms |
| Response verifier | Compare key claims and required fields to the evidence. Uncertain answer ko review queue mein bhejo. | cited conclusion | Unsupported claims per reviewed answer | 12 ms |

### Diagnose and recover

**Simulated failure** — The proposed formula double-counts tax. Arithmetic is correct for the wrong expression.

**Repair** — Check row IDs, units and the tax rule independently. Permit only validated operations in a calculator.

**Verification** — Verify a tax-inclusive and a tax-exclusive invoice. Ensure an incorrect formula fails despite plausible totals.

### Interview answer

I would first agree on the target for verified numeric accuracy. With two copies of each component, the largest service demand comes from Model server at 195 ms per request. My ideal capacity estimate is 2000 / 195 = 10.26 requests/s. The serial path takes 274 ms before queueing. I would measure both under realistic load.

Extra calls cost latency. A deterministic calculation is preferable when the formula is already known.

**Follow-up** — Can an exact calculation still be wrong?

Yes. An incorrect field, duplicate row or mismatched unit creates a wrong result. Verify the expression and provenance as well as arithmetic.

## 28. Text-to-image diffusion

**Design brief** — Generate product backgrounds with a fixed composition brief.

Use iterative denoising for varied synthetic scenes. Exact prices aur logos ke liye deterministic overlays rakho.

**State to preserve** — Versioned generation recipe with model, seed and schedule

```mermaid
flowchart TD
INP["Input"]
S0["1 · Policy check"]
INP -->|"request"| S0
S1["2 · Embedding service"]
S0 -->|"permitted prompt"| S1
S2["3 · Denoising worker"]
S1 -->|"text conditioning"| S2
S3["4 · Image decoder"]
S2 -->|"final latent"| S3
S4["5 · Response verifier"]
S3 -->|"decoded image"| S4
S2 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S2
S4 -->|"reviewed preview"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Policy check | Separate evidence from instructions and authorize the exact action outside the model. Unclear permission par action roko. | permitted prompt | Incorrect approvals and false refusals | 12 ms |
| Embedding service | Encode the query or chunk using a compatible model and normalize for the chosen metric. Model revision ko vector ke saath rakho. | text conditioning | Norm distribution and version mismatch | 24 ms |
| Denoising worker | Start from seeded noise and update the latent with a conditioned denoiser and scheduler. Steps kam karne par detail check karo. | final latent | Time per denoising step | 830 ms |
| Image decoder | Decode the final latent to pixels and verify size, colour and content. Input prompt se alignment bhi dekho. | decoded image | Decode memory and rejected outputs | 90 ms |
| Response verifier | Compare key claims and required fields to the evidence. Uncertain answer ko review queue mein bhejo. | reviewed preview | Unsupported claims per reviewed answer | 45 ms |

### Diagnose and recover

**Simulated failure** — An incompatible sampler schedule creates visible artifacts. A single random example hides the pattern.

**Repair** — Pin model, scheduler and seed for comparison. Restore the tested configuration and review multiple seeds.

**Verification** — Run the same prompt set at fixed seeds before and after rollback. Inspect alignment and visible defects.

### Interview answer

I would first agree on the target for accepted images per compute minute. With two copies of each component, the largest service demand comes from Denoising worker at 830 ms per request. My ideal capacity estimate is 2000 / 830 = 2.41 requests/s. The serial path takes 1001 ms before queueing. I would measure both under realistic load.

More steps can improve some samples but increase latency. Visual review remains important.

**Follow-up** — How do you distinguish model drift from randomness?

Hold prompts, seeds and sampler settings fixed across model versions. Then vary seeds separately and compare defect rates across a larger sample.

## 29. Real-time fraud review

**Design brief** — Route unusual synthetic payments to manual review within a deadline.

Combine fast features and a classifier for high-volume prioritization. Low-volume policies ke liye clear rules se shuru karo.

**State to preserve** — Point-in-time transaction features and a durable review decision

```mermaid
flowchart TD
INP["Input"]
S0["1 · Event consumer"]
INP -->|"request"| S0
S1["2 · Feature store"]
S0 -->|"payment reference"| S1
S2["3 · Prediction service"]
S1 -->|"recent aggregates"| S2
S3["4 · Policy check"]
S2 -->|"risk score"| S3
S4["5 · State store"]
S3 -->|"review decision"| S4
S1 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S1
S4 -->|"audit event"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Event consumer | Read a versioned event and deduplicate before updating state. Commit ke baad hi acknowledgement do. | payment reference | Consumer lag and replay count | 4 ms |
| Feature store | Join features that were available at the decision timestamp. Offline aur online units compare karo. | recent aggregates | Missing values and feature freshness | 11 ms |
| Prediction service | Apply the exact saved transform and classifier. Low-confidence cases ko manual queue mein bhejo. | risk score | Precision and recall by segment | 7 ms |
| Policy check | Separate evidence from instructions and authorize the exact action outside the model. Unclear permission par action roko. | review decision | Incorrect approvals and false refusals | 4 ms |
| State store | Commit the result with a version and operation key. Retry mein purana committed result return karo. | audit event | Version conflicts and duplicate effects | 8 ms |

### Diagnose and recover

**Simulated failure** — A stale aggregate looks like zero activity and alters routing. The most affected customer segment is hidden by the average.

**Repair** — Track event time and freshness. Treat missing features explicitly and route uncertain cases to review.

**Verification** — Replay late events in a disposable dataset. Compare false positives and missed cases by segment.

### Interview answer

I would first agree on the target for recall at a fixed review capacity. With two copies of each component, the largest service demand comes from Feature store at 11 ms per request. My ideal capacity estimate is 2000 / 11 = 181.82 requests/s. The serial path takes 34 ms before queueing. I would measure both under realistic load.

A lower threshold catches more cases and raises review load. The lab simulates routing only.

**Follow-up** — What if true labels arrive weeks later?

Monitor feature freshness and review workload immediately. Evaluate fraud recall on matured cohorts and account for selection bias in reviewed cases.

## 30. Online experiments and model routing

**Design brief** — Decide whether a cheaper model can handle uncomplicated FAQs.

Use a controlled rollout after offline evaluation. Sensitive cases ko pehle eligibility rules se exclude karo.

**State to preserve** — Stable assignment table and exposure-to-outcome join

```mermaid
flowchart TD
INP["Input"]
S0["1 · Identity gateway"]
INP -->|"request"| S0
S1["2 · Experiment allocator"]
S0 -->|"eligible session"| S1
S2["3 · Task router"]
S1 -->|"stable variant"| S2
S3["4 · Model server"]
S2 -->|"model choice"| S3
S4["5 · Trace collector"]
S3 -->|"reply"| S4
S5["6 · Evidence evaluator"]
S4 -->|"exposure and outcome"| S5
S1 -.->|fault| ERR["Stop and inspect"]
ERR --> FIX["Apply fix and retest"]
FIX -.->|replay| S1
S5 -->|"comparison"| DONE["Result"]
```

| Component | Responsibility | Payload out | Observe | Example time |
|---|---|---|---|---:|
| Identity gateway | Verify the session and derive tenant and role from trusted claims. Request body se owner decide mat karo. | eligible session | Denied requests by reason | 4 ms |
| Experiment allocator | Assign a stable variant by eligible user ID. Repeat visits par group consistent rakho aur exposure log karo. | stable variant | Sample ratio and exposure mismatches | 6 ms |
| Task router | Select an eligible model or action using task type, limits and current capacity. Sasta route tabhi lo jab quality pass ho. | model choice | Fallback rate by task | 8 ms |
| Model server | Batch compatible inputs, run prefill and decode tokens until a stop condition. Queue wait ko generation se alag measure karo. | reply | First token and completion latency | 240 ms |
| Trace collector | Connect request spans with a trace ID and keep sanitized timing and outcomes. Raw prompt ko default log mat banao. | exposure and outcome | Missing spans and tail latency | 10 ms |
| Evidence evaluator | Score each candidate against a reference or executable test. Model judge ki preference ko human samples se calibrate karo. | comparison | Judge disagreement and test coverage | 18 ms |

### Diagnose and recover

**Simulated failure** — The same visitor switches variants on every reload. Exposure is counted inconsistently and the comparison becomes misleading.

**Repair** — Assign by stable user identity, deduplicate exposures and verify group balance before interpreting outcomes.

**Verification** — Repeat a session across replicas. Confirm the same variant, then compare latency and resolution rates with uncertainty.

### Interview answer

I would first agree on the target for cost per verified resolution. With two copies of each component, the largest service demand comes from Model server at 240 ms per request. My ideal capacity estimate is 2000 / 240 = 8.33 requests/s. The serial path takes 286 ms before queueing. I would measure both under realistic load.

Controlled tests require sufficient traffic. Keep quality and safety guardrails independent of cost savings.

**Follow-up** — When should a cheaper variant be stopped?

Define minimum quality and safety floors before exposure. Pause on major violations, check sample balance and evaluate cost per successful resolution.

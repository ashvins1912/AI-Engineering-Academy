export type GraphMode = 'dag' | 'cyclic' | 'hybrid'

export interface TermDefinition {
  term: string
  category: 'Core Graph' | 'Control & Safety' | 'Failure Mode' | 'Architecture'
  definition: string
  what: string
  whenToUse: string
  howItWorks: string
  output: string
  analogy: string
  originReason: string
}

export interface EvolutionEra {
  era: string
  years: string
  title: string
  tools: string
  beforeProblem: string
  whatWasBuilt: string
  improvementAfter: string
  remainingLimit: string
}

export interface ComparisonRow {
  feature: string
  dag: string
  cyclic: string
  hybrid: string
  engineeringNote: string
}

export interface DecisionQuestion {
  id: string
  question: string
  whyItMatters: string
  yesPointsTo: GraphMode
}

export interface FailureModeGuide {
  id: string
  name: string
  severity: 'Critical' | 'High' | 'Medium'
  originCause: string
  symptom: string
  detectionSignal: string
  fixCode: string
  fixSummary: string
  regressionTest: string
}

export interface CodeSection {
  id: string
  title: string
  configNote: string
  code: string
  whyItMatters: string
}

export interface ConfigParam {
  parameter: string
  scope: string
  recommended: string
  tooLowRisk: string
  tooHighRisk: string
}

export interface RealWorldBlueprint {
  id: string
  title: string
  architecture: GraphMode
  domain: string
  beforeBroken: string
  afterSolution: string
  flowSteps: string[]
  keyConfig: string
  measuredOutcome: string
}

export interface QuizItem {
  id: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export const DAG_CYCLIC_TERMS: TermDefinition[] = [
  {
    term: 'DAG (Directed Acyclic Graph)',
    category: 'Core Graph',
    definition: 'A directed node-and-edge graph containing zero backward cycles, guaranteeing every execution path moves strictly forward and terminates.',
    what: 'A one-way dependency blueprint where node B runs only after its required upstream nodes complete, and no edge ever points back to an ancestor.',
    whenToUse: 'Deterministic ETL pipelines, fixed RAG chains, document summarization, batch evals, and compliance approval steps with known order.',
    howItWorks: 'Validated at compile/deploy time using Kahn’s topological sort (O(V + E)). Any detected cycle rejects the workflow before a single API call runs.',
    output: 'A predictable, ordered execution trace with bounded worst-case latency equal to the longest dependency path (critical path).',
    analogy: 'An airport baggage conveyor belt: bags move strictly forward through X-ray, routing diverter, and cargo chute—never looping back to check-in.',
    originReason: 'Created so distributed data engineers (Airflow, Make, Spark) could schedule complex jobs reproducibly without deadlocks or runaway bills.'
  },
  {
    term: 'Cyclic Graph (Cyclic State Machine)',
    category: 'Core Graph',
    definition: 'A directed graph that intentionally permits backward edges controlled by conditional routing so execution can iterate, reflect, and retry until a goal or limit is reached.',
    what: 'A stateful runtime (like LangGraph) where an LLM or deterministic check inspects shared state after a node runs and chooses either to proceed or loop back.',
    whenToUse: 'Uncertain external tasks: coding & pytest repair, Text-to-SQL error recovery, multi-hop web research, or Critic-and-Revise reflection.',
    howItWorks: 'Each node reads shared state, returns a partial update merged via a deterministic reducer, and triggers a conditional edge guarded by explicit exit rules and step caps.',
    output: 'A self-corrected final result OR an explicit bounded stop state (e.g., `step_limit_reached`, `needs_human_review`) with full loop trace.',
    analogy: 'A software engineer running pytest: write patch → run tests → inspect red traceback → fix code → re-run tests until green or time-boxed.',
    originReason: 'Built because fixed DAGs push syntax errors and weak drafts straight to production users when LLMs interact with unpredictable real-world tools.'
  },
  {
    term: 'Conditional Edge',
    category: 'Control & Safety',
    definition: 'A routing function attached to a node that inspects current state and returns a key mapped strictly to one registered next node (or `END`).',
    what: 'The traffic switch deciding whether a cyclic graph advances forward, loops back for repair, escalates to a human, or terminates.',
    whenToUse: 'Any branch or loop exit decision: retry on SQL error, escalate on fraud flag, route billing vs. tech support, or exit when rubric passes.',
    howItWorks: 'Return labels MUST be validated against a compiled allow-list (`path_map`). Unknown labels fail closed instead of executing arbitrary names.',
    output: 'A single deterministic next-node identifier (or `END`) logged in the trace for auditability.',
    analogy: 'A railway switchboard operator reading the signal light (tests green vs. red) and flipping the track strictly onto a pre-built rail line.',
    originReason: 'Replaces buried nested `if/else/while` spaghetti inside prompt scripts with inspectable, testable graph transitions.'
  },
  {
    term: 'Reducer',
    category: 'Control & Safety',
    definition: 'A deterministic pure function defining how a node’s partial state update merges with the existing value of a state field.',
    what: 'Field-level merge rule: overwrite (last-write-wins) for scalars like `sql_query`, append (`add_messages`) for conversation logs, or sum/union for counters and sets.',
    whenToUse: 'Every state graph—especially parallel fan-in branches and cyclic loops where multiple node executions update the same key.',
    howItWorks: 'Declared via Python type annotation (e.g., `Annotated[list[BaseMessage], add_messages]`). Must be pure and deterministic so replay matches original runs.',
    output: 'Consistent merged graph state ready for checkpointing and downstream conditional routing.',
    analogy: 'Bank ledger rules: your current balance overwrites the display snapshot, while transaction history appends new rows instead of erasing old ones.',
    originReason: 'Without explicit reducers, parallel branches overwrite each other silently and cyclic retries wipe away the very error feedback needed to self-correct.'
  },
  {
    term: 'recursion_limit (Superstep Budget)',
    category: 'Control & Safety',
    definition: 'A hard runtime ceiling (LangGraph default: 25) on the maximum number of supersteps/node transitions executed before raising `GraphRecursionError`.',
    what: 'The outer circuit breaker guaranteeing a cyclic graph terminates and cannot drain API credits forever.',
    howItWorks: 'Formula: budget >= `non_loop_nodes + (max_retries × nodes_per_cycle) + safety_buffer`. Always pair it with a *tighter* domain counter (`attempts >= 3`) that exits gracefully instead of throwing an unhandled crash.',
    whenToUse: 'Mandatory on every graph containing any cycle or dynamic handoff edge.',
    output: 'Clean early exit via domain fallback (`escalate_human`) or hard `GraphRecursionError` caught by runtime error handling.',
    analogy: 'Having both a gentle kitchen timer (domain `max_attempts = 3`) AND a building circuit breaker (`recursion_limit = 12`) in case the timer fails.',
    originReason: 'Introduced after early autonomous agents entered endless disagreeing loops and ran up thousands of dollars in overnight API bills.'
  },
  {
    term: 'Checkpoint & Thread ID',
    category: 'Control & Safety',
    definition: 'A versioned durable snapshot of state, next-node pointer, and metadata scoped by a stable `thread_id` (and tenant ID) persisted after each superstep.',
    what: 'Save-game slots for long-running graphs so crashes, timeouts, or human-approval pauses resume from the last completed step.',
    whenToUse: 'Multi-minute research loops, HITL approval interrupts, pod restarts, time-travel debugging, and replay audits.',
    howItWorks: 'Backed by PostgreSQL/SQLite checkpointers with optimistic versioning. Note: checkpoints do NOT roll back external API writes—pair writes with idempotency keys.',
    output: 'Resumable execution pointer + inspectable step-by-step history distinguishing logs from live resume state.',
    analogy: 'A video-game checkpoint before a boss fight: if the power cuts out on step 4, you reload at step 4 instead of replaying levels 1–3.',
    originReason: 'Early chains stored state only in RAM; one transient 502 error on step 7 discarded all tokens and latency paid on steps 1–6.'
  },
  {
    term: 'Hybrid Architecture (Outer DAG + Inner Cycles)',
    category: 'Architecture',
    definition: 'A production pattern whose outer application backbone is a predictable DAG while specific uncertain steps embed tiny, tightly bounded cyclic sub-graphs.',
    what: 'Combining deterministic sequencing/fan-out at the macro level with autonomous trial-and-error strictly inside nodes that interact with messy external systems.',
    whenToUse: 'Most real enterprise AI apps: e.g., Order #8841 triage (DAG) where only evidence verification or SQL generation gets a capped 3-retry inner cycle.',
    howItWorks: 'Compile each cyclic repair helper as its own sub-graph with strict `max_attempts=3` + Pydantic output schema, then register it as a single node inside the outer DAG.',
    output: 'Predictable outer SLAs, minimal token overhead on easy steps, and targeted self-healing strictly where errors occur.',
    analogy: 'A modern factory assembly line (DAG) where one welding station has an automated optical check-and-reweld arm capped at 3 attempts before routing to a human inspector.',
    originReason: 'Pure DAGs break on messy tool errors; sprawling all-cyclic agent swarms are hard to cost-bound and debug. Hybrid gives both reliability and flexibility.'
  },
  {
    term: 'State Bloat',
    category: 'Failure Mode',
    definition: 'Unbounded growth of shared graph state (raw tool outputs, full HTML dumps, repeated error logs) across cycle iterations until prompts overflow or degrade.',
    what: 'A silent cyclic-agent degradation where every retry appends megabytes of raw traces into an append-only message list.',
    whenToUse: 'Watch for this whenever any cycle runs >2 iterations or tools return large SQL tables, web pages, or stack traces.',
    howItWorks: 'Detect via monotonically rising input tokens per iteration. Fix with `trim_messages`, artifact pointers (store blob in S3/DB, keep summary + ID in state), and rolling error compaction.',
    output: 'Stable, bounded token count per loop iteration with high signal-to-noise attention.',
    analogy: 'Instead of keeping every messy crumpled draft taped across your desk forever, you keep only the latest draft plus a 3-bullet sticky note of what failed last time.',
    originReason: 'Append-only reducers solve history loss but quietly create quadratic token bills and lost-in-the-middle distraction across loops.'
  },
  {
    term: 'Oscillation (Ping-Pong Loop)',
    category: 'Failure Mode',
    definition: 'A cyclic failure where an agent alternates back and forth between two or more identical failing states (e.g., Fix A breaks Test 2 → Fix B breaks Test 1 → Fix A again).',
    what: 'Progress-free cycling where iteration count increases and tokens burn even though the agent is mathematically stuck in a 2-step repeat.',
    whenToUse: 'Monitor in coding agents, SQL fixers, and Critic↔Worker reflection loops.',
    howItWorks: 'Hash canonical outputs/errors (`sha256(normalized_sql)`) into a `seen_hashes` state field. Repeating a previously failed hash immediately breaks the cycle and escalates!',
    output: 'Early termination saving 50–80% of wasted retry spend when an agent hits a repeating deadlock.',
    analogy: 'Adjusting a shower knob too hot → too cold → exact same too hot again instead of noticing you already tried that exact angle.',
    originReason: '`recursion_limit` caps total damage, but hash-based oscillation detection stops futile repeats *immediately* on the very first repeated failure.'
  }
]

export const EVOLUTION_ERAS: EvolutionEra[] = [
  {
    era: 'Era 1',
    years: 'Pre-2020',
    title: 'Imperative Scripts & Cron Jobs',
    tools: 'Bash, Python scripts, Crontab',
    beforeProblem: 'One crashed step silently left databases half-updated; dependencies lived inside human memory and fragile sleeps.',
    whatWasBuilt: 'Linear scripts executing step 1 → step 2 → step 3 with basic try/except blocks.',
    improvementAfter: 'Simple to start for tiny tasks, zero framework overhead.',
    remainingLimit: 'No dependency graph visualization, no safe partial resume, no bounded retries.'
  },
  {
    era: 'Era 2',
    years: '2015–2023',
    title: 'DAG Orchestrators & Early Chains',
    tools: 'Apache Airflow, Prefect, Early LangChain LCEL',
    beforeProblem: 'Ad-hoc scripts failed on parallel fan-out, scheduling, and guaranteed termination.',
    whatWasBuilt: 'Strict one-way Directed Acyclic Graphs with topological validation and predictable linear/parallel pipelines.',
    improvementAfter: 'Guaranteed termination, zero infinite loops, crystal-clear critical-path latency, ideal for ETL & fixed RAG.',
    remainingLimit: 'When an LLM emits bad SQL, malformed JSON, or a weak draft, the DAG still pushes the defective output forward to the finish line.'
  },
  {
    era: 'Era 3',
    years: '2024–Present',
    title: 'Cyclic State Machines',
    tools: 'LangGraph, Stateful Agent Runtimes',
    beforeProblem: 'Real-world agent tasks (coding, APIs, web browsing, SQL) produce unpredictable runtime errors that require feedback-driven retry.',
    whatWasBuilt: 'Graphs with typed shared state, deterministic reducers, conditional backward edges, durable checkpoints, interrupts, and `recursion_limit`.',
    improvementAfter: 'Agents observe real tool errors, repair parameters autonomously, pause for human approval, and resume cleanly after crashes.',
    remainingLimit: 'Unconstrained cycles risk infinite loops, state bloat, oscillation, and unpredictable latency/cost bills.'
  },
  {
    era: 'Era 4',
    years: 'Production Standard',
    title: 'Hybrid Outer DAG + Bounded Inner Cycles',
    tools: 'LangGraph Sub-Graphs + FastAPI + OTel + PostgreSQL',
    beforeProblem: 'Pure DAGs lacked error recovery; sprawling all-cyclic swarms blew up latency, cost, and debugging complexity.',
    whatWasBuilt: 'Predictable outer DAG backbone for auth, retrieval, policy & formatting, wrapping tiny capped cyclic sub-graphs strictly at uncertain steps.',
    improvementAfter: 'Deterministic macro SLAs + targeted self-healing + easy per-node cost/SLO attribution + Pydantic handoff safety.',
    remainingLimit: 'Requires disciplined schema contracts, oscillation hashing, and CI trajectory evals across both layers.'
  }
]

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: 'Flow Direction',
    dag: 'Strictly forward (one-way)',
    cyclic: 'Forward with conditional backward loops',
    hybrid: 'Forward outer backbone + local backward loops',
    engineeringNote: 'Any single back-edge turns a DAG into a cyclic graph requiring loop guards.'
  },
  {
    feature: 'Execution Style',
    dag: 'Predictable assembly-line pipeline',
    cyclic: 'Iterative reasoning & self-correction',
    hybrid: 'Predictable pipeline with bounded repair islands',
    engineeringNote: 'Prefer the simplest style that handles the step’s real failure rate.'
  },
  {
    feature: 'Termination Guarantee',
    dag: 'Guaranteed once end node is reached',
    cyclic: 'Requires explicit exit conditions & `recursion_limit`',
    hybrid: 'Guaranteed outer finish + hard sub-graph step caps',
    engineeringNote: 'DAG acyclicity is provable at compile time via topological sort.'
  },
  {
    feature: 'Control & Predictability',
    dag: 'Exact path known before code runs',
    cyclic: 'LLM / state dynamically routes next node at runtime',
    hybrid: 'Outer path known; inner loops strictly bounded',
    engineeringNote: 'Dynamic routing still MUST resolve strictly inside a compiled `path_map`.'
  },
  {
    feature: 'Cost & Loop Guardrails',
    dag: 'Naturally prevents runaway API bills',
    cyclic: 'Needs `max_attempts`, `recursion_limit`, hash check & USD cap',
    hybrid: 'Capped worst-case cost = DAG + small bounded retry multiplier',
    engineeringNote: 'Always pair hard `recursion_limit` with softer graceful `escalate_human` exit.'
  },
  {
    feature: 'Behavior on Bad Tool Output',
    dag: 'Pushes mediocre/errored payload straight to end',
    cyclic: 'Reads error message, adjusts args, and retries',
    hybrid: 'Retries uncertain tool node up to 3×; then escalates cleanly',
    engineeringNote: 'Deterministic validation errors are the highest-ROI reason to add a cycle.'
  },
  {
    feature: 'State Growth Risk',
    dag: 'Minimal (bounded to fixed node count)',
    cyclic: 'High (State Bloat from repeated raw errors & outputs)',
    hybrid: 'Low (compact sub-graph summary returned to outer state)',
    engineeringNote: 'Sub-graphs isolate messy repair logs away from the main conversation context!'
  },
  {
    feature: 'Best Use Case',
    dag: 'Fixed RAG chains, ETL, summarization, batch evals',
    cyclic: 'Coding agents, Text-to-SQL repair, open-ended research',
    hybrid: 'Enterprise triage, Order #8841 refunds, multi-stage copilots',
    engineeringNote: 'Most production AI systems converge to Hybrid.'
  }
]

export const DECISION_QUESTIONS: DecisionQuestion[] = [
  {
    id: 'q-det',
    question: 'Do you know the exact sequence of steps ahead of time (e.g., Fetch → Embed → Search → Format)?',
    whyItMatters: 'Fixed known dependencies don’t benefit from runtime looping—cycles only add latency & tokens.',
    yesPointsTo: 'dag'
  },
  {
    id: 'q-ext',
    question: 'Does a step call uncertain external tools (SQL execution, compilers, APIs, browsers) that return fixable errors?',
    whyItMatters: 'A feedback loop lets the model read exact error text and self-correct instead of returning broken output.',
    yesPointsTo: 'cyclic'
  },
  {
    id: 'q-sla',
    question: 'Do you need strict p95 latency / per-request USD guarantees alongside 1–2 repairable steps?',
    whyItMatters: 'Hybrid isolates retry variance inside small sub-graphs while keeping the macro pipeline predictable.',
    yesPointsTo: 'hybrid'
  },
  {
    id: 'q-crit',
    question: 'Is there an objective deterministic verifier (pytest, SQL parser, Pydantic schema, rubric) to decide when to exit?',
    whyItMatters: 'Without a real verifier, cyclic reflection often agrees with its own hallucination or oscillates.',
    yesPointsTo: 'cyclic'
  },
  {
    id: 'q-state',
    question: 'Would retrying dump large stack traces or HTML blobs that shouldn’t pollute the rest of the workflow?',
    whyItMatters: 'Encapsulating the loop in a Hybrid sub-graph prevents State Bloat from poisoning downstream nodes.',
    yesPointsTo: 'hybrid'
  }
]

export const REAL_WORLD_BLUEPRINTS: RealWorldBlueprint[] = [
  {
    id: 'rag-etl',
    title: 'Enterprise Document RAG & Daily Summary',
    architecture: 'dag',
    domain: 'Knowledge & ETL',
    beforeBroken: 'Early agentic chain looped unnecessarily on simple policy lookups—tripling p95 latency (6.8s) and billing 4× extra tokens.',
    afterSolution: 'Strict one-way DAG: Auth & ACL Check → Embed Query → Hybrid Search (BM25 + pgvector) → Rerank → Format Cited JSON.',
    flowSteps: ['Auth + ACL Scope', 'Embed Query', 'Hybrid Postgres Search', 'Cross-Encoder Rerank', 'Format Cited JSON'],
    keyConfig: 'top_k=30, rerank_k=5, timeout=3s, zero cycles',
    measuredOutcome: 'Predictable ~1.2s p95 latency, zero runaway bills, deterministic citations.'
  },
  {
    id: 'text-to-sql',
    title: 'Autonomous Text-to-SQL Repair Agent',
    architecture: 'cyclic',
    domain: 'Analytics Copilot',
    beforeBroken: 'One-way DAG generated `SELECT rev FROM sales` (column typo `rev` instead of `revenue`) and crashed straight to user error 28% of the time.',
    afterSolution: 'Bounded Cyclic State Machine reads Postgres error text, hashes normalized SQL to stop oscillation, compacts old errors, and retries max 3 times.',
    flowSteps: ['Generate SQL', 'Execute Read-Only SQL', 'Error? → Hash Check', 'Compact State & Retry (<=3)', 'Format Table or Escalate'],
    keyConfig: 'max_attempts=3, recursion_limit=12, read_only_role=True, seen_hashes',
    measuredOutcome: 'First-attempt failures self-heal automatically inside safe read-only bounds.'
  },
  {
    id: 'order-8841',
    title: 'Order #8841 Refund & Fraud Pipeline',
    architecture: 'hybrid',
    domain: 'E-Commerce Ops',
    beforeBroken: 'Monolithic prompt either blindly refunded $450 scammers or angered loyal buyers; pure DAG broke when carrier API returned malformed JSON.',
    afterSolution: 'Outer DAG runs Auth → Parallel Fan-Out (`Order DB ∥ Vision EXIF ∥ Fraud SQL`) → Deterministic `>$300 && fraud_flag` Gate; only Vision/API parsing embeds a 2-retry inner cyclic sub-graph.',
    flowSteps: ['Outer DAG: Triage', 'Parallel Workers (Sub-Graph Repair ≤2)', 'Deterministic >$300 Policy Gate', 'Escalate Human w/ Evidence'],
    keyConfig: 'outer=DAG, inner_retry_max=2, guardrail_usd=300, thread_checkpointer=postgres',
    measuredOutcome: 'Bounded worst-case cost + 15 min human investigation saved per escalated ticket.'
  },
  {
    id: 'code-research',
    title: 'CI Code-Fix & Test Verification Flow',
    architecture: 'hybrid',
    domain: 'Software Engineering',
    beforeBroken: 'Unbounded Coder ↔ Critic swarm bounced 19 times rewriting the same bug, burning credits and overflowing context with pytest logs.',
    afterSolution: 'Outer DAG gathers issue spec & creates branch → Inner bounded cyclic sub-graph (`Edit → Pytest → Hash/Trim → Fix`, max 3) → Outer DAG opens PR with summary.',
    flowSteps: ['Outer: Spec & Repo Context', 'Inner Cycle: Patch ↔ Pytest (≤3)', 'Trim Logs to Summary', 'Outer: Open Draft PR'],
    keyConfig: 'max_attempts=3, trim_messages(last_k=4), recursion_limit=14, oscillation_guard=True',
    measuredOutcome: 'Eliminates runaway deadlocks and keeps draft PR context clean for human review.'
  }
]

export const FAILURE_MODES_GUIDE: FailureModeGuide[] = [
  {
    id: 'infinite-loop',
    name: '1. Infinite Loop / Runaway API Bill',
    severity: 'Critical',
    originCause: 'Conditional back-edge has no hard step cap or relies only on the LLM saying "DONE".',
    symptom: 'Graph keeps bouncing between nodes for minutes; token bill spikes linearly until HTTP timeout or budget alarm fires.',
    detectionSignal: 'Superstep count rising past expected p99 (e.g., >8 steps for a 3-retry workflow) or repeated identical node span names in OTel.',
    fixCode: `config = {"recursion_limit": 12, "configurable": {"thread_id": tid}}\n# PLUS softer domain exit inside router:\nif state["attempts"] >= state["max_attempts"]:\n    return "escalate_human"`,
    fixSummary: 'Enforce defense-in-depth: soft domain `attempts >= max_attempts` returns graceful fallback; hard `recursion_limit` guarantees termination if routing misbehaves.',
    regressionTest: 'Stub the verifier to always return FAIL and assert execution halts cleanly at exactly `max_attempts`.'
  },
  {
    id: 'state-bloat',
    name: '2. State Bloat / Context Window Overflow',
    severity: 'High',
    originCause: 'Append-only reducer (`add_messages`) accumulates full raw SQL tables, HTML scrapes, or 400-line stack traces on every retry.',
    symptom: 'Input tokens jump 1k → 6k → 24k across retries; model loses sight of original instructions ("lost in the middle") or hits `context_length_exceeded`.',
    detectionSignal: 'Input token count per node growing faster than linear step count; rising TTFT on retry #2/#3.',
    fixCode: `def compact_error(raw_err: str, limit: int = 400) -> str:\n    return raw_err.strip().splitlines()[-1][:limit]\n# Keep only last 4 messages in LLM prompt via trim_messages()\n# Store large tool payloads in S3/DB and put artifact_id in state.`,
    fixSummary: 'Separate full audit logs (DB/S3) from live LLM prompt state; compact errors to key failure lines and use `trim_messages` / sliding windows.',
    regressionTest: 'Inject a 50KB tool error payload on 3 retries and assert prompt tokens stay strictly below budget.'
  },
  {
    id: 'oscillation',
    name: '3. Oscillation (A → B → A Ping-Pong)',
    severity: 'High',
    originCause: 'Agent forgets previously failed attempts and repeats an exact earlier query or patch (e.g., alternating between two broken edits).',
    symptom: 'Agent uses all 3–10 retries producing only 2 unique candidates; zero forward progress despite changing text slightly.',
    detectionSignal: 'Duplicate normalized candidate hash appearing inside `seen_hashes` during the same thread.',
    fixCode: `h = hashlib.sha256(" ".join(sql.lower().split()).encode()).hexdigest()[:12]\nif h in state["seen_hashes"]:\n    return "escalate_human"  # Immediate deadlock break!`,
    fixSummary: 'Track canonical hashes of attempted tool calls/patches in state; exit immediately upon detecting a repeat instead of wasting remaining retries.',
    regressionTest: 'Feed back alternating identical SQL queries Q1 → Q2 → Q1 and verify stop fires on Q1 repeat.'
  },
  {
    id: 'silent-error',
    name: '4. Silent Error Swallowing & Hallucinated Success',
    severity: 'Critical',
    originCause: 'Node catches exceptions returning prose (`"Sorry, failed"`) instead of typed error state, so the conditional router thinks it succeeded.',
    symptom: 'Graph exits via `END` with fabricated numbers or apologetic fluff instead of entering retry or escalation.',
    detectionSignal: 'High `status=completed` rate paired with negative user feedback or empty tool output payloads.',
    fixCode: `class ExecResult(BaseModel):\n    ok: bool\n    row_count: int = 0\n    error_code: Optional[str] = None\n    error_summary: Optional[str] = None`,
    fixSummary: 'Route conditional edges exclusively on validated typed Pydantic fields (`ok: bool`, `error_code`), never free-text regex guessing.',
    regressionTest: 'Simulate empty DB result + malformed exception and confirm router takes retry/error branch.'
  },
  {
    id: 'reducer-bug',
    name: '5. Non-Deterministic Reducer / Replay Corruption',
    severity: 'Medium',
    originCause: 'Reducer mutates lists in place, calls `datetime.now()` or `random()`, or overwrites parallel worker keys.',
    symptom: 'Replaying from a checkpoint produces different state than the live run; concurrent branches silently wipe each other’s results.',
    detectionSignal: 'Missing worker keys in fan-in snapshot or checkpoint replay mismatch in tests.',
    fixCode: `# Good: pure immutable update on dedicated key\ndef merge_hashes(left: list[str], right: list[str]) -> list[str]:\n    return list(dict.fromkeys([*left, *right]))`,
    fixSummary: 'Write pure, deterministic reducers and give each parallel branch its own typed state key (or commutative merge function).',
    regressionTest: 'Run reducer twice with identical inputs and verify bit-identical output with no input mutation.'
  },
  {
    id: 'side-effect-dup',
    name: '6. Duplicate External Side Effects on Cycle Retry',
    severity: 'Critical',
    originCause: 'A retry loop re-executes a mutating node (charge card, send email, insert row) after a timeout even though the first call succeeded remotely.',
    symptom: 'Double customer refunds, duplicate emails, or corrupted warehouse counts.',
    detectionSignal: 'Duplicate `provider_operation_id` creation inside one `thread_id`.',
    fixCode: `key = f"{state['thread_id']}:{state['step_name']}"\ncharge_api.create(amount=amt, idempotency_key=key)`,
    fixSummary: 'Keep cyclic retry nodes read-only/pure whenever possible; pass stable idempotency keys on every mutating call and pause for HITL when irreversible.',
    regressionTest: 'Simulate remote success followed by client timeout and assert only 1 logical write occurs.'
  }
]

export const LANGGRAPH_CODE_SECTIONS: CodeSection[] = [
  {
    id: 'state',
    title: '1. Typed State + Pure Reducers (Stops State Bloat & Key Collisions)',
    configNote: 'operator.add / custom pure dedupe reducer',
    code: `from typing import Annotated, Optional, TypedDict
import hashlib, operator
from pydantic import BaseModel, Field
from langgraph.graph import StateGraph, START, END
from langgraph.errors import GraphRecursionError

def unique_add(left: list[str], right: list[str]) -> list[str]:
    return list(dict.fromkeys([*left, *right]))  # pure & deterministic

class SQLState(TypedDict):
    question: str
    sql_query: str
    last_error: Optional[str]          # compacted, NOT giant raw dump!
    result_preview: Optional[str]
    attempts: int                      # soft domain counter (max 3)
    seen_hashes: Annotated[list[str], unique_add]  # oscillation guard
    status: str                        # "running" | "ok" | "escalated"`,
    whyItMatters: 'Notice we store ONLY a compacted `last_error` string and a `seen_hashes` list instead of appending megabytes of raw DB traces on every retry—eliminating State Bloat at the schema level.'
  },
  {
    id: 'nodes',
    title: '2. Generate, Execute (Read-Only) & Compact Error Nodes',
    configNote: 'Read-only DB role + canonical hash check',
    code: `def _hash_sql(q: str) -> str:
    norm = " ".join(q.strip().lower().split())
    return hashlib.sha256(norm.encode()).hexdigest()[:12]

def generate_sql(state: SQLState) -> dict:
    # Fast model on attempt 0; stronger model if retrying with error feedback
    prompt = state["question"]
    if state["last_error"]:
        prompt += f"\\nPrevious SQL failed: {state['last_error']}. Fix it."
    sql = call_sql_llm(prompt, tier="reasoning" if state["attempts"] else "fast")
    return {
        "sql_query": sql,
        "attempts": state["attempts"] + 1,
        "seen_hashes": [_hash_sql(sql)],
    }

def execute_sql(state: SQLState) -> dict:
    try:
        rows = run_readonly_postgres(state["sql_query"], timeout_s=3)
        return {"last_error": None, "result_preview": str(rows[:5]), "status": "ok"}
    except Exception as exc:
        # Compact to single diagnostic line — never dump 50KB tracebacks!
        short_err = str(exc).splitlines()[-1][:300]
        return {"last_error": short_err, "status": "error"}`,
    whyItMatters: 'Model tiering keeps attempt #1 cheap & fast; read-only DB credentials enforce least privilege; error compaction stops prompt overflow.'
  },
  {
    id: 'router',
    title: '3. Conditional Edge with Oscillation Guard & Soft Exit',
    configNote: 'Fail-closed compiled path_map',
    code: `MAX_ATTEMPTS = 3

def route_after_exec(state: SQLState) -> str:
    if state["last_error"] is None:
        return "format_answer"                    # Goal met -> exit cycle!

    # Oscillation guard: did we just repeat an already-failed SQL query?
    if len(state["seen_hashes"]) < state["attempts"]:
        return "escalate_human"                   # Deadlock broken early!

    # Soft domain cap (graceful fallback BEFORE recursion_limit fires)
    if state["attempts"] >= MAX_ATTEMPTS:
        return "escalate_human"

    return "generate_sql"                         # Valid backward loop edge!`,
    whyItMatters: 'Three ordered checks protect every cycle: (1) success exit, (2) immediate repeat/oscillation break, and (3) soft `MAX_ATTEMPTS=3` fallback BEFORE the hard `recursion_limit` throws an exception.'
  },
  {
    id: 'compile',
    title: '4. Compile Inner Cycle + Embed Inside Outer Hybrid DAG',
    configNote: 'recursion_limit = non_loop + (max_attempts × cycle_nodes) + buffer',
    code: `inner = StateGraph(SQLState)
inner.add_node("generate_sql", generate_sql)
inner.add_node("execute_sql", execute_sql)
inner.add_node("format_answer", format_answer)
inner.add_node("escalate_human", escalate_human)

inner.add_edge(START, "generate_sql")
inner.add_edge("generate_sql", "execute_sql")
inner.add_conditional_edges(
    "execute_sql",
    route_after_exec,
    {  # Explicit allow-list: unknown labels fail closed!
        "format_answer": "format_answer",
        "generate_sql": "generate_sql",
        "escalate_human": "escalate_human",
    },
)
inner.add_edge("format_answer", END)
inner.add_edge("escalate_human", END)
sql_repair_subgraph = inner.compile(checkpointer=pg_checkpointer)

# Safe invocation with hard recursion_limit circuit breaker:
try:
    out = sql_repair_subgraph.invoke(
        {"question": "Top 5 Q4 SKUs", "attempts": 0, "seen_hashes": [], "status": "running"},
        config={"recursion_limit": 12, "configurable": {"thread_id": "tenant-a:t-101"}},
    )
except GraphRecursionError:
    out = {"status": "step_limit_reached", "escalation": True}`,
    whyItMatters: 'Budget math: 3 attempts × 2 nodes (`generate`, `execute`) + 1 final node = 7 supersteps; setting `recursion_limit=12` gives clean headroom while strictly preventing runaway loops.'
  }
]

export const CONFIG_PARAMETERS: ConfigParam[] = [
  {
    parameter: 'recursion_limit',
    scope: 'LangGraph runtime `config`',
    recommended: '`non_loop + (max_attempts × cycle_nodes) + 3` (e.g., 12)',
    tooLowRisk: 'Kills healthy retry #2 prematurely with `GraphRecursionError`.',
    tooHighRisk: 'Allows misrouted cyclic loops to burn 25–100+ LLM calls before halting.'
  },
  {
    parameter: 'MAX_ATTEMPTS',
    scope: 'Domain state conditional edge',
    recommended: '2–3 for API/SQL fixes; 3–4 for code pytest repair',
    tooLowRisk: 'Fails to recover from easy syntax/typo glitches.',
    tooHighRisk: 'Diminishing returns, high p99 latency, and rising oscillation chance.'
  },
  {
    parameter: 'seen_hashes',
    scope: 'Graph state reducer',
    recommended: 'SHA-256 of normalized query/diff/action',
    tooLowRisk: 'Disabled → wastes budget repeating identical failing calls.',
    tooHighRisk: 'Over-aggressive normalization blocks valid tiny parameter tweaks.'
  },
  {
    parameter: 'checkpointer',
    scope: '`.compile(checkpointer=...)`',
    recommended: 'PostgreSQL / SQLite in prod; MemorySaver only for unit tests',
    tooLowRisk: 'RAM-only loses all progress on pod restart or HITL pause.',
    tooHighRisk: 'Storing raw MB blobs in every snapshot balloons DB storage.'
  },
  {
    parameter: 'thread_id',
    scope: '`config["configurable"]`',
    recommended: 'Tenant-scoped UUID (`tenant_id:session_id`)',
    tooLowRisk: 'Missing/shared ID mixes unrelated user histories (security leak!).',
    tooHighRisk: 'New random ID every retry defeats resume & checkpoint recovery.'
  }
]

export const DAG_CYCLIC_QUIZ: QuizItem[] = [
  {
    id: 'dq1',
    question: 'Which workflow should stay a strict DAG instead of becoming a Cyclic Graph?',
    options: [
      'A coding agent editing files and running pytest until failures clear',
      'Fetch User Profile → Embed Query → Search Postgres → Format Cited JSON',
      'An autonomous Text-to-SQL generator fixing syntax errors from Postgres tracebacks',
      'A multi-hop web research loop verifying conflicting citations'
    ],
    correctIndex: 1,
    explanation: 'Deterministic pipelines with fixed steps gain zero benefit from backward loops—cycles only add unnecessary latency, token spend, and failure modes.'
  },
  {
    id: 'dq2',
    question: 'A cyclic subgraph has `MAX_ATTEMPTS = 3`, 2 nodes per cycle (`generate`, `execute`), plus 1 exit node (`format`). Why set BOTH `MAX_ATTEMPTS = 3` AND `recursion_limit = 12`?',
    options: [
      'LangGraph ignores `MAX_ATTEMPTS` unless `recursion_limit` is 100',
      '`MAX_ATTEMPTS` triggers a graceful `escalate_human` fallback at 7 steps; `recursion_limit = 12` acts as an outer circuit breaker if routing breaks',
      'To force the graph to run all 12 steps every time',
      'Because `recursion_limit` controls GPU VRAM usage'
    ],
    correctIndex: 1,
    explanation: 'Defense-in-depth: soft domain exit gives clean UX & evidence packets; hard `recursion_limit` catches programming/routing bugs before runaway bills occur.'
  },
  {
    id: 'dq3',
    question: 'Your coding agent retries 5 times and alternates between Patch A (breaks test 2) and Patch B (breaks test 1) forever until hitting `recursion_limit`. What failure mode is this and what stops it *immediately*?',
    options: [
      'State Bloat — raise temperature to 1.5',
      'Oscillation — track canonical hashes of prior attempts in state and break out as soon as a hash repeats',
      'DAG deadlock — remove conditional edges',
      'Reducer collision — delete checkpoints'
    ],
    correctIndex: 1,
    explanation: 'Oscillation repeats previously failed states without forward progress; hash-based detection halts waste immediately on the first repeated attempt.'
  },
  {
    id: 'dq4',
    question: 'Why do production architectures typically prefer a Hybrid (Outer DAG + Inner Bounded Cyclic Sub-Graphs) over one giant all-cyclic graph?',
    options: [
      'Pure DAGs cannot run Python code',
      'It preserves predictable macro SLAs, isolates messy retry logs inside sub-graphs (preventing State Bloat), and limits cycles strictly to uncertain steps',
      'Sub-graphs bypass authentication checks',
      'Hybrid graphs never need Pydantic schemas'
    ],
    correctIndex: 1,
    explanation: 'Hybrid architecture combines deterministic outer predictability and low cost with targeted, capped autonomous recovery.'
  },
  {
    id: 'dq5',
    question: 'What happens to a conditional edge in LangGraph if the upstream node swallows a DB exception and returns prose `"Sorry, query failed"` without setting `last_error`?',
    options: [
      'LangGraph automatically parses English apologies and retries',
      'The router misreads the run as success and exits straight to `END` with hallucinated/broken output',
      'The DAG validator rejects the query at compile time',
      'PostgreSQL rolls back the LLM tokens'
    ],
    correctIndex: 1,
    explanation: 'Always route conditional edges on explicit typed Pydantic fields (`ok: bool`, `error_code`, `last_error`), never free-form text.'
  }
]

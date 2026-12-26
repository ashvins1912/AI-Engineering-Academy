export type OrchestrationPatternId = 'sequential' | 'hierarchical' | 'reflection' | 'swarm'

export type ModelTier = 'fast' | 'balanced' | 'reasoning'

export interface ModelSpec {
  id: ModelTier
  label: string
  shortLabel: string
  latencyMs: number
  costPer1kInput: number
  costPer1kOutput: number
  color: string
  bestFor: string
}

export const MODEL_TIERS: Record<ModelTier, ModelSpec> = {
  fast: {
    id: 'fast',
    label: 'Fast Router (Mini / Flash)',
    shortLabel: 'Fast',
    latencyMs: 550,
    costPer1kInput: 0.00015,
    costPer1kOutput: 0.0006,
    color: '#34D399',
    bestFor: 'Routing, extraction, JSON formatting, lookups'
  },
  balanced: {
    id: 'balanced',
    label: 'Balanced Specialist (Standard)',
    shortLabel: 'Balanced',
    latencyMs: 1450,
    costPer1kInput: 0.003,
    costPer1kOutput: 0.012,
    color: '#38BDF8',
    bestFor: 'Vision inspection, code synthesis, structured analysis'
  },
  reasoning: {
    id: 'reasoning',
    label: 'Deep Reasoning (Heavy / Frontier)',
    shortLabel: 'Reasoning',
    latencyMs: 3200,
    costPer1kInput: 0.015,
    costPer1kOutput: 0.06,
    color: '#818CF8',
    bestFor: 'Complex trade-offs, final policy synthesis, debate'
  }
}

export interface BuildingBlockInfo {
  id: 'agents' | 'tools' | 'memory' | 'orchestration'
  number: string
  title: string
  nickname: string
  summary: string
  analogy: string
  details: string[]
  exampleSnippet: string
  color: string
}

export const BUILDING_BLOCKS: BuildingBlockInfo[] = [
  {
    id: 'agents',
    number: '01',
    title: 'Specialized Agents',
    nickname: 'The Workers',
    summary:
      'Individual LLM instances configured with tight personas, explicit system prompts, and clear role boundaries.',
    analogy: 'Like hiring a dedicated detective, accountant, and legal reviewer instead of one overworked intern.',
    details: [
      'Each agent holds only the instructions relevant to its role — avoiding conflicting tones (e.g., strict auditor vs. creative writer).',
      'Smaller, focused prompts lower token bloat and improve instruction adherence.',
      'Agents can run on different model tiers: cheap fast models for extraction, reasoning models for final judgment.'
    ],
    exampleSnippet: `{
  "role": "Fraud Risk Agent",
  "model": "fast-router",
  "instructions": "Only assess refund abuse risk from account history. Never issue refunds directly.",
  "allowed_tools": ["query_refund_history", "flag_risk_score"]
}`,
    color: '#38BDF8'
  },
  {
    id: 'tools',
    number: '02',
    title: 'Tools',
    nickname: 'The Hands',
    summary:
      'Deterministic functions agents execute in the real world: SQL queries, Python math, API calls, vision checks, or web search.',
    analogy: 'Least-privilege badges: the analyst can read the ledger, but cannot push the refund button.',
    details: [
      'Offloads arithmetic, lookups, and validation from probabilistic LLM text to deterministic code.',
      'Scoped per agent so a Vision Agent never gets write access to the payment database.',
      'Every tool returns structured JSON with explicit error states and timeouts.'
    ],
    exampleSnippet: `tools_by_agent = {
  "order_lookup": [sql_read_order, carrier_track_api],
  "damage_vision": [check_exif_metadata, match_serial_log],
  "fraud_risk": [get_30d_refund_count, check_chargeback_flags],
  "resolution": [create_escalation_ticket, draft_reply]
}`,
    color: '#34D399'
  },
  {
    id: 'memory',
    number: '03',
    title: 'Shared Memory & State',
    nickname: 'The Whiteboard',
    summary:
      'A central typed record where agents read completed facts and post structured findings so downstream agents stay grounded.',
    analogy: 'A hospital whiteboard where triage, labs, and pharmacy read and update the same patient chart.',
    details: [
      'Prevents agents from passing messy free-text paragraphs to each other (telephone-game drift).',
      'Enables parallel workers to write to isolated keys without overwriting each other.',
      'Checkpointing shared state makes workflows resumable, auditable, and easy to replay during incidents.'
    ],
    exampleSnippet: `{
  "ticket_id": "TKT-8841",
  "order": { "valid": true, "amount_usd": 450, "item": "Glass Monitor" },
  "vision": { "authentic": true, "serial_match": true },
  "fraud": { "prior_refunds_30d": 2, "risk_flag": true },
  "decision": "ESCALATE_HUMAN_SPECIALIST"
}`,
    color: '#F59E0B'
  },
  {
    id: 'orchestration',
    number: '04',
    title: 'Orchestration Pattern',
    nickname: 'The Management Style',
    summary:
      'The control-flow graph deciding who runs next, what runs in parallel, when to loop back for critique, and when to stop.',
    analogy: 'Assembly line vs. project manager vs. editor-and-writer loop.',
    details: [
      'Sequential (Assembly Line): A → B → C when each step strictly depends on the previous output.',
      'Hierarchical (Manager-Worker): A Supervisor decomposes the task, fans out parallel workers, and synthesizes results.',
      'Reflection / Critique Loop: Worker produces a draft, Critic grades against strict rules, capped by max_iterations.'
    ],
    exampleSnippet: `graph.add_edge(START, "triage_manager")
graph.add_edge("triage_manager", ["order_agent", "vision_agent", "fraud_agent"])
graph.add_edge(["order_agent", "vision_agent", "fraud_agent"], "synthesizer")
graph.add_conditional_edges("synthesizer", check_guardrail, {
  "auto_approve": "issue_refund",
  "flagged": "escalate_human"
})`,
    color: '#818CF8'
  }
]

export interface TopologyNode {
  id: string
  label: string
  sublabel: string
  x: number
  y: number
  roleColor: string
  tier: ModelTier
}

export interface TopologyEdge {
  from: string
  to: string
  label?: string
  curved?: number
  dashed?: boolean
}

export interface TopologyStep {
  title: string
  narration: string
  activeNodes: string[]
  activeEdges: Array<[string, string]>
  stateSnapshot: string
  latencyDeltaMs: number
  costDeltaUsd: number
}

export interface TopologyPattern {
  id: OrchestrationPatternId
  name: string
  tagline: string
  whenToUse: string
  tradeoff: string
  parallelism: string
  typicalLatency: string
  tokenCost: string
  failureRisk: string
  realWorldExample: string
  nodes: TopologyNode[]
  edges: TopologyEdge[]
  steps: TopologyStep[]
}

export const TOPOLOGY_PATTERNS: TopologyPattern[] = [
  {
    id: 'sequential',
    name: 'Sequential (Assembly Line)',
    tagline: 'Agent A finishes, hands clean state to Agent B, who hands off to Agent C.',
    whenToUse: 'Strict step dependencies where stage 2 cannot begin until stage 1 completes.',
    tradeoff: 'Easy to debug and predict, but latency adds up linearly and early errors propagate.',
    parallelism: 'None (1 at a time)',
    typicalLatency: 'High (sum of steps)',
    tokenCost: 'Low–Medium',
    failureRisk: 'Cascading errors',
    realWorldExample: 'SEC Filings Agent → Python Quant Agent → Memo Analyst Agent',
    nodes: [
      { id: 'in', label: 'Request', sublabel: 'Input Ticket', x: 80, y: 150, roleColor: '#94A3B8', tier: 'fast' },
      { id: 'a', label: 'Planner', sublabel: 'Write Specs', x: 245, y: 150, roleColor: '#38BDF8', tier: 'balanced' },
      { id: 'b', label: 'Coder', sublabel: 'Write Code', x: 420, y: 150, roleColor: '#818CF8', tier: 'balanced' },
      { id: 'c', label: 'Tester', sublabel: 'Run Pytest', x: 595, y: 150, roleColor: '#34D399', tier: 'fast' },
      { id: 'out', label: 'Output', sublabel: 'Verified PR', x: 750, y: 150, roleColor: '#F59E0B', tier: 'fast' }
    ],
    edges: [
      { from: 'in', to: 'a', label: 'goal' },
      { from: 'a', to: 'b', label: 'spec.json' },
      { from: 'b', to: 'c', label: 'patch.diff' },
      { from: 'c', to: 'out', label: 'pass' }
    ],
    steps: [
      {
        title: 'Task enters the assembly line',
        narration: 'The user request enters Planner with a clean, isolated prompt — no code execution tools yet.',
        activeNodes: ['in', 'a'],
        activeEdges: [['in', 'a']],
        stateSnapshot: '{ "goal": "Add rate limiter", "stage": "planning" }',
        latencyDeltaMs: 1200,
        costDeltaUsd: 0.004
      },
      {
        title: 'Planner hands off structured specs',
        narration: 'Planner writes exact acceptance criteria and schema contracts into shared state, then hands off to Coder.',
        activeNodes: ['a', 'b'],
        activeEdges: [['a', 'b']],
        stateSnapshot: '{ "spec": ["100 req/min", "HTTP 429"], "stage": "coding" }',
        latencyDeltaMs: 1850,
        costDeltaUsd: 0.009
      },
      {
        title: 'Coder passes patch to Tester',
        narration: 'Coder emits a minimal diff; Tester receives only the diff and test harness (clean context).',
        activeNodes: ['b', 'c'],
        activeEdges: [['b', 'c']],
        stateSnapshot: '{ "patch_lines": 42, "tests_run": 8, "stage": "testing" }',
        latencyDeltaMs: 900,
        costDeltaUsd: 0.003
      },
      {
        title: 'Deterministic tests unlock delivery',
        narration: 'All unit tests pass! Verified output ships downstream with zero hallucinated claims.',
        activeNodes: ['c', 'out'],
        activeEdges: [['c', 'out']],
        stateSnapshot: '{ "tests_passed": "8/8", "status": "READY_FOR_REVIEW" }',
        latencyDeltaMs: 300,
        costDeltaUsd: 0.001
      }
    ]
  },
  {
    id: 'hierarchical',
    name: 'Hierarchical (Manager-Worker)',
    tagline: 'A Supervisor decomposes a request, fans out parallel specialists, and applies policy gates.',
    whenToUse: 'Complex investigations spanning independent databases, APIs, or media modalities.',
    tradeoff: 'Fastest wall-clock latency via parallelism; requires careful synthesis & conflict rules.',
    parallelism: 'High (fan-out workers)',
    typicalLatency: 'Low (slowest branch)',
    tokenCost: 'Medium',
    failureRisk: 'Manager bottleneck',
    realWorldExample: 'Refund Triage → [Order DB ∥ Damage Vision ∥ Fraud Risk] → Guardrail Decision',
    nodes: [
      { id: 'mgr', label: 'Triage Manager', sublabel: 'Decompose & Policy', x: 145, y: 150, roleColor: '#818CF8', tier: 'reasoning' },
      { id: 'w1', label: 'Order Lookup', sublabel: 'SQL + Carrier API', x: 405, y: 58, roleColor: '#38BDF8', tier: 'fast' },
      { id: 'w2', label: 'Damage Vision', sublabel: 'EXIF + Serial Check', x: 405, y: 150, roleColor: '#34D399', tier: 'balanced' },
      { id: 'w3', label: 'Fraud Risk', sublabel: '30d Refund History', x: 405, y: 242, roleColor: '#F59E0B', tier: 'fast' },
      { id: 'syn', label: 'Resolution', sublabel: 'Guardrail Action', x: 690, y: 150, roleColor: '#F43F5E', tier: 'reasoning' }
    ],
    edges: [
      { from: 'mgr', to: 'w1', label: 'order_id', curved: -26 },
      { from: 'mgr', to: 'w2', label: 'photo' },
      { from: 'mgr', to: 'w3', label: 'user_id', curved: 26 },
      { from: 'w1', to: 'syn', label: 'valid', curved: -26 },
      { from: 'w2', to: 'syn', label: 'authentic' },
      { from: 'w3', to: 'syn', label: 'flag!', curved: 26 }
    ],
    steps: [
      {
        title: 'Manager decomposes the ticket',
        narration: 'Triage Manager detects $450 high-value order + chargeback threat and creates 3 independent subtasks.',
        activeNodes: ['mgr'],
        activeEdges: [],
        stateSnapshot: '{ "order_id": "#8841", "amount": 450, "subtasks": 3 }',
        latencyDeltaMs: 700,
        costDeltaUsd: 0.005
      },
      {
        title: 'Parallel fan-out to 3 isolated specialists',
        narration: 'Order Lookup, Damage Vision, and Fraud Risk execute simultaneously with strictly scoped read-only tools.',
        activeNodes: ['w1', 'w2', 'w3'],
        activeEdges: [['mgr', 'w1'], ['mgr', 'w2'], ['mgr', 'w3']],
        stateSnapshot: '{ "running": ["order_db", "vision_exif", "fraud_history"], "parallel": true }',
        latencyDeltaMs: 1450,
        costDeltaUsd: 0.009
      },
      {
        title: 'Workers post findings to Shared State',
        narration: 'Order is valid, photo is authentic — BUT Fraud Agent flags 2 prior refunds in the last 30 days.',
        activeNodes: ['w1', 'w2', 'w3', 'syn'],
        activeEdges: [['w1', 'syn'], ['w2', 'syn'], ['w3', 'syn']],
        stateSnapshot: '{ "order_valid": true, "photo_ok": true, "fraud_flag": true, "prior_refunds": 2 }',
        latencyDeltaMs: 1100,
        costDeltaUsd: 0.011
      },
      {
        title: 'Deterministic guardrail blocks auto-refund',
        narration: 'Rule: amount > $300 AND fraud_flag → route evidence packet + drafted reply to a human specialist.',
        activeNodes: ['syn'],
        activeEdges: [],
        stateSnapshot: '{ "action": "ESCALATE_HUMAN", "auto_refund": false, "human_time_saved_min": 15 }',
        latencyDeltaMs: 250,
        costDeltaUsd: 0.002
      }
    ]
  },
  {
    id: 'reflection',
    name: 'Reflection / Critique Loop',
    tagline: 'A Worker produces a draft; a strict Critic grades it and sends it back until it passes or hits cap.',
    whenToUse: 'High-stakes outputs where quality, security, or compliance must be verified before release.',
    tradeoff: 'Dramatically raises reliability, but risks infinite loops without a hard max_iterations cap.',
    parallelism: 'Iterative (bounded loop)',
    typicalLatency: 'Variable (1–3 passes)',
    tokenCost: 'Medium–High',
    failureRisk: 'Infinite deadlock',
    realWorldExample: 'Coder ↔ Security Auditor Loop (max_iterations = 3)',
    nodes: [
      { id: 'in', label: 'Task', sublabel: 'Policy & Rubric', x: 100, y: 150, roleColor: '#94A3B8', tier: 'fast' },
      { id: 'gen', label: 'Worker Agent', sublabel: 'Draft / Code', x: 300, y: 150, roleColor: '#38BDF8', tier: 'balanced' },
      { id: 'crit', label: 'Critic Agent', sublabel: 'Strict Rubric Gate', x: 525, y: 150, roleColor: '#F59E0B', tier: 'reasoning' },
      { id: 'out', label: 'Approved', sublabel: 'Score >= 90%', x: 725, y: 150, roleColor: '#34D399', tier: 'fast' }
    ],
    edges: [
      { from: 'in', to: 'gen', label: 'brief' },
      { from: 'gen', to: 'crit', label: 'draft vN', curved: -28 },
      { from: 'crit', to: 'gen', label: 'revise (i<3)', curved: 48, dashed: true },
      { from: 'crit', to: 'out', label: 'pass' }
    ],
    steps: [
      {
        title: 'Iteration 1: Worker creates initial draft',
        narration: 'Worker writes SQL helper quickly without focusing on strict security checks.',
        activeNodes: ['in', 'gen'],
        activeEdges: [['in', 'gen']],
        stateSnapshot: '{ "iteration": 1, "max_iterations": 3, "draft": "f\\"SELECT * WHERE id={id}\\"" }',
        latencyDeltaMs: 1300,
        costDeltaUsd: 0.006
      },
      {
        title: 'Critic rejects draft on rubric violation',
        narration: 'Critic catches SQL injection risk and scores 52/100. Since iteration 1 < 3, it loops back with exact feedback.',
        activeNodes: ['gen', 'crit'],
        activeEdges: [['gen', 'crit']],
        stateSnapshot: '{ "score": 52, "verdict": "FAIL", "issue": "Unparameterized SQL query" }',
        latencyDeltaMs: 1650,
        costDeltaUsd: 0.011
      },
      {
        title: 'Iteration 2: Worker repairs with feedback',
        narration: 'Worker receives ONLY the targeted critique and fixes the query using bound parameters ($1).',
        activeNodes: ['crit', 'gen'],
        activeEdges: [['crit', 'gen']],
        stateSnapshot: '{ "iteration": 2, "draft": "db.query(\\"SELECT * WHERE id=$1\\", [id])" }',
        latencyDeltaMs: 1200,
        costDeltaUsd: 0.006
      },
      {
        title: 'Critic approves and exits bounded loop',
        narration: 'Rubric score hits 96/100 — Critic exits the loop safely below max_iterations = 3.',
        activeNodes: ['crit', 'out'],
        activeEdges: [['crit', 'out']],
        stateSnapshot: '{ "iteration": 2, "score": 96, "verdict": "PASS", "loop_exit": "criteria_met" }',
        latencyDeltaMs: 1400,
        costDeltaUsd: 0.01
      }
    ]
  },
  {
    id: 'swarm',
    name: 'Swarm / Peer Handoff',
    tagline: 'Agents dynamically transfer ownership to the specialist best suited for the current state.',
    whenToUse: 'Open-ended conversational workflows (support triage, dynamic troubleshooting) where path is unknown.',
    tradeoff: 'Maximum flexibility, but harder to guarantee bounded hops without a hop-limit middleware.',
    parallelism: 'Dynamic hops',
    typicalLatency: 'Medium (hop-based)',
    tokenCost: 'Variable',
    failureRisk: 'Ping-pong routing',
    realWorldExample: 'Frontline Support → Billing Agent ↔ Technical Agent → Escalation',
    nodes: [
      { id: 'front', label: 'Intake', sublabel: 'Detect Intent', x: 130, y: 150, roleColor: '#38BDF8', tier: 'fast' },
      { id: 'bill', label: 'Billing', sublabel: 'Invoices & Refunds', x: 380, y: 62, roleColor: '#F59E0B', tier: 'fast' },
      { id: 'tech', label: 'Tech Support', sublabel: 'Logs & Diagnostics', x: 380, y: 238, roleColor: '#818CF8', tier: 'balanced' },
      { id: 'human', label: 'Human Desk', sublabel: 'Escalation Safety', x: 660, y: 150, roleColor: '#34D399', tier: 'fast' }
    ],
    edges: [
      { from: 'front', to: 'bill', label: 'billing', curved: -16 },
      { from: 'front', to: 'tech', label: 'bug', curved: 16 },
      { from: 'bill', to: 'tech', label: 'handoff', curved: -32, dashed: true },
      { from: 'tech', to: 'bill', label: 'credit', curved: 32, dashed: true },
      { from: 'bill', to: 'human', label: 'escalate', curved: -16 },
      { from: 'tech', to: 'human', label: 'hop>=4', curved: 16 }
    ],
    steps: [
      {
        title: 'Intake routes directly to Billing',
        narration: 'User mentions an unexpected charge after an API error. Intake hands control (not just text) to Billing.',
        activeNodes: ['front', 'bill'],
        activeEdges: [['front', 'bill']],
        stateSnapshot: '{ "owner": "billing_agent", "hops": 1, "max_hops": 4 }',
        latencyDeltaMs: 600,
        costDeltaUsd: 0.002
      },
      {
        title: 'Billing hands off to Tech Support',
        narration: 'Billing sees duplicate retries in invoice #902 and dynamically hands off to Tech Support to verify API bugs.',
        activeNodes: ['bill', 'tech'],
        activeEdges: [['bill', 'tech']],
        stateSnapshot: '{ "owner": "tech_agent", "hops": 2, "note": "Check retry storm" }',
        latencyDeltaMs: 1400,
        costDeltaUsd: 0.006
      },
      {
        title: 'Tech confirms bug & hands back credit request',
        narration: 'Tech finds a 502 retry storm on our gateway and hands back a verified credit memo to Billing.',
        activeNodes: ['tech', 'bill'],
        activeEdges: [['tech', 'bill']],
        stateSnapshot: '{ "owner": "billing_agent", "hops": 3, "verified_credit_usd": 42 }',
        latencyDeltaMs: 1200,
        costDeltaUsd: 0.005
      },
      {
        title: 'Policy handoff resolves with audit trail',
        narration: 'Billing attaches both logs and sends final sign-off summary to Human Desk before hop cap (4) is hit.',
        activeNodes: ['bill', 'human'],
        activeEdges: [['bill', 'human']],
        stateSnapshot: '{ "owner": "human_desk", "hops": 4, "status": "RESOLVED_WITH_AUDIT" }',
        latencyDeltaMs: 400,
        costDeltaUsd: 0.001
      }
    ]
  }
]

export interface RefundPreset {
  id: string
  label: string
  badge: string
  orderValue: number
  guardrailThreshold: number
  priorRefunds30d: number
  photoAuthentic: boolean
  chargebackThreat: boolean
  deliveryStatus: 'delivered_2h' | 'in_transit' | 'delivered_28d'
  ticketText: string
}

export const REFUND_PRESETS: RefundPreset[] = [
  {
    id: 'order-8841',
    label: 'Order #8841 (Flagged)',
    badge: 'Case Study',
    orderValue: 450,
    guardrailThreshold: 300,
    priorRefunds30d: 2,
    photoAuthentic: true,
    chargebackThreat: true,
    deliveryStatus: 'delivered_2h',
    ticketText:
      'My order #8841 arrived completely shattered! I need a $450 refund immediately, or I am disputing this with my bank.'
  },
  {
    id: 'loyal-auto',
    label: 'Loyal Buyer (Clean)',
    badge: 'Auto-Approve',
    orderValue: 180,
    guardrailThreshold: 300,
    priorRefunds30d: 0,
    photoAuthentic: true,
    chargebackThreat: false,
    deliveryStatus: 'delivered_2h',
    ticketText:
      'Hi team, the ceramic mug set arrived cracked in two pieces. Photo attached — could you send a refund or replacement?'
  },
  {
    id: 'scam-photo',
    label: 'Stock Photo Scam',
    badge: 'Fraud Block',
    orderValue: 690,
    guardrailThreshold: 300,
    priorRefunds30d: 3,
    photoAuthentic: false,
    chargebackThreat: true,
    deliveryStatus: 'delivered_2h',
    ticketText:
      'BROKEN laptop!! Refund $690 RIGHT NOW or I file a chargeback today! Do not waste my time!'
  },
  {
    id: 'in-transit',
    label: 'Still In Transit',
    badge: 'Policy Hold',
    orderValue: 320,
    guardrailThreshold: 300,
    priorRefunds30d: 0,
    photoAuthentic: true,
    chargebackThreat: false,
    deliveryStatus: 'in_transit',
    ticketText:
      'My order #8841 says delayed and I think the box might be damaged. Please refund $320 now.'
  }
]

export interface DomainUseCase {
  id: 'swe' | 'finance' | 'health' | 'supply'
  domain: string
  tagline: string
  problemSolved: string
  color: string
  defaultPattern: OrchestrationPatternId
  agents: Array<{
    id: string
    name: string
    role: string
    tool: string
    tier: ModelTier
    critical: boolean
    missingFailure: string
  }>
  samplePrompt: string
}

export const DOMAIN_USE_CASES: DomainUseCase[] = [
  {
    id: 'swe',
    domain: 'Software Engineering',
    tagline: 'Planner → Coder → Tester → Debugger',
    problemSolved:
      'Prevents broken code from shipping by forcing iterative test-and-fix loops before human review.',
    color: '#38BDF8',
    defaultPattern: 'reflection',
    samplePrompt: 'Fix the race condition in the checkout webhook handler and add regression tests.',
    agents: [
      { id: 'planner', name: 'Planner', role: 'Writes specs & acceptance tests', tool: 'repo_read', tier: 'reasoning', critical: false, missingFailure: 'Coder drifts from requirements and over-engineers unrelated files.' },
      { id: 'coder', name: 'Coder', role: 'Implements minimal patch diff', tool: 'file_edit', tier: 'balanced', critical: true, missingFailure: 'No code patch can be produced for the ticket.' },
      { id: 'tester', name: 'Tester', role: 'Runs deterministic unit test suite', tool: 'pytest_runner', tier: 'fast', critical: true, missingFailure: 'Broken code ships straight to PR review without failing tests caught.' },
      { id: 'debugger', name: 'Debugger', role: 'Reads stack trace & patches failures', tool: 'trace_inspector', tier: 'balanced', critical: false, missingFailure: 'First test failure immediately aborts instead of self-healing.' }
    ]
  },
  {
    id: 'finance',
    domain: 'Financial Research',
    tagline: 'Data Agent → Quant Agent → Analyst Agent',
    problemSolved:
      'Eliminates LLM math hallucinations by offloading calculations to deterministic Python tools.',
    color: '#34D399',
    defaultPattern: 'sequential',
    samplePrompt: 'Compare FY25 operating margin and debt-to-equity ratio from Q4 10-K filings.',
    agents: [
      { id: 'data', name: 'Data Agent', role: 'Pulls audited SEC 10-K line items', tool: 'sec_edgar_api', tier: 'fast', critical: true, missingFailure: 'Downstream analysis invents stale or recalled revenue figures.' },
      { id: 'quant', name: 'Quant Agent', role: 'Runs exact ratio math in Python', tool: 'python_sandbox', tier: 'fast', critical: true, missingFailure: 'LLM guesses decimal math in prose and hallucinates margin percentages.' },
      { id: 'analyst', name: 'Analyst Agent', role: 'Writes executive investment memo', tool: 'memo_formatter', tier: 'reasoning', critical: false, missingFailure: 'Raw JSON numbers are emitted with zero narrative takeaways.' }
    ]
  },
  {
    id: 'health',
    domain: 'Healthcare Triage',
    tagline: 'Intake → History/Allergies → Guideline Agent',
    problemSolved:
      'Ensures critical drug interactions or urgent red-flag symptoms are never buried in long patient notes.',
    color: '#F43F5E',
    defaultPattern: 'hierarchical',
    samplePrompt: 'Patient reports chest tightness and dizziness; currently on warfarin and lisinopril.',
    agents: [
      { id: 'intake', name: 'Intake Agent', role: 'Extracts structured symptoms & onset', tool: 'symptom_parser', tier: 'fast', critical: true, missingFailure: 'Urgent symptom onset window is dropped from triage summary.' },
      { id: 'history', name: 'History Agent', role: 'Checks allergies, meds & interactions', tool: 'ehr_rx_lookup', tier: 'balanced', critical: true, missingFailure: 'Critical drug interaction (e.g., penicillin/warfarin) is missed!' },
      { id: 'guideline', name: 'Guideline Agent', role: 'Flags red-flag clinical protocols', tool: 'protocol_rules', tier: 'reasoning', critical: true, missingFailure: 'High-risk chest pain fails to trigger immediate escalation protocol.' }
    ]
  },
  {
    id: 'supply',
    domain: 'Supply Chain Ops',
    tagline: 'Weather → Inventory → Logistics Agent',
    problemSolved:
      'Reacts to real-time disruptions across disconnected APIs faster than manual dispatchers.',
    color: '#F59E0B',
    defaultPattern: 'hierarchical',
    samplePrompt: 'Category 2 storm forecast along I-95 corridor affecting 14 cold-chain shipments.',
    agents: [
      { id: 'weather', name: 'Weather Agent', role: 'Tracks storm cones & road closures', tool: 'noaa_weather_api', tier: 'fast', critical: true, missingFailure: 'Trucks dispatch blindly straight into flooded highway corridors.' },
      { id: 'inventory', name: 'Inventory Agent', role: 'Checks backup warehouse stock', tool: 'wms_stock_sql', tier: 'fast', critical: true, missingFailure: 'Rerouted orders promise stock that is already depleted.' },
      { id: 'logistics', name: 'Logistics Agent', role: 'Re-optimizes carrier routes & ETAs', tool: 'route_optimizer', tier: 'balanced', critical: true, missingFailure: 'No executable dispatch plan or updated customer ETA is generated.' }
    ]
  }
]

export interface CodeBlock {
  code: string
  note: string
}

export const LANGGRAPH_WALKTHROUGH: CodeBlock[] = [
  {
    code: `from typing import TypedDict, Optional
from pydantic import BaseModel, Field
from langgraph.graph import StateGraph, START, END`,
    note: 'Imports typed state, strict Pydantic schema validation (stops cascading hallucinations), and LangGraph graph primitives.'
  },
  {
    code: `class FraudFindings(BaseModel):
    prior_refunds_30d: int = Field(ge=0)
    risk_flag: bool
    reason: str

class RefundState(TypedDict):
    ticket_id: str
    order_value: float
    order_valid: Optional[bool]
    photo_authentic: Optional[bool]
    fraud: Optional[FraudFindings]
    decision: str`,
    note: 'Shared Memory & State (The Whiteboard). Every specialist reads inputs and writes only to its own typed key — preventing overwrite collisions.'
  },
  {
    code: `def fraud_risk_agent(state: RefundState):
    # Scoped read-only tool call (fast model tier)
    history = query_refund_history(state["ticket_id"])
    findings = FraudFindings(
        prior_refunds_30d=history["count_30d"],
        risk_flag=history["count_30d"] >= 2,
        reason=f"{history['count_30d']} refunds in 30d"
    )
    return {"fraud": findings}`,
    note: 'Isolated Specialist Agent: validates its output through Pydantic before writing to shared state. Bad formats fail loudly instead of poisoning downstream agents.'
  },
  {
    code: `def guardrail_router(state: RefundState) -> str:
    if state["order_value"] > 300 and state["fraud"].risk_flag:
        return "escalate_human"
    if not state["photo_authentic"]:
        return "request_proof"
    return "auto_approve"`,
    note: 'Guardrailed Action: deterministic business policy enforces safety in code — never leave a $300+ fraud threshold purely to LLM intuition.'
  },
  {
    code: `g = StateGraph(RefundState)
g.add_node("triage", triage_manager)
g.add_node("order", order_lookup_agent)
g.add_node("vision", damage_vision_agent)
g.add_node("fraud", fraud_risk_agent)
g.add_node("escalate_human", build_evidence_packet)
g.add_node("auto_approve", issue_refund)

# Parallel fan-out from Manager to 3 specialists
g.add_edge(START, "triage")
g.add_edge("triage", "order")
g.add_edge("triage", "vision")
g.add_edge("triage", "fraud")
g.add_edge(["order", "vision", "fraud"], "policy_gate")
g.add_conditional_edges("policy_gate", guardrail_router)
app = g.compile()`,
    note: 'Full Orchestration Graph: parallel branches run concurrently, synchronize at policy_gate, and execute bounded with explicit recursion_limit.'
  }
]

export const CREWAI_WALKTHROUGH: CodeBlock[] = [
  {
    code: `from crewai import Agent, Task, Crew, Process

order_agent = Agent(
    role="Order Lookup Specialist",
    goal="Verify delivery status, value, and fragile item flags",
    backstory="Read-only PostgreSQL & carrier API investigator.",
    tools=[sql_read_order, carrier_track_api],
    llm="gpt-4o-mini",  # Fast tier for structured lookup
    allow_delegation=False
)`,
    note: 'Defines a specialist worker with tight scope, read-only tools, cheap fast model tier, and allow_delegation=False to prevent runaway handoffs.'
  },
  {
    code: `vision_agent = Agent(
    role="Damage Forensics Analyst",
    goal="Verify image EXIF authenticity and box serial match",
    backstory="Expert in spotting stock photos and tampered claims.",
    tools=[check_exif_metadata, match_serial_log],
    llm="gpt-4o"
)

fraud_agent = Agent(
    role="Fraud Risk Auditor",
    goal="Flag repeated refund patterns across 30-90 day windows",
    backstory="Conservative risk analyst; never issues refunds directly.",
    tools=[query_refund_history],
    llm="gpt-4o-mini"
)`,
    note: 'Assigns distinct personas and model tiers: heavy multimodal vision only where images matter, fast cheap model for SQL pattern flags.'
  },
  {
    code: `crew = Crew(
    agents=[order_agent, vision_agent, fraud_agent],
    tasks=[order_task, vision_task, fraud_task, decision_task],
    process=Process.hierarchical,
    manager_llm="o3-mini",  # Reasoning model only for final synthesis
    max_rpm=30,
    max_iter=3,  # Hard cap prevents infinite critique loops
    verbose=True
)
result = crew.kickoff(inputs={"ticket_id": "TKT-8841"})`,
    note: 'Wires the team in hierarchical mode with a hard max_iter=3 safety cap and reserves the reasoning model strictly for manager synthesis.'
  }
]

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export const MULTI_AGENT_QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    question:
      'Why does asking a single LLM to act as both a creative marketing writer and a strict security auditor in one prompt often fail?',
    options: [
      'LLMs cannot read English prompts longer than 500 words.',
      'It creates conflicting behavioral instructions and context clutter inside the same attention window.',
      'A single LLM cannot generate JSON output.',
      'Security audits always require two GPUs.'
    ],
    correctIndex: 1,
    explanation:
      'Conflicting personas pull the model in opposite directions, and mixing creative drafting with strict auditing clutters context so constraints get overlooked.'
  },
  {
    id: 'q2',
    question:
      'In the Automated Refund & Fraud Investigation case study, why did Order #8841 ($450) get routed to a human instead of auto-refunded?',
    options: [
      'Because the glass monitor photo failed EXIF authenticity checks.',
      'Because the order had not been delivered yet.',
      'Because deterministic policy blocks auto-refunds over $300 when the Fraud Agent flags a risk (2 prior refunds in 30 days).',
      'Because the Order Lookup Agent crashed.'
    ],
    correctIndex: 2,
    explanation:
      'The order was valid and the photo was authentic, but the Fraud Agent flagged 2 prior refunds in 30 days. A hard safety rule routes >$300 + fraud flag to a human with the evidence packet.'
  },
  {
    id: 'q3',
    question:
      'What is the cleanest engineering fix for an infinite loop between a Coder agent and a Critic agent?',
    options: [
      'Increase the LLM temperature so it picks random words.',
      'Remove the Critic agent completely.',
      'Enforce a hard max_iterations cap (e.g., 3 retries) with an explicit escalation or partial-failure fallback.',
      'Switch both agents to a larger context window.'
    ],
    correctIndex: 2,
    explanation:
      'Without a hard iteration budget and exit fallback, two disagreeing agents will bounce messages forever and burn API credits.'
  },
  {
    id: 'q4',
    question:
      'How do you best prevent "cascading hallucinations" when Agent 1 hands off extracted numbers to Agent 2 and Agent 3?',
    options: [
      'Let Agent 1 write a longer narrative paragraph explaining its confidence.',
      'Validate every handoff payload against a strict JSON schema (e.g., Pydantic) and deterministic range checks before the next agent runs.',
      'Ask Agent 2 to politely double-check Agent 1 using vibes.',
      'Run all agents at temperature = 1.5.'
    ],
    correctIndex: 1,
    explanation:
      'Schema validation + deterministic sanity checks catch malformed types, missing decimals, or impossible numbers at the boundary before downstream agents amplify the error.'
  },
  {
    id: 'q5',
    question:
      'Which optimization slashes BOTH latency and API cost in a 5-agent workflow?',
    options: [
      'Use the largest reasoning model for every single step sequentially.',
      'Disable shared state so each agent re-reads the entire raw email history.',
      'Parallelize independent specialists and route simple extraction/lookup steps to fast, inexpensive models while saving heavy reasoning models for final synthesis.',
      'Retry every LLM call twice just in case.'
    ],
    correctIndex: 2,
    explanation:
      'Parallel fan-out cuts wall-clock time down to the slowest branch, and tiered model routing cuts token cost drastically without hurting decision quality.'
  },
  {
    id: 'q6',
    question:
      'In a Financial Research team (Data → Quant → Analyst), why should the Quant Agent execute ratio math in Python instead of mental LLM math?',
    options: [
      'Python formats Markdown tables faster.',
      'Offloading calculations to deterministic code eliminates arithmetic hallucinations.',
      'SEC filings are encrypted in Python bytecode.',
      'Analyst agents cannot read decimal numbers.'
    ],
    correctIndex: 1,
    explanation:
      'LLMs predict probable tokens rather than executing exact arithmetic. Giving the Quant Agent a deterministic Python tool guarantees accurate ratios.'
  }
]

// Situations and trade-offs that are not explicit in the imported content.
export const patternReasons: Record<string, string> = {
  vectorization:
    'A loop that performs only a tiny calculation per row can spend more time entering the interpreter than doing arithmetic. Batching reduces that overhead.',
  scaling:
    'When feature units differ, a distance function can rank customers by income alone even if age matters just as much.',
  cosine:
    'A longer document can score higher simply because its vector has a larger magnitude. Comparing direction can remove that effect when magnitude is irrelevant.',
  imputation:
    'Dropping incomplete rows can hide a whole group of customers. Recording which values are missing preserves information about the collection process.',
  'linear-margin':
    'A simple baseline helps you tell whether a more complicated model earns its extra cost. A price estimate, probability and class boundary answer different questions.',
  'tree-ensembles':
    'One decision tree can change sharply after a few training rows change. Combining trees can reduce this sensitivity or correct systematic mistakes.',
  'distance-cluster':
    'Nearby data can reveal useful structure even without a known formula. Check the units first because a change of scale can change the neighborhood.',
  'dim-reduction':
    'Many columns can repeat the same signal. A smaller representation can reveal structure, but a two-dimensional picture can also hide important distinctions.',
  mlp: 'Stacking only linear operations still yields a linear rule. Nonlinear activations let the network represent interactions such as two conditions that must occur together.',
  cnn: 'Learning an independent detector for every location would waste examples and parameters. Reusing a filter lets a feature learned in one corner help in another.',
  transformer:
    'The same word can refer to different things. Attention lets other tokens influence its representation without requiring adjacent positions.',
  transfer:
    'A small labeled dataset may not contain enough examples to learn useful features from scratch. Reusing features can reduce the amount of training needed.',
  'hybrid-rag':
    'Keyword matching misses paraphrases. Meaning-based search can confuse similar part numbers. Checking both reduces these different kinds of misses.',
  lora: 'Updating all parameters also requires training state for those parameters. Learning a small correction can bring a large model within a limited training budget.',
  'react-agent':
    'A model cannot infer a current order status reliably from its training data. A controlled lookup gives the next decision a verifiable observation.',
  'ragas-eval':
    'A wrong answer can come from missing evidence or from ignoring correct evidence. Scoring those separately identifies which part to repair.',
  quantization:
    'A model may exceed device memory before it processes a single request. Reducing weight storage can leave space for runtime state.',
  'model-router':
    'Repeated and difficult requests do not need the same compute budget. Routing can reduce spend if you measure quality on both routes.',
  'canary-shadow':
    'Offline fixtures rarely capture every traffic pattern. A staged comparison reveals failures before they affect the full audience.',
  drift:
    'Yesterday’s validation score describes yesterday’s population. Changes to the data or its relationship to the outcome can invalidate that estimate.',
}
export const interviewSituations: Record<string, string> = {
  intro:
    'A manager asks whether a fixed approval workflow needs an agent. Explain which decisions depend on observations that arrive during the task.',
  architecture:
    'You need to draw a support assistant. Show where the model, tool permissions, task state and final response meet.',
  'llms-reasoning':
    'A model gives a confident but incorrect calculation. Explain which steps you would delegate to a calculator and how you would check its output.',
  planning:
    'An order must be located before its refund can be calculated. Identify the dependency and the action to take if lookup fails.',
  memory:
    'A customer expects continuity between sessions. Separate information that should expire with the session from information approved for reuse.',
  tools:
    'A user asks for the current stock level. Explain why a live read is needed and how the agent should report a timeout.',
  rag: 'Answers must cite a policy that changes every week. Show how retrieval can supply current text and when to abstain.',
  'langchain-langgraph':
    'A process needs a review checkpoint and a retry path. Draw the state transitions before choosing a framework.',
  'multi-agent':
    'Two specialists must review a change. Define their separate responsibilities and how conflicting results will be resolved.',
  'observability-eval':
    'An answer got worse after a release. Explain how traces and a fixed evaluation set help distinguish retrieval failures from generation errors.',
  'safety-guardrails':
    'An email suggests changing a payment destination. Show where the system verifies the caller’s authority and obtains approval.',
  'applied-tools-mcp':
    'Two clients need access to the same ticket system. Define the tool schema, allowed operations and error responses once.',
  'production-rag':
    'A search index is stale after a permissions change. Walk through revocation, source checks and a safe fallback.',
  'production-memory':
    'An enterprise user requests deletion. Trace the stored data, derived summaries and caches that must be handled.',
  'applied-planning':
    'A dependency becomes unavailable halfway through execution. Decide which completed steps can safely be reused.',
  'applied-mas':
    'Two workers try to update the same task. Explain ownership, conflict detection and how to avoid duplicate effects.',
  'deployment-cost':
    'Requests are correct but too expensive. Break down cost by step and identify which change to test first.',
  'use-cases-future':
    'A customer wants full automation. Compare the impact of mistakes with the benefit of faster decisions.',
  'project-design':
    'You have five minutes to defend a project. Connect one customer constraint to a design decision, a test and a recovery plan.',
  'summary-interview':
    'A panel asks you to compare two approaches. Pick the same workload, quality target and cost limit for both.',
}
export const springSituations: Record<string, string> = {
  chatclient:
    'You need to swap model providers without rewriting controllers. Keep provider-specific settings behind a small service boundary.',
  'prompt-template':
    'Many requests reuse the same instructions but carry different order details. Keep the template versioned and the variable data separate.',
  'structured-outputs':
    'A downstream Java service expects a typed record. Check parsing and business constraints before accepting model output.',
  advisors:
    'Several chat endpoints need the same logging or retrieval step. Test the order of the shared steps with a single traced request.',
  'session-memory':
    'A follow-up question depends on an earlier turn. Scope history to the authorized conversation and test two users with similar prompts.',
  'embeddings-etl':
    'A search index must be rebuilt after source files change. Keep stable document IDs and track the embedding version.',
  'rag-qa-advisor':
    'A question needs company-specific evidence. Check the retrieved passages before blaming the model for a weak answer.',
  'tool-calling':
    'A response depends on live inventory or another business operation. Validate arguments and permissions at the service boundary.',
  'mcp-protocol':
    'Several applications need to discover the same operations. Publish narrow contracts and test what each caller is allowed to invoke.',
  'observability-eval':
    'A release changes quality or latency. Compare repeatable cases and inspect timings for each step without logging sensitive payloads.',
}
export const systemCases: Record<string, [string, string]> = {
  'phase-1-foundations': [
    'A model can treat an inconsistent unit or a duplicated record as a real signal. Validate each transformation before training.',
    'Combine two supplier files that use different date formats and price units. Reconcile the output against known totals.',
  ],
  'phase-2-classical-ml': [
    'A model can appear accurate by ignoring rare outcomes. Compare performance with a baseline and count the costly mistakes.',
    'Choose a classifier for a review queue with few positive examples and limited human capacity.',
  ],
  'phase-3-deep-learning': [
    'A training loop can run without learning. Inspect loss, gradients and parameter changes separately to find where learning stops.',
    'Start with a small fixed batch when a new neural network fails to improve.',
  ],
  'phase-4-genai-rag': [
    'A fluent explanation can cite a document that does not support its claim. Track evidence from retrieval to the final sentence.',
    'Build a policy assistant that must distinguish current guidance from a superseded version.',
  ],
  'phase-5-mlops': [
    'A locally correct model can miss deadlines under load. Serving needs capacity limits, monitoring and a recovery route.',
    'Expose a model through an API and test how it handles traffic bursts, slow dependencies and a failed release.',
  ],
  weights: [
    'Different systems use weights for different purposes. A hand-set priority and a learned parameter should not be interpreted in the same way.',
    'Compare a rule-based score with a neural prediction. Trace what changes after adjusting one input while keeping the parameters fixed.',
  ],
}
export const incidentRisks: Record<string, string> = {
  'flash-1m-ticket-drop':
    'Seat maps tolerate brief staleness, but two customers cannot own the same seat. Keep booking decisions consistent while shedding read traffic.',
  'db-primary-crash-checkout':
    'A database failure can leave a checkout outcome unknown. Repeating a charge without checking the first attempt may charge the customer twice.',
  'viral-fanout-herd':
    'A single popular post can create millions of writes. The distribution strategy determines whether other users can continue posting.',
  'poison-retry-loop':
    'A malformed message that never succeeds can occupy every worker. Isolating it lets healthy messages proceed while preserving failure evidence.',
  'upi-timeout-reconcile':
    'A missing reply leaves payment status uncertain. Reconciliation is necessary to distinguish a delayed confirmation from a failed payment.',
  'uber-gps-ingestion-flood':
    'A backlog of stale coordinates can make dispatch decisions worse even after throughput recovers. Measure freshness as well as volume.',
  'whatsapp-ws-crash':
    'Live sockets belong to specific workers. Recovery must locate the current connection and deliver pending messages without duplicating them.',
  'video-cdn-spike':
    'Video bandwidth can overwhelm the origin. Caching popular segments near viewers reduces repeated work and protects playback.',
  'distributed-rate-limit-ddos':
    'Independent counters on multiple servers can let aggregate traffic exceed a shared limit. Test the policy at the service boundary.',
  'llm-gpu-oom-crisis':
    'Generation uses more memory as sequences grow. A batch that fits at admission can still run out of memory during decoding.',
  'pg-pool-lock-storm':
    'Waiting transactions hold connections. Adding more connections can increase contention while the blocking operation remains unresolved.',
  'url-shortener-cache-penetration':
    'Repeated misses can send every lookup to storage. Protect legitimate new links when deciding how long to remember a miss.',
  'fde-rag-acl-leak':
    'An answer can expose a protected fact even if its citation is hidden. Enforce access before assembling evidence.',
  'fde-legacy-erp-sync':
    'A report can look complete even after records disappear in a schema change. Compare keys and totals at the same point in time.',
  'fde-airgap-vpc-cutover':
    'An undeclared external dependency can stop a disconnected installation. Verify deployment on a clean target with no preloaded cache.',
  'fde-webhook-replay-storm':
    'Repeated deliveries can create repeated business effects. Validate the sender and protect the operation from duplicates independently.',
}

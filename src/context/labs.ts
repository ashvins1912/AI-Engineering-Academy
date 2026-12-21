import origin from './bank/provenance.json'

// Explicit associations to the upstream implementations, separate from runnable Academy labs.
const labs: Record<string, [string, string]> = {
  AdaptivePath: [
    'engine:intelligence',
    'Compare a due review with an unfinished lesson. Explain why a deadline wins.',
  ],
  AdvancedRagLab: [
    'stage-12:advanced-retrieval',
    'Compare dense retrieval with a hybrid list on an exact product code.',
  ],
  AgentToolCallingLab: [
    'stage-6:agent-loop',
    'Try a missing argument and verify the action is blocked until validation passes.',
  ],
  CapstoneEvidence: [
    'stage-11:capstone-delivery',
    'Attach a test result, failure reproduction and rollback record to a release decision.',
  ],
  CapstoneWorkbench: [
    'stage-11:capstone-build',
    'Run the smallest complete request and trace the first disagreement.',
  ],
  CareerEvidence: [
    'hub:fde-interview-cases',
    'Separate an interview claim from a reproducible artifact and name the missing evidence.',
  ],
  CareerReadiness: [
    'stage-12:advanced-practicum',
    'Select a target role and defend a project under a changed constraint.',
  ],
  CoachPlan: [
    'engine:game',
    'Budget ten minutes for recall, compare the explanation and retry the missed step.',
  ],
  CostFinops: ['stage-10:cost', 'Divide total spend by successful responses and include failed retries.'],
  EmbeddingLab: [
    'stage-4:embeddings',
    'Change one direction while holding vector length constant. Predict cosine similarity.',
  ],
  EndToEndRag: ['hub:rag-pipeline', 'Trace a source ID from ingestion to the final cited sentence.'],
  EnterpriseCapstone: [
    'stage-11:capstone-design',
    'Map the trust boundary, workload, success threshold and rollback owner.',
  ],
  EvaluationObservabilityLab: [
    'stage-12:evaluation-scale',
    'Separate retrieval misses from unsupported generation on the same evaluation cases.',
  ],
  FineTuningAlignmentLab: [
    'hub:ft-objectives-rlhf-dpo',
    'Compare supervised targets with preference pairs and retain an untouched evaluation set.',
  ],
  FullStackApplication: [
    'stage-11:capstone-build',
    'Trace a request from the UI through the API and worker to a stored result.',
  ],
  GovernancePrivacyLab: [
    'stage-12:enterprise-governance',
    'Trace retention and deletion across source documents, embeddings and logs.',
  ],
  IndustryCapstones: [
    'stage-11:capstone-delivery',
    'Present a measurable customer outcome alongside the baseline and remaining risks.',
  ],
  InferenceEngineInternals: [
    'hub:sys-prefill-decode-kv',
    'Distinguish prefill latency from the time between generated tokens.',
  ],
  InferenceServingLab: [
    'stage-12:inference-performance',
    'Compare throughput and tail latency at two concurrency levels.',
  ],
  MLOpsModelLifecycleLab: [
    'stage-9:registry',
    'Reproduce a version with the exact data, code and environment identifiers.',
  ],
  McpProtocolLab: [
    'stage-7:mcp-architecture',
    'Trace initialization, discovery and a validated call with a timeout.',
  ],
  ModelRouting: ['stage-10:cost', 'Compare routing choices under a fixed quality floor and latency budget.'],
  MultimodalEngineeringLab: [
    'stage-12:multimodal-systems',
    'Remove one modality and record how the evidence for the answer changes.',
  ],
  MultimodalWorkflow: [
    'stage-5:multimodal-rag',
    'Align image regions and transcript timestamps before joining their evidence.',
  ],
  PlatformEngineering: [
    'stage-9:infra',
    'Identify resource boundaries, quotas and fault isolation for two workloads.',
  ],
  ProductionAgentArchitectureLab: [
    'hub:agent-production-architecture',
    'Test duplicate delivery and verify exactly one customer-visible effect.',
  ],
  ProductionRag: [
    'stage-5:rag-eval',
    'Verify answer quality, access filters and retrieval latency before rollout.',
  ],
  RagLab: ['stage-5:retrieval', 'Change top K and calculate both precision and recall by hand.'],
  RealtimeStreaming: [
    'stage-8:event-driven',
    'Replay an out-of-order event and inspect deduplication and ordering.',
  ],
  ReliabilitySlo: [
    'stage-10:slos',
    'Turn an availability objective into an error budget for a defined window.',
  ],
  SecureRagObservability: [
    'hub:fde-acl-aware-retrieval',
    'Check that a denied document leaves no text in the answer or trace.',
  ],
  SecurityRedTeamLab: [
    'stage-10:prompt-injection',
    'Verify that retrieved instructions cannot grant a tool permission.',
  ],
  SelfLearningRag: [
    'hub:slrag-memory-loop',
    'Follow proposed memory through validation, approval and expiry.',
  ],
  TestingPatterns: [
    'stage-9:eval-ci',
    'Compare deterministic contract checks with a distribution of model outputs.',
  ],
  TokenizationLab: [
    'stage-4:tokenization',
    'Count prompt, tool and completion tokens against one context budget.',
  ],
  TransformerLab: ['stage-4:attention', 'Compute scaled dot products, normalize each row and mix values.'],
}
export const labLinks = Object.entries(labs).map(([name, [id, task]]) => {
  const file = 'aiAcademy' + name + '.ts'
  return {
    id,
    task,
    file,
    title: name.replace(/([a-z])([A-Z])/g, '$1 $2'),
    url: origin.repository + '/blob/' + origin.rev + '/src/features/ai-academy/services/' + file,
  }
})

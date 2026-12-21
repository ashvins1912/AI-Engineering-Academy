// Run with node --import tsx scripts/import-tutorial-context.mjs /path/to/Tutorial-Hub
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'
import { writeFileSync, readdirSync } from 'node:fs'
import { curriculum } from '../src/data/curriculum.ts'
const root = resolve(process.argv[2] || '../Tutorial-Hub')
const source = (path) => import(pathToFileURL(join(root, path + '.ts')).href)
const rev = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
const ai = 'src/features/ai-academy/data/aiEngineeringCurriculum'
const fde = 'src/features/fde-academy/fdeCurriculum'
const { AI_ENGINEERING_CURRICULUM: phases } = await source(ai)
const { AI_ACADEMY_QUIZ_ANSWERS: keys } = await source('server/data/aiAcademyQuizAnswers')
const f = await source(fde)
const { AI_ENGINEERING_PHASES: studio } = await source('src/data/aiEngineeringData')
const deep = await source('src/data/aiStudioDeepEnrichmentData')
const hand = await source('src/data/aiMlHarnessHandbookData')
const book = await source('src/data/agenticAiMasterbook200Data')
const spring = await source('src/data/springAi2CurriculumData')
const ops = await source('src/data/aiWeightsAndOpsData')
const { ALL_SYSTEM_CRISIS_SCENARIOS: crises } = await source(
  'src/features/dsa-games/data/allSystemDesignScenarios',
)
const dir = 'src/context/bank'
const write = (file, value) => writeFileSync(join(dir, file + '.json'), JSON.stringify(value, null, 2) + '\n')
const core = curriculum.flatMap((s) => s.modules.flatMap((m) => m.lessons)).map((l) => l.id)
const mapping = new Map()
// Every link is an explicit lesson ID. Order, title similarity and search ranking never assign topics.
const pairs = `
python-core python-data-model python-functions-tests
numpy-pandas numpy-arrays pat-vectorization
vectors linear-algebra dl-tensor-linear-algebra pat-cosine
probability probability-bayes statistics-for-ml probabilistic-matching
optimization gradient-descent ft-loss-optimization
data-quality data-cleaning data-contracts-validation fde-messy-data-ingestion fde-ontology-semantic-layer fde-entity-resolution-fuzzy
feature-engineering feature-engineering sql-for-ml cell-identity
data-preparation pat-scaling pat-imputation
linear-regression linear-regression ml-linear-regression
logistic-regression logistic-regression ml-logistic-regression
trees decision-tree ml-decision-tree
ensemble-learning random-forest-boosting ml-random-forest pat-tree-ensembles
boosting ml-gradient-boosting ml-adaboost
clustering kmeans ml-kmeans ml-hierarchical pat-distance-cluster
pca pca-evaluation ml-pca pat-dim-reduction
svm-knn svm-naive-bayes ml-svm ml-knn pat-linear-margin
naive-bayes ml-naive-bayes
metrics metrics-calibration imbalance-threshold-calibration
regularized-regression regularization-model-selection
perceptron neuron-mlp pat-mlp
forward dl-mlp-residual-normalization
backprop backprop-pytorch dl-backprop-optimization sys-autograd-gradient-debugging
cnn cnn pat-cnn
sequence sequence-models
optimizers deep-learning-optimization deep-learning-regularization
training transfer-learning pat-transfer llm-pretraining-loop sys-training-pipeline hw-processor-taxonomy hw-cpu-gpu-memory hw-tpu-systolic
tokenization tokens-embeddings nlp-subword-tokenizers llm-tokenization-training
embeddings dl-embeddings
attention transformer-attention transformer-qkv-attention sys-attention-equation llm-self-attention
multihead transformer-position-mha-blocks sys-multihead-attention pat-transformer
decoder nlp-language-modeling-objectives sys-transformer-block llm-arch-blocks
sampling llm-inference-decoding
finetuning fine-tuning-vs-rag llm-sft-lora-alignment prod-sft-dataset prod-lora-preference sys-finetune-evaluation ft-lifecycle-strategy ft-objectives-rlhf-dpo ft-lora-math ft-qlora-memory ft-huggingface-pipeline ft-evaluation-deployment ft-industry-capstones ft-engineering-interview pat-lora llm-finetuning-quantization
inference llm-flashattention-io llm-kv-cache-paged-attention sys-prefill-decode-kv llm-inference-kvcache
ingestion rag-ingestion-pipeline
chunking rag-document-chunking rag-chunking-context-design
rag-embeddings rag-embedding-vector-search mod-06-embeddings-etl
vector-db vector-databases-embeddings
retrieval rag-pipeline rag-bm25-hybrid-search slrag-weighted-retrieval prod-rag-hybrid-search rt-rag-hyde-query-transformation pat-hybrid-rag fde-enterprise-rag-pipelines rag-end-to-end mod-07-rag-qa-advisor
generation prompting-structured-output mod-01-chatclient mod-02-prompt-template mod-03-structured-outputs spring-ai-complete
reranking rag-reranking-grounding prod-rag-rerank-documents rt-rag-hybrid-rrf-reranking
agentic-rag rt-rag-crag-self-rag
graphrag rag-graphrag
visual-rag rag-visual-multimodal
rag-eval rag-evaluation-framework prod-evaluation-rag pat-ragas-eval rag-advanced-eval
agent-loop agentic-system-fundamentals agent-loop-control pat-react-agent harness-model-vs-harness ch-01-intro ch-02-architecture ch-03-llms-reasoning
planning agent-planning-decomposition ch-04-planning ch-15-applied-planning
memory agent-memory-context slrag-memory-loop slrag-reflection-design slrag-consolidation-lineage harness-context-tools-memory mod-05-session-memory ch-05-memory ch-14-production-memory
state agent-workflows-state-machines prod-mcp-state-context
human-loop agent-human-approval fde-agents-hitl-guardrails
patterns agent-production-architecture harness-orchestration-guardrails ch-19-project-design
langgraph ch-08-langchain-langgraph
frameworks mod-04-advisors
agent-eval agent-evaluation-tracing harness-observability-eval mod-10-observability-eval ch-10-observability-eval ch-20-summary-interview
mcp-architecture mcp-fundamentals-architecture mod-09-mcp-protocol fde-mcp-connector-patterns ch-12-applied-tools-mcp
mcp-primitives mcp-tools-resources-prompts agent-tool-contracts prod-tool-calling-schemas agents-tools mod-08-tool-calling ch-06-tools
mcp-advanced mcp-jsonrpc-lifecycle mcp-server-implementation mcp-errors-cancellation-reliability mcp-testing-production mcp-capstone
mcp-transport mcp-transports-stdio-http
mcp-security mcp-security-trust-boundaries
protocol-interop agent-protocols-interoperability
event-driven streaming-consensus fde-api-resilience-webhooks
durable slrag-celery-workflows slrag-idempotency-races offline-sync fde-resilient-ux-offline
registry model-registry-reproducibility
eval-ci fde-evals-flywheel fde-contract-testing-shadow
data-pipeline crowd-map-pipeline fde-cdc-idempotency-dq fde-batch-backfill-reconciliation fde-data-lineage-reconciliation
containers docker-resource-planning
infra fde-vpc-privatelink-egress fde-iac-terraform-envs fde-disaster-recovery-backups hw-dpu-smartnic
kubernetes fde-containers-k8s-helm
serving fastapi-serving llm-production-serving prod-async-rate-limits prod-backend-resilience api-and-data-model slrag-api-database-contracts
rollouts drift-monitoring-rollback ml-ci-cd-canary fde-feature-flags-rollouts pat-canary-shadow pat-drift
prompt-injection ai-security agent-security-prompt-injection rag-evaluation-security
tool-security ch-11-safety-guardrails
tenant-security rag-security-tenant-isolation fde-enterprise-sso-rbac fde-sql-rls-audit fde-acl-aware-retrieval
tracing llm-observability prod-observability-security fde-otel-slos-drift
slos capacity-slo-failure ai-slo-cost-capacity
cost sys-capacity-design fde-scale-cost-tuning pat-model-router ch-17-deployment-cost
incidents fde-live-incident-triage
capstone-design railway-requirements railway-topology fde-role-mindset fde-discovery-scoping fde-stakeholder-shadowing-notes fde-custom-to-platform fde-multi-customer-branching ch-18-use-cases-future
capstone-build android-telephony binary-map filtering-and-delay fde-rapid-prototype-48h fde-live-coding-field-kit
capstone-delivery fde-customer-enablement fde-exec-storytelling-roi fde-capstone-rollout
agent-orchestration multi-agent-coordination ch-09-multi-agent ch-16-applied-mas
advanced-retrieval rt-rag-redis-semantic-cache ch-07-rag ch-13-production-rag
evaluation-scale slrag-evaluation-security
inference-performance llm-continuous-batching prod-quantization prod-kv-speculative-distributed sys-gpu-memory-accounting sys-profile-gpu-bottlenecks sys-serving-benchmark hw-npu-edge-quantization hw-lpu-low-latency hw-architecture-selection pat-quantization
enterprise-governance ft-data-governance fde-airgapped-compliance
advanced-practicum sys-oral-defense slrag-capstone-defense agentic-capstone fde-interview-cases
`
for (const line of pairs.trim().split('\n')) {
  const [key, ...ids] = line.split(' ')
  const link = core.find((x) => x.endsWith(':' + key))
  if (!link) throw Error(key)
  for (const id of ids) {
    if (mapping.has(id)) throw Error(id)
    mapping.set(id, link)
  }
}
const title = (k) => k.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase())
function format(v) {
  if (Array.isArray(v)) return v.map((x, i) => i + 1 + '. ' + format(x)).join('\n')
  if (v && typeof v === 'object')
    return Object.entries(v)
      .map(([k, x]) => title(k) + ' — ' + format(x))
      .join('\n')
  return String(v)
}
const notes = []
function add(group, section, id, name, summary, fields, checks = [], steps = [], extra = {}) {
  const link = mapping.get(id)
  if (!link) throw Error('Missing study link ' + id)
  const blocks = Object.entries(fields)
    .filter(([, v]) => v != null && format(v).trim())
    .map(([key, v]) => [title(key), format(v)])
  notes.push({ id: 'hub:' + id, group, section, title: name, summary, link, blocks, checks, steps, ...extra })
}
const quiz = (prompt, options, correct, why) => ({ prompt, options, correct, why })
for (const p of phases)
  for (const m of p.modules)
    for (const l of m.lessons) {
      const block = {
        level: l.level,
        duration: l.duration,
        outcome: m.outcome,
        analogy: l.analogy,
        concept: l.explanation,
        keyPoints: l.keyPoints,
        workedExample: l.workedExample,
        walkthrough: l.steps,
        code: l.code,
        pitfalls: l.pitfalls,
        project: l.project,
        next: l.next,
      }
      add(
        'AI & ML',
        p.title + ' · ' + m.title,
        l.id,
        l.title,
        l.why,
        block,
        [quiz(l.question.prompt, l.question.options, keys[l.id], l.question.explanation)],
        l.steps.map((s) => s.title),
        { phase: p.id },
      )
    }
write(
  'architectures',
  Object.fromEntries(phases.filter((p) => p.architecture).map((p) => [p.id, format(p.architecture)])),
)
write('academy', notes.splice(0))
for (const p of f.FDE_PHASES)
  for (const l of p.lessons) {
    const q = l.check,
      b = f.FDE_CODE_BLUEPRINTS.find((b) => b.linkedLessonId === l.id)
    add(
      'FDE',
      p.title,
      l.id,
      l.title,
      l.summary,
      {
        level: l.level,
        minutes: l.durationMin,
        customerScenario: l.customerScenario,
        why: l.whyItMatters,
        flow: l.architectureFlow,
        practicalSteps: l.practicalSteps,
        code: l.codeSnippet,
        tradeoffs: l.tradeoffs,
        pitfalls: l.pitfalls,
        deliverable: l.deliverable,
        blueprint: b && {
          language: b.language,
          whenToUse: b.whenToUse,
          invariants: b.invariants,
          code: b.code,
        },
      },
      [quiz(q.question, q.options, q.correctIndex, q.explanation)],
      l.practicalSteps,
      { incident: l.linkedGameScenarioId },
    )
  }
write('field', notes.splice(0))
write('fieldKit', {
  scenarios: f.FDE_FIELD_SIMULATOR_SCENARIOS,
  checklists: f.FDE_FIELD_CHECKLISTS,
  exam: f.FDE_FINAL_ASSESSMENT,
})
write('incidents', crises)
for (const p of studio) {
  const { id, title, coreOutcome, ontology, dfdTitle, dfdNodes, dfdEdges, patterns, lab, quizzes } = p
  mapping.set(
    id,
    ['python-core', 'ml-engineering', 'training', 'retrieval', 'serving'].map((k) =>
      core.find((c) => c.endsWith(':' + k)),
    )[studio.indexOf(p)],
  )
  add(
    'AI systems',
    title,
    id,
    dfdTitle,
    coreOutcome,
    {
      concepts: ontology,
      architecture: deep.AI_PHASE_DEEP_SPECS[id],
      dataFlow: dfdNodes.map(({ label, inputs, outputs, failureMode, productionTip }) => ({
        label,
        inputs,
        outputs,
        failureMode,
        productionTip,
      })),
      connections: dfdEdges,
      lab,
    },
    quizzes.map((q) =>
      quiz(
        q.scenario + ' ' + q.question,
        q.options.map((o) => o.text),
        q.options.findIndex((o) => o.isCorrect),
        q.options.find((o) => o.isCorrect).explanation,
      ),
    ),
    dfdNodes.map((x) => x.label),
  )
  for (const a of patterns) {
    const details = deep.AI_PATTERN_DEEP_SPECS[a.id]
    add(
      'Patterns',
      title,
      a.id,
      a.name,
      details.formalDefinition,
      {
        algorithms: a.coreAlgorithms,
        training: a.trainingComplexity,
        inference: a.inferenceComplexity,
        use: a.whenToUse,
        avoid: a.whenToAvoid,
        parameter: a.keyHyperparameter,
        steps: details.implementationSteps,
        code: details.algorithmCode,
        diagram: details.mermaidDfd,
      },
      [],
      details.implementationSteps,
    )
  }
}
for (const h of [
  ...hand.ML_12_ALGORITHMS_NOTES,
  ...hand.TRANSFORMER_LLM_NOTES,
  ...hand.RAG_AND_SPRING_AI_NOTES,
  ...hand.HARNESS_ENGINEERING_NOTES,
]) {
  add('Handbook', h.category, h.id, h.title, h.whatItIs, {
    why: h.whyWeNeedIt,
    indianExample: h.indianExample,
    method: h.howItWorks,
    formula: h.formulaOrSpec,
    advantages: h.pros,
    limitations: h.limitations,
    when: h.whenToUse,
    code: h.codeExample,
    recap: h.keyTakeaways,
    interview: h.interviewQa,
    comparison: h.id === 'rag-end-to-end' ? hand.VECTOR_DB_COMPARISON : undefined,
    workflow: h.id === 'harness-orchestration-guardrails' ? hand.HARNESS_LEH_TRIP_WORKFLOW : undefined,
  })
}
for (const c of book.AGENTIC_CHAPTERS_20) {
  const items = book.AGENTIC_QA_200.filter((q) => q.chapterId === c.id)
  add('Agent interviews', 'Chapter ' + c.id.split('-')[1], c.id, c.title, c.summary, {
    takeaways: c.keyTakeaways,
    diagram: c.mermaidCode,
    ...Object.fromEntries(
      items.map((q) => [
        q.number + '. ' + q.question,
        [q.answer, ...(q.bullets ?? []), q.comparisonTable, q.codeExample]
          .filter(Boolean)
          .map(format)
          .join('\n'),
      ]),
    ),
  })
}
for (const s of spring.SPRING_AI_2_MODULES) {
  add('Spring AI', 'Java · ' + s.shortTitle, s.id, s.title, s.section1Analogy.plainEnglish, {
    analogy: s.section1Analogy.everydayAnalogy,
    why: s.section1Analogy.whyItMatters,
    api: s.springApis,
    diagram: s.section2Diagram,
    walkthrough: s.section3Storyboard,
    experiment: s.section4PlaygroundSpec,
    code: s.section5Code,
    upgrade: s.number === 1 ? spring.SPRING_AI_2_UPGRADE_MATRIX : undefined,
  })
}
mapping.set('weights', 'stage-3:forward')
add(
  'AI systems',
  'Neural networks',
  'weights',
  'Weights, residuals and operations',
  'Follow a prediction through representations and inspect the limits of a simplified knowledge circuit.',
  {
    weights: ops.WEIGHT_DOMAIN_SPECTRUM,
    illustrativeCases: ops.KNOWLEDGE_CIRCUIT_CASES,
    illustrativeLayers: ops.RESIDUAL_LAYER_STEPS,
    tooling: ops.LANG_STACK_TOOLS,
    accessExample: ops.ACL_DOC_CORPUS,
  },
  ops.WEIGHTS_OPS_QUIZ.map((q) =>
    quiz(
      q.prompt,
      q.options.map((o) => o.label),
      q.options.findIndex((o) => o.id === q.correctOptionId),
      q.explanation,
    ),
  ),
)
write('reference', notes)
write('provenance', {
  repository: 'https://github.com/ashvins1912/Tutorial-Hub',
  rev,
  services: readdirSync(join(root, 'src/features/ai-academy/services'))
    .filter((s) => s.endsWith('.ts'))
    .sort(),
})

# AI Engineering Academy — Content Audit & Mastery Improvement Plan

**Review date:** 3 December 2026  
**Repository baseline:** `main` at `64cb4eaceba23d3a7b5fbd712808e80f6aa841ee`  
**Review lens:** university-level AI curriculum design, applied AI engineering, production architecture, assessment design and beginner-to-expert progression.  
**Scope:** repository curriculum, lesson contracts, deep dives, lab packs, practice registry, topic JSON artifacts, Python examples/tests, production playbooks, platform architecture and CI validators.  
**Review limitation:** this is a source-level review. A green CI run proves the configured automated checks passed; it does not prove every lesson has been taught successfully to learners, every third-party tool integration works against live services, or every project has been deployed and load-tested.

---

## 1. Executive verdict

The Academy has a strong and unusually broad foundation: 12 stages, 106 canonical lesson IDs, stage deep dives and lab packs, 106 topic-specific practice starters, substantial Python example/test collections, specialist visualizers, production playbooks and a backend foundation for secure document ingestion and retrieval.

It is best described today as a **broad AI engineering curriculum with a growing set of implementation labs**. It is not yet a consistently evidence-complete beginner-to-expert course across all 106 topics. The main issue is not a lack of topics. It is uneven depth and uneven proof that a learner can independently implement, debug, evaluate and operate each topic.

### Overall assessment

| Dimension | Current assessment | Why |
|---|---|---|
| Breadth of AI engineering topics | Strong | Covers classical ML through LLMs, RAG, agents, protocols, MLOps, security and enterprise architecture |
| Beginner accessibility | Partial | Stage 1 is a useful start, but there is no fully explicit diagnostic, Python bridge, prerequisite remediation or first-project pathway |
| Mathematical and algorithmic depth | Moderate | Good first-principles work in selected topics; depth and worked derivations are not yet uniform |
| Modern AI/LLM stack coverage | Moderate | Core concepts and several frameworks are present; model APIs, serving stacks, data platforms and cloud alternatives need systematic hands-on coverage |
| Topic-level content completeness | Partial | 106 of 106 topics now have canonical `content/topics/<id>/lesson.json` artifacts (100%) after the Stage 1–5 migrations |
| Topic-specific starter practice | Strong baseline | All 106 lesson IDs have explicit starter practice specifications; a starter snippet is not equivalent to a complete tested project |
| End-to-end implementation | Uneven | Stage projects and playbooks exist, but complete, runnable reference projects are concentrated in selected topics/stages |
| Evaluation and assessment | Promising, incomplete | Rubrics and mastery gates exist; objective evidence, delayed recall and transfer assessment are not yet universal |
| Production architecture and security | Strong design intent | Good treatment of tenant boundaries, authorization, idempotency, observability and failure handling; production certification is explicitly incomplete |
| Content governance and CI truthfulness | Needs improvement | Migration and coverage audits report missing JSON artifacts but do not fail CI; historical documentation contains conflicting counts/status statements |

**Recommended strategic change:** stop expanding the number of topics for now. Invest in turning the 106-topic outline into a coherent learning system where each topic has a consistent explanation → worked example → visual model → implementation → failure lab → assessment → project-evidence path.

---

## 2. Evidence-based repository findings

### What is already in place

- The canonical curriculum has 12 stages and 106 unique lesson IDs.
- Each lesson has a topic-specific starter implementation and expected observation in the lesson practice registry.
- Stage 1–12 deep-dive guides and stage lab packs are present.
- The lab packs define implementation tasks, worked fixtures, expected results, verification tests, debugging checklists, interview checks and submission evidence.
- There are specialist learning workbenches for mathematics/data, classical ML, deep learning, transformers, RAG, agents, protocols, workflows, production engineering and capstone topics.
- The repository includes a substantial Python example and test collection, including advanced agent, protocol, MLOps, security, evaluation and Stage 12 projects.
- Production playbooks cover RAG, multi-agent workflows, LoRA/QLoRA and AWS deployment.
- The backend provides a foundation for document ingestion, embeddings and hybrid retrieval, with explicit caveats about identity, worker, storage, security and production-readiness gaps.
- The latest CI workflow run for the reviewed commit completed successfully.

### Measurable content-migration gap

The repository now contains **106 matching canonical topic JSON lesson artifacts for all 106 curriculum topics** (100%). The initial inventory had 52 matching artifacts; Stages 1–5 added the remaining 54. Two additional JSON directories remain unreferenced legacy artifacts and are not counted as curriculum coverage. Two additional JSON directories are unreferenced legacy artifacts and are not counted as curriculum coverage.

This is important because the topic schema requires a structured learning contract: outcomes, prerequisites, glossary, plain-language explanation, mental model, limitations, real use case, architecture/data flow, visualization fixture, worked example, from-scratch and production implementations, failure cases, progressive practice, assessment and references.

The existing migration/coverage scripts report these gaps, but the current CI policy intentionally allows them. In particular:
- `audit-topic-migration.mjs` checks that at least the original 84 topics exist and prints the migration percentage.
- `audit-topic-coverage.mjs` prints artifact gaps but does not fail because topic JSON is missing.
- `validate-topic-contract.mjs` validates migrated records, but validation of existing records is not proof that all 106 topics have been migrated.

**Recommendation:** preserve a staged migration, but establish explicit per-stage targets and fail CI when a topic is marked as migrated without all required artifacts. Do not require all 106 JSON files in one risky change.


### Where the remaining 27 foundational artifacts are concentrated

The inventory check confirms this is not evenly distributed: Stages 1–5 now have **54/54** canonical topic records, and Stages 6–12 retain **52/52**. Current matching coverage is **106/106**; no curriculum topic is missing a canonical lesson JSON record. Two unreferenced legacy directories remain excluded from coverage. Continue in sequence so the foundational path is complete before advanced tracks are treated as the model for new learners.

| Stage | Canonical topic JSON | Migration target |
|---|---:|---|
| 1 — Mathematics, Python and data | 7/7 | Complete first batch |
| 2 — Classical ML | 0/20 | Second |
| 3 — Deep learning | 0/7 | Third |
| 4 — Transformers and LLMs | 0/8 | Fourth |
| 5 — RAG and knowledge systems | 0/12 | Fifth |
| 6–12 — Agents through advanced mastery | 52/52 | Maintain and review |

The staged canonical migration is complete for all 106 curriculum topics. Stages 1–5 now contain 54/54 records created during this migration, and Stages 6–12 retain their 52/52 existing records. Stage 5 adds twelve canonical RAG lesson records, twelve topic-specific Mermaid flows and a shared fixture index, linking to provenance-first Python references and relevant backend modules/tests. The next quality milestone is not more migration: it is deeper learner-facing explanations, framework-backed exercises, golden-set assessment and evidence of real-world transfer. Each batch must verify every referenced path and avoid changing only a title in a copied template.

### A starter example is not a complete implementation

The 106 practice entries are valuable, but many are short demonstrations or local snippets. A learner needs more than code that prints an expected value. For every major skill, provide:
1. a minimal from-scratch implementation;
2. a maintained library/framework implementation;
3. tests and expected outputs;
4. a realistic dataset or fixture;
5. a debugging/failure exercise;
6. a small integrated project;
7. a production design with explicit non-goals and trade-offs.

The current README correctly distinguishes learning examples from complete production projects. Keep that distinction visible in the UI.

### Documentation drift

The review found historical or inconsistent scope statements. For example, the 5/5 roadmap still describes 84/93-topic baselines, while the current canonical inventory is 106. Some repository documentation still describes typecheck/build as unverified even though the reviewed commit's latest CI run succeeded. Historical reviews should remain available but must be clearly labelled as snapshots.

**Recommendation:** generate counts and CI status from the canonical inventory/run metadata where possible. Avoid manually repeating topic counts in multiple documents.

---

## 3. Curriculum architecture: what a complete AI engineer must know

A learner aiming to become an AI engineer should graduate with five connected capabilities:

1. **Understand:** explain mathematical, statistical, algorithmic and model behavior from first principles.
2. **Implement:** build core algorithms and AI applications in code, both from scratch and with standard libraries.
3. **Evaluate:** measure quality, uncertainty, robustness, safety, latency, throughput and cost.
4. **Architect:** choose models, data systems, frameworks, deployment patterns and trust boundaries based on requirements.
5. **Operate:** deploy, observe, debug, secure, optimize, roll back and improve systems over time.

The curriculum should teach these capabilities repeatedly, with increasing complexity. It should not become a list of disconnected technologies or framework tutorials.

### Essential technology families to teach through implementation

| Layer | Core concepts | Practical technologies to include |
|---|---|---|
| Programming and data | Python, typing, testing, SQL, data structures, vectorization, profiling | Python, NumPy, pandas, Polars, SQL, Jupyter, pytest |
| Classical ML | preprocessing, leakage, supervised/unsupervised learning, metrics, calibration, explainability | scikit-learn, XGBoost/LightGBM, SHAP |
| Deep learning | tensors, autograd, optimization, architectures, GPU memory, distributed training | PyTorch as primary; TensorFlow/Keras as comparison where useful |
| Foundation models | tokenization, transformers, pretraining, inference, adaptation, alignment, quantization | Hugging Face Transformers, Datasets, Tokenizers, PEFT, TRL |
| Model integration | chat/completion APIs, structured output, tool calling, streaming, retries, routing and fallback | OpenAI-compatible APIs, provider SDK patterns, LiteLLM or an equivalent gateway |
| RAG and search | parsing, chunking, embeddings, sparse/dense/hybrid search, reranking, ACLs, citations | pgvector, Qdrant, one search engine such as OpenSearch/Elasticsearch |
| Agents and workflows | tool contracts, planning, state, checkpoints, approvals, durable execution | LangGraph as one deep implementation; compare framework-neutral patterns and one alternative |
| Data and orchestration | ingestion, queues, batch/stream, data quality, lineage, scheduling | Kafka or Redpanda, Airflow or Dagster, object storage, dbt/Spark concepts |
| Model serving | batching, KV cache, quantization, autoscaling, GPU scheduling, model gateway | vLLM or SGLang; Triton/TensorRT-LLM as advanced options |
| Evaluation and experiments | offline/online evaluation, experiment tracking, judge calibration, regression gates | MLflow or Weights & Biases; RAG/agent evaluation harness |
| MLOps and platform | packaging, registries, reproducibility, CI/CD, IaC, containers, Kubernetes | Docker, GitHub Actions, Terraform, Kubernetes; KServe/Ray Serve/BentoML comparison |
| Security and governance | identity, authorization, prompt injection, privacy, supply chain, audit, model risk | OWASP guidance, NIST AI RMF, secrets management, SBOM/provenance tooling |
| Cloud and operations | networking, IAM, object storage, managed data/model services, budgets, incident response | AWS hands-on baseline plus architecture mappings for Azure and GCP |

Teach one primary tool deeply per layer, then compare alternatives. Avoid teaching five frameworks superficially. Every tool lesson should answer: what problem does it solve, what abstraction does it add, what does it hide, when is it the wrong choice, and how do we test or replace it?

---

## 4. Stage-by-stage gap analysis and improvements

### Stage 1 — Mathematics, Python and data foundations
**Strength:** vectors/tensors, probability, calculus, optimization, Python, NumPy/pandas and data quality are a sensible start.

**Gaps to close:**
- Add a true Python onboarding bridge: environment setup, functions, classes, modules, typing, exceptions, iterators/generators, virtual environments, packaging and debugging.
- Add SQL and relational data modeling; AI engineers routinely work with production data outside notebooks.
- Strengthen probability distributions, conditional probability, Bayes rule, expectation/variance, sampling, confidence intervals and hypothesis testing.
- Add linear algebra intuition for eigenvectors/SVD, matrix decompositions, norms and numerical stability.
- Add reproducibility: random seeds, data splits, data contracts, dataset versioning and experiment notebooks.
- Teach Git, testing and command-line workflows as part of the learner's first project.

**Required project:** a tested tabular-data pipeline with data validation, exploratory analysis, leakage checks, reproducible split, baseline model and short model/data card.

### Stage 2 — Classical machine learning
**Strength:** expanded coverage includes regression, classification, trees, ensembles, clustering, PCA, anomaly detection, feature analysis, validation and tuning.

**Gaps to close:**
- Deepen bias/variance, regularization, calibration, class imbalance, threshold selection, confidence intervals and statistical significance.
- Add time-series forecasting and temporal validation.
- Add ranking/recommendation basics and imbalanced/rare-event problem design.
- Compare linear models, tree ensembles and boosting on the same dataset with error analysis.
- Include XGBoost/LightGBM as practical industry tools while preserving from-scratch intuition.
- Teach SHAP/feature attribution carefully, including limitations and correlated features.

**Required project:** model-selection benchmark with a leakage-safe pipeline, cross-validation, calibration, explainability, model card and reproducible inference API.

### Stage 3 — Deep learning
**Strength:** perceptrons, forward/backpropagation, optimizers, CNNs, sequence models and generalization provide a useful core.

**Gaps to close:**
- Add a stronger PyTorch track: tensors, autograd, Dataset/DataLoader, modules, training loops, checkpoints and device management.
- Add normalization, initialization, residual connections, attention bridge, embeddings and transfer learning.
- Add GPU memory, mixed precision, gradient accumulation, checkpointing and profiling.
- Add distributed training concepts: data/model/pipeline parallelism and communication bottlenecks.
- Add architecture comparisons beyond CNN/RNN: vision transformers, autoencoders and a conceptual survey of diffusion and graph neural networks.
- Add experiment tracking and reproducible training configuration.

**Required project:** train and fine-tune a small classifier using PyTorch; compare a from-scratch loop with a library implementation; profile memory and throughput; package the model and evaluate on a held-out set.

### Stage 4 — Transformers, LLMs and generative AI
**Strength:** tokenization, embeddings, Q/K/V, masking, multi-head attention, transformer blocks, decoding, adaptation, quantization and serving are present.

**Gaps to close:**
- Add explicit prompt engineering as an engineering discipline: task framing, examples, constraints, output contracts and prompt versioning.
- Add provider API integration: structured outputs, JSON schema, tool/function calling, streaming, retries, rate limits, timeouts and fallback.
- Add pretraining vs supervised fine-tuning vs preference optimization; explain RLHF, DPO and reward models at an appropriate level.
- Add context-window budgeting, prompt caching, KV-cache behavior and long-context failure modes.
- Add model selection by quality, latency, context, license, privacy and total cost.
- Add open-weight model loading and inference with Hugging Face; compare hosted API vs local Ollama-style development vs production serving.
- Add safety/alignment limitations, hallucination mechanisms and uncertainty/abstention.

**Required project:** build a provider-agnostic LLM service with structured output, streaming, tool calling, retries, rate limits, prompt tests, model routing and a quality/cost/latency report.

### Stage 5 — RAG and knowledge systems
**Strength:** ingestion, chunking, embeddings, vector indexes, hybrid retrieval, citations, reranking, agentic RAG, GraphRAG, Visual RAG, audio/video RAG and evaluation are in scope.

**Gaps to close:**
- Add a clear decision framework: no-RAG vs RAG vs fine-tuning vs search vs long-context prompting.
- Teach embedding selection, domain adaptation, multilingual retrieval and embedding migration.
- Add production parsing for tables, scanned documents, OCR, layout, images and metadata; distinguish extraction accuracy from retrieval accuracy.
- Add query rewriting, decomposition, HyDE, metadata filters, parent-child retrieval and contextual compression.
- Add retrieval security: ACL filtering before ranking, document revocation, cache isolation and index deletion/retention.
- Add rigorous evaluation: Recall@K, MRR, nDCG, context precision/recall, faithfulness, citation correctness, abstention and human review.
- Compare pgvector and Qdrant in the same reproducible benchmark.

**Required project:** multi-tenant document assistant with async ingestion, versioned sources, citations, ACL enforcement, evaluation set, failure injection, tracing and cost accounting.

### Stage 6 — Agents and agentic systems
**Strength:** agent loops, planning, memory, state, human approval, patterns, graph orchestration, framework comparison and evaluation are covered.

**Gaps to close:**
- Teach when not to use an agent; compare deterministic workflow, single agent, router, planner-executor and multi-agent.
- Add typed tool schemas, tool selection, argument validation, output validation and capability-based authorization.
- Add bounded autonomy: budgets, deadlines, max steps, recursion limits, cancellation and safe stop.
- Add memory evaluation, data retention, privacy, retrieval quality and stale-memory handling.
- Add idempotency, duplicate delivery, partial failure, compensation, replay and checkpoint migration.
- Add agent evaluation for task success, tool correctness, policy violations, cost and variance over repeated runs.

**Required project:** bounded research or operations agent with an allowlisted tool server, checkpoint/replay, human approval, eval suite and adversarial tests.

### Stage 7 — MCP, A2A, ACP and tool ecosystems
**Strength:** protocol distinctions and security concerns are treated with more care than a typical introductory course.

**Gaps to close:**
- Keep versioned protocol examples in a compatibility matrix. Protocol revisions change; explain version negotiation and migration rather than making one revision timeless.
- Include transport-level debugging, OAuth/OIDC identity, scopes, token audience, resource ownership and server trust.
- Compare MCP with ordinary REST/OpenAPI/function calling and explain when a protocol adds unnecessary complexity.
- Add protocol conformance tests, malformed payloads, replay, timeout and partial-stream cases.
- Teach interoperability as a system boundary, not as a substitute for authorization.

**Required project:** protocol gateway with two independently implemented clients/servers, capability negotiation, scoped credentials, audit events and compatibility tests.

### Stage 8 — Automation and workflow orchestration
**Strength:** event-driven patterns, durable workflows, automation platforms and saga-style projects are included.

**Gaps to close:**
- Add queue fundamentals: delivery semantics, visibility timeout, ordering, DLQ, backpressure and consumer groups.
- Add transactional outbox/inbox, deduplication, idempotency and reconciliation.
- Compare a workflow engine with queues plus workers and a simple cron job.
- Add data workflow orchestration and scheduling concepts (Airflow/Dagster) separately from agent orchestration.
- Include workflow versioning and safe migration of long-running instances.

**Required project:** an event-driven business workflow with retry, DLQ, compensation, observability and replay.

### Stage 9 — MLOps, LLMOps and AI DevOps
**Strength:** experiments, registry, eval CI, data pipelines, containers, CI/CD, IaC, Kubernetes, serving and rollouts are covered.

**Gaps to close:**
- Add end-to-end reproducibility: dataset/model/prompt/code/config versions and lineage.
- Add feature stores and offline/online consistency as concepts and a practical mini-lab.
- Add model registry promotion, approval, rollback and artifact signing.
- Add model-serving benchmarks: cold start, concurrency, batching, queueing, TTFT, tokens/sec and tail latency.
- Add GPU scheduling and inference runtime choices (vLLM/SGLang/Triton) as a focused advanced path.
- Add canary/shadow/A-B deployment with quality as well as infrastructure health gates.
- Add Azure and GCP architecture mappings after one cloud is taught deeply.

**Required project:** end-to-end CI/CD for an AI service: tests, data/model/prompt versioning, evaluation gate, container build, staged rollout, telemetry and rollback.

### Stage 10 — Security, observability and production architecture
**Strength:** prompt injection, tool authorization, tenant isolation, supply chain, tracing, SLOs, cost and incidents are strong choices.

**Gaps to close:**
- Add a systematic threat-modeling method covering assets, actors, entry points, trust boundaries, abuse cases and residual risk.
- Add privacy engineering: PII detection, minimization, retention, deletion, residency and training-data controls.
- Add fairness, bias, explainability, accessibility and model-risk assessment.
- Add model/data supply-chain provenance, artifact signatures, dependency scanning and dataset poisoning.
- Add observability redaction, trace sampling, cardinality controls and evaluation/quality telemetry.
- Add incident playbooks for provider outage, model regression, prompt injection, data leakage, runaway spend and corrupted index.

**Required project:** secure AI service threat model, negative security tests, redacted traces, SLO dashboard, cost budget and incident drill.

### Stage 11 — Enterprise capstone
**Strength:** enterprise architecture and a defense format that requires diagrams, ADRs, tests, security, reliability, evaluation and operations evidence.

**Gaps to close:**
- Require a written product requirements document and measurable non-functional requirements before architecture.
- Require a model/data selection decision record with rejected alternatives.
- Include a user-facing interface, API, async worker, persistence, auth, observability and operational runbook.
- Require a live demonstration or reproducible local demo, not only static architecture artifacts.
- Grade maintainability, accessibility, documentation and developer onboarding.
- Require individual learner defense so a team project cannot hide gaps in personal understanding.

**Required project:** one integrated enterprise AI product with an independently runnable clean-checkout path and a technical defense.

### Stage 12 — Advanced AI engineering and production mastery
**Strength:** durable orchestration, protocol interoperability, advanced retrieval, evaluation at scale, red teaming, inference performance, multimodal systems, governance and practicum.

**Gaps to close:**
- Make this a true specialization/advanced elective stage, not a prerequisite for a first working AI application.
- Add GPU/serving capacity labs with measured runtime results where hardware is available; clearly label simulations otherwise.
- Add advanced model architectures and multimodal evaluation beyond conceptual pipeline diagrams.
- Add a research-to-production reading track: paper reproduction, ablation, benchmark critique and engineering translation.
- Add a final specialization choice (LLM platform, RAG/search, agents, ML systems, multimodal or AI security).

**Required project:** a measured, independently defended production system with architecture trade-offs, quality/latency/cost evidence, adversarial testing and rollback/recovery.

---

## 5. Beginner-to-expert learning path

The current 12 stages are useful as a knowledge map. They should also be presented as learner pathways with visible milestones.

### Level 0 — AI and programming orientation
**Goal:** understand what AI/ML/LLMs are and become comfortable running code.

- Python setup, Git, terminal, notebooks, packages and debugging.
- Basic probability, vectors, functions, derivatives and data tables.
- First tiny prediction project and a glossary of essential terms.

**Exit evidence:** learner can run, modify and test a small Python data program and explain train/validation/test splits.

### Level 1 — Applied machine learning engineer
**Goal:** build reliable predictive models.

- Stage 1 and Stage 2.
- scikit-learn pipelines, data leakage, feature engineering, model selection, calibration and explainability.
- A complete tabular ML project with reproducible metrics.

**Exit evidence:** learner can choose a baseline, defend a metric, diagnose errors and package an inference API.

### Level 2 — Deep learning and foundation-model engineer
**Goal:** understand neural networks and LLM internals.

- Stage 3 and Stage 4.
- PyTorch, autograd, training, transformers, tokenization, fine-tuning, inference and provider APIs.
- A trained/fine-tuned small model or a transparent CPU alternative with explicit limitations.

**Exit evidence:** learner can explain tensor flow, inspect model behavior and compare adaptation/serving choices.

### Level 3 — Generative AI application engineer
**Goal:** build useful, evaluated LLM applications.

- Stage 5 plus selected Stage 4 topics.
- Prompt design, structured output, model gateways, RAG, embeddings, retrieval evaluation, citations and guardrails.
- A secure, measured knowledge assistant.

**Exit evidence:** learner can prove retrieval quality, citation correctness, authorization and cost/latency behavior.

### Level 4 — Agent and AI platform engineer
**Goal:** orchestrate tools and workflows safely.

- Stages 6–8.
- Tool contracts, state machines, human approval, durable workflows, queues, protocols and recovery.
- A bounded agent integrated with an event-driven workflow.

**Exit evidence:** learner can prove safe tool permissions, idempotency, checkpoint/replay and failure recovery.

### Level 5 — Production AI architect
**Goal:** design and operate enterprise AI systems.

- Stages 9–12 and Stage 11 capstone.
- MLOps/LLMOps, serving, cloud, Kubernetes, security, governance, observability, evaluation at scale and cost.
- An integrated capstone with architecture defense.

**Exit evidence:** learner can defend trade-offs and show reproducible evidence for quality, security, reliability, performance and cost.

Learners should be allowed to branch into specializations after Level 3. Not every AI engineer needs to become a protocol specialist, GPU-kernel engineer and multi-agent architect at the same time.

---

## 6. Standard lesson blueprint: what every topic should teach

Every topic should follow one consistent sequence. Depth varies by topic, but the learner experience should not.

1. **Why this exists:** real problem, actors, inputs, constraints and desired outcome.
2. **Prerequisite check:** short diagnostic with links to remediation.
3. **Beginner explanation:** plain language, analogy, glossary and one concrete use case.
4. **First principles:** algorithm/protocol mechanics, assumptions, equations, tensor shapes or state transitions.
5. **Worked example:** small deterministic fixture, intermediate values and expected output.
6. **Visual explanation:** diagram/animation driven by the same fixture as the code and tests.
7. **Build from scratch:** minimal implementation without hiding the core mechanism behind a framework.
8. **Build with the industry stack:** production-oriented implementation using one primary library/tool.
9. **Test and debug:** unit tests, edge cases, failure injection, trace/log inspection and regression.
10. **Production architecture:** data flow, trust boundaries, scaling, reliability, security, observability and cost.
11. **Practice ladder:** guided task → partially guided task → blank-page implementation → realistic extension.
12. **Assessment:** knowledge questions, code task, architecture decision and evidence-based rubric.
13. **Transfer:** solve a changed scenario without copying the worked example.
14. **Recall:** revisit key ideas after a delay and connect them to earlier/later stages.

Each lesson must identify whether its lab is a simulation, local code exercise, hosted sandbox or external-service integration. Do not imply a real model, database, cloud service or code runner was used when the lesson is only a deterministic simulation.

---

## 7. Projects that turn lessons into job-ready ability

Create a portfolio ladder rather than relying on many isolated snippets.

| Project | Skills integrated | Required proof |
|---|---|---|
| 1. Data-to-model pipeline | Python, SQL, pandas, scikit-learn, testing | Reproducible dataset, baseline, metrics, model card |
| 2. Deep-learning training system | PyTorch, data loaders, training, GPU profiling | Training curves, checkpoint, test set, performance notes |
| 3. LLM application API | Provider SDK, structured output, streaming, retries, routing | Contract tests, evals, latency/cost comparison |
| 4. Secure RAG platform | Parsing, embeddings, pgvector/Qdrant, ACLs, citations | Retrieval benchmark, tenant-negative tests, source provenance |
| 5. Bounded agent workflow | Tools, LangGraph, queues, state, approvals | Trace, replay, idempotency, denied-action tests |
| 6. Production AI platform | Docker, CI/CD, Terraform, Kubernetes/cloud, telemetry | Rollout/rollback, SLOs, cost report, incident drill |
| 7. Specialization capstone | Learner-selected AI stack | ADRs, runnable demo, test/eval evidence, technical defense |

Every project should have a clean-checkout setup, pinned dependencies, sample/synthetic data, one-command tests, architecture diagram, troubleshooting guide, expected output, cost warning and teardown instructions where applicable.

---

## 8. Prioritized improvement roadmap

### P0 — Make the curriculum measurable and trustworthy
1. Generate a canonical coverage manifest for all 106 IDs.
2. Report JSON migration, explanation, worked example, code, tests, visual, failure lab, assessment and references independently.
3. Add per-stage completion targets and a CI failure when a topic is falsely marked complete.
4. Remove stale 84/93-topic references or mark them as historical.
5. Reconcile README statements about CI/build status with the latest workflow evidence.
6. Add a curriculum-level glossary, prerequisite graph and learner diagnostic.

**Acceptance:** one command prints a truthful 106-topic matrix with no duplicate/orphan IDs and clear maturity states.

### P1 — Complete topic content contracts
Migrate the remaining 52 topics to the canonical JSON contract in small stage batches. Prioritize Stages 1–5 first because they form the conceptual foundation for the rest.

Suggested order:
- Batch A: remaining Stage 1–3 topics and all prerequisite explanations.
- Batch B: Stage 4 LLM fundamentals and model API engineering.
- Batch C: Stage 5 RAG and retrieval evaluation.
- Batch D: Stages 6–8 agent, protocol and workflow topics.
- Batch E: Stages 9–12 operations, security, capstone and advanced specializations.

**Acceptance:** each migrated topic has a real explanation, fixture, architecture, implementation paths, failure cases, assessment and references; schema validation alone is not enough, so require human review for high-risk topics.

### P2 — Build a coherent implementation stack
1. Establish one supported Python environment and dependency-locking strategy.
2. Make PyTorch the primary deep-learning implementation path.
3. Add Hugging Face and provider-agnostic LLM API labs.
4. Add one primary vector database implementation plus a measured pgvector comparison.
5. Add one model-serving runtime and one experiment-tracking tool.
6. Add a repeatable local Docker Compose environment for integrated projects.
7. Keep cloud deployment optional and cost-controlled.

**Acceptance:** a beginner can follow a documented local setup and complete the first three projects without needing paid services.

### P3 — Upgrade practice from snippets to verified projects
1. Convert the most important starter examples into tested project templates.
2. Add complete tests, fixtures, expected stdout/artifacts and failure cases.
3. Add local notebook/CLI execution guidance and a clear execution-mode label.
4. Add a secure hosted runner only after separate threat modelling, isolation and resource controls are proven.
5. Provide downloadable project scaffolds and a clean reset path.

**Acceptance:** every core stage has at least one independently runnable project; no lab claims execution unless execution actually occurred.

### P4 — Make mastery evidence-based
1. Add diagnostic pre-tests and prerequisite remediation.
2. Use retrieval practice and spaced review across stages.
3. Require code submissions and architecture decisions for key milestones.
4. Add delayed recall and transfer tasks.
5. Pilot lessons with true beginners and intermediate developers; record time-to-completion, confusion points and task success.
6. Use learner feedback to improve clarity, but never equate confidence with mastery.

**Acceptance:** a learner's level is derived from reproducible evidence and rubric results, not lesson completion clicks.

### P5 — Validate production and advanced stacks
1. Add measured model-serving, batching, caching and GPU capacity experiments.
2. Add model/data/prompt lineage and release manifests.
3. Add security and privacy exercises with negative tests.
4. Add cloud architecture mappings for AWS, Azure and GCP.
5. Add a capstone defense and operational incident drill.

**Acceptance:** graduates can explain and demonstrate a complete AI system lifecycle, including how it fails and how to recover it.

---

## 9. Quality gates and scoring rubric

Score each topic from 0 to 5 in the following dimensions:

| Dimension | Evidence required |
|---|---|
| Conceptual correctness | Clear explanation, assumptions, derivation/mechanics and limitations |
| Beginner clarity | Prerequisites, glossary, analogy, plain-language explanation and successful cold read |
| Worked example | Reproducible fixture, intermediate state and independently checked expected result |
| Implementation | From-scratch and industry-stack implementation, pinned environment and tests |
| Visualization | Accurate, accessible and synchronized to the worked example/code |
| Debugging | At least three meaningful failure modes with root cause, recovery and regression evidence where applicable |
| Assessment | Objective rubric, code/architecture evidence and transfer task |
| Production relevance | Real requirements, architecture, security, reliability, performance, observability and cost trade-offs |
| References | Primary documentation/papers, version/date checked and no unsupported claims |

**Release rule:** a topic is not called complete because a JSON file exists or because CI parses it. Require a minimum score of 4/5 in every applicable dimension, no critical correctness/security failure, and human review for advanced production topics. A pilot-validated label requires learner evidence.

---

## 10. Recommended immediate execution order

The highest-return next work is:

1. **Create the 106-topic coverage dashboard and correct the CI semantics.** Make the gap visible and prevent false completeness.
2. **Finish the Stage 1–5 canonical lesson content.** This is the foundation that lets new learners reach advanced material without prerequisite gaps.
3. **Add the missing practical LLM application engineering layer.** Provider APIs, structured output, tool calling, streaming, retries, routing, prompt/version tests and cost/latency measurement.
4. **Create four end-to-end reference projects.** Classical ML, PyTorch deep learning, production LLM API, secure RAG.
5. **Upgrade assessment and beginner onboarding.** Diagnostic, progressive practice, transfer tasks and evidence-based milestone checks.
6. **Then deepen agent, platform, security and advanced specialization tracks.**

Do not add another large batch of advanced topics until these foundations are closed.

## Final recommendation

The Academy's strongest direction is to become a **first-principles-to-production AI engineering program**, not an encyclopedia of AI terminology or a collection of framework demos.

Keep the 12-stage/106-topic map. Improve the learning sequence, migrate the missing topic contracts, deepen the model/API/data stack, and make every important skill demonstrable through code, tests, evaluation and architecture decisions. A learner should finish not merely knowing what RAG, agents, transformers or Kubernetes are, but being able to build a small version, select the right production tool, measure it, secure it, diagnose failure and defend the trade-offs.

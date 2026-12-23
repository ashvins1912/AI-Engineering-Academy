# AI Engineering Academy

## Study notes and practice games

Open **Practice · Build a company coding agent** to assemble the logic behind a team agent and replay a failed approval. [Practice guide and implementation map](docs/Company-Agent-Practice.md)

Open **Build an AI system · 50 labs** to assemble a seven-stage architecture, inject faults and export a Mermaid blueprint. [Playground guide and full catalog](docs/System-Playground.md)

Run `npm run lab` for local classifier training, HTTP benchmarks and optional model-assisted tutoring. [Real experiments](docs/System-Playground.md#real-experiments)
Open **P.R.O.B.E. simulator** on the home screen to practise policy retrieval, refund approvals or read-only incident investigation. [Case links and scoring](docs/Study-Context.md#probe-decision-simulator)

Open **Guided puzzle** on a topic to predict the next step, try an experiment where available, solve three checkpoints and explain the idea in your own words. [Practice guide and evidence](docs/Study-Context.md#guided-practice)

Use **Browse by subject** on the home screen to search topic titles and switch between lessons, tools and games. **Browse topics** combines related entries across source collections. Inside a lesson, expand **Related resources** to reach the other tools for that subject. [Subject and lesson review](docs/Subject-Review.md) · [Reasoning and example review](docs/Reasoning-Review.md) · [Claim triage](docs/Claim-Triage.md) · [Independent review and interview evidence](docs/Review-Protocol.md)

Choose **FDE learning path** on the home screen for 36 forward deployed engineering cases, from operator discovery to a 5,000-user rollout. [Practice guide](docs/Study-Context.md#forward-deployed-engineering)

Open **Study notes & practice games** on the home screen. Each topic links to its available games. Reconstruct steps, answer a decision, practise interview recall or respond to a simulated incident. Choose **Open lesson** to continue in the course reader. [Study guide and engine connections](docs/Study-Context.md) · [Full context index](docs/Study-Index.md).

## Live model lab

[Train, test and inspect the lesson ranker](docs/Live-Ranking.md). Open **Live model** from the home screen or a lesson. Compare equal and learned weights, remove title matches and inspect the resulting top three.

## Predict, implement and verify

[Read the learning review](docs/Learning-Review.md) and [inspect lesson evidence](docs/learning-evidence.csv). Open a lesson and expand **Python lab**. Predict the result, trace the rule, change the input and compare your reasoning with two executable checks.

## AI System Design Lab

[Study the 30 Mermaid designs](docs/AI-System-Design.md) or choose **System design lab** on the home screen. Inside **System design & production → System design lab**, select a case, play a request, inspect the failed step and replay the repair. The interactive path explains the payload, storage, component responsibilities, operational metrics and recovery test. The linked postmortems document real incidents. All simulator timings and failure drills are teaching examples.

Try the interview question aloud before revealing the worked answer. Then solve **Independent design challenge** with a different workload and utilization budget. Download the resulting JSON for a colleague to review. Only the numerical answers are scored. A learner who can reproduce a test, explain a counterexample and defend a design change demonstrates more than a checklist score.

[Train and serve the support classifier](examples/support-training/README.md) to practice CPU or CUDA training, independent HTTP serving and a container smoke test. Run `node --import tsx scripts/design-study.ts` to verify the handbook and scenarios. After editing the catalog, regenerate the handbook using `node --import tsx scripts/design-study.ts --write`.

## Optional local paragraph translation

The Academy includes English technical material, shared Hinglish study cards, individual practice questions and selected hand-written translations. The original paragraphs remain visible. On a local installation, the reading panels can request a machine draft for additional passages from the core explanation, From Scratch reader and coding-agent lessons. Fenced code and formula blocks in the source reader are excluded. A machine draft can be wrong, especially with technical negations and equations.

Use a trusted local GGUF instruction model with its expected digest. The tested example is [Qwen3-4B-Instruct-2507 Q4_K_M](https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/blob/main/Qwen3-4B-Instruct-2507-Q4_K_M.gguf). Keep the weights outside the repository. The commands below assume Node 24, npm and a supported prebuilt CPU backend.

```sh
npm install
npm install --prefix server/translator --ignore-scripts
npm run build
export ACADEMY_GGUF="$HOME/models/Qwen3-4B-Instruct-2507-Q4_K_M.gguf"
export ACADEMY_GGUF_SHA256=3605803b982cb64aead44f6c1b2ae36e3acdb41d8e46c8a94c6533bc4c67e597
node server.ts --host 127.0.0.1 --port 3000
```

Open http://127.0.0.1:3000 and expand **Hinglish · local model** below a supported passage. Only use public lesson text. The server checks the digest before loading weights, handles one inference at a time and caches up to 512 recent translations in memory until restart. The first request can take longer. Hosted deployments and static preview do not enable local inference.

## Start with one question

[Paise kab lautenge?](examples/hinglish/README.md) walks through token IDs, embeddings, retrieval, grounding and attention with a local Python example. In the lesson reader, try the Hinglish question before opening **Check your answer**. Search the glossary by concept or example, such as **QKV**, **LoRA** or **chai**. Core lessons introduce their own topic. From Scratch and agentic coding lessons reuse related concepts for revision.

A standalone, project-first learning platform for AI engineering: foundations, ML, deep learning, transformers, RAG/Visual RAG/GraphRAG, agents, MCP, A2A/ACP, automation, LLMOps, DevOps, security and production deployment.

## Practice a lesson

Every core, From Scratch and agentic coding lesson has a separate **Apply it** question. Choose an answer before reading the explanation. On retry the order changes. This local exercise leaves your completion and assessment records untouched.

For example, if a search returns three relevant documents in its first five results and four relevant documents exist, precision is 3/5 while recall is 3/4. Ask yourself *“Jo mile, unmein kitne sahi the?”* for precision and *“Jo milne chahiye the, unmein kitne mile?”* for recall.

Open **Support agent lab** in the core lesson reader for one experiment per stage. Each stage uses a small independent example from the same support application. Predict a result, change the slider, copy the displayed Python into a local file and run it with Python 3. Compare the result at both limits. The browser runs local arithmetic with fictional data. No live service or payment is involved.

| Stages | What to investigate |
| --- | --- |
| 1–3 | Remove duplicate tickets, measure refund recall, then find the learning rate that overshoots. |
| 4–6 | Change an attention score, include both policy clauses, then reserve calls for verification. |
| 7–9 | Test an amount boundary, deduplicate deliveries and estimate the release gate. |
| 10–12 | Spend an error budget, audit citations and find the slowest parallel request step. |

To verify the lesson mappings and compare every slider value with the Python examples, install the project dependencies and run `npx --no-install tsx --tsconfig tsconfig.app.json scripts/test-study-guide.tsx` with Python 3 on your path.

## Product principles
- Teach concepts with intuition, numerical walkthroughs, diagrams and runnable labs.
- Progress from implementation-from-scratch to framework-assisted production patterns.
- Evaluate retrieval, agent behavior, quality, latency, reliability and cost—not just whether a demo runs.
- Keep learner progress account-backed; browser storage is only a temporary UI cache.
- Make every external action permissioned, observable, auditable and recoverable.
- Run the learning platform cheaply by default. No paid infrastructure is provisioned by this project.

## Repository status
This is an independent project with an implemented curriculum explorer and interactive Phase 3/4/5/6 learning workbenches. It remains an educational frontend: production authentication, account-backed mastery, model-provider integrations, sandboxed code execution and deployment secrets must be implemented before public production use.

## Planned stack
- Frontend: React, TypeScript, Vite
- API: Node.js, TypeScript, Express
- Persistence: PostgreSQL (learner accounts, mastery, submissions) with optional pgvector for labs
- AI lab service: Python, FastAPI (isolated service; optional in early milestones)
- Local development: Docker Compose
- CI: GitHub Actions
- Observability: OpenTelemetry-compatible traces and structured logs

## Quick start
```bash
npm install
npm run dev
```

The current UI is a curriculum explorer and lesson-detail engine backed by typed local seed data. It supports topic search, expandable modules, lesson objectives, prerequisites, worked examples, step-by-step workflows, exercises, assessment criteria, production notes, bookmarks and browser-local completion progress. It does not claim account persistence until the API and database milestones are completed.

## Current implementation status
- Phase 1 foundation: curriculum navigation, search, responsive layout, lesson detail view, browser-local bookmarks and completion state.
- Phase 2 baseline: 12 stages, 106 unique lesson blueprints, reusable lesson contract and curriculum validation script.
- Every lesson detail view now includes a guided implementation workbench: selectable workflow steps, isolated environment setup, a stage-appropriate starter implementation, run command and expected observation, debugging prompts, production checklist, official references and independent practice criteria. All 106 lessons now have a topic-specific runnable starter implementation with a tailored expected observation, debugging guidance and production checklist. The lesson workbench also includes numerical examples for major deep-learning, transformer and RAG mechanisms, plus dedicated examples for agent, protocol, workflow, MLOps, security and capstone topics. These are learning implementations, not a claim that every lesson has a complete production-grade end-to-end project.
- Phase 3 interactive labs: vector/matrix calculator, Monte Carlo π estimator, animated gradient descent visualizer, SGD/momentum/Adam comparison and Python data-processing mini-lab.
- Phase 4 classical ML workbench: the Stage 02 track now has 20 lessons covering data preparation, feature engineering, OLS/regularized regression, logistic regression, Naive Bayes, trees, bagging/forests/stacking, boosting, KNN/SVM, K-means/DBSCAN, GMM, PCA, anomaly detection, feature selection, validation, tuning, metrics, interpretation and ML engineering. Deterministic browser-computed panels cover the core calculation families; additional simulators remain a staged build-out.
- Canonical topic-content migration: Stages 1–5 (54/54) now have structured `content/topics/<id>/lesson.json` records, topic-specific Mermaid flow diagrams and deterministic visual fixtures. Stage 2 also adds dependency-free reference extensions and regression tests for preprocessing, point-in-time features, Ridge/polynomial features, Naive Bayes, Gaussian mixtures, robust anomaly scoring, permutation importance, grouped validation, search budgets and prediction contracts. These are educational implementations, not production-certified services.
- Stage 3 deep-learning migration: all seven lessons (perceptrons, forward propagation, backpropagation, optimizers/regularization, CNNs, sequence models and training systems) now have canonical lesson records, individual Mermaid computation flows and a shared numerical fixture index. The lessons reference the existing dependency-free Python implementations and gradient/checkpoint regression suites; these remain educational reference implementations rather than a production model-serving platform.
- Phase 4 deep-learning architecture labs: step-through CNN convolution/feature maps/max pooling; scalar RNN/LSTM-style sequence-state tracing; dropout/L2/batch-normalization demonstrations; softmax and multiclass precision/recall/F1; and illustrative underfit/overfit training-validation curves with checkpoint selection.
- Phase 4 lesson deep dives now include numerical examples and workflows for CNNs, recurrent models, classification metrics and generalization.
- Phase 5 transformer workbench: toy tokenization/vocabulary IDs, embedding lookup with positional vectors, scaled dot-product Q/K/V attention, causal masking, two-head attention, transformer-block residual/normalization/MLP flow, and autoregressive decoding with temperature/top-k/top-p.
- Phase 5 lesson deep dives include numerical examples for tokenization, embeddings, multi-head attention, decoder-only generation and sampling. The implementation workbench adds transformer-stage setup and model execution guidance.
- Phase 6 RAG workbench: browser-local PDF.js text extraction, Mammoth DOCX raw-text extraction, adjustable chunking and overlap, dense/sparse/hybrid retrieval comparison, candidate reranking and evidence-context assembly, GraphRAG entity traversal, schematic page-level Visual RAG, and retrieval/answer evaluation concepts.
- Phase 6 lesson deep dives: ingestion, vector indexes, retrieval/RRF, grounded generation, reranking, GraphRAG, Visual RAG and RAG evaluation. Each Phase 6 lesson now opens the shared implementation workbench with RAG-specific environment setup, retrieval code, debugging and production security checks.
- PDF/DOCX ingestion accepts PDF and DOCX files up to 10 MB each, caps PDFs at 50 pages and extracted text at 500,000 characters, validates basic file signatures, and keeps extracted text in browser memory only. PDF page boundaries are retained; DOCX tables are flattened to text. Scanned PDFs are not OCRed.
- Phase 6 retrieval lab scores are intentionally transparent teaching simulations: hashed-term vectors are not trained embeddings, lexical overlap is not production BM25, reranking is a heuristic cross-encoder-style score, the page viewer is schematic (no OCR is run), and benchmark values are illustrative—not measured model performance.
- These labs are deterministic, client-side teaching visualizations. The recurrent cell, regularization controls and generalization curves are intentionally simplified demonstrations, not trained production models. The 2→2→1 network remains a fixed-weight backpropagation trace. The Phase 5 tokenizer uses a tiny illustrative vocabulary and merge rule; embeddings/projections are fixed teaching values, and decoding is deterministic filtered argmax rather than a full LLM sampler. These labs explain computation and are not model-provider integrations.
- Run `npm run validate:curriculum`, `npm run validate:phase3`, `npm run validate:phase4`, `npm run validate:phase5`, `npm run validate:phase6` and `npm run validate:documents` to run curriculum and numerical sanity checks.
- Run `npm run report:topic-readiness` to print the 106-topic readiness matrix by stage, including canonical topic JSON, complete lab-pack sections, tailored practice, specialist routing and Python example/test inventory. Missing content remains visible as staged migration work; use `-- --strict-content` only when the full migration is complete.
- CI runs the real dependency installation, TypeScript typecheck, production frontend build, curriculum validators and Python test suites. The reviewed baseline commit `64cb4eaceba23d3a7b5fbd712808e80f6aa841ee` passed GitHub Actions; always check the latest [GitHub Actions run](https://github.com/ashvins1912/AI-Engineering-Academy/actions) for the current branch state.

## Documentation
- `docs/PRODUCT_SCOPE.md` — product definition and acceptance criteria
- `docs/ARCHITECTURE.md` — target architecture and trust boundaries
- `docs/CURRICULUM.md` — full learning path
- `docs/LEARNING_STANDARD.md` — mandatory lesson structure
- `docs/ROADMAP.md` — incremental implementation plan
- `docs/SECURITY.md` — safety and security requirements
- `docs/DEPLOYMENT.md` — low-cost deployment strategy
- `curriculum/curriculum.json` — machine-readable stage/module index

## Important terminology
- MCP means Model Context Protocol.
- A2A is the agent-to-agent interoperability protocol.
- ACP is ambiguous: this curriculum distinguishes IBM/BeeAI Agent Communication Protocol (historical/evolving interoperability context) from the Agent Client Protocol used by coding agents and IDEs.
- Visual RAG (sometimes written V-RAG) means retrieval over visual content such as page images, diagrams, charts and screenshots. If a named research system uses the acronym VRAG differently, teach it as a separate named approach rather than conflating terminology.


## Phase 6 server-side ingestion API foundation
- `backend/` adds a FastAPI document API for server-side PDF/DOCX parsing, scanned-PDF OCR (Poppler + Tesseract), sentence-transformer embeddings (`all-MiniLM-L6-v2`), pgvector cosine search, explicit Okapi BM25 scoring and reciprocal-rank fusion.
- The API validates signed JWTs and derives user/tenant identity only from trusted claims. PostgreSQL row-level security is enabled and forced in the migration; the API sets transaction-local `app.tenant_id`, while every query also includes tenant scope.
- Endpoints: `POST /v1/documents`, `GET /v1/documents`, `DELETE /v1/documents/{id}`, `POST /v1/search`, and tenant-admin `GET /v1/admin/tenant-health`. Health endpoints are `/health/live` and `/health/ready`.
- Local setup: see `backend/README.md` and `backend/docker-compose.yml`. The embedding model is CPU-capable but memory intensive; this API is not suitable for a 512 MB free service with inline OCR/embedding. Keep model inference and parsing in bounded workers or run locally until capacity is approved.
- This is a backend implementation foundation, **not yet production-certified or deployed**. Remaining gates include actual identity-provider/JWKS integration, cross-tenant integration tests with the restricted DB role, asynchronous OCR/embedding workers, private object storage, malware scanning, distributed rate limits/quotas, observability, backups and load/security testing.
- The existing browser uploader remains a local teaching path; it is not connected to the authenticated API because the Academy frontend has no configured identity integration. Do not send real documents to this API until identity, privacy and retention controls are integrated.



## Deep-dive curriculum

The complete topic-first guides for all 12 stages and 106 lesson topics are indexed in [docs/deep-dives](docs/deep-dives/README.md). Every lesson also has an individual lab specification in the companion stage lab packs: implementation task, worked fixture, expected result, verification tests, debugging checklist, interview checks and submission evidence. The lesson workbench links to both its stage theory guide and lab pack. These are practical specifications and acceptance criteria; some topics still need expanded fully worked reference solutions and automated code runners are intentionally not part of the Academy.


## Production engineering playbooks

The next layer turns the curriculum into tool-based implementation practice: [Production AI Engineering Playbooks](docs/production-playbooks/README.md). It includes end-to-end RAG with Qdrant, LangSmith and Guardrails AI; multi-agent workflows with LangGraph and FastMCP; PEFT fine-tuning with LoRA/QLoRA; and an AWS ECR/ECS Fargate deployment path. Each playbook includes architecture diagrams, when-to-use decisions, implementation tasks, test fixtures, failure diagnosis, recovery paths, evaluation criteria and improvement plans. These are learning guides; AWS resources are not provisioned and model training is not claimed unless a learner runs it.


## Agentic AI interview preparation

The [Agentic AI Interview Studio](docs/interview-prep/README.md) connects Stages 6–11 to a structured five-round interview path: agent fundamentals, system design, multi-agent coordination, evaluation/debugging and production architecture. It includes scenario prompts, expected answer structure, interviewer follow-ups, scoring rubrics, failure drills and a capstone mock interview. The in-app studio is a self-practice aid; rubric selections and draft answers are saved in browser storage, not account-level mastery.


## Current content audit and mastery roadmap

See [AI Engineering Academy — Content Audit & Mastery Improvement Plan](docs/ACADEMY_CONTENT_REVIEW_AND_MASTERY_ROADMAP_2026-12-03.md) for the source-level review of all 12 stages, 106 lesson IDs, technology-stack gaps, topic-contract migration status, beginner-to-expert pathways, project ladder and prioritized improvement plan. The review distinguishes topic coverage from implementation and learner mastery evidence.


## Senior architect curriculum review

The detailed [Senior Architect Review](docs/CURRICULUM_ARCHITECT_REVIEW.md) scores the original 84-topic baseline individually, documents the current content gaps, and defines the target Academy architecture, end-to-end AI request DFD, visual animation contract, student self-rating rubric and prioritized improvement plan. The lesson detail view now includes a student reflection panel for readability, learning ease, understanding, implementation confidence, visual usefulness, difficulty, proficiency level, implementation evidence and challenges. Reflections are currently saved in browser storage; account-level sync is not yet connected.

The home page also includes a step-through production AI request flow, covering identity, authorization, orchestration, retrieval, model inference, approval, tool execution, durable state and observability.


## Roadmap to 5/5 learning-product readiness

See the [evidence-based improvement roadmap](docs/ROADMAP_TO_5_OF_5.md) for the quality gates, 106-topic learning-studio target contract, staged delivery plan, learner mastery model, animation standards, CI strategy and recommended primary resources required to reach a verifiable 5/5 learning experience.

## Topic content quality contract

New topic content follows the [machine-readable topic contract](docs/TOPIC_CONTENT_CONTRACT.md), backed by a strict JSON Schema, a runnable scaled-attention example, a negative validation test and CI checks. Existing lessons remain compatible while the 106-topic curriculum is migrated in evidence-backed stages.


## Topic authoring and quality contract

The [Topic Content Authoring Guide](docs/CONTENT_AUTHORING.md) documents the strict topic schema, evidence-based content states, artifact layout and safe implementation rules. The reference topic contract is checked by `npm run validate:topic-contract` in CI. This is the first Phase 0 slice; it does not yet mean all 106 topics satisfy the new contract.


## Transformer and LLM internals mastery
The Stage 4 [Transformer and LLM deep-dive](docs/deep-dives/04-transformers-llms-generative-ai.md) covers tokenization, embeddings, Q/K/V attention, causal masks, multi-head attention, transformer blocks, autoregressive decoding, LoRA and inference engineering. Its eight interactive mastery gates are integrated in the Stage 4 learning view; the fixed-weight reference project is explicitly educational, not a trained LLM.


## Stage 5 — RAG and knowledge systems

The Stage 5 [RAG deep-dive](docs/deep-dives/05-rag-visual-rag-knowledge-systems.md) contains 12 topics, interactive mastery gates and a versioned 30-query retrieval evaluation fixture. Deterministic algorithms are teaching references, not production benchmarks.

The backend includes a FastAPI/PostgreSQL/pgvector retrieval foundation plus tenant-scoped asynchronous ingestion jobs, private local/S3 storage adapters, ClamAV scanning, document visibility/ACL predicates, a separate worker process, optional remote embeddings and an opt-in OpenAI-compatible grounded-answer adapter with exact-span citation checks. Generation and remote embeddings are disabled until operators configure trusted providers and secrets. See the [async RAG ingestion runbook](docs/production-playbooks/05-async-rag-ingestion.md). The service is not production-certified or deployed: identity-provider membership integration, public ACL management, semantic faithfulness evaluation, distributed quotas, retention cleanup, backup/restore and security/load testing remain release gates.

No cloud resources, external model credentials or paid services were provisioned.


## Current senior architect review — 22 November 2026

The current main-branch curriculum has **12 stages and 106 unique lesson topics**. The earlier 11-stage/84-topic review is retained as a historical baseline. See the current [Complete Academy Architect Review](docs/COMPLETE_ACADEMY_ARCHITECT_REVIEW_2026-11-22.md) for the updated inventory, architecture risks, stage-by-stage playground priorities, quality gates and delivery sequence.

The [Topic Learning Studio Contract](docs/TOPIC_LEARNING_STUDIO_CONTRACT.md) defines the target common playground experience for every topic: concept exploration, architecture/DFD, deterministic visualization, code walkthrough, failure injection, progressive practice, assessment and reflection. A topic is not considered playground-complete merely because a generic workbench is visible.


## Secure Python execution readiness

The authenticated remote Python playground integration contract, host-auth bridge, same-key retry behavior, runner isolation requirements and production acceptance checklist are documented in [Code Run Playground End-to-End Readiness](docs/CODE_RUN_PLAYGROUND_END_TO_END_READINESS.md). Remote execution remains disabled by default until an independently operated isolated runner and learner authentication provider are configured and security-reviewed.


## Agentic Coding & Claude Code Masterclass

Open **Agents & coding → Coding projects & walkthroughs** for a guided beginner-to-enterprise track based on Claude Code Best Practice. Each lesson includes a setup, example, action/expected-observation walkthrough, failure guide, independent assignment and evidence-based rubric. The [learning guide](docs/agentic-coding/README.md) describes safe local practice, the 30-lesson sequence and the offline reference harness. This is a supplemental studio, not a change to the existing 106-topic canonical curriculum. Client-specific labs require the learner's own reviewed installation; browser traces are instructional, not live execution or certification.

The masterclass also includes animated component walkthroughs for all 30 lessons and six deterministic virtual playground scenarios with approval controls, fault injection, capacity/retry limits, prediction comparison, JSON traces and accessible static explanations. CI runs a 120-combination simulator regression matrix; no real tools or model calls are executed.

## AI Engineering from Scratch — supplemental source pathway

Open Foundations → From Scratch learning path to explore all 542 published lesson entries across 20 source phases. The pinned index includes a searchable reader for original English lessons and quizzes (where available), phase-level animated guides, practice tasks and browser-local study checklists. [Setup and coverage details](docs/from-scratch/README.md). This is 100% coverage of the pinned README lesson index, not 542 independently rewritten or tested Academy lessons. The existing 106-topic curriculum and Agentic Coding masterclass remain separate.

# AI-Engineering-Academy — Application Organization, Content Linking & Quality Audit

> **Scope:** Source-verified map of directory layout, all **26** navigable learning surfaces, the canonical **7-domain AI Engineering taxonomy**, cross-linking & **6-pillar learning layers**, content depth telemetry across all **108** canonical topic blueprints, and automated governance checks (aligned to the PatternForge organization model).

---

## 1. High-Level Application Architecture

```mermaid
flowchart TD
    UI["React Shell (src/App.tsx)"]
    Subjects["Subject Directory & Switch (src/context/subjects.ts)"]
    Tax["Canonical 7-Domain Taxonomy (src/data/aiTaxonomy.ts)"]
    Links["Knowledge Graph & 6-Pillar Map (aiKnowledgeLinkRegistry.ts + sixPillarAiMap.ts)"]
    Multi["Multi-Agent Studio (?multi-agent=1 & Stage 6.6)"]
    Study["Study Notes & Games (src/context/catalog.ts — 978 entries)"]
    Topics["108 Canonical Topic Blueprints (content/topics/*/lesson.json)"]
    Gov["Surface Registry & Ledger (docs/*.json + scripts/*.mjs)"]

    UI --> Subjects
    UI --> Multi
    UI --> Study
    Multi --> Links
    Links --> Tax
    Tax --> Topics
    Gov --> UI
    Gov --> Topics
```

### Top-Level Directory Map

| Path | Responsibility |
| --- | --- |
| `src/App.tsx` | Primary workspace shell (`overview`, `study`, `vlab`, `studio`, `curriculum`, `frontier-ops`, `progress`) plus lazy standalone `?playground=mini` and `?multi-agent=1` routes. |
| `src/components/` | Feature studios, visualizers, simulators, `MultiAgentLearningStudio`, and reusable shared bars (`src/components/shared/SixPillarAiBar.tsx`). |
| `src/context/` | 7-subject directory (`subjects.ts`), 978-entry study catalog (`catalog.ts`), pathway graph (`pathway.ts`), games, and incident simulator (`simulation/evaluate.ts`). |
| `src/data/` | Canonical datasets, 7-domain taxonomy (`aiTaxonomy.ts`), cross-studio knowledge links (`aiKnowledgeLinkRegistry.ts`), 6-pillar map (`sixPillarAiMap.ts`), and `multiAgentLearningData.ts`. |
| `content/topics/` | 108 schema-validated topic blueprints (`content/topic.schema.json` v1.1.0). |
| `examples/` | Runnable Python/test reference implementations mapped per stage (`stage-01` .. `stage-12`). |
| `backend/` | FastAPI code-execution sandbox, citations, ingestion, and retrieval metrics API + pytest suite. |
| `docs/` | Machine-readable surface registry (`learning-surface-registry.json`), quality audit (`learning-content-quality-audit.json`), reconciled ledger (`100_PERCENT_AUDIT_LEDGER.json`), and this completeness note. |

---

## 2. Canonical 7-Domain AI Engineering Taxonomy (`src/data/aiTaxonomy.ts`)

| Order | Domain ID | Label | Progression Tier | Stages | Subjects |
| :---: | --- | --- | --- | --- | --- |
| 1 | `foundations-math` | Python, Math & Data Foundations | Foundation (Beginner) | 1 | `foundations` |
| 2 | `classical-ml` | Data Science & Classical ML | Foundation (Beginner) | 2 | `data` |
| 3 | `deep-learning-llms` | Deep Learning, Transformers & LLMs | Core Engineering (Intermediate) | 3, 4 | `models` |
| 4 | `rag-retrieval` | Embeddings, Search & Production RAG | Core Engineering (Intermediate) | 5 | `models` |
| 5 | `agents-orchestration` | AI Agents & Multi-Agent Systems | Core Engineering (Intermediate) | 6 | `agents` |
| 6 | `protocols-automation` | Protocols, MCP, A2A & Workflows | Production & Scale (Advanced) | 7, 8 | `agents`, `field` |
| 7 | `mlops-production-gov` | MLOps, Observability, Red Teaming & Scale | Production & Scale (Advanced) | 9–12 | `systems`, `interviews` |

---

## 3. Content-Linking Architecture (Non-Duplicative Layers)

1. **Canonical Topic Registry (`content/topics/*/lesson.json` + `content/topic.schema.json`)** — 108 schema-validated records (`npm run validate:topic-contract`).
2. **Unified 7-Domain Taxonomy (`src/data/aiTaxonomy.ts`)** — pure lookup functions (`getDomainForStage`, `getDomainForTopic`, `getDomainsForSubject`).
3. **Cross-Studio Knowledge Graph (`src/data/aiKnowledgeLinkRegistry.ts`)** — typed edges (`prerequisite`, `deep-dive`, `applies-in`, `next`) with explicit progression tiers.
4. **Bidirectional 6-Pillar Learning Flow (`src/data/sixPillarAiMap.ts` + `src/components/shared/SixPillarAiBar.tsx`)** — connects **Explain → Understand → Visualize → Animate → Simulate → Practice** with **Prerequisite ↔ Next Topic** links (mounted in `MultiAgentLearningStudio`).
5. **Study Catalog & Games (`src/context/catalog.ts`)** — 978 study entries, 16 incidents, 36 lab links, 2,958 rendered topic game routes.
6. **Surface Registry & Reconciled Ledger (`docs/learning-surface-registry.json`, `docs/100_PERCENT_AUDIT_LEDGER.json`)** — 26 surfaces, 115 content paths, 38 test files, **0 missing paths**, **0 untested surfaces**.

---

## 4. Content Depth & Zero-Duplication Audit (`108` Canonical Topics · `27` Surfaces)

Verified by `npm run audit:learning-content` and `npm run audit:learning-surfaces`:
- **Structural completeness:** `100%` of 108 topics include `everydayAnalogy`, `mathMadeSimple`, `visual.animation.stages`, `learning.prerequisites`, `practice.scenarioQuiz`, `implementations`, and `failures`.
- **Zero duplication enforced automatically (19 fields + 389 quiz questions):**
  - `0` duplicate values across **9 `lesson.json` fields** (`plainLanguage`, `problem`, `mentalModel`, `everydayAnalogy`, `mathMadeSimple`, `productionImpact`, `scenario`, `successMetric`, `expectedOutput`).
  - `0` duplicate values across **10 bespoke `topicMasteryGuides` fields** (`what`, `whenToUse`, `howItWorks`, `output`, `knowBeforeThinking`, `realWorldApplication`, `origin.before`, `origin.after`, `origin.whyMade`, `configAndKnobs`) for all **108 / 108** canonical topics (`src/data/masteryGuides/stages{1to2,3to6,7to12}.json`), rendered on every topic page by `CanonicalTopicContent.tsx`.
  - `0` duplicate quiz questions across all **389** `scenarioQuiz` questions.
  - `0` double-escaped literal `\\n` bugs (fixed across 7 Stage-12 JSON files: `advanced-retrieval`, `agent-orchestration`, `ai-red-team`, `evaluation-scale`, `inference-performance`, `multimodal-systems`, `protocol-interop`).
  - `0` short (`<70c`) problem statements (expanded `linear-regression` and `regularized-regression`).
  - `mcp-transports` differentiated from `mcp-transport` to focus specifically on production HTTP hardening (TLS/mTLS, proxy buffering, DNS rebinding, graceful pod-drain shutdowns).
- **Taxonomy Positioning & Ordered "Let's Start" Flow:**
  - Added `src/components/LetsStartPathway.tsx` right below the Overview hero, rendering the verified 5-pillar weighted DAG (`20% / 20% / 30% / 15% / 15%`, 20 nodes, 100h) in exact prerequisite order (`L1 Basic` → `L4 FDE Production`).
  - Added `src/components/DagVsCyclicGuide.tsx` (`?dag-vs-cyclic=1` + embedded in Stage 06 `langgraph`) covering Pure DAG vs. Cyclic Graph vs. Hybrid architectures, live execution simulator, word-level glossary (What/When/How/Output/Analogy/Origin), Before→After evolution timeline, 5-question decision wizard, annotated LangGraph code & config table, 6 failure modes, and quiz.
  - Fixed escaped newline paragraph-splitting bug (`.split('\\n\\n')` → `.split('\n\n')`) across **25 `*LessonDetails.tsx` components** so Stages 6–9 display structured multi-paragraph prose cleanly.
- **Depth distribution (`explanation.plainLanguage` length):**
  - `<400 chars`: **0** *(down from 27)*
  - `400–799 chars`: **0** *(down from 27)*
  - `800–1499 chars` & `1500+ chars`: **108 / 108** *(see `docs/learning-content-quality-audit.json` for exact split)*

### Honest Remaining Semantic Review Scope
- Automated structural, duplication, schema, DAG acyclicity, and depth gates are **100% green** across all 108 topics and **27** surfaces.
- Human SME rubric sign-off remains honestly tracked in `docs/learning-content-quality-audit.json`: `multi-agent:studio` & `dag-vs-cyclic:guide` = `expert_depth_complete`, `curriculum:atlas` = `topic_review_in_progress`, remaining 24 surfaces = `not_assessed` (pending manual SME review pass).

---

## 5. Verification & Authoring Loop

When adding or upgrading any surface or topic:
1. Update `docs/learning-surface-registry.json` with exact component, data, API, and test paths.
2. Link into `src/data/aiTaxonomy.ts`, `src/data/aiKnowledgeLinkRegistry.ts`, and `src/data/sixPillarAiMap.ts` rather than duplicating lessons.
3. Run:
   ```bash
   npm run reconcile:ledger
   npm run audit:learning-surfaces
   npm run audit:learning-content
   npm run validate:topic-contract
   npm run validate:curriculum
   npm run typecheck && npm run build
   ```

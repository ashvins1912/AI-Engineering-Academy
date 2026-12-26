# AI-Engineering-Academy — Application Organization, Content Linking & Quality Audit

> **Scope:** Source-verified map of directory layout, all **28** navigable learning surfaces, the canonical **7-domain AI Engineering taxonomy**, cross-linking & **6-pillar learning layers**, content depth telemetry across all **108** canonical topic blueprints, and automated governance checks (aligned to the PatternForge organization model).

---

## 1. High-Level Application Architecture

```mermaid
flowchart TD
    UI["React Shell (src/App.tsx)"]
    Subjects["Subject Directory & Search (src/components/SubjectDirectory.tsx)"]
    Tax["Canonical 7-Domain Taxonomy (src/data/aiTaxonomy.ts)"]
    Links["Knowledge Graph & 6-Pillar Map (aiKnowledgeLinkRegistry.ts + sixPillarAiMap.ts)"]
    Multi["Multi-Agent Studio (?multi-agent=1 & Stage 6.6)"]
    Dag["DAG vs. Cyclic Guide (?dag-vs-cyclic=1 & Stage 6)"]
    Roadmap["Weighted AI/FDE DAG Explorer (?roadmap=fde)"]
    Study["Study Notes & Games (src/context/catalog.ts — 978 entries)"]
    Topics["108 Canonical Topic Blueprints (content/topics/*/lesson.json)"]
    Gov["Surface Registry & Ledger (docs/*.json + scripts/*.mjs)"]

    UI --> Subjects
    UI --> Multi
    UI --> Dag
    UI --> Roadmap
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
| `src/App.tsx` | Primary workspace shell (`overview`, `study`, `vlab`, `studio`, `curriculum`, `frontier-ops`, `progress`) plus lazy standalone `?playground=mini`, `?multi-agent=1`, `?dag-vs-cyclic=1`, and `?roadmap=fde` routes. |
| `src/components/` | Feature studios, visualizers, simulators, `MultiAgentLearningStudio`, `DagVsCyclicGuide`, `WeightedRoadmapExplorer`, `LetsStartPathway`, and shared helpers (`src/components/shared/SixPillarAiBar.tsx`, `src/components/shared/InlineCodeText.tsx`). |
| `src/context/` | 7-subject directory (`subjects.ts`), 978-entry study catalog (`catalog.ts`), pathway graph (`pathway.ts`), games, and incident simulator (`simulation/evaluate.ts`). |
| `src/data/` | Canonical datasets, 7-domain taxonomy (`aiTaxonomy.ts`), weighted 5-pillar DAG (`weightedCurriculumTaxonomy.json`), cross-studio knowledge links (`aiKnowledgeLinkRegistry.ts`), 6-pillar map (`sixPillarAiMap.ts`), `multiAgentLearningData.ts`, `dagVsCyclicData.ts`, and `masteryGuides/`. |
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
3. **Cross-Studio Knowledge Graph (`src/data/aiKnowledgeLinkRegistry.ts`)** — typed edges (`prerequisite`, `deep-dive`, `applies-in`, `next`) with explicit progression tiers (including `?roadmap=fde`, `?dag-vs-cyclic=1`, `?multi-agent=1`, and `?playground=mini`).
4. **Bidirectional 6-Pillar Learning Flow (`src/data/sixPillarAiMap.ts` + `src/components/shared/SixPillarAiBar.tsx`)** — connects **Explain → Understand → Visualize → Animate → Simulate → Practice** with **Prerequisite ↔ Next Topic** links (mounted in `MultiAgentLearningStudio`).
5. **Study Catalog & Games (`src/context/catalog.ts`)** — 978 study entries, 16 incidents, 36 lab links, 2,958 rendered topic game routes.
6. **Surface Registry & Reconciled Ledger (`docs/learning-surface-registry.json`, `docs/100_PERCENT_AUDIT_LEDGER.json`)** — **28 surfaces**, **132 content paths**, **42 test files** (**174 unique paths**), **0 missing paths**, **0 untested surfaces**.

---

## 4. Content Depth & Zero-Duplication Audit (`108` Canonical Topics · `28` Surfaces)

Verified by `npm run audit:learning-content` and `npm run audit:learning-surfaces`:
- **Structural completeness:** `100%` of 108 topics include `everydayAnalogy`, `mathMadeSimple`, `visual.animation.stages`, `learning.prerequisites`, `practice.scenarioQuiz`, `implementations`, and `failures`.
- **Zero duplication enforced automatically (39 fields + 389 quiz questions):**
  - `0` duplicate values across **19 single-value `lesson.json` fields** (`plainLanguage`, `problem`, `mentalModel`, `everydayAnalogy`, `mathMadeSimple`, `productionImpact`, `scenario`, `successMetric`, `expectedOutput`, `workedExample.problem`, `workedExample.input`, `visual.animation.objective`, `practice.guided`, `practice.independent`, `practice.realWorld`, `practice.expertExtension`, `practice.guidedExercise.title`, `practice.guidedExercise.instructions`, `practice.miniAppIntegration.projectGoal`).
  - `0` duplicate values across **10 `lesson.json` array/item fields** (`learning.outcomes`, `explanation.limitations`, `architecture.trustBoundaries`, `architecture.failurePaths`, `failures[].name`, `failures[].symptom`, `failures[].rootCause`, `failures[].recovery`, `failures[].regressionTest`, `learning.glossary[].definition`) across Stages 1–5, Stage 7 (`mcp-transports` vs `mcp-transport`), and cross-stage collisions (`patterns` vs `event-driven`).
  - `0` duplicate values across **10 bespoke `topicMasteryGuides` fields** (`what`, `whenToUse`, `howItWorks`, `output`, `knowBeforeThinking`, `realWorldApplication`, `origin.before`, `origin.after`, `origin.whyMade`, `configAndKnobs`) for all **108 / 108** canonical topics (`src/data/masteryGuides/stages{1to2,3to6,7to12}.json`), rendered on every topic page by `CanonicalTopicContent.tsx` and collapsibly inside Stage 6–9 specialist views via `TopicLessonDetailView.tsx`.
  - `0` duplicate quiz questions across all **389** `scenarioQuiz` questions.
  - `0` double-escaped literal `\\n` bugs (fixed across 7 Stage-12 JSON files: `advanced-retrieval`, `agent-orchestration`, `ai-red-team`, `evaluation-scale`, `inference-performance`, `multimodal-systems`, `protocol-interop`).
  - `0` short (`<70c`) problem statements (expanded `linear-regression` and `regularized-regression`).
  - `mcp-transports` differentiated completely from `mcp-transport` across `outcomes`, `limitations`, `trustBoundaries`, `failurePaths`, `workedExample`, `failures`, `practice`, `assessment`, `codeWalkthrough`, and `glossary` to focus specifically on production HTTP edge hardening (proxy-aware TLS, `X-Forwarded-*`, SSE proxy buffering, rolling-deploy stream drains, east-west pod auth).
- **Shared Component Refactor, UI, Search & Rendering Enhancements:**
  - Refactored all **30** duplicated Stage 6–9 `*LessonDetails.tsx` components onto a single shared `src/components/shared/TopicLessonDetailView.tsx` preserving every custom heading, kicker, math label, glossary toggle, and `LiveRanking` banner — adding `InlineCodeText`, deterministic `rotateOptions` quiz shuffling, and a collapsible Complete Topic Mastery Reference card across all 30 views.
  - Added shared `src/components/shared/InlineCodeText.tsx` (+ `InlineCodeText.css`) wired across `CanonicalTopicContent.tsx`, `TopicLessonDetailView.tsx`, `ParagraphHelp.tsx`, `TokenStreamTypewriter.tsx`, `DagVsCyclicGuide.tsx`, `WeightedRoadmapExplorer.tsx`, `InteractiveCurriculumModule.tsx`, `TopicLearningStudio.tsx`, `MLRoadmap2026Studio.tsx`, `AiToolsProtocolsStudio.tsx`, `HarnessEngineeringStudio.tsx`, `DataScienceEngineeringStudio.tsx`, and `src/context/Study.tsx` so inline markdown backtick spans render cleanly as `<code>` chips across the entire app (and removed stray `*word*` emphasis asterisks in `dagVsCyclicData.ts` and `content/topics/`).
  - Mounted interactive **Weighted AI/FDE DAG Roadmap Explorer** (`src/components/WeightedRoadmapExplorer.tsx` at `?roadmap=fde`), linked from the Overview hero, `LetsStartPathway.tsx`, `aiKnowledgeLinkRegistry.ts`, and Subject Directory search.
  - Added curated `FEATURED_LABS` search hits inside `src/components/SubjectDirectory.tsx` so searching `"dag"`, `"multi-agent"`, `"roadmap"`, `"fde"`, or `"50"` surfaces standalone studios directly.
  - Fixed desktop `.top-nav` vertical scrollbar artifact (`overflow-y: hidden; scrollbar-width: none`) in `src/styles.css`.
- **Taxonomy Positioning & Ordered "Let's Start" Flow:**
  - Added `src/components/LetsStartPathway.tsx` right below the Overview hero, rendering the verified 5-pillar weighted DAG (`20% / 20% / 30% / 15% / 15%`, 20 nodes, 100h) in exact prerequisite order (`L1 Basic` → `L4 FDE Production`).
  - Added `src/components/DagVsCyclicGuide.tsx` (`?dag-vs-cyclic=1` + embedded in Stage 06 `langgraph`) covering Pure DAG vs. Cyclic Graph vs. Hybrid architectures, live execution simulator, word-level glossary (What/When/How/Output/Analogy/Origin), Before→After evolution timeline, 5-question decision wizard, annotated LangGraph code & config table, 6 failure modes, and quiz.
  - Eliminated escaped newline paragraph-splitting risk (`.split('\\n\\n')` → `.split(/\n\s*\n/)` centralized inside `TopicLessonDetailView.tsx` and `ParagraphHelp.tsx`).
- **Depth distribution (`explanation.plainLanguage` length):**
  - `<400 chars`: **0** *(down from 27)*
  - `400–799 chars`: **0** *(down from 27)*
  - `800–1499 chars`: **59**
  - `1500+ chars`: **49**

### Honest Remaining Semantic Review Scope
- Automated structural, **39-field zero-duplication**, schema, DAG acyclicity, and depth gates are **100% green** across all 108 topics and **28** surfaces.
- Human SME rubric sign-off remains honestly tracked in `docs/learning-content-quality-audit.json`: `multi-agent:studio`, `dag-vs-cyclic:guide`, & `weighted-roadmap:fde` = `expert_depth_complete`, `curriculum:atlas` = `topic_review_in_progress`, remaining **24** surfaces = `not_assessed` (pending manual SME review pass).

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

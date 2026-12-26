# AI Engineering, Agentic AI & FDE — Weighted Curriculum DAG

> **Source of truth:** [`src/data/weightedCurriculumTaxonomy.json`](../src/data/weightedCurriculumTaxonomy.json) (schema: [`weightedCurriculumTaxonomy.schema.json`](../src/data/weightedCurriculumTaxonomy.schema.json)) · **Validator:** `npm run validate:weighted-taxonomy`
> **Weightage:** `20% / 20% / 30% / 15% / 15%` across **5 pillars**, **20 nodes (`4 / 4 / 6 / 3 / 3`)**, **100 hours (`20h / 20h / 30h / 15h / 15h`)**, **strictly acyclic DAG** mapped to live `AI-Engineering-Academy` topics.

---

## 1. High-Level Visual Roadmap (Level 1 → Level 4 DAG)

```mermaid
flowchart LR
    subgraph P1["Pillar 1 · Foundations & GenAI (20% · 20h)"]
        T11["1.1 Tokenization & Economics (L1)"]
        T12["1.2 Embeddings & Geometry (L1)"]
        T13["1.3 Prompts & Pydantic (L1)"]
        T14["1.4 Resilient Async Gateway (L2)"]
    end

    subgraph P2["Pillar 2 · Retrieval & Knowledge (20% · 20h)"]
        T21["2.1 Ingestion & Chunking (L2)"]
        T22["2.2 Hybrid Search & ACLs (L2)"]
        T23["2.3 Rerank & Citations (L2)"]
        T24["2.4 GraphRAG & CAG (L3)"]
    end

    subgraph P3["Pillar 3 · Agentic AI & Orchestration (30% · 30h)"]
        T31["3.1 Tool Calling & ReAct (L2)"]
        T32["3.2 MCP Servers & Security (L2)"]
        T33["3.3 LangGraph State & Checkpoints (L3)"]
        T34["3.4 Multi-Agent Topologies (L3)"]
        T35["3.5 Memory & Context (L3)"]
        T36["3.6 HITL & Event Sagas (L4)"]
    end

    subgraph P4["Pillar 4 · LLMOps & Evaluation (15% · 15h)"]
        T41["4.1 Evals & LLM-as-Judge (L2)"]
        T42["4.2 OTel Tracing & Caching (L3)"]
        T43["4.3 Security & Red Teaming (L3)"]
    end

    subgraph P5["Pillar 5 · FDE & Production Systems (15% · 15h)"]
        T51["5.1 Scoping & ROI Modeling (L4)"]
        T52["5.2 Legacy & VPC Deploy (L4)"]
        T53["5.3 Canary & Handover (L4)"]
    end

    T11 --> T12 --> T21 --> T22 --> T23 --> T24 --> T51
    T11 --> T13 --> T14 --> T22
    T13 --> T31 --> T32 --> T43 --> T52
    T14 --> T31 --> T33 --> T34 --> T36 --> T52 --> T53
    T23 --> T33
    T23 --> T41 --> T42 --> T52
    T31 --> T41
    T33 --> T35 --> T36
    T22 --> T35
    T34 --> T42
    T34 --> T51 --> T53
    T41 --> T51
```

---

## 2. Pillar Weightage Summary

| # | Pillar | Weight | Nodes | Hours | Difficulty Span | Core Tooling |
| :---: | --- | ---: | ---: | ---: | --- | --- |
| 1 | Foundations & Generative AI Core | **20%** | 4 | 20h | L1 → L2 | Python, tiktoken, Pydantic, FastAPI, Redis |
| 2 | Retrieval & Knowledge Systems | **20%** | 4 | 20h | L2 → L3 | PostgreSQL/pgvector, BM25, Cross-Encoder, Redis |
| 3 | Agentic AI & Orchestration | **30%** | 6 | 30h | L2 → L4 | LangGraph, MCP, PostgreSQL, Redis, Pydantic |
| 4 | AI Engineering, LLMOps & Evaluation | **15%** | 3 | 15h | L2 → L3 | pytest, OpenTelemetry, Redis, FastAPI |
| 5 | Forward Deployed Engineering & Production | **15%** | 3 | 15h | L4 | Docker, FastAPI, PostgreSQL/pgvector, OTel |
| **Total** | **5 Pillars** | **100%** | **20** | **100h** | **L1 → L4** | **Full Production Stack** |

---

## 3. Complete 20-Node Module Index

| ID | Topic | Tier | Hours | Prerequisites | Capstone Artifact | Linked Academy Topics |
| --- | --- | --- | ---: | --- | --- | --- |
| `1.1` | LLM Mechanics, Tokenization & Inference Economics | L1 Basic | 5h | — | `token_budget.py` | `tokenization`, `decoder`, `sampling`, `inference` |
| `1.2` | Embeddings & Semantic Geometry | L1 Basic | 4h | `1.1` | `embed_client.py` | `vectors`, `embeddings`, `rag-embeddings` |
| `1.3` | Prompt Engineering & Structured Outputs (Pydantic) | L1 Basic | 5h | `1.1` | `structured_extractor.py` | `python-core`, `sampling`, `agent-loop` |
| `1.4` | Resilient Async LLM API Integration | L2 Intermediate | 6h | `1.3` | Dockerized FastAPI Gateway | `containers`, `slos`, `cost` |
| `2.1` | Document Ingestion, Layout Parsing & Chunking | L2 Intermediate | 5h | `1.2` | `ingest_pipeline.py` | `ingestion`, `chunking`, `visual-rag` |
| `2.2` | Vector DBs, Hybrid Search & ACL Pre-Filtering | L2 Intermediate | 5h | `2.1`, `1.4` | `hybrid_retriever.py` + SQL | `vector-db`, `retrieval`, `tenant-security` |
| `2.3` | Reranking, Grounded Citations & Abstention Gates | L2 Intermediate | 5h | `2.2` | Grounded `/v1/ask` API | `reranking`, `generation`, `prompt-injection` |
| `2.4` | Advanced Knowledge: GraphRAG & CAG | L3 Advanced | 5h | `2.3` | `knowledge_router.py` | `graphrag`, `agentic-rag`, `multimodal-rag` |
| `3.1` | Tool Calling & Bounded ReAct Agent Loops | L2 Intermediate | 5h | `1.3`, `1.4` | `agent_loop.py` | `agent-loop`, `planning`, `tooling` |
| `3.2` | Model Context Protocol (MCP) Servers & Security | L2 Intermediate | 5h | `3.1` | Containerized MCP server | `mcp-architecture`, `mcp-primitives`, `mcp-security`, `mcp-transports` |
| `3.3` | Stateful Graph Orchestration (LangGraph) | L3 Advanced | 5h | `3.1`, `2.3` | LangGraph refund service | `state`, `langgraph`, `durable` |
| `3.4` | Multi-Agent Topologies (Supervisor/Swarm/Reflection) | L3 Advanced | 6h | `3.3` | Multi-agent blueprint & graph | `patterns`, `frameworks`, `a2a` |
| `3.5` | Memory Architecture & Context Engineering | L3 Advanced | 4h | `3.3`, `2.2` | `memory_manager.py` | `memory`, `tenant-security` |
| `3.6` | HITL, Approvals & Durable Event Sagas | L4 FDE Prod | 5h | `3.4`, `3.5` | Audit-logged HITL service | `human-loop`, `event-driven`, `workflow-patterns` |
| `4.1` | Deterministic vs. LLM-as-a-Judge Evaluation Suites | L2 Intermediate | 5h | `2.3`, `3.1` | `eval_runner.py` + golden set | `rag-eval`, `agent-eval`, `eval-ci` |
| `4.2` | Observability, OTel Tracing & Semantic Caching | L3 Advanced | 5h | `3.4`, `4.1` | `telemetry.py` + cache | `tracing`, `slos`, `cost` |
| `4.3` | AI Security, Guardrails & Red Teaming | L3 Advanced | 5h | `3.2`, `4.1` | Guardrail + 20-case suite | `prompt-injection`, `tool-security`, `ai-red-team` |
| `5.1` | FDE Discovery, Scoping & Cost/ROI Modeling | L4 FDE Prod | 5h | `2.4`, `3.4`, `4.1` | FDE Scoping Packet (ADR) | `capstone-design`, `enterprise-governance` |
| `5.2` | Legacy Integration & On-Prem / VPC Deployment | L4 FDE Prod | 5h | `3.6`, `4.2`, `4.3` | `docker-compose.prod.yml` | `infra`, `kubernetes`, `capstone-build`, `capstone-delivery` |
| `5.3` | Rapid Client Prototyping, Canary & Handover | L4 FDE Prod | 5h | `5.1`, `5.2` | Delivery & Handover Pack | `cicd`, `rollouts`, `incidents`, `advanced-practicum` |

> Every node's full **6 attributes** (`coreConcepts`, `realWorldApplications`, `prerequisites`, `learningFlow.mentalModel`, `learningFlow.guidedLab`, `learningFlow.failureSimulation`, `learningFlow.capstoneArtifact`) are stored cleanly in [`weightedCurriculumTaxonomy.json`](../src/data/weightedCurriculumTaxonomy.json) for database ingestion, UI rendering, and automated validation.

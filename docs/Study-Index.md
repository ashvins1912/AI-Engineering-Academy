# Study context index

Open **Study notes & practice games** on the home screen. Search for an ID below or append `?study=<ID>` to the Academy URL. The target column identifies the linked reader or next note. Each section includes a short context cue. Full explanations, code, questions and simulations are available inside the reader.

[How the content and engines connect](Study-Context.md)

| Collection | Entries | Decisions | Sequences |
| --- | ---: | ---: | ---: |
| AI & ML | 157 | 157 | 157 |
| FDE | 36 | 36 | 36 |
| AI systems | 6 | 15 | 5 |
| Patterns | 20 | 0 | 20 |
| Handbook | 24 | 0 | 0 |
| Agent interviews | 20 | 0 | 0 |
| Spring AI | 10 | 0 | 0 |
| Field game | 9 | 20 | 0 |
| Incident game | 16 | 0 | 0 |
| Engine notes | 2 | 2 | 2 |
| From Scratch | 542 | 542 | 542 |
| Agentic coding | 30 | 30 | 30 |
| Core | 106 | 106 | 106 |

## AI & ML

| ID | Topic | Context | Target |
| --- | --- | --- | --- |
| `hub:python-data-model` | Python data structures for datasets | AI work starts with data. You need to represent records, transform them safely and reason about missing or invalid values before a model ever sees them. | `stage-1:python-core` |
| `hub:numpy-arrays` | NumPy arrays, shapes and vectorization | Neural networks and many ML algorithms operate on arrays of numbers. NumPy gives you fast array operations and makes dimensions explicit. | `stage-1:numpy-pandas` |
| `hub:linear-algebra` | Vectors, matrices and dot products | A model turns input features into predictions using weights. Vectors and matrices are the language used to describe those calculations. | `stage-1:vectors` |
| `hub:probability-bayes` | Probability and Bayes theorem | Models make decisions under uncertainty. Probability gives a disciplined way to represent uncertainty and update beliefs when evidence arrives. | `stage-1:probability` |
| `hub:gradient-descent` | Derivatives, gradients and gradient descent | Training is an optimization problem: adjust parameters so a defined loss becomes smaller. | `stage-1:optimization` |
| `hub:data-cleaning` | Cleaning, missing values and outliers | Real data contains missing values, duplicates, inconsistent units and invalid records. Poor input quality becomes poor model quality. | `stage-1:data-quality` |
| `hub:python-functions-tests` | Python functions, typing and unit tests | AI prototypes become production services. Small, typed, testable functions make data transformations easier to debug and reuse. | `stage-1:python-core` |
| `hub:sql-for-ml` | SQL for analytical datasets and feature extraction | Most business data lives in relational tables. ML engineers need reliable joins, aggregations and time-bounded feature queries. | `stage-2:feature-engineering` |
| `hub:feature-engineering` | Feature engineering and leakage-safe pipelines | Good features express useful domain signals. Poor feature definitions create leakage, brittle inference and misleading validation scores. | `stage-2:feature-engineering` |
| `hub:statistics-for-ml` | Descriptive statistics, sampling and uncertainty | A model can only be trusted when you understand how its data was collected, how representative the sample is and how much uncertainty surrounds a measured result. | `stage-1:probability` |
| `hub:data-contracts-validation` | Data contracts, schema validation and reproducible pipelines | Training pipelines fail silently when upstream columns change, timestamps shift, categories drift or invalid records enter the feature matrix. | `stage-1:data-quality` |
| `hub:linear-regression` | Linear regression from intuition to model | Regression predicts a continuous value such as delivery time, demand or house price. | `stage-2:linear-regression` |
| `hub:logistic-regression` | Logistic regression and classification | Classification predicts a category such as churn/no churn or fraud/not fraud. | `stage-2:logistic-regression` |
| `hub:decision-tree` | Decision trees and information gain | Trees learn readable if/then rules and handle non-linear feature interactions. | `stage-2:trees` |
| `hub:random-forest-boosting` | Random forests versus gradient boosting | Ensembles combine multiple weak or unstable models to improve predictive performance. | `stage-2:ensemble-learning` |
| `hub:kmeans` | K-Means clustering | Clustering groups similar records when labels are unavailable, such as customer segments. | `stage-2:clustering` |
| `hub:pca-evaluation` | PCA, cross-validation and leakage | High-dimensional data can be noisy and hard to visualize. Evaluation design tells you whether performance is likely to hold on unseen data. | `stage-2:pca` |
| `hub:svm-naive-bayes` | Support Vector Machines and Naive Bayes | Different algorithms encode different assumptions. SVMs seek separating margins; Naive Bayes uses conditional probability with a simplifying independence assumption. | `stage-2:svm-knn` |
| `hub:metrics-calibration` | Confusion matrices, PR-AUC and probability calibration | A model score is not a product decision. Metrics reveal which errors happen, and calibration tests whether predicted probabilities match observed frequencies. | `stage-2:metrics` |
| `hub:regularization-model-selection` | Regularization, bias–variance trade-off and model selection | A model that memorizes training examples may look excellent in a notebook and fail on new customers, devices or time periods. | `stage-2:regularized-regression` |
| `hub:imbalance-threshold-calibration` | Imbalanced learning, threshold selection and calibration | In fraud, safety and medical triage, the positive class is rare and false positives and false negatives have very different costs. | `stage-2:metrics` |
| `hub:neuron-mlp` | A neuron and a multilayer perceptron | Neural networks learn layered numerical transformations that can represent complex patterns. | `stage-3:perceptron` |
| `hub:backprop-pytorch` | Loss, backpropagation and Adam | Backpropagation computes how parameters affect the loss. An optimizer uses those gradients to update parameters. | `stage-3:backprop` |
| `hub:cnn` | Convolutional neural networks | Images have local spatial patterns. CNNs reuse filters across image locations to detect edges, textures and shapes. | `stage-3:cnn` |
| `hub:transformer-attention` | Transformers and self-attention | Transformers are the core architecture behind many modern language models. Attention lets each token build a representation using information from other tokens. | `stage-4:attention` |
| `hub:transfer-learning` | Transfer learning and fine-tuning vision models | Training a deep network from scratch can require huge datasets and compute. Transfer learning reuses features learned from a large source dataset. | `stage-3:training` |
| `hub:sequence-models` | RNNs, LSTMs and sequence modelling | Some data has order and temporal dependencies: sensor readings, text and event streams. Sequence models process information across steps. | `stage-3:sequence` |
| `hub:deep-learning-optimization` | Learning-rate schedules, optimizers and gradient diagnostics | Deep networks can fail to learn even when the architecture is sensible. Optimization settings determine whether gradients make useful progress. | `stage-3:optimizers` |
| `hub:deep-learning-regularization` | Dropout, weight decay, normalization and early stopping | Large networks have enough capacity to memorize training data. Generalization requires controlling effective capacity and stabilizing optimization. | `stage-3:optimizers` |
| `hub:tokens-embeddings` | Tokenization, embeddings and context windows | LLMs do not read words as humans do. They process token IDs and numerical representations within a limited context. | `stage-4:tokenization` |
| `hub:prompting-structured-output` | Prompt design and structured outputs | An LLM application needs predictable inputs and outputs, not just a clever prompt. | `stage-5:generation` |
| `hub:rag-pipeline` | RAG end to end: ingestion to grounded answer | A language model may not know private, recent or organization-specific facts. RAG retrieves evidence at question time and supplies it to the model. | `stage-5:retrieval` |
| `hub:rag-evaluation-security` | RAG evaluation, reranking and safety | A demo that answers one PDF correctly is not evidence of a reliable retrieval system. You need repeatable evaluation and security boundaries. | `stage-10:prompt-injection` |
| `hub:agents-tools` | Tool calling and bounded agent loops | Some tasks require actions such as searching a database, checking an order or calling an API. Tool use connects a model to controlled software capabilities. | `stage-7:mcp-primitives` |
| `hub:vector-databases-embeddings` | Embedding models, vector databases and hybrid search | RAG quality depends on finding relevant evidence. Embeddings and vector indexes support semantic retrieval, while keyword search catches exact terms and identifiers. | `stage-5:vector-db` |
| `hub:fine-tuning-vs-rag` | Fine-tuning versus RAG versus prompt engineering | Teams often fine-tune a model when the real need is retrieval, or build a RAG system when the need is consistent output behavior. Choosing the right adaptation saves cost and complexity. | `stage-4:finetuning` |
| `hub:llm-inference-decoding` | LLM inference: logits, sampling, temperature and decoding | A language model produces a probability distribution over the next token. Decoding policy determines how that distribution becomes text. | `stage-4:sampling` |
| `hub:rag-chunking-context-design` | RAG chunking, metadata filters and context assembly | Retrieval quality is often limited by how documents are segmented and filtered, not by the language model’s ability to write a fluent answer. | `stage-5:chunking` |
| `hub:fastapi-serving` | Serve an ML model with FastAPI | A trained model becomes useful when another application can call it through a stable, validated interface. | `stage-9:serving` |
| `hub:docker-resource-planning` | Docker, deployment and resource budgets | AI services have different CPU, memory, storage and startup needs. Containerization makes dependencies repeatable, while capacity planning prevents crashes. | `stage-9:containers` |
| `hub:llm-observability` | Observability for AI applications | Traditional uptime does not tell you whether an AI answer is useful, grounded or safe. Observe both software reliability and model quality. | `stage-10:tracing` |
| `hub:ai-security` | AI application security and guardrails | LLMs can be manipulated by malicious instructions, and AI systems often connect to private data and powerful tools. | `stage-10:prompt-injection` |
| `hub:model-registry-reproducibility` | Experiment tracking, model registry and reproducible builds | A model file alone is not a reproducible release. Teams need to know which data, code, parameters and evaluation produced it. | `stage-9:registry` |
| `hub:drift-monitoring-rollback` | Data drift, concept drift and safe rollback | Production data changes. A model can remain online and return valid responses while becoming less useful or unfair. | `stage-9:rollouts` |
| `hub:ml-ci-cd-canary` | ML CI/CD, model release gates and canary deployment | A model release changes code, data assumptions, artifacts and runtime behavior. A successful training run is not sufficient evidence to promote it. | `stage-9:rollouts` |
| `hub:ai-slo-cost-capacity` | AI service SLOs, inference cost and capacity planning | A model feature can be accurate and still fail users through slow tail latency, exhausted quotas, memory spikes or unpredictable inference cost. | `stage-10:slos` |
| `hub:rag-ingestion-pipeline` | Production document ingestion: parsing, OCR and provenance | RAG quality begins before embeddings. If ingestion loses tables, page boundaries, reading order or source metadata, retrieval cannot reliably recover the evidence. | `stage-5:ingestion` |
| `hub:rag-document-chunking` | Document-aware chunking: structure, overlap and semantic boundaries | Chunking decides what the retriever can see as one evidence unit. Poor boundaries split definitions from conditions or combine unrelated topics. | `stage-5:chunking` |
| `hub:rag-embedding-vector-search` | Embedding models, vector geometry and vector index trade-offs | Semantic retrieval maps text into vectors so conceptually similar passages can be found even when query and document use different words. | `stage-5:rag-embeddings` |
| `hub:rag-bm25-hybrid-search` | BM25 lexical retrieval and hybrid search with rank fusion | Dense embeddings capture semantic similarity but may miss exact identifiers, error codes, product names and rare technical terms. | `stage-5:retrieval` |
| `hub:rag-reranking-grounding` | Cross-encoder reranking, context selection and citation grounding | The top retrieved passages are candidates, not proof. Reranking and evidence checks help choose passages that directly answer the query. | `stage-5:reranking` |
| `hub:rag-graphrag` | GraphRAG: entities, relationships and multi-hop retrieval | Some questions require connecting facts spread across multiple documents, such as which service depends on a component owned by a team. | `stage-5:graphrag` |
| `hub:rag-visual-multimodal` | Visual RAG: retrieving evidence from diagrams, tables and scanned pages | Important knowledge often lives in architecture diagrams, charts, screenshots and complex tables that plain text extraction cannot represent. | `stage-5:visual-rag` |
| `hub:rag-evaluation-framework` | RAG evaluation: recall, faithfulness, relevance and answerability | A fluent answer can be wrong because the right evidence was never retrieved, the context was ignored or the question had no supported answer. | `stage-5:rag-eval` |
| `hub:rag-security-tenant-isolation` | Multi-tenant RAG security: authorization, isolation and deletion | A retrieval leak can expose private documents even when the final UI hides the result. Security must be enforced at every storage and retrieval boundary. | `stage-10:tenant-security` |
| `hub:slrag-memory-loop` | What self-learning means in a RAG system | A useful knowledge assistant must do more than retrieve isolated chunks. It needs a controlled way to connect new evidence with existing knowledge, record what changed and expose unresolved questions. The term self-learning is often used too loosely, so engineers must define exactly what is updated. | `stage-6:memory` |
| `hub:slrag-reflection-design` | Designing reflections: novelty, connection and open questions | A reflection is valuable only when it adds a useful relationship or identifies a genuine gap. Generic summaries create more tokens and more retrieval noise without improving the knowledge base. | `stage-6:memory` |
| `hub:slrag-consolidation-lineage` | Consolidation, summary lineage and stale knowledge | As reflections accumulate, retrieval can become noisy and repetitive. Consolidation compresses recurring patterns, but a summary that loses its source links becomes impossible to verify or safely update. | `stage-6:memory` |
| `hub:slrag-celery-workflows` | Asynchronous reflection with Celery and Redis | Embedding and LLM calls are slow and failure-prone. Running reflection inside an ingestion request makes API latency unpredictable and couples user-facing availability to model availability. | `stage-8:durable` |
| `hub:slrag-idempotency-races` | Idempotency, duplicate delivery and consolidation races | Celery tasks may be delivered more than once, workers may crash after committing but before acknowledging, and multiple tasks may decide to consolidate the same reflections. Correctness must survive these events. | `stage-8:durable` |
| `hub:slrag-weighted-retrieval` | Retrieving raw evidence, reflections and summaries safely | Derived reflections and summaries can improve discovery, but they are more abstract and may contain synthesis errors. A ranking boost must not allow a generated summary to outrank primary evidence without control. | `stage-5:retrieval` |
| `hub:slrag-api-database-contracts` | FastAPI, PostgreSQL and pgvector implementation contracts | A prototype becomes maintainable when API contracts, database constraints and model adapters are explicit. A single script with embedded credentials and ad hoc SQL is difficult to test or upgrade. | `stage-9:serving` |
| `hub:slrag-evaluation-security` | Evaluating self-learning quality, security and operational health | A system that produces more reflections is not necessarily learning better. Derived knowledge can amplify mistakes, leak data or become stale unless the full lifecycle is measured and secured. | `stage-12:evaluation-scale` |
| `hub:slrag-capstone-defense` | Capstone: build and defend a self-learning RAG platform | An engineering capstone must demonstrate a working system and the reasoning behind its trade-offs. Copying a Docker Compose file is not evidence that the architecture is correct. | `stage-12:advanced-practicum` |
| `hub:rt-rag-hybrid-rrf-reranking` | Hybrid search with PostgreSQL full-text search, RRF and a local cross-encoder | Dense vector retrieval is good at semantic similarity but can miss exact identifiers, acronyms, error codes, version strings and rare product names. Lexical retrieval catches exact terms, while a cross-encoder can distinguish passages that are merely related from passages that answer the question. | `stage-5:reranking` |
| `hub:rt-rag-crag-self-rag` | Corrective RAG and Self-RAG: relevance grading, query rewriting and grounded fallback | A retrieval system can return plausible but irrelevant passages, or no evidence at all. If the generator treats every retrieved chunk as authoritative, it may confidently answer from noise or invent missing facts. | `stage-5:agentic-rag` |
| `hub:rt-rag-redis-semantic-cache` | Semantic caching with Redis vector search, TTLs and safe invalidation | Repeated or paraphrased questions can trigger expensive embedding, reranking and Ollama generation calls. A semantic cache can reuse a previous answer when the new question is sufficiently similar, but unsafe cache reuse can return stale or unauthorized information. | `stage-12:advanced-retrieval` |
| `hub:rt-rag-hyde-query-transformation` | HyDE query transformation: hypothetical documents and evidence-grounded retrieval | Short questions such as “How does retry jitter work?” may embed very differently from detailed engineering passages. Query transformation can bridge the vocabulary and structure gap between a short question and the documents that answer it. | `stage-5:retrieval` |
| `hub:agentic-system-fundamentals` | What is an AI agent? Models, policies, tools and environments | An LLM response is not automatically an agent. Agentic systems repeatedly observe state, select actions and use feedback to make progress toward a goal. | `stage-6:agent-loop` |
| `hub:agent-loop-control` | The agent loop: observe, decide, act, verify and stop | Most agent failures are control failures: repeated tool calls, stale state, incorrect assumptions or actions that are never verified. | `stage-6:agent-loop` |
| `hub:agent-tool-contracts` | Tool calling, JSON schemas and least-privilege tool design | Tools turn language-model suggestions into real actions. A vague or overpowered tool interface creates security and reliability risks. | `stage-7:mcp-primitives` |
| `hub:agent-planning-decomposition` | Task decomposition, planning and plan verification | Complex requests are easier to execute when they are broken into observable steps with dependencies, completion criteria and fallback paths. | `stage-6:planning` |
| `hub:agent-workflows-state-machines` | Workflow orchestration, state machines and durable checkpoints | Long-running agent tasks may pause, fail or resume. Without explicit workflow state, retries can repeat actions and lose important decisions. | `stage-6:state` |
| `hub:agent-memory-context` | Agent memory: working state, episodic records and retrieval | Long-running tasks exceed a single context window. Agents need a deliberate way to preserve relevant facts without treating every past message as truth. | `stage-6:memory` |
| `hub:multi-agent-coordination` | Multi-agent architectures: supervisor, specialists and handoffs | Some tasks benefit from specialized roles, but multiple agents add communication overhead, duplicated work and more failure modes. | `stage-12:agent-orchestration` |
| `hub:agent-human-approval` | Human-in-the-loop approval and risk-tiered autonomy | An agent may draft, recommend or execute. The appropriate autonomy depends on impact, reversibility and the user’s authority. | `stage-6:human-loop` |
| `hub:agent-security-prompt-injection` | Agent security: prompt injection, tool abuse and data boundaries | Agents consume untrusted web pages, files and tool results while holding capabilities. An attacker can use content to manipulate the agent into misusing those capabilities. | `stage-10:prompt-injection` |
| `hub:agent-evaluation-tracing` | Agent evaluation: task success, trajectory quality and trace analysis | A fluent final answer can hide a failed process: wrong tools, wasted calls, unsafe actions or unverified completion. | `stage-6:agent-eval` |
| `hub:agent-production-architecture` | Production agent architecture: queues, isolation, budgets and observability | A production agent is a distributed application with state, tools and failure modes—not a single model call in an HTTP handler. | `stage-6:patterns` |
| `hub:agent-protocols-interoperability` | Agent interoperability and MCP concepts: hosts, clients and tool servers | As agent systems grow, tools need consistent discovery and invocation contracts. Protocols reduce custom glue but do not replace authorization or trust decisions. | `stage-12:protocol-interop` |
| `hub:agentic-capstone` | Capstone: design a secure multi-step research and action agent | A production-ready agent must combine useful planning with strict boundaries, measurable quality and recoverable execution. | `stage-12:advanced-practicum` |
| `hub:mcp-fundamentals-architecture` | MCP fundamentals: why the protocol exists and its architecture | Agent applications often integrate each data source and tool through a custom adapter. Every integration repeats discovery, schema, transport, error and lifecycle logic. MCP defines a common protocol boundary so hosts can connect to multiple capability servers without hard-coding every integration. | `stage-7:mcp-architecture` |
| `hub:mcp-jsonrpc-lifecycle` | MCP message lifecycle: JSON-RPC, initialization and capability negotiation | Interoperability depends on more than agreeing on endpoint URLs. Both sides must agree on protocol version, supported capabilities, request/response shapes and lifecycle behavior. | `stage-7:mcp-advanced` |
| `hub:mcp-transports-stdio-http` | MCP transports: stdio, Streamable HTTP and connection design | A protocol can be correct while its transport is unreliable or unsafe. Transport choice changes process management, authentication, network exposure and operational behavior. | `stage-7:mcp-transport` |
| `hub:mcp-tools-resources-prompts` | MCP capabilities: tools, resources, prompts and subscriptions | Good MCP integrations expose capabilities with clear semantics. Choosing the wrong primitive makes authorization, user experience and caching harder to reason about. | `stage-7:mcp-primitives` |
| `hub:mcp-server-implementation` | Build an MCP server: tool contracts, validation and deterministic handlers | A useful MCP server is a well-engineered API boundary. The protocol wrapper should remain thin while business logic, validation and authorization stay testable and deterministic. | `stage-7:mcp-advanced` |
| `hub:mcp-security-trust-boundaries` | MCP security: authentication, authorization, consent and untrusted content | MCP connects an AI host to capabilities that may access private data or cause side effects. A protocol-compliant server can still be malicious, compromised, misconfigured or over-privileged. | `stage-7:mcp-security` |
| `hub:mcp-errors-cancellation-reliability` | MCP reliability: errors, timeouts, cancellation, progress and recovery | A remote tool can be slow, unavailable, partially successful or disconnected after a side effect. Without explicit failure semantics, agents retry blindly and may duplicate actions or claim success incorrectly. | `stage-7:mcp-advanced` |
| `hub:mcp-testing-production` | MCP testing and production operations: compatibility, observability and governance | A server that works in a local inspector may fail under concurrency, protocol upgrades, remote authentication, malicious inputs or process restarts. Production quality requires compatibility and operational evidence. | `stage-7:mcp-advanced` |
| `hub:mcp-capstone` | MCP capstone: design a secure multi-server agent integration | The capstone proves that MCP is understood as a complete integration boundary: protocol, host policy, server implementation, transport, security and operations must work together. | `stage-7:mcp-advanced` |
| `hub:dl-tensor-linear-algebra` | Tensors, shapes, linear algebra and vectorization | Neural networks are programs that transform batches of tensors. Shape reasoning is the quickest way to catch incorrect model assumptions before debugging training behavior. | `stage-1:vectors` |
| `hub:dl-backprop-optimization` | Derivatives, backpropagation and optimization | Training is optimization over parameters. Understanding gradient flow helps diagnose why a model learns, diverges or stops improving. | `stage-3:backprop` |
| `hub:dl-mlp-residual-normalization` | MLPs, activations, normalization and residual connections | Every Transformer contains feed-forward networks and residual pathways. Their behavior comes from the same principles as ordinary neural networks. | `stage-3:forward` |
| `hub:dl-embeddings` | Token embeddings and representation spaces | Token IDs are discrete symbols. Embeddings map them into continuous vectors that can be transformed by attention and learned layers. | `stage-4:embeddings` |
| `hub:nlp-subword-tokenizers` | Text normalization, BPE and subword tokenization | Tokenization determines the discrete sequence a model sees. It affects context usage, compute, vocabulary coverage and evaluation. | `stage-4:tokenization` |
| `hub:nlp-language-modeling-objectives` | Causal, masked and encoder–decoder language modeling | The training objective determines which context a model can use and what tasks it naturally supports. | `stage-4:decoder` |
| `hub:transformer-qkv-attention` | Scaled dot-product attention: Query, Key and Value | Self-attention lets each token selectively aggregate information from other positions. Understanding its equations and shapes is essential for model implementation and optimization. | `stage-4:attention` |
| `hub:transformer-position-mha-blocks` | Multi-head attention, positional encoding, RoPE and blocks | A Transformer is more than attention. Residual paths, normalization, feed-forward layers and positional mechanisms determine information flow through depth. | `stage-4:multihead` |
| `hub:llm-pretraining-loop` | Pretraining a decoder-only language model | Pretraining turns an architecture into a language model by optimizing next-token likelihood over a text corpus. | `stage-3:training` |
| `hub:llm-sft-lora-alignment` | Instruction tuning, LoRA and alignment | Pretraining learns broad next-token patterns. Fine-tuning shapes a model for particular tasks, formats and interaction behavior. | `stage-4:finetuning` |
| `hub:llm-flashattention-io` | FlashAttention: exact attention as an IO problem | Attention performance depends not only on arithmetic but on moving intermediate matrices between GPU high-bandwidth memory and fast on-chip SRAM. | `stage-4:inference` |
| `hub:llm-kv-cache-paged-attention` | Prefill, decode, KV cache and PagedAttention | Inference serving is often memory- and scheduling-bound. KV cache avoids recomputing prior token states; paged allocation supports variable-length concurrent requests. | `stage-4:inference` |
| `hub:llm-continuous-batching` | Continuous batching, chunked prefill and scheduling | A fast kernel is not enough. A serving engine must keep the GPU busy while meeting latency, fairness, memory and cancellation constraints. | `stage-12:inference-performance` |
| `hub:llm-production-serving` | Production inference architecture, observability and reliability | Production AI engineering connects model execution to APIs, quotas, security, observability, reliability and cost controls. | `stage-9:serving` |
| `hub:prod-sft-dataset` | SFT data engineering and training contracts | Fine-tuning quality is bounded by the quality and consistency of its examples. Dataset leakage, malformed conversations and mismatched templates can make a run look successful while degrading assistant behavior. | `stage-4:finetuning` |
| `hub:prod-lora-preference` | LoRA, QLoRA, DPO and GRPO | Full fine-tuning updates every model parameter and can exceed a single GPU’s memory. PEFT methods reduce trainable state, while preference optimization teaches relative response quality beyond demonstrations. | `stage-4:finetuning` |
| `hub:prod-rag-hybrid-search` | Embeddings, BM25, hybrid search and vector indexes | Dense retrieval captures semantic similarity but can miss exact identifiers, rare names and error codes. Sparse retrieval excels at lexical matches; production search often combines both. | `stage-5:retrieval` |
| `hub:prod-rag-rerank-documents` | Semantic chunking, reranking, GraphRAG and document parsing | A relevant document can still yield an irrelevant chunk. PDFs may contain tables, scans and diagrams that plain text extraction destroys. Chunking, parsing and ranking determine whether the model receives usable evidence. | `stage-5:reranking` |
| `hub:prod-tool-calling-schemas` | Tool calling, JSON Schema and constrained decoding | A model that emits malformed arguments or requests an over-privileged action is not production-ready. Tool contracts make output a validated request rather than executable code. | `stage-7:mcp-primitives` |
| `hub:prod-mcp-state-context` | MCP, state graphs, memory and prefix-cache-aware context | A tool collection becomes a reliable agent only when workflow states, recovery, memory and trust boundaries are explicit. Prompt layout also affects GPU prefix-cache reuse. | `stage-6:state` |
| `hub:prod-quantization` | Quantization: FP8, INT8, INT4, AWQ and GPTQ | Model weights and KV cache compete for limited GPU memory. Quantization can improve model fit and bandwidth, but quality and kernel trade-offs must be measured on the target serving stack. | `stage-12:inference-performance` |
| `hub:prod-kv-speculative-distributed` | KV cache, continuous batching, speculative decoding and distributed execution | Autoregressive decoding generates tokens sequentially. Serving systems must reuse attention state and schedule variable-length requests without letting long prompts starve active streams. | `stage-12:inference-performance` |
| `hub:prod-async-rate-limits` | Async execution, token-aware rate limiting and streaming | LLM calls spend time waiting on networks, retrieval and GPU responses. Blocking workers, unbounded concurrency and request-only limits create queues, cost spikes and cascading failures. | `stage-9:serving` |
| `hub:prod-backend-resilience` | Circuit breakers, idempotency and Redis/PostgreSQL state | Production applications depend on multiple services. One slow vector database or model endpoint can cause retries to multiply load and take down healthy components. | `stage-9:serving` |
| `hub:prod-evaluation-rag` | Automated evaluations, retrieval metrics and LLM-as-a-Judge | A demo can look impressive while failing on edge cases, retrieval gaps and unsupported claims. Evaluation turns impressions into repeatable evidence. | `stage-5:rag-eval` |
| `hub:prod-observability-security` | TTFT/TPOT observability, guardrails and red-team security | Without stage-level traces, a slow answer may be blamed on the model when the actual bottleneck is retrieval, reranking or queueing. Security failures similarly require controls beyond prompt wording. | `stage-10:tracing` |
| `hub:sys-attention-equation` | Derive scaled dot-product attention | An engineer must reason about what attention computes, why the scale is needed, and how shapes and masks affect correctness. Memorizing the formula is not enough to debug a silent broadcasting error. | `stage-4:attention` |
| `hub:sys-multihead-attention` | Implement multi-head causal attention | A working attention implementation forces you to connect the equation to projections, head partitioning, tensor layout, masking and numerical behavior. | `stage-4:multihead` |
| `hub:sys-transformer-block` | Implement the decoder block and language model | The Transformer is the central computational object behind modern language models. Building a small decoder makes architecture, parameter count, tensor flow and causal training concrete. | `stage-4:decoder` |
| `hub:sys-autograd-gradient-debugging` | Autograd, gradient checks and optimization stability | A decreasing loss does not prove the implementation is correct. Gradient checks and controlled overfit tests distinguish coding errors from optimization problems. | `stage-3:backprop` |
| `hub:sys-training-pipeline` | Build a reproducible language-model training loop | Training is an experiment, not a one-line optimizer call. Without fixed data splits, schedules, checkpoint metadata and validation, loss curves are not comparable evidence. | `stage-3:training` |
| `hub:sys-finetune-evaluation` | Fine-tune, evaluate and compare model checkpoints | An engineer must show that training improved the target behavior without hiding regressions, contamination or compute cost. | `stage-4:finetuning` |
| `hub:sys-gpu-memory-accounting` | Build a GPU memory budget | Out-of-memory failures are often misdiagnosed as “the model is too big.” Weights, gradients, optimizer states, activations, temporary workspaces and KV cache have different scaling laws and remedies. | `stage-12:inference-performance` |
| `hub:sys-profile-gpu-bottlenecks` | Profile and diagnose GPU bottlenecks | Optimization should follow evidence. Increasing batch size, switching precision or adding GPUs can make a system slower or less reliable when the real bottleneck is elsewhere. | `stage-12:inference-performance` |
| `hub:sys-prefill-decode-kv` | Explain prefill, decode and KV-cache behavior | Inference architecture decisions depend on whether latency is dominated by prompt processing, token generation, memory bandwidth or queueing. | `stage-4:inference` |
| `hub:sys-serving-benchmark` | Benchmark and compare inference architectures | An inference engine should be selected against a workload and SLO, not by popularity or one throughput screenshot. | `stage-12:inference-performance` |
| `hub:sys-capacity-design` | Capacity plan an end-to-end AI service | Production design is a constrained optimization problem. A credible engineer can turn traffic, context, quality and availability requirements into capacity and failure budgets. | `stage-10:cost` |
| `hub:sys-oral-defense` | Defend the architecture: technical interview practicum | An engineering pathway is complete only when a learner can explain the mechanism, show the implementation, interpret measurements and defend trade-offs under questioning. | `stage-12:advanced-practicum` |
| `hub:railway-requirements` | Define honest offline and online guarantees | A robust system starts by separating facts the phone can observe from estimates that require network or external railway feeds. | `stage-11:capstone-design` |
| `hub:railway-topology` | Model railway topology and chainage | A route is a graph, not a single polyline. Junctions, loops, reversals, parallel tracks and direction-specific chainage must be represented explicitly. | `stage-11:capstone-design` |
| `hub:cell-identity` | Android cell identity and permission reality | Cell APIs differ by radio generation, subscription, OS release and permission state. A production design must handle partial and missing identifiers. | `stage-2:feature-engineering` |
| `hub:binary-map` | Design and audit the compact binary map | The offline map must be deterministic, fast to query and small enough for low-storage devices without hiding metadata and index costs. | `stage-11:capstone-build` |
| `hub:probabilistic-matching` | Replace exact four-tower matching with probabilistic sequence matching | Exact four-distinct-tower intersection fails when observations are skipped, repeated, incomplete or reordered. | `stage-1:probability` |
| `hub:filtering-and-delay` | Fuse observations, dead reckoning and timetable delay | A map match gives a bounded location; a filter estimates motion while preserving uncertainty and freshness. | `stage-11:capstone-build` |
| `hub:android-telephony` | Build a lifecycle-safe Android cell observer | The OS controls radio access and background execution. The app must degrade gracefully and explain why observation is unavailable. | `stage-11:capstone-build` |
| `hub:offline-sync` | Ship signed, atomic map updates and rollback | A corrupt or incompatible map can silently break every offline estimate. Updates need compatibility, integrity and rollback. | `stage-8:durable` |
| `hub:crowd-map-pipeline` | Build the crowdsourced tower map pipeline | Cell coverage is not a public authoritative database. A useful map must be inferred from consented observations with strong provenance and quality gates. | `stage-9:data-pipeline` |
| `hub:streaming-consensus` | Kafka/Flink live train consensus and event-time correctness | Crowdsourced train updates arrive late, duplicated and out of order. A correct system needs event-time semantics and trust weighting. | `stage-8:event-driven` |
| `hub:api-and-data-model` | Design PostgreSQL schemas and versioned APIs | The app, stream processor and map builder need stable contracts so independently deployed components remain compatible. | `stage-9:serving` |
| `hub:capacity-slo-failure` | Capacity planning, SLOs and failure simulations | Back-of-envelope numbers are hypotheses. Production readiness requires measured payloads, burst distributions, cache behavior and graceful degradation. | `stage-10:slos` |
| `hub:ft-lifecycle-strategy` | Pre-training, instruction tuning and the adaptation decision | A fine-tuning project is expensive if the actual problem is stale knowledge, weak retrieval or a missing product rule. First locate the failure in the model lifecycle. | `stage-4:finetuning` |
| `hub:ft-data-governance` | Dataset engineering, provenance and supervised fine-tuning | Training optimizes exactly the distribution it receives. Duplicates, leakage, inconsistent labels, unauthorized records and malformed chat templates can turn a large dataset into a harmful training signal. | `stage-12:enterprise-governance` |
| `hub:ft-objectives-rlhf-dpo` | SFT, semi-supervised learning, RLHF and DPO | The data format and optimization objective determine what the model learns. Similar-sounding alignment methods have different pipelines, costs and failure modes. | `stage-4:finetuning` |
| `hub:ft-loss-optimization` | Training loop, loss functions and optimization diagnostics | A training run can finish successfully while learning the wrong thing. Understanding loss, gradients, optimizer state and checkpoints makes failures diagnosable. | `stage-1:optimization` |
| `hub:ft-lora-math` | LoRA: low-rank adaptation from first principles | Full fine-tuning stores gradients and optimizer states for billions of parameters. LoRA focuses optimization on a much smaller trainable update. | `stage-4:finetuning` |
| `hub:ft-qlora-memory` | QLoRA, 4-bit quantization and GPU memory engineering | Model weights are only one part of training memory. A feasible run must account for activations, gradients, optimizer states, temporary buffers and allocator headroom. | `stage-4:finetuning` |
| `hub:ft-huggingface-pipeline` | End-to-end Hugging Face SFT and QLoRA implementation | A real fine-tuning workflow connects model/tokenizer selection, dataset transforms, training configuration, checkpoints and a repeatable inference artifact. | `stage-4:finetuning` |
| `hub:ft-evaluation-deployment` | Evaluation, model cards, serving and rollback | Training loss is not a release criterion. A model can memorize, become slower, refuse too much or regress on general capabilities even as its loss improves. | `stage-4:finetuning` |
| `hub:ft-industry-capstones` | Capstone studio: extraction, text-to-SQL, support and private code review | An engineering portfolio should show not only that a model trained, but why the approach was selected, how data was governed and how the release was proven safe and useful. | `stage-4:finetuning` |
| `hub:ft-engineering-interview` | Engineering interview defense: explain the math and trade-offs | Senior engineers must explain not only which library they used, but why the objective, adapter, hardware plan and release gates fit the problem. | `stage-4:finetuning` |
| `hub:hw-processor-taxonomy` | The six processor families: CPU, GPU, TPU, NPU, LPU and DPU | AI systems are heterogeneous. The CPU orchestrates work, accelerators execute specialized kernels, and infrastructure processors can move networking and storage work away from host cores. Choosing by brand instead of workload creates cost, latency and utilization problems. | `stage-3:training` |
| `hub:hw-cpu-gpu-memory` | CPU vs GPU: execution model, memory hierarchy and bottlenecks | Most AI engineering bottlenecks are not solved by buying a larger GPU. You need to know whether the workload is compute-bound, memory-bound, launch-bound, transfer-bound or CPU-starved. | `stage-3:training` |
| `hub:hw-tpu-systolic` | TPU-class tensor processors and systolic arrays | Large neural networks spend much of their compute in tensor contractions. Systolic dataflow can reuse operands locally and reduce repeated trips to external memory. | `stage-3:training` |
| `hub:hw-npu-edge-quantization` | NPU architecture, INT8/INT4 quantization and on-device inference | On-device AI must balance responsiveness, privacy, battery, thermal limits, model size and operator support. A powerful server GPU is not a viable substitute for every mobile workload. | `stage-12:inference-performance` |
| `hub:hw-lpu-low-latency` | Low-latency LLM inference architectures (LPU-class systems) | Interactive LLM products are often limited by time-to-first-token and inter-token latency, not only aggregate tokens per second. Architecture choices must match the serving objective. | `stage-12:inference-performance` |
| `hub:hw-dpu-smartnic` | DPU and SmartNIC: networking, storage and security offload | At scale, host CPUs can spend significant cycles on packet processing, virtual switching, encryption, storage paths and infrastructure isolation. Offloading these tasks can free host resources and improve predictability. | `stage-9:infra` |
| `hub:hw-architecture-selection` | Build a heterogeneous AI architecture and defend the processor choice | Production AI systems rarely run on one processor. A defensible architecture assigns each stage to the processor that best fits its compute pattern, data movement, latency, power and cost constraints. | `stage-12:inference-performance` |

## FDE

| ID | Topic | Context | Target |
| --- | --- | --- | --- |
| `hub:fde-role-mindset` | The FDE Operating Model | Understand how a Forward Deployed Engineer bridges core engineering, product discovery, and customer outcomes in production. | `stage-11:capstone-design` |
| `hub:fde-discovery-scoping` | Discovery, Scoping & Value Metrics | Translate vague executive wishes into unambiguous data contracts, SLAs, security gates, and measurable acceptance tests. | `stage-11:capstone-design` |
| `hub:fde-rapid-prototype-48h` | The 48-Hour Vertical Slice Prototype | Build a thin, real-data end-to-end slice instead of broad mockups so feedback happens on reality, not wishful thinking. | `stage-11:capstone-build` |
| `hub:fde-stakeholder-shadowing-notes` | Operator Shadowing & Tribal-Knowledge Extraction | Turn messy spreadsheets, Slack rituals, and unwritten operator exceptions into clear, testable system specifications. | `stage-11:capstone-design` |
| `hub:fde-messy-data-ingestion` | Taming CSV, SFTP, Legacy APIs & Webhooks | Handle flaky rate limits, BOM encodings, shifting CSV headers, pagination drift, and duplicate webhooks gracefully. | `stage-1:data-quality` |
| `hub:fde-ontology-semantic-layer` | Ontology Modeling & Semantic Data Contracts | Map fragmented tables into business Objects, Links, and Actions so UIs, analytics, and AI agents speak one trusted language. | `stage-1:data-quality` |
| `hub:fde-cdc-idempotency-dq` | CDC Sync, Idempotent Upserts & Data Quality Gates | Replace brittle full-table dumps with incremental Change Data Capture (CDC), safe upserts, and automated freshness/drift assertions. | `stage-9:data-pipeline` |
| `hub:fde-batch-backfill-reconciliation` | Resumable Historical Backfills & Production-Safe Throttling | Load years of customer history safely without crashing production databases, losing progress mid-run, or duplicating rows. | `stage-9:data-pipeline` |
| `hub:fde-enterprise-sso-rbac` | Enterprise SSO (OIDC/SAML), SCIM & RBAC/ABAC | Integrate cleanly with Okta/Entra ID, enforce deny-by-default authorization server-side, and map directory groups to tenant roles. | `stage-10:tenant-security` |
| `hub:fde-sql-rls-audit` | Postgres RLS, Zero-Downtime Migrations & Audit Logs | Use database-level Row-Level Security, expand-and-contract schema migrations, and tamper-evident audit logs. | `stage-10:tenant-security` |
| `hub:fde-resilient-ux-offline` | Resilient Field UIs & Role-Based Workflows | Design fast, trust-inspiring customer UIs with explainable states, safe retries, optimistic feedback, and mobile/warehouse ergonomics. | `stage-8:durable` |
| `hub:fde-enterprise-rag-pipelines` | Enterprise RAG: Messy Docs, Hybrid Retrieval & Reranking | Parse complex PDFs, tables, and policy revisions into high-precision chunks using BM25 + dense vectors + Reciprocal Rank Fusion + reranking. | `stage-5:retrieval` |
| `hub:fde-acl-aware-retrieval` | Permission-Aware (ACL-Trimmed) RAG & Zero Leakage | Enforce document-level access control BEFORE context enters the LLM prompt so unauthorized secrets are never retrieved or summarized. | `stage-10:tenant-security` |
| `hub:fde-agents-hitl-guardrails` | Tool-Calling Agents, Prompt-Injection Defense & HITL | Design bounded, deterministic agent workflows with strict JSON schemas, read-only defaults, and human-in-the-loop approvals for risky writes. | `stage-6:human-loop` |
| `hub:fde-evals-flywheel` | Production Evals, Regression Gates & Cost Routing | Replace "vibes-based" prompt tweaking with golden datasets, retrieval recall metrics, CI regression gates, and smart model routing. | `stage-9:eval-ci` |
| `hub:fde-vpc-privatelink-egress` | Customer VPC Peering, PrivateLink & Zero-Egress Networking | Connect customer data sources and SaaS control planes cleanly without ever exposing databases to the public internet. | `stage-9:infra` |
| `hub:fde-containers-k8s-helm` | Docker, Kubernetes & Helm Field Packaging | Ship reproducible, non-root, pinned-digest Helm charts with clean readiness probes, resource budgets, and fast rollbacks. | `stage-9:kubernetes` |
| `hub:fde-airgapped-compliance` | Air-Gapped Deployments, PII Redaction & Compliance | Bundle offline artifacts with SBOM signatures, enforce mTLS, rotate secrets automatically, and redact PII for SOC2/HIPAA/GDPR. | `stage-12:enterprise-governance` |
| `hub:fde-disaster-recovery-backups` | Disaster Recovery Drills, RTO/RPO & Safe Cutover Rehearsals | Prove your customer deployment can actually recover from corruption, bad migrations, or regional loss before signing the SLA. | `stage-9:infra` |
| `hub:fde-otel-slos-drift` | OpenTelemetry Traces, SLOs & Silent Data Drift Alerts | Link frontend clicks, API spans, SQL queries, and AI token costs via one `trace_id`, plus catch silent freshness/drift failures before the CEO does. | `stage-10:tracing` |
| `hub:fde-live-incident-triage` | War-Room Incident Triage & Blameless Postmortems | Mitigate customer outages fast using feature flags, crisp stakeholder comms, rollback-first instincts, and root-cause prevention. | `stage-10:incidents` |
| `hub:fde-scale-cost-tuning` | Scale Bottlenecks, Connection Pooling & AI FinOps | Diagnose N+1 queries, DB pool exhaustion, cache stampedes, and runaway LLM token bills before enterprise expansion multiplies traffic 20×. | `stage-10:cost` |
| `hub:fde-custom-to-platform` | From Custom Field Hack to Core Platform Primitive | Recognize repeatable patterns across 2–3 customers and extract clean, configurable abstractions back into the main product. | `stage-11:capstone-design` |
| `hub:fde-customer-enablement` | Runbooks, Champion Enablement & Graceful Handoff | Make customer engineers self-sufficient with crisp ops runbooks, live shadowing, and clean ownership boundaries. | `stage-11:capstone-delivery` |
| `hub:fde-exec-storytelling-roi` | Executive Readouts, ROI Proof & Scope Diplomacy | Communicate quantified business impact to VP/C-suite buyers and push back constructively on scope creep without losing trust. | `stage-11:capstone-delivery` |
| `hub:fde-interview-cases` | FDE Interview Playbook: Decomposition, Coding, AI & Customer Cases | Prepare for the 4 signature FDE interview styles: messy data coding, open-ended decomposition, production AI eval case, and customer conflict. | `stage-12:advanced-practicum` |
| `hub:fde-capstone-rollout` | Capstone: 30-60-90 Day Enterprise Deployment Blueprint | Synthesize every phase—discovery, ontology, RLS, ACL-safe RAG, PrivateLink, SLOs, exec ROI, and handoff—into one complete field plan. | `stage-11:capstone-delivery` |
| `hub:fde-live-coding-field-kit` | Live Debugging & Safe Patching in Unfamiliar Customer Repos | Navigate a 200k-line legacy codebase fast, reproduce bugs deterministically, and ship minimal reversible patches under pressure. | `stage-11:capstone-build` |
| `hub:fde-api-resilience-webhooks` | Webhooks, HMAC Signatures, Bounded Retries & DLQ Replay | Receive and send enterprise webhooks safely against tampering, replay attacks, network timeouts, and duplicate deliveries. | `stage-8:event-driven` |
| `hub:fde-entity-resolution-fuzzy` | Entity Resolution, Fuzzy Matching & Reversible Merge Ledgers | Link fragmented customer records across CRMs, ERPs, and warehouses cleanly without corrupting golden records. | `stage-1:data-quality` |
| `hub:fde-contract-testing-shadow` | API Contract Tests, Golden Fixtures & Shadow-Mode Cutovers | Verify new pipelines and migrations against real production traffic in shadow mode before flipping a single live user. | `stage-9:eval-ci` |
| `hub:fde-iac-terraform-envs` | Multi-Customer Terraform Modules, State Isolation & Secret Hygiene | Provision reproducible, isolated customer cloud environments in minutes using parameterized IaC instead of click-ops. | `stage-9:infra` |
| `hub:fde-data-lineage-reconciliation` | End-to-End Record Lineage & Automated Reconciliation | Answer "where did this number come from?" in 5 seconds and prove financial/operational parity automatically every hour. | `stage-9:data-pipeline` |
| `hub:fde-feature-flags-rollouts` | Per-Tenant Feature Flags, Kill Switches & Safe Config Toggles | Decouple code deploys from customer launches so risky features roll out one cohort at a time and shut off in 1 second. | `stage-9:rollouts` |
| `hub:fde-mcp-connector-patterns` | Enterprise MCP & Tool Connectors with Least-Privilege Scopes | Expose internal customer ERPs, ticket trackers, and SQL warehouses safely to AI agents using typed, audited tool servers. | `stage-7:mcp-architecture` |
| `hub:fde-multi-customer-branching` | Fleet Operations: Managing 20+ Enterprise Deployments Without Fork Hell | Keep dozens of unique enterprise deployments on one upgradeable codebase using declarative adapters and strict deprecation ladders. | `stage-11:capstone-design` |

## AI systems

| ID | Topic | Context | Target |
| --- | --- | --- | --- |
| `hub:phase-1-foundations` | Data Preprocessing Pipeline | Turn messy real-world CSV/JSON streams into clean, normalized numerical matrices without Python loops. | `stage-1:python-core` |
| `hub:phase-2-classical-ml` | Supervised Training & Evaluation Pipeline | Select the right tabular algorithm, avoid leakage/overfitting, and optimize business-aligned metrics like F1 and PR-AUC. | `stage-2:ml-engineering` |
| `hub:phase-3-deep-learning` | Neural Network Forward & Backward Training Pass | Write PyTorch training loops from scratch, diagnose vanishing/exploding gradients, and understand Transformer Self-Attention. | `stage-3:training` |
| `hub:phase-4-genai-rag` | Production Hybrid RAG Pipeline | Architect grounded RAG pipelines with citation verification and bounded tool-calling agents running locally or in cloud. | `stage-5:retrieval` |
| `hub:phase-5-mlops` | Production AI Microservice Architecture | Package any ML/RAG pipeline into a validated, containerized, rate-limited API with latency, cost, and drift observability. | `stage-9:serving` |
| `hub:weights` | Weights, residuals and operations | Follow a prediction through representations and inspect the limits of a simplified knowledge circuit. | `stage-3:forward` |

## Patterns

| ID | Topic | Context | Target |
| --- | --- | --- | --- |
| `hub:pat-vectorization` | SIMD Vectorized Array Ops | SIMD (Single Instruction, Multiple Data) Vectorization executes one CPU vector instruction (AVX-2 / AVX-512 / NEON) across 4–16 packed contiguous floating-point elements per clock cycle, eliminating Python bytecode dispatch and boxed PyObject pointer chasing. | `stage-1:numpy-pandas` |
| `hub:pat-scaling` | Min-Max & Z-Score Normalization | Feature Normalization maps raw columns x_j into comparable numerical ranges—Z-Score Standardization z = (x - μ_train) / σ_train or Min-Max Scaling x' = (x - x_min) / (x_max - x_min)—using statistics fit strictly on the training split to prevent data leakage and ill-conditioned Hessians. | `stage-2:data-preparation` |
| `hub:pat-cosine` | Cosine Similarity & Dot Product | Cosine Similarity computes the normalized inner product cos(θ) = (A · B) / (‖A‖₂ · ‖B‖₂) ∈ [-1, 1], measuring directional alignment in R^d independent of vector magnitude. Pre-normalizing vectors to unit L2 norm reduces cosine search to pure matrix multiplication (GEMM). | `stage-1:vectors` |
| `hub:pat-imputation` | Robust Imputation & Missing Flags | Robust Imputation with Missingness Indicators replaces missing entries x_ij = NaN using distribution-robust training statistics (median / group median) while concatenating a binary mask m_ij = I(x_ij is NaN) so downstream models preserve Missing-Not-At-Random (MNAR) signal. | `stage-2:data-preparation` |
| `hub:pat-linear-margin` | Linear / Logistic Regression & SVM | Regularized Linear/Logistic Models & SVMs minimize convex empirical loss plus L2/L1 penalty: min_w Σ L(y_i, wᵀx_i + b) + λ‖w‖², yielding globally optimal hyperplanes with O(d) microsecond inference and interpretable feature weights. | `stage-2:svm-knn` |
| `hub:pat-tree-ensembles` | Random Forest, XGBoost & LightGBM | Gradient Boosted Decision Trees (XGBoost / LightGBM) construct an additive ensemble F_M(x) = Σ η·h_m(x) sequentially by fitting each regularized tree h_m to first- and second-order Taylor gradients (g_i, h_i) of the loss over quantized feature histograms. | `stage-2:ensemble-learning` |
| `hub:pat-distance-cluster` | KNN, K-Means & DBSCAN | K-Means partitions points into k Voronoi cells minimizing within-cluster sum of squares Σ ‖x_i - μ_c‖² via alternating Lloyd updates, while DBSCAN discovers arbitrary-shape density-connected clusters by expanding ε-neighborhoods containing at least MinPts core neighbors. | `stage-2:clustering` |
| `hub:pat-dim-reduction` | PCA & UMAP | Principal Component Analysis (PCA) projects centered data X̃ onto the top-k orthonormal eigenvectors of covariance matrix (1/N)X̃ᵀX̃ via Singular Value Decomposition X̃ = UΣVᵀ, preserving maximum linear variance; UMAP constructs a fuzzy topological k-NN graph and optimizes low-D layout via cross-entropy. | `stage-2:pca` |
| `hub:pat-mlp` | MLP + Residual Connections + LayerNorm | A Pre-LayerNorm Residual MLP computes h_{l+1} = h_l + W₂·GELU(W₁·LayerNorm(h_l)), providing an unobstructed identity gradient highway ∂h_L/∂h_l = I + ∂F/∂h_l that prevents vanishing gradients in deep architectures. | `stage-3:perceptron` |
| `hub:pat-cnn` | Convolutional Neural Networks (ResNet / ConvNeXt) | Convolutional Neural Networks convolve shared spatial kernel banks K ∈ R^(C_out×C_in×k×k) across image feature maps via im2col/Winograd GEMM, achieving translation equivariance and hierarchical receptive fields with orders of magnitude fewer parameters than dense layers. | `stage-3:cnn` |
| `hub:pat-transformer` | Transformer Self-Attention | Multi-Head Scaled Dot-Product Self-Attention computes Attention(Q, K, V) = softmax(Q·Kᵀ / √d_k + M_causal)·V across H parallel subspaces, enabling O(1) path length between any two tokens in a sequence while FlashAttention tiles the computation inside GPU SRAM. | `stage-4:multihead` |
| `hub:pat-transfer` | Pretrained Backbone Transfer Learning | Transfer Learning initializes target task parameters θ from a large pretrained foundation backbone θ_0, freezing early universal feature extractors while adapting upper task heads with discriminative low learning rates (1e-5 to 5e-5) to prevent catastrophic forgetting. | `stage-3:training` |
| `hub:pat-hybrid-rag` | Hybrid Search (BM25 + Dense Vector) + Reranker | Hybrid RAG fuses lexical sparse retrieval (Okapi BM25 inverted index) and dense semantic retrieval (HNSW ANN vector search) via Reciprocal Rank Fusion RRF(d) = Σ 1/(k + rank_i(d)), then rescores Top-K candidates with a Cross-Encoder before grounded LLM generation. | `stage-5:retrieval` |
| `hub:pat-lora` | LoRA / QLoRA Parameter-Efficient Tuning | Low-Rank Adaptation (LoRA) freezes pretrained weight matrices W₀ ∈ R^(d×k) and injects trainable low-rank update ΔW = (α/r)·B·A where A ∈ R^(r×k), B ∈ R^(d×r), r ≪ min(d,k), cutting trainable parameters and optimizer VRAM by 95–99% with zero inference latency once merged. | `stage-4:finetuning` |
| `hub:pat-react-agent` | ReAct Tool-Use Agent with Guarded Loop | A Guarded ReAct Agent runs a bounded state machine (Thought → Tool Call → Observation → Reflect) with JSON-schema tool validation, idempotency keys, max-step/token budgets, and human-in-the-loop approval gates for mutating side effects. | `stage-6:agent-loop` |
| `hub:pat-ragas-eval` | LLM-as-a-Judge & Ragas Eval Suite | Automated RAG Evaluation decomposes quality into Retrieval Metrics (Context Precision, Context Recall) and Generation Metrics (Faithfulness = supported claims / total claims, Answer Relevancy) run continuously in CI over golden regression datasets. | `stage-5:rag-eval` |
| `hub:pat-quantization` | 4-Bit Quantization (AWQ / GPTQ / GGUF) | Post-Training Weight Quantization maps FP16 weight tensors W into 4-bit integers Q = round(W / s) + z per group of 128 elements (with AWQ scaling salient activation channels first), slashing HBM VRAM footprint ~3.5× and accelerating memory-bandwidth-bound LLM decode up to 3×. | `stage-12:inference-performance` |
| `hub:pat-model-router` | Tiered Model Router + Semantic Cache | Tiered Model Routing with Semantic Caching intercepts incoming prompts via a low-latency vector cache (serving cosine ≥ τ hits in &lt;15 ms at $0 GPU cost) and classifies cache misses by complexity to route 70–85% of traffic to small fast models and only hard queries to frontier models. | `stage-10:cost` |
| `hub:pat-canary-shadow` | Shadow & Canary Model Deployments | Shadow & Canary Progressive Delivery de-risks model upgrades by mirroring live traffic asynchronously to a candidate model (Shadow: 0% user impact) before shifting 1% → 10% → 50% → 100% of live requests (Canary) with automated SLO rollback gates. | `stage-9:rollouts` |
| `hub:pat-drift` | Data & Concept Drift Monitoring | Population Stability Index (PSI) quantifies covariate distribution shift between training baseline P and live production window Q as PSI = Σ (q_i - p_i)·ln(q_i / p_i), alerting teams (PSI > 0.20) before silent accuracy collapse impacts revenue. | `stage-9:rollouts` |

## Handbook

| ID | Topic | Context | Target |
| --- | --- | --- | --- |
| `hub:ml-linear-regression` | Linear Regression | Linear Regression predicts a continuous number (like house price or salary) by drawing the best straight line through your past data points. | `stage-2:linear-regression` |
| `hub:ml-logistic-regression` | Logistic Regression | Despite its name, Logistic Regression is a classification algorithm. It outputs a probability between 0 and 1 to decide Yes/No (Binary) or Multi-Class outcomes. | `stage-2:logistic-regression` |
| `hub:ml-decision-tree` | Decision Tree | A Decision Tree splits your data step by step using simple if-else questions—just like a flowchart—until it reaches a clear final decision at a leaf node. | `stage-2:trees` |
| `hub:ml-random-forest` | Random Forest | Random Forest builds a crowd of many independent Decision Trees (say 100–500) on random data subsets and takes a majority vote (classification) or average (regression). | `stage-2:ensemble-learning` |
| `hub:ml-svm` | Support Vector Machine (SVM) | SVM finds the widest possible "road" (margin) separating two classes so that new unseen points land safely on the right side. | `stage-2:svm-knn` |
| `hub:ml-knn` | K-Nearest Neighbors (KNN) | KNN makes predictions by looking at the K closest past examples to a new point and copying their majority class or average value ("tell me your K closest friends, and I will tell you who you are"). | `stage-2:svm-knn` |
| `hub:ml-naive-bayes` | Naive Bayes | Naive Bayes uses Bayes' Theorem to calculate the probability of each class given the observed features, assuming every feature contributes independently ("naive" assumption). | `stage-2:naive-bayes` |
| `hub:ml-kmeans` | K-Means Clustering | K-Means groups unlabeled data into K neat clusters by placing K center points (centroids) and assigning every point to its nearest centroid. | `stage-2:clustering` |
| `hub:ml-hierarchical` | Hierarchical Clustering | Hierarchical Clustering builds a family tree (Dendrogram) of clusters—either merging closest points bottom-up (Agglomerative) or splitting top-down (Divisive). | `stage-2:clustering` |
| `hub:ml-pca` | Principal Component Analysis (PCA) | PCA compresses many correlated features into a smaller set of new uncorrelated axes (Principal Components PC1 through PCk) that preserve as much information (variance) as possible. | `stage-2:pca` |
| `hub:ml-gradient-boosting` | Gradient Boosting & XGBoost | Gradient Boosting builds shallow Decision Trees one after another, where each new tree specifically tries to fix the mistakes (residuals) left behind by all previous trees combined. | `stage-2:boosting` |
| `hub:ml-adaboost` | AdaBoost (Adaptive Boosting) | AdaBoost combines many tiny "weak learners" (usually 1-split decision stumps) sequentially by increasing the importance weight of misclassified rows so the next stump focuses harder on tough cases. | `stage-2:boosting` |
| `hub:llm-self-attention` | Self-Attention & Multi-Head Attention | Self-Attention lets every word (token) in a sentence look at all other words simultaneously and decide which ones matter most for understanding its meaning. | `stage-4:attention` |
| `hub:llm-arch-blocks` | Positional Encoding, FFN, LayerNorm & Encoder vs Decoder | Attention alone is order-blind ("dog bites man" looks the same as "man bites dog"). Positional Encoding injects word order, while FFN, Residual Connections, and LayerNorm stabilize deep stacks. | `stage-4:decoder` |
| `hub:llm-tokenization-training` | Tokenization (BPE/WordPiece/SentencePiece) & LLM Training | Tokenization splits raw text into frequent subword chunks (tokens) mapped to integer IDs, and Pre-Training teaches the model language by predicting masked or next tokens over trillions of tokens. | `stage-4:tokenization` |
| `hub:llm-finetuning-quantization` | Fine-Tuning (SFT, RLHF, LoRA, QLoRA) & Quantization | Pre-training produces a base autocomplete engine. Post-training (SFT + RLHF/DPO) turns it into a helpful assistant, while LoRA/QLoRA and Quantization let you adapt and run big models on modest GPUs. | `stage-4:finetuning` |
| `hub:llm-inference-kvcache` | LLM Inference, KV Cache, Decoding & Multimodal Models | Inference generates answers one token at a time (Prefill + Decode). KV Cache stores past Key/Value tensors so the model never recomputes previous tokens, cutting generation work from O(n²) to O(n). | `stage-4:inference` |
| `hub:rag-end-to-end` | RAG End-to-End Pipeline & Vector Indexing (Flat, IVF, HNSW, PQ) | RAG gives an LLM an "open-book exam": before answering, your app fetches the most relevant paragraphs from your private documents and pastes them into the prompt so the LLM answers from verified facts. | `stage-5:retrieval` |
| `hub:rag-advanced-eval` | Advanced RAG (Hybrid Search, Reranking) & Evaluation (RAGAS) | Naive vector search misses exact product codes, acronyms, and multi-hop queries. Advanced RAG adds Query Rewriting, Hybrid Search (BM25 + Vector), Metadata Filtering, and a Cross-Encoder Reranker. | `stage-5:rag-eval` |
| `hub:spring-ai-complete` | Spring Boot + Spring AI (ChatClient, VectorStore, ChatMemory & RAG API) | Spring AI brings Spring Boot's familiar dependency-injection and clean abstractions (`ChatClient`, `EmbeddingModel`, `VectorStore`, `ChatMemory`) to Java backends—so Java/Spring developers can build production AI & RAG services without switching to Python. | `stage-5:generation` |
| `hub:harness-model-vs-harness` | What is Harness Engineering? (Model vs Harness & 6 Core Components) | An LLM by itself is just a powerful engine sitting on a table. Harness Engineering is the complete "car" around the model—context management, tools, memory, orchestration, guardrails, observability, and evaluation—that makes an AI agent safe, reliable, and cost-effective in production. | `stage-6:agent-loop` |
| `hub:harness-context-tools-memory` | Context Engineering, Compaction, Tool Schemas & Memory Types | Context Engineering is the craft of feeding the LLM the smallest, cleanest, highest-signal set of instructions, memory, and tool outputs at every turn. | `stage-6:memory` |
| `hub:harness-orchestration-guardrails` | Orchestration Patterns & The 5 Guardrail Layers | Orchestration defines how agent steps execute (Sequential, Parallel, Conditional, Loop, Multi-Agent), while the 5 Guardrail Layers block unsafe prompts, dangerous actions, and bad outputs. | `stage-6:patterns` |
| `hub:harness-observability-eval` | Observability (Traces, Cost per Query) & 5-Level Agent Evaluation | Observability records every thought, tool call, latency spike, and rupee spent per request (Logs, Metrics, Traces, Alerts), while 5-Level Evaluation tests your agent systematically before every release. | `stage-6:agent-eval` |

## Agent interviews

| ID | Topic | Context | Target |
| --- | --- | --- | --- |
| `hub:ch-01-intro` | Introduction to Agentic AI | Foundational definitions of Agentic AI and AI agents, the iterative plan-act-observe-improve loop, autonomy spectrum, agent taxonomies, and Traditional vs. Generative vs. Agentic AI. | `stage-6:agent-loop` |
| `hub:ch-02-architecture` | AI Agent Architecture | Structural decomposition of autonomous agents: perception, planning, execution, memory, tools, control loops, feedback cycles, and reactive vs. deliberative architectures. | `stage-6:agent-loop` |
| `hub:ch-03-llms-reasoning` | LLMs & Reasoning for Agents | How LLMs power agentic reasoning via prompt engineering, Chain-of-Thought (CoT), ReAct prompting, zero-shot vs. few-shot prompting, structured JSON outputs, function calling, and core limitations. | `stage-6:agent-loop` |
| `hub:ch-04-planning` | Agent Planning & Reasoning | Task decomposition, goal-oriented and hierarchical planning, ReAct, Tree of Thoughts (ToT), self-reflection, self-correction, and iterative multi-step execution. | `stage-6:planning` |
| `hub:ch-05-memory` | Memory in AI Agents | Taxonomy of agent memory (short-term, long-term, episodic, semantic, working), conversation history storage, semantic similarity retrieval, and persistent memory system design. | `stage-6:memory` |
| `hub:ch-06-tools` | Tools & Function Calling | Tool calling vs. function calling, HTTP/API integration, tool registries, tool selection and execution pipelines, error handling, tools vs. plugins, custom tool creation, and secure execution. | `stage-7:mcp-primitives` |
| `hub:ch-07-rag` | RAG & Knowledge Retrieval | Retrieval-Augmented Generation fundamentals, vector databases, embeddings, semantic vs. hybrid search, retrievers, rerankers, Agentic RAG, and Traditional vs. Agentic RAG comparison. | `stage-12:advanced-retrieval` |
| `hub:ch-08-langchain-langgraph` | LangChain & LangGraph | LangChain chains and agent executors vs. LangGraph stateful cyclic workflows: nodes, edges, conditional routing, typed shared state, checkpoints, and production framework selection. | `stage-6:langgraph` |
| `hub:ch-09-multi-agent` | Multi-Agent Systems (MAS) | Collaborative multi-agent architectures, supervisor and orchestrator agents, specialist delegation, agent-to-agent protocols, shared memory, centralized vs. decentralized designs, and MAS challenges. | `stage-12:agent-orchestration` |
| `hub:ch-10-observability-eval` | Agent Observability & Evaluation | Tracing, logging, metrics, and evaluation pipelines for agents: task success, tool accuracy, latency/cost KPIs, LLM-as-a-judge, RAGAS, production monitoring, and observability platforms. | `stage-6:agent-eval` |
| `hub:ch-11-safety-guardrails` | Safety, Security & Guardrails | Input, output, tool, and behavioral guardrails, prompt injection defense, content filtering, PII privacy, tool RBAC security, hallucination controls, and compliant agent architecture. | `stage-10:tool-security` |
| `hub:ch-12-applied-tools-mcp` | Tool Use, Integrations & MCP (Applied) | End-to-end function calling runtime flow, tool contract anatomy, tool categories (Search, Code, Data, API, File), Model Context Protocol (MCP), REST integration, and production error/retry resilience. | `stage-7:mcp-architecture` |
| `hub:ch-13-production-rag` | RAG, Knowledge & Data (Production) | Production RAG architecture, chunking strategies, embeddings, vector DB landscape (Pinecone, Weaviate, Qdrant, Milvus, Chroma, FAISS), RAG vs. Fine-Tuning trade-offs, RAG evaluation, and scaling large knowledge bases. | `stage-12:advanced-retrieval` |
| `hub:ch-14-production-memory` | Memory in AI Agents (Implementation) | Engineering layered memory (short-term working, long-term persistent, episodic logs, semantic stores), storage tech stacks (Redis, PostgreSQL, vector DBs), Short-Term vs. Long-Term trade-offs, and production compaction. | `stage-6:memory` |
| `hub:ch-15-applied-planning` | Planning, Reasoning & Task Execution | Applied planning techniques (Zero-shot, ReAct, Plan-and-Execute, Tree of Thoughts, Hierarchical), execution loops, self-reflection on long tasks, task decomposition, and planning evaluation metrics. | `stage-6:planning` |
| `hub:ch-16-applied-mas` | Multi-Agent Systems & Collaboration (Applied) | When to adopt MAS over single agents, canonical specialist roles (Planner, Researcher, Executor, Critic), JSON/state communication, Orchestration vs. Coordination, 5-step MAS design, frameworks (LangGraph, CrewAI, AutoGen, OpenAI Agents SDK), and real-world workflows. | `stage-12:agent-orchestration` |
| `hub:ch-17-deployment-cost` | Deployment, Observability & Cost | 5-step production deployment (Docker, Kubernetes, Vault secrets, observability, CI/CD), horizontal scaling with queues/caches, production component topology, FinOps cost optimization, and OpenAI vs. Anthropic vs. Google vs. AWS Bedrock. | `stage-10:cost` |
| `hub:ch-18-use-cases-future` | Use Cases, Limitations & Future | Enterprise, education, and SRE use cases, current technical limitations, real-world safety risks (destructive actions, runaway cost, data leaks), risk mitigation with HITL/RBAC, industry state, and 3–5 year evolution outlook. | `stage-11:capstone-design` |
| `hub:ch-19-project-design` | Project Design, Architecture & Best Practices | 5-step end-to-end project design, portfolio project blueprints, production architecture, LLM selection criteria, modular tool layers, multi-level memory, error classification/backoff, best practices, and typical Agentic AI tech stack. | `stage-6:patterns` |
| `hub:ch-20-summary-interview` | Comparison, Evaluation & Interview Mastery | Final Generative vs. Agentic AI comparison, key evaluation KPIs, comparing LangGraph vs. CrewAI vs. AutoGen, 5-level agent testing strategy, reliability & security checklists, design patterns, cost optimization, and Q200 interview takeaways. | `stage-6:agent-eval` |

## Spring AI

| ID | Topic | Context | Target |
| --- | --- | --- | --- |
| `hub:mod-01-chatclient` | Core Architecture & Provider Portability (ChatClient vs ChatModel) | ChatModel is the low-level vendor driver (like JDBC drivers for PostgreSQL or MySQL), while ChatClient is the fluent, developer-friendly facade (like JdbcClient or RestClient) that your @Service classes call. You write your Java service once against ChatClient, and Spring Boot auto-configures the underlying ChatModel bean from pom.xml and application.yml. | `stage-5:generation` |
| `hub:mod-02-prompt-template` | Prompt Engineering & Resource-Backed PromptTemplate | LLMs treat SystemMessage as immutable job instructions (the rules of the kitchen) and UserMessage as the live customer order. PromptTemplate lets you keep long prompts in clean .st files under src/main/resources/prompts/ and safely hydrate placeholders like {topic}, {audience}, and {tone} at runtime. | `stage-5:generation` |
| `hub:mod-03-structured-outputs` | Structured Outputs (Mapping LLM Text to Java Records) | Downstream Java services cannot reliably parse free-form paragraphs with regex. Calling .entity(ReleaseAnalysis.class) tells Spring AI to auto-generate a JSON Schema from your Java record, attach strict formatting instructions (or native response_format schema), and deserialize the response directly via Jackson. | `stage-5:generation` |
| `hub:mod-04-advisors` | Advisors API (Intercepting & Enriching AI Calls) | Advisors wrap every ChatClient call in an ordered onion pipeline. Before the prompt hits the LLM, advisors can redact PII, block forbidden keywords (SafeGuardAdvisor), inject RAG documents, or load chat history. After the LLM responds, the exact same chain unwinds in reverse to log token usage, audit compliance, or validate JSON. | `stage-6:frameworks` |
| `hub:mod-05-session-memory` | Conversation State & Memory (Session API & Compaction) | Every LLM HTTP request starts with total amnesia—the model remembers nothing from 2 seconds ago unless you re-send the conversation history. Spring AI tracks history by CONVERSATION_ID in Redis or PostgreSQL, injects prior turns via MessageChatMemoryAdvisor, and automatically compacts older turns into a concise summary before you overflow the context window. | `stage-6:memory` |
| `hub:mod-06-embeddings-etl` | Embeddings & ETL Data Pipeline (DocumentReader -> TokenTextSplitter -> VectorStore) | LLMs cannot read 500 internal PDFs on every question. Instead, an offline ETL pipeline reads documents (DocumentReader), cuts them into overlapping bite-sized paragraphs (TokenTextSplitter), translates each paragraph’s meaning into a numeric coordinate list float[1536] (EmbeddingModel), and saves both text + coordinates in a VectorStore. | `stage-5:rag-embeddings` |
| `hub:mod-07-rag-qa-advisor` | Retrieval-Augmented Generation (RAG) & QuestionAnswerAdvisor | Instead of asking the LLM to guess company policies from pre-training memory (hallucination!), QuestionAnswerAdvisor intercepts the user question, embeds it, finds the top-K most similar chunks in PGVector above your similarity threshold, and pastes them into the prompt right before calling the LLM. | `stage-5:retrieval` |
| `hub:mod-08-tool-calling` | Agentic Tool Calling (@Tool, @ToolParam & Human-in-the-Loop) | An LLM cannot directly touch your database or execute Java methods—it only outputs JSON. When you register a Spring bean with @Tool methods, Spring AI sends the tool JSON schemas to the LLM. If the LLM needs live data, it pauses and replies with finish_reason: tool_calls; Spring executes your local Java method (optionally asking a human first!), sends the result back, and the LLM finishes its answer. | `stage-7:mcp-primitives` |
| `hub:mod-09-mcp-protocol` | Model Context Protocol (MCP) Server & Client in Spring AI | Before MCP, connecting 5 AI apps to 10 enterprise microservices required 50 custom glue integrations. With Model Context Protocol (MCP), each Spring Boot service exposes its @McpTool methods once over a standard JSON-RPC 2.0 contract. Any MCP-compatible Host (Spring AI Client, IDE agent, Claude Desktop) discovers and invokes those tools automatically. | `stage-7:mcp-architecture` |
| `hub:mod-10-observability-eval` | Multimodality, Observability (Micrometer/OTel) & Evaluation | Shipping an AI feature without observability and evaluation is flying blind: a single prompt tweak can double token costs or quietly introduce hallucinations. Spring AI attaches Multimodal Media (PNG/WAV) right onto UserMessage, automatically exports Micrometer/OTel traces (tokens, latency, model, advisor spans), and lets you run LLM-as-a-Judge tests like RelevancyEvaluator in JUnit CI pipelines. | `stage-6:agent-eval` |

## Field game

| ID | Topic | Context | Target |
| --- | --- | --- | --- |
| `sim-erp-drift` | Corrupted Legacy ERP Sync | SAP renamed a CSV header and uploaded yesterday’s file twice. Nightly dashboards are down 18% and ops is escalating. | `hub:fde-messy-data-ingestion` |
| `sim-rag-leak` | AI Copilot Leaking Executive Docs | An intern saw confidential bonus slides in RAG results. The CISO threatens to kill the pilot in 30 minutes. | `hub:fde-acl-aware-retrieval` |
| `sim-scope-creep` | Last-Minute Scope Creep Before Board Demo | 10 days before launch, the sponsor asks for 3 brand-new executive dashboards while refusing to move the date. | `hub:fde-discovery-scoping` |
| `sim-vpc-egress` | Zero-Egress Private VPC Cutover | Pods hit `ImagePullBackOff` inside the bank’s locked subnet because Docker Hub egress is blocked. | `hub:fde-vpc-privatelink-egress` |
| `sim-webhook-storm` | Unverified Webhook Replay & Duplicate Billing | A partner payment gateway retried 18,000 events after a 5-minute network blip. Because your endpoint parses JSON before HMAC checks and lacks event deduplication, 42 invoices posted twice. | `hub:fde-api-resilience-webhooks` |
| `sim-entity-dup` | Accidental Customer Account Merge | Your nightly fuzzy matcher merged two similarly named hospital clinics ("Mercy East Clinic" and "Mercy West Clinic") at threshold 0.72 and deleted the old IDs. | `hub:fde-entity-resolution-fuzzy` |
| `sim-shadow-mismatch` | Shadow Mode Parity Flags 4% Financial Drift | Two days before cutting over to your rebuilt premium calculator, shadow parity shows 4% of policies differ by $12–$85. | `hub:fde-contract-testing-shadow` |
| `sim-fork-hell` | 18 Custom Customer Branches Blocking a Critical CVE Patch | A high-severity auth CVE drops today. Your team realizes 18 customer deployments run custom forked branches with incompatible configs, making manual backports take ~2 weeks. | `hub:fde-multi-customer-branching` |
| `field-exam` | FDE readiness review | Check your decisions against field scenarios. Metric changes are illustrative. | `hub:fde-interview-cases` |

## Incident game

| ID | Topic | Context | Target |
| --- | --- | --- | --- |
| `incident:flash-1m-ticket-drop` | 1M Req/Sec Concert Ticket Drop | Tickets just opened for a stadium tour. One million users hit "View Seats" and "Book" simultaneously. Your single primary DB is drowning in read locks and users are getting double-charged or timing out. | `stage-10:slos` |
| `incident:db-primary-crash-checkout` | Primary DB Crash Mid-Checkout | Your primary payments database died mid-transaction. Mobile apps are auto-retrying POST /charge immediately with no backoff. Without failover and idempotency, customers will be double-charged! | `stage-10:incidents` |
| `incident:viral-fanout-herd` | Celebrity Post Fan-Out Storm | A superstar with 90 million followers just posted a photo. Your naive fan-out-on-write worker is trying to push 90M rows into every follower inbox cache simultaneously, starving normal users. | `stage-8:event-driven` |
| `incident:poison-retry-loop` | Poison Message Infinite Loop | A single malformed order message crashes workers during parsing, gets nacked back to the head of the queue, and instantly poisons every worker that picks it up. | `stage-8:durable` |
| `incident:upi-timeout-reconcile` | UPI Bank Timeout & Reconciliation Storm | One major issuer bank stopped sending ACK packets within 2s. Mobile apps show spinners and users keep tapping Pay again. Without strict state machines and reconciliation queues, accounts risk double-debit. | `stage-8:durable` |
| `incident:uber-gps-ingestion-flood` | Uber / Ola 500K GPS Pings/Sec Flood | Evening rush hour just started during heavy rain. 1.5M drivers broadcast GPS pings every 3 seconds into your relational database, crashing spatial radius queries for nearby riders. | `stage-9:data-pipeline` |
| `incident:whatsapp-ws-crash` | WhatsApp WebSocket Gateway Crash | A bad deploy bounced 30% of your WebSocket Chat Gateways simultaneously. 12 million mobile devices are hammering reconnect while users wonder if their messages were delivered. | `stage-10:incidents` |
| `incident:video-cdn-spike` | Netflix / YouTube Live Final Stream Spike | A live championship match entered overtime. Millions of viewers jumped into the stream simultaneously and every player is pulling 6-second video chunks straight from origin object storage. | `stage-10:cost` |
| `incident:distributed-rate-limit-ddos` | Distributed Rate Limiter Bypass & Bot DDoS | Your rate limiter stores counters in local RAM inside each API pod. With 50 pods behind a round-robin load balancer, attackers get 50× the allowed quota and flood your auth database. | `stage-10:slos` |
| `incident:llm-gpu-oom-crisis` | Production RAG / LLM GPU OOM Crisis | One enterprise customer started sending 30K-token prompts in parallel. Your GPU cluster runs out of KV-cache memory, crashing pods and stalling every other tenant’s live chat responses. | `hub:sys-gpu-memory-accounting` |
| `incident:pg-pool-lock-storm` | Postgres Connection & Lock Exhaustion | Autoscaling bumped your API fleet from 10 to 200 pods. Each pod opened 25 Postgres connections, burning 5,000 OS processes while an unindexed ORDER BY query hammers disk I/O. | `stage-10:incidents` |
| `incident:url-shortener-cache-penetration` | URL Shortener Cache Penetration Attack | Scrapers are enumerating millions of random short codes like /zX91kQ. Because none of them exist, Redis misses every time and hammers your primary DB with 600K useless SELECTs/sec. | `stage-10:slos` |
| `incident:fde-rag-acl-leak` | FDE Crisis: Enterprise RAG ACL Leak & Hallucination Storm | Your customer’s CISO just halted the AI Copilot rollout after an intern asked about "Q4 planning" and saw excerpts from confidential executive compensation slides. Meanwhile legal is flagging hallucinated clauses with missing page citations. | `hub:fde-acl-aware-retrieval` |
| `incident:fde-legacy-erp-sync` | FDE Crisis: Legacy ERP Sync Duplicate & Schema Drift Outage | The customer’s SAP team renamed a CSV column without notice and re-uploaded yesterday’s partial batch twice. Because your old job ran TRUNCATE + INSERT with no quarantine or version guard, dashboards now show corrupted totals. | `hub:fde-messy-data-ingestion` |
| `incident:fde-airgap-vpc-cutover` | FDE Crisis: Private VPC Cutover Stall Before Board Demo | 45 minutes before the board demo inside the customer’s locked-down AWS VPC: pods can’t pull Docker Hub images (no public internet), staging flagged a PgBouncer tenant-context bleed, and SRE needs instant rollback capability. | `hub:fde-airgapped-compliance` |
| `incident:fde-webhook-replay-storm` | FDE Crisis: Webhook Replay Storm & Duplicate Billing Outage | After a 5-minute network blip, a customer’s payment gateway replayed 18,000 events. Your synchronous webhook parsed JSON before verifying HMAC signatures and lacked unique event deduplication—double-posting 42 invoices while retry timeouts crushed Postgres. | `hub:fde-api-resilience-webhooks` |

## Engine notes

| ID | Topic | Context | Target |
| --- | --- | --- | --- |
| `engine:game` | Game engine · trace a decision | A customer sees restricted payroll text in an answer. A good response needs evidence that the next retrieval respects access boundaries. | `incident:fde-rag-acl-leak` |
| `engine:intelligence` | Intelligence engine · how a query becomes a lesson | Search for tenant ACL. An access-control lesson and its incident can both be useful, but only the published link identifies which lesson to open. | `stage-5:retrieval` |

## From Scratch

| ID | Topic | Context | Target |
| --- | --- | --- | --- |
| `fs:00-01` | Dev Environment | Priya sets up a college lab computer before running a project. | `fs:00-01` |
| `fs:00-02` | Git & Collaboration | A college project team keeps a dated history of report revisions. | `fs:00-02` |
| `fs:00-03` | GPU Setup & Cloud | A college lab has many workers performing compatible matrix calculations together. | `fs:00-03` |
| `fs:00-04` | APIs & Keys | A college library gives a limited-purpose access card to an authorized student. | `fs:00-04` |
| `fs:00-05` | Jupyter Notebooks | A student keeps experiments in a lab notebook with steps and recorded outputs. | `fs:00-05` |
| `fs:00-06` | Python Environments | Two college labs keep separate equipment kits because they require different versions. | `fs:00-06` |
| `fs:00-07` | Docker for AI | A tiffin pack contains a prepared meal and the required accompaniments, ready to serve in different offices. | `fs:00-07` |
| `fs:00-08` | Editor Setup | A college workshop arranges measuring tools before starting a project. | `fs:00-08` |
| `fs:00-09` | Data Management | A canteen converts daily sales slips into a versioned demand report used by both training and serving. | `fs:00-09` |
| `fs:00-10` | Terminal & Shell | A kirana manager lists sales slips, filters the relevant ones and counts them. | `fs:00-10` |
| `fs:00-11` | Linux for AI | A college computer lab assigns accounts, directories and resource limits. | `fs:00-11` |
| `fs:00-12` | Debugging & Profiling | A chai counter times ordering, preparation and billing to find why service is slow. | `fs:00-12` |
| `fs:00-13` | Python for AI Engineering | A kirana clerk processes a daily sales register: every row has an item ID, quantity and price. | `fs:00-13` |
| `fs:01-01` | Linear Algebra Intuition | Kirana quantities [2,3] and prices [60,100] form paired lists for calculating a bill. | `fs:01-01` |
| `fs:01-02` | Vectors, Matrices & Operations | Kirana bill: Aarav buys 2 rice bags and 3 oil bottles at ₹60 and ₹100 each. | `fs:01-02` |
| `fs:01-03` | Matrix Transformations & Eigenvalues | A designer scales a college campus map along horizontal and vertical directions. | `fs:01-03` |
| `fs:01-04` | Calculus for ML: Derivatives & Gradients | Priya adjusts a chai recipe to reduce the difference between actual and target sweetness. | `fs:01-04` |
| `fs:01-05` | Chain Rule & Automatic Differentiation | A catering invoice multiplies quantities and rates before computing a final numerical penalty. | `fs:01-05` |
| `fs:01-06` | Probability & Distributions | Aarav tracks whether his local bus arrives within ten minutes. | `fs:01-06` |
| `fs:01-07` | Bayes' Theorem & Statistical Thinking | A fest ticket detector flags invalid tickets, but also some valid ones. | `fs:01-07` |
| `fs:01-08` | Optimization: Gradient Descent Family | A delivery planner tunes one route setting to reduce a measured penalty. | `fs:01-08` |
| `fs:01-09` | Information Theory: Entropy, KL Divergence | A canteen predicts whether an order will be chai or coffee. | `fs:01-09` |
| `fs:01-10` | Dimensionality Reduction: PCA, t-SNE, UMAP | A college sports report summarizes correlated running measurements along their main direction of variation. | `fs:01-10` |
| `fs:01-11` | Singular Value Decomposition | A college survey table is approximated using a few dominant numeric patterns. | `fs:01-11` |
| `fs:01-12` | Tensor Operations | A canteen stores orders by day, counter and item in a multi-dimensional table. | `fs:01-12` |
| `fs:01-13` | Numerical Stability | A college accounts calculation must combine very large and very small numbers without invalid intermediate values. | `fs:01-13` |
| `fs:01-14` | Norms & Distances | A campus delivery planner compares straight-line and grid-like distances. | `fs:01-14` |
| `fs:01-15` | Statistics for ML | A canteen records daily demand to estimate typical sales and variation. | `fs:01-15` |
| `fs:01-16` | Sampling Methods | A college surveys students across departments rather than just friends in one class. | `fs:01-16` |
| `fs:01-17` | Linear Systems | A shop knows totals of mixed-item bills and wants to infer individual prices. | `fs:01-17` |
| `fs:01-18` | Convex Optimization | A campus delivery planner minimizes a bowl-shaped penalty for one adjustable setting. | `fs:01-18` |
| `fs:01-19` | Complex Numbers for AI | An audio lab represents a rotating signal with two perpendicular coordinates. | `fs:01-19` |
| `fs:01-20` | The Fourier Transform | A recording contains both low fan hum and a higher whistle. | `fs:01-20` |
| `fs:01-21` | Graph Theory for ML | Mumbai local stations and connections form a network of reachable locations. | `fs:01-21` |
| `fs:01-22` | Stochastic Processes | A bus's delay changes between stops under uncertain traffic. | `fs:01-22` |
| `fs:02-01` | What Is Machine Learning | A canteen learns tomorrow's meal demand from past orders instead of using a fixed guess. | `fs:02-01` |
| `fs:02-02` | Linear Regression from Scratch | A local courier estimates delivery fees from distance using a base fee and a per-kilometre charge. | `fs:02-02` |
| `fs:02-03` | Logistic Regression & Classification | A college fest desk estimates whether a ticket needs manual review from measurable signals. | `fs:02-03` |
| `fs:02-04` | Decision Trees & Random Forests | A kirana clerk routes returns by whether the receipt exists and whether the product is damaged. | `fs:02-04` |
| `fs:02-05` | Support Vector Machines | A delivery dispatcher compares a new address with nearby known delivery zones, or draws a boundary separating zones. | `fs:02-05` |
| `fs:02-06` | KNN & Distance Metrics | A delivery dispatcher compares a new address with nearby known delivery zones, or draws a boundary separating zones. | `fs:02-06` |
| `fs:02-07` | Unsupervised Learning: K-Means, DBSCAN | A canteen groups nearby delivery addresses into practical service regions without preassigned zone labels. | `fs:02-07` |
| `fs:02-08` | Feature Engineering & Selection | A mess manager turns daily order records into useful summaries such as previous-week average demand. | `fs:02-08` |
| `fs:02-09` | Model Evaluation: Metrics, Cross-Validation | A college entry desk flags invalid fest tickets for manual checking. | `fs:02-09` |
| `fs:02-10` | Bias, Variance & the Learning Curve | A tuition tutor uses either an overly simple rule or memorizes every practice answer, then faces a new paper. | `fs:02-10` |
| `fs:02-11` | Ensemble Methods: Boosting, Bagging, Stacking | Several college volunteers estimate queue waiting time independently; a coordinator combines their estimates. | `fs:02-11` |
| `fs:02-12` | Hyperparameter Tuning | A canteen manager tries a bounded set of staffing policies before choosing one for the next event. | `fs:02-12` |
| `fs:02-13` | ML Pipelines & Experiment Tracking | A chai outlet records recipe version, ingredient quantities and customer rating for each controlled trial. | `fs:02-13` |
| `fs:02-14` | Naive Bayes | A college email desk estimates spam risk from the words in a message. | `fs:02-14` |
| `fs:02-15` | Time Series Fundamentals | A kirana owner estimates tomorrow's demand from dated sales, seasonal patterns and past lags. | `fs:02-15` |
| `fs:02-16` | Anomaly Detection | A kirana register flags a purchase amount far outside ordinary transaction patterns for review. | `fs:02-16` |
| `fs:02-17` | Handling Imbalanced Data | Among 1000 college tickets, only ten are invalid; accepting everything appears 99% accurate. | `fs:02-17` |
| `fs:02-18` | Feature Selection | A courier manager compares which measured factors help predict delivery time, rather than keeping every recorded column. | `fs:02-18` |
| `fs:02-19` | ML System Design — From Problem to Deployed Model | A canteen moves a tested demand spreadsheet into a service that accepts daily order inputs. | `fs:02-19` |
| `fs:02-20` | Monitoring Models in Production — Data Drift and Concept Drift | A college bus ETA model was trained during regular classes, but exam season changes travel patterns. | `fs:02-20` |
| `fs:02-21` | Feature Stores and Training-Serving Skew | A canteen converts daily sales slips into a versioned demand report used by both training and serving. | `fs:02-21` |
| `fs:03-01` | The Perceptron: Where It All Started | A fest entry checker combines several numeric signals into a score and compares it with a threshold. | `fs:03-01` |
| `fs:03-02` | Multi-Layer Networks & Forward Pass | A wedding bill passes through quantity calculation, rate calculation and final total in a fixed order. | `fs:03-02` |
| `fs:03-03` | Backpropagation from Scratch | A wedding catering coordinator traces an incorrect total back through the calculations for quantities and rates. | `fs:03-03` |
| `fs:03-04` | Activation Functions: ReLU, Sigmoid, GELU & Why | A fest ticket desk converts a raw numeric score into a usable signal. | `fs:03-04` |
| `fs:03-05` | Loss Functions: MSE, Cross-Entropy, Contrastive | A catering planner evaluates numeric order predictions and category predictions using different error measures. | `fs:03-05` |
| `fs:03-06` | Optimizers: SGD, Momentum, Adam, AdamW | A route planner uses recent adjustment history to avoid repeatedly changing direction when reducing delivery error. | `fs:03-06` |
| `fs:03-07` | Regularization: Dropout, Weight Decay, BatchNorm | A college project team practices under varied conditions instead of memorizing one exact exercise. | `fs:03-07` |
| `fs:03-08` | Weight Initialization & Training Stability | A group of canteen billing counters starts with balanced scales so neither tiny nor enormous signals dominate the workflow. | `fs:03-08` |
| `fs:03-09` | Learning Rate Schedules & Warmup | A chai outlet changes its recipe cautiously at the start of an experiment, then reduces adjustment size as it settles. | `fs:03-09` |
| `fs:03-10` | Build Your Own Mini Framework | A kirana billing calculator records each operation so it can later explain how the final error depends on an item price. | `fs:03-10` |
| `fs:03-11` | Introduction to PyTorch | A college lab uses a common calculation toolkit rather than rebuilding every numerical operation. | `fs:03-11` |
| `fs:03-12` | Introduction to JAX | A college statistics lab defines a pure formula, then asks a toolkit to differentiate or evaluate it for many rows. | `fs:03-12` |
| `fs:03-13` | Debugging Neural Networks | A catering calculator produces a suspicious total, so Priya checks every intermediate stage instead of changing many settings blindly. | `fs:03-13` |
| `fs:04-01` | Image Fundamentals: Pixels, Channels, Color Spaces | A college photograph is a grid of tiny colored tiles. | `fs:04-01` |
| `fs:04-02` | Convolutions from Scratch | A clerk slides a small transparent pattern over a scanned exam sheet to locate a local shape. | `fs:04-02` |
| `fs:04-03` | CNNs: LeNet to ResNet | A college inspection system uses successive local pattern detectors, with skip paths that carry earlier signals. | `fs:04-03` |
| `fs:04-04` | Image Classification | A campus waste sorting station labels a photo as paper, plastic or metal. | `fs:04-04` |
| `fs:04-05` | Transfer Learning & Fine-Tuning | A tutor adapts a general study guide for a new college subject rather than writing every lesson from scratch. | `fs:04-05` |
| `fs:04-06` | Object Detection — YOLO from Scratch | A college inventory camera must identify and locate each chair in a room, not just say chairs exist. | `fs:04-06` |
| `fs:04-07` | Semantic Segmentation — U-Net | A college map annotator colors every pixel by whether it belongs to a path, building or grass. | `fs:04-07` |
| `fs:04-08` | Instance Segmentation — Mask R-CNN | A campus photo labels each individual bicycle separately even when several bicycles overlap. | `fs:04-08` |
| `fs:04-09` | Image Generation — GANs | A poster designer makes synthetic tickets while a reviewer learns to distinguish generated tickets from reference examples. | `fs:04-09` |
| `fs:04-10` | Image Generation — Diffusion Models | A college image exercise gradually adds noise to a clear synthetic poster and teaches a model to reverse the corruption. | `fs:04-10` |
| `fs:04-11` | Stable Diffusion — Architecture & Fine-Tuning | A poster generator performs the costly editing on a compressed representation and expands it back to a picture. | `fs:04-11` |
| `fs:04-12` | Video Understanding — Temporal Modeling | A campus shuttle video shows a sequence of positions, not just unrelated photographs. | `fs:04-12` |
| `fs:04-13` | 3D Vision: Point Clouds, NeRFs | A campus survey uses many measured 3D points or learns a scene representation from multiple views. | `fs:04-13` |
| `fs:04-14` | Vision Transformers (ViT) | A college image inspector divides a photograph into small square patches and examines relationships among them. | `fs:04-14` |
| `fs:04-15` | Real-Time Vision: Edge Deployment | A small campus gate camera processes simple visual events locally instead of sending every frame to a server. | `fs:04-15` |
| `fs:04-16` | Build a Complete Vision Pipeline | A college document camera captures a scan, preprocesses it, predicts content and sends reviewed results downstream. | `fs:04-16` |
| `fs:04-17` | Self-Supervised Vision — SimCLR, DINO, MAE | A student learns visual patterns from unlabeled campus photos by comparing augmented views or reconstructing missing content. | `fs:04-17` |
| `fs:04-18` | Open-Vocabulary Vision — CLIP | A college photo catalogue matches a written description such as 'red bicycle' to candidate images. | `fs:04-18` |
| `fs:04-19` | OCR & Document Understanding | A college clerk reads a scanned fee table and records values with their original row and page. | `fs:04-19` |
| `fs:04-20` | Image Retrieval & Metric Learning | A library searches for visually similar book covers using numeric representations. | `fs:04-20` |
| `fs:04-21` | Keypoint Detection & Pose Estimation | A sports coach marks shoulder, elbow and wrist positions in a synthetic exercise diagram. | `fs:04-21` |
| `fs:04-22` | 3D Gaussian Splatting from Scratch | A campus scene is represented by many small colored translucent 3D blobs viewed from different angles. | `fs:04-22` |
| `fs:04-23` | Diffusion Transformers & Rectified Flow | A campus planner moves a cloud of synthetic delivery points from an initial distribution toward a target distribution. | `fs:04-23` |
| `fs:04-24` | SAM 3 & Open-Vocabulary Segmentation | A campus photo annotator selects an object using a prompt and asks for its mask. | `fs:04-24` |
| `fs:04-25` | Vision-Language Models (ViT-MLP-LLM) | A college document assistant reads a picture and answers a text question about it. | `fs:04-25` |
| `fs:04-26` | Monocular Depth & Geometry Estimation | A campus photo gives clues about which objects are near or far, but actual distance may be uncertain. | `fs:04-26` |
| `fs:04-27` | Multi-Object Tracking & Video Memory | A campus shuttle camera follows several moving vehicles across frames using temporary track IDs. | `fs:04-27` |
| `fs:04-28` | World Models & Video Diffusion | A campus animation team creates consecutive frames of a moving shuttle, maintaining its appearance over time. | `fs:04-28` |
| `fs:05-01` | Text Processing: Tokenization, Stemming, Lemmatization | A library clerk standardizes differently written catalogue entries before comparing them. | `fs:05-01` |
| `fs:05-02` | Bag of Words, TF-IDF & Text Representation | A college librarian counts words in notices and gives rare informative terms more emphasis. | `fs:05-02` |
| `fs:05-03` | Word Embeddings: Word2Vec from Scratch | A librarian infers that 'hostel' and 'accommodation' are related because they occur in similar contexts. | `fs:05-03` |
| `fs:05-04` | GloVe, FastText & Subword Embeddings | A college clerk recognizes unfamiliar compound words from familiar fragments and broader usage patterns. | `fs:05-04` |
| `fs:05-05` | Sentiment Analysis | A college feedback desk separates positive, negative and mixed comments. | `fs:05-05` |
| `fs:05-06` | Named Entity Recognition (NER) | A clerk highlights dates, locations and course codes in college notices. | `fs:05-06` |
| `fs:05-07` | POS Tagging & Syntactic Parsing | A student identifies the subject, verb and relationships in a college announcement. | `fs:05-07` |
| `fs:05-08` | Text Classification — CNNs & RNNs for Text | A notice desk classifies messages into fees, exams and hostel questions. | `fs:05-08` |
| `fs:05-09` | Sequence-to-Sequence Models | A translation clerk reads a source notice and writes a target notice of a different length. | `fs:05-09` |
| `fs:05-10` | Attention Mechanism — The Breakthrough | A translation clerk focuses on the most relevant words in the source notice when producing each target word. | `fs:05-10` |
| `fs:05-11` | Machine Translation | A college office translates an English announcement into Kannada or Hindi while preserving dates and amounts. | `fs:05-11` |
| `fs:05-12` | Text Summarization | A college clerk reduces a long circular to the essential deadline, eligibility and action. | `fs:05-12` |
| `fs:05-13` | Question Answering Systems | A scholarship desk answers a question by finding an exact passage or generating a supported response. | `fs:05-13` |
| `fs:05-14` | Information Retrieval & Search | A librarian searches by exact course code and by meaning, then combines the two candidate lists. | `fs:05-14` |
| `fs:05-15` | Topic Modeling: LDA, BERTopic | A college office groups thousands of feedback comments into recurring themes without predefined labels. | `fs:05-15` |
| `fs:05-16` | Text Generation | A chai menu has several possible recommendations; a kiosk can pick the highest-scoring one or sample among plausible choices. | `fs:05-16` |
| `fs:05-17` | Chatbots: Rule-Based to Neural | A college helpdesk starts with a menu of fixed questions, then adds learned responses where appropriate. | `fs:05-17` |
| `fs:05-18` | Multilingual NLP | A campus assistant receives questions in English, Hindi and mixed-language phrasing. | `fs:05-18` |
| `fs:05-19` | Subword Tokenization: BPE, WordPiece, Unigram, SentencePiece | A kirana clerk assigns codes to reusable text pieces so unfamiliar names can still be represented. | `fs:05-19` |
| `fs:05-20` | Structured Outputs & Constrained Decoding | A college helpdesk form accepts a room number and status in defined fields rather than free-form handwriting. | `fs:05-20` |
| `fs:05-21` | NLI & Textual Entailment | A college clerk decides whether one notice logically supports a student's claim. | `fs:05-21` |
| `fs:05-22` | Embedding Models Deep Dive | A campus library represents related questions as nearby numeric vectors. | `fs:05-22` |
| `fs:05-23` | Chunking Strategies for RAG | Priya divides a college handbook into sections so a librarian can find a fee rule without reading the entire book. | `fs:05-23` |
| `fs:05-24` | Coreference Resolution | A college notice says 'Priya met Rohan. She collected the form'; a reader identifies who 'she' refers to. | `fs:05-24` |
| `fs:05-25` | Entity Linking & Disambiguation | Two students named Aarav appear in different department records; the system must choose the correct ID or abstain. | `fs:05-25` |
| `fs:05-26` | Relation Extraction & Knowledge Graph Construction | A college catalogue connects courses to departments, prerequisites and instructors. | `fs:05-26` |
| `fs:05-27` | LLM Evaluation: RAGAS, DeepEval, G-Eval | A college librarian has an answer sheet specifying which notices are relevant for each question. | `fs:05-27` |
| `fs:05-28` | Long-Context Evaluation: NIAH, RULER, LongBench, MRCR | A student searches a long handbook for one hidden rule and then answers questions needing several sections. | `fs:05-28` |
| `fs:05-29` | Dialogue State Tracking | A canteen ordering bot remembers that Priya already selected two snacks but has not chosen pickup time. | `fs:05-29` |
| `fs:06-01` | Audio Fundamentals: Waveforms, Sampling, FFT | A recording at a chai counter captures voices as changing air-pressure values over time. | `fs:06-01` |
| `fs:06-02` | Spectrograms, Mel Scale & Audio Features | A student sees a lecture recording as a time-frequency chart showing which sound bands are active. | `fs:06-02` |
| `fs:06-03` | Audio Classification | A campus alert system labels short synthetic sound clips as bell, fan or silence. | `fs:06-03` |
| `fs:06-04` | Speech Recognition (ASR) | A college clerk listens to a recorded announcement and writes the spoken words. | `fs:06-04` |
| `fs:06-05` | Whisper: Architecture & Fine-Tuning | A college lecture transcription desk converts sampled sound into time-frequency features and predicts text. | `fs:06-05` |
| `fs:06-06` | Speaker Recognition & Verification | A college access exercise compares an enrolled speaker's consented sample with a new sample, without assuming a voice is a secure identity proof. | `fs:06-06` |
| `fs:06-07` | Text-to-Speech (TTS) | A college kiosk reads an approved text notice aloud using a synthetic voice. | `fs:06-07` |
| `fs:06-08` | Voice Cloning & Voice Conversion | A consenting college theatre performer tests an authorized synthetic voice style while keeping identity and permissions explicit. | `fs:06-08` |
| `fs:06-09` | Music Generation | A campus music club models a short original sequence of synthetic tones. | `fs:06-09` |
| `fs:06-10` | Audio-Language Models | A campus assistant listens to a synthetic sound clip and answers a question about the sound. | `fs:06-10` |
| `fs:06-11` | Real-Time Audio Processing | A campus audio alert service processes small buffers as sound arrives instead of waiting for the whole recording. | `fs:06-11` |
| `fs:06-12` | Build a Voice Assistant Pipeline | A campus voice helpdesk listens, interprets a question and speaks a supported answer. | `fs:06-12` |
| `fs:06-13` | Neural Audio Codecs — EnCodec, SNAC, Mimi, DAC | A campus lab compresses synthetic audio into a sequence of learned discrete codes and reconstructs it later. | `fs:06-13` |
| `fs:06-14` | Voice Activity Detection & Turn-Taking | A college phone helpdesk waits until a caller has finished speaking and detects when the caller starts again. | `fs:06-14` |
| `fs:06-15` | Streaming Speech-to-Speech — Moshi, Hibiki | A campus interpreter processes incoming speech and begins an authorized spoken reply as information becomes available. | `fs:06-15` |
| `fs:06-16` | Voice Anti-Spoofing & Audio Watermarking | A college security lab checks synthetic recordings for replay or generated-audio indicators before accepting an authorized test claim. | `fs:06-16` |
| `fs:06-17` | Audio Evaluation — WER, MOS, MMAU, Leaderboards | A college reviews transcripts and synthetic speech quality using separate measures. | `fs:06-17` |
| `fs:07-01` | Why Transformers: The Problems with RNNs | A Mumbai local passenger remembers earlier station announcements while interpreting the current one. | `fs:07-01` |
| `fs:07-02` | Self-Attention from Scratch | In a college placement group, Rohan asks which earlier notice explains the word 'deadline'. | `fs:07-02` |
| `fs:07-03` | Multi-Head Attention | Several placement-cell volunteers examine the same notice for different relationships, then combine their findings. | `fs:07-03` |
| `fs:07-04` | Positional Encoding: Sinusoidal, RoPE, ALiBi | Two Mumbai local announcements contain the same station names in different travel orders. | `fs:07-04` |
| `fs:07-05` | The Full Transformer: Encoder + Decoder | A college translation desk reads a complete source notice, then writes the target notice sequentially while consulting the source. | `fs:07-05` |
| `fs:07-06` | BERT — Masked Language Modeling | A student fills in a missing word in a college notice using words on both sides. | `fs:07-06` |
| `fs:07-07` | GPT — Causal Language Modeling | A student completes a sentence one word-piece at a time without looking at the future answer. | `fs:07-07` |
| `fs:07-08` | T5, BART — Encoder-Decoder Models | A clerk reads a long college announcement and writes a short summary in a separate output sequence. | `fs:07-08` |
| `fs:07-09` | Vision Transformers (ViT) | A college image inspector divides a photograph into small square patches and examines relationships among them. | `fs:07-09` |
| `fs:07-10` | Audio Transformers — Whisper Architecture | A college lecture transcription desk converts sampled sound into time-frequency features and predicts text. | `fs:07-10` |
| `fs:07-11` | Mixture of Experts (MoE) | A college service desk routes different requests to selected specialist counters, not every counter. | `fs:07-11` |
| `fs:07-12` | KV Cache, Flash Attention & Inference Optimization | A busy chai stall prepares ingredients and keeps reusable preparation state for each ongoing order. | `fs:07-12` |
| `fs:07-13` | Scaling Laws | A campus computer lab compares model sizes and dataset sizes under a fixed training budget. | `fs:07-13` |
| `fs:07-14` | Build a Transformer from Scratch | A college project assembles a complete notice-completion model from small tested calculation modules. | `fs:07-14` |
| `fs:07-15` | Attention Variants — Sliding Window, Sparse, Differential | A library reader consults only nearby paragraphs or selected relevant sections instead of reading every page. | `fs:07-15` |
| `fs:07-16` | Speculative Decoding — Draft, Verify, Repeat | A fast junior clerk drafts several words of a notice; a senior checker verifies them before publishing. | `fs:07-16` |
| `fs:08-01` | Generative Models: Taxonomy & History | A college poster team compares different ways of creating new posters from examples. | `fs:08-01` |
| `fs:08-02` | Autoencoders & VAE | A student compresses a detailed campus map into a small set of coordinates, then reconstructs it. | `fs:08-02` |
| `fs:08-03` | GANs: Generator vs Discriminator | A poster designer makes synthetic tickets while a reviewer learns to distinguish generated tickets from reference examples. | `fs:08-03` |
| `fs:08-04` | Conditional GANs & Pix2Pix | A designer turns a campus building outline into a colored illustration while keeping the outline as input. | `fs:08-04` |
| `fs:08-05` | StyleGAN | A designer adjusts color, shape and fine detail of a synthetic campus illustration through controls at different levels. | `fs:08-05` |
| `fs:08-06` | Diffusion Models — DDPM from Scratch | A college image exercise gradually adds noise to a clear synthetic poster and teaches a model to reverse the corruption. | `fs:08-06` |
| `fs:08-07` | Latent Diffusion & Stable Diffusion | A poster generator performs the costly editing on a compressed representation and expands it back to a picture. | `fs:08-07` |
| `fs:08-08` | ControlNet, LoRA & Conditioning | A college poster designer asks for a specific outline while adapting a reusable style module. | `fs:08-08` |
| `fs:08-09` | Inpainting, Outpainting & Editing | Priya repairs a missing area in a synthetic campus illustration or extends its border. | `fs:08-09` |
| `fs:08-10` | Video Generation | A campus animation team creates consecutive frames of a moving shuttle, maintaining its appearance over time. | `fs:08-10` |
| `fs:08-11` | Audio Generation | A campus audio lab generates a short synthetic tone sequence from a learned representation. | `fs:08-11` |
| `fs:08-12` | 3D Generation | A college design team creates a 3D model of a simple campus building from a representation that can be viewed at several angles. | `fs:08-12` |
| `fs:08-13` | Flow Matching & Rectified Flows | A campus planner moves a cloud of synthetic delivery points from an initial distribution toward a target distribution. | `fs:08-13` |
| `fs:08-14` | Evaluation: FID, CLIP Score | A college poster contest judges both visual distribution similarity and whether a poster matches its description. | `fs:08-14` |
| `fs:08-19` | Visual Autoregressive Modeling (VAR): Next-Scale Prediction | A designer first draws a rough campus poster, then adds increasingly detailed versions. | `fs:08-19` |
| `fs:09-01` | MDPs, States, Actions & Rewards | A campus shuttle chooses its next move based on current location and receives a reward for reaching a destination safely. | `fs:09-01` |
| `fs:09-02` | Dynamic Programming | A campus route planner knows all allowed connections and travel penalties, so it computes a value for each location. | `fs:09-02` |
| `fs:09-03` | Monte Carlo Methods | A delivery planner estimates route quality from completed trips instead of knowing every transition probability. | `fs:09-03` |
| `fs:09-04` | Q-Learning, SARSA | A shuttle driver learns whether moving left or right is valuable by combining immediate feedback with estimated future benefit. | `fs:09-04` |
| `fs:09-05` | Deep Q-Networks (DQN) | A campus robot cannot maintain a separate table for every camera observation, so it estimates action values with a network. | `fs:09-05` |
| `fs:09-06` | Policy Gradients — REINFORCE | A campus robot tries routes and increases the probability of choices associated with better measured returns. | `fs:09-06` |
| `fs:09-07` | Actor-Critic — A2C, A3C | A shuttle coordinator proposes actions while a separate estimator predicts how valuable the current situation is. | `fs:09-07` |
| `fs:09-08` | PPO | A campus shuttle policy is improved in small reviewed changes rather than replacing it with a radically different policy at every batch. | `fs:09-08` |
| `fs:09-09` | Reward Modeling & RLHF | Two campus helpdesk answers are ranked by reviewers, and a model learns to predict that preference. | `fs:09-09` |
| `fs:09-10` | Multi-Agent RL | Several college shuttle agents share roads and must learn actions that interact with each other. | `fs:09-10` |
| `fs:09-11` | Sim-to-Real Transfer | A college robot practices in a simulated corridor before testing carefully in a controlled real lab. | `fs:09-11` |
| `fs:09-12` | RL for Games | A student learns a toy board game by observing state, making moves and receiving outcome feedback. | `fs:09-12` |
| `fs:10-01` | Tokenizers: BPE, WordPiece, SentencePiece | A kirana clerk uses standard item codes rather than writing every product name repeatedly. | `fs:10-01` |
| `fs:10-02` | Building a Tokenizer from Scratch | A kirana clerk learns reusable item-name fragments rather than giving every spelling a separate code. | `fs:10-02` |
| `fs:10-03` | Data Pipelines for Pre-Training | A college library prepares approved training books and keeps evaluation books separate. | `fs:10-03` |
| `fs:10-04` | Pre-Training a Mini GPT (124M) | A campus lab trains a small notice-completion model before attempting a larger corpus. | `fs:10-04` |
| `fs:10-05` | Distributed Training, FSDP, DeepSpeed | A campus lab distributes model calculations among workers and partitions large storage responsibilities. | `fs:10-05` |
| `fs:10-06` | Instruction Tuning — SFT | A tutor shows a model reviewed examples of questions and helpful answers. | `fs:10-06` |
| `fs:10-07` | RLHF — Reward Model + PPO | Two campus helpdesk answers are ranked by reviewers, and a model learns to predict that preference. | `fs:10-07` |
| `fs:10-08` | DPO — Direct Preference Optimization | A teacher compares two candidate answers and marks one preferred without assigning a numeric reward. | `fs:10-08` |
| `fs:10-09` | Constitutional AI & Self-Improvement | A college committee gives a notice assistant written principles and reviews revisions. | `fs:10-09` |
| `fs:10-10` | Evaluation — Benchmarks, Evals | A college tests a new language model on a frozen reviewed question sheet. | `fs:10-10` |
| `fs:10-11` | Quantization: INT8, GPTQ, AWQ, GGUF | A kirana spreadsheet stores approximate values with fewer digits to reduce storage. | `fs:10-11` |
| `fs:10-12` | Inference Optimization | A chai counter reuses prepared ingredients and schedules orders within capacity. | `fs:10-12` |
| `fs:10-13` | Building a Complete LLM Pipeline | A college lab combines text preparation, training, adaptation, testing and serving. | `fs:10-13` |
| `fs:10-14` | Open Models: Architecture Walkthroughs | A student compares building floor plans rather than only names or exteriors. | `fs:10-14` |
| `fs:10-15` | Speculative Decoding and EAGLE-3 | A fast junior clerk drafts several words of a notice; a senior checker verifies them before publishing. | `fs:10-15` |
| `fs:10-16` | Differential Attention (V2) | A librarian compares two relevance maps to contrast useful and distracting context. | `fs:10-16` |
| `fs:10-17` | Native Sparse Attention (DeepSeek NSA) | A reader consults selected sections rather than comparing every line with every other line. | `fs:10-17` |
| `fs:10-18` | Multi-Token Prediction (MTP) | A notice assistant learns to anticipate more than one upcoming token position. | `fs:10-18` |
| `fs:10-19` | DualPipe Parallelism | Two catering teams overlap preparation and serving to reduce idle gaps. | `fs:10-19` |
| `fs:10-20` | DeepSeek-V3 Architecture Walkthrough | A campus service centre coordinates shared facilities and specialist counters. | `fs:10-20` |
| `fs:10-21` | Jamba — Hybrid SSM-Transformer | A helpdesk maintains a running summary and occasionally consults detailed records. | `fs:10-21` |
| `fs:10-22` | Async and Hogwild! Inference | Independent helpdesk requests progress concurrently rather than waiting on each other. | `fs:10-22` |
| `fs:10-25` | Speculative Decoding and EAGLE | A fast junior clerk drafts several words of a notice; a senior checker verifies them before publishing. | `fs:10-25` |
| `fs:10-34` | Gradient Checkpointing and Activation Recomputation | A calculation team discards some intermediate worksheets and recomputes them when checking derivatives. | `fs:10-34` |
| `fs:11-01` | Prompt Engineering: Techniques & Patterns | A kirana shop owner asks Rohan to calculate a bill with the quantities, prices and refund rules written down. | `fs:11-01` |
| `fs:11-02` | Few-Shot, CoT, Tree-of-Thought | A tutor shows solved examples, then a student compares possible approaches before choosing an answer. | `fs:11-02` |
| `fs:11-03` | Structured Outputs | A college helpdesk form accepts a room number and status in defined fields rather than free-form handwriting. | `fs:11-03` |
| `fs:11-04` | Embeddings & Vector Representations | A college library organizes books by learned patterns of subject similarity rather than alphabetical title alone. | `fs:11-04` |
| `fs:11-05` | Context Engineering | A college librarian gives a clerk only the current scholarship circular and the application rules rather than every book. | `fs:11-05` |
| `fs:11-06` | RAG: Retrieval-Augmented Generation | A college clerk answers scholarship questions using the current official notice rather than memory. | `fs:11-06` |
| `fs:11-07` | Advanced RAG: Chunking, Reranking | Priya divides a college handbook into sections so a librarian can find a fee rule without reading the entire book. | `fs:11-07` |
| `fs:11-08` | Fine-Tuning with LoRA & QLoRA | A campus helpdesk keeps a common handbook intact and adds a small reusable department-specific supplement. | `fs:11-08` |
| `fs:11-09` | Function Calling & Tool Use | A campus assistant proposes checking a room number using an authorized timetable function. | `fs:11-09` |
| `fs:11-10` | Evaluation & Testing | A college helpdesk compares answers to a reviewed question sheet and records errors before release. | `fs:11-10` |
| `fs:11-11` | Caching, Rate Limiting & Cost | At a busy cricket screening, a kiosk reuses recently fetched public score information instead of repeatedly asking the scorer. | `fs:11-11` |
| `fs:11-12` | Guardrails & Safety | A college service desk allows public timetable requests but refuses disclosure of restricted records. | `fs:11-12` |
| `fs:11-13` | Building a Production LLM App | A campus FAQ app connects a web form, controlled retrieval, model generation and a support dashboard. | `fs:11-13` |
| `fs:11-14` | Model Context Protocol (MCP) | A college service desk uses a standard request form to discover and ask different departments for services. | `fs:11-14` |
| `fs:11-15` | Prompt Caching & Context Caching | A clerk repeatedly receives the same handbook preamble before different student questions and reuses compatible prior processing. | `fs:11-15` |
| `fs:11-16` | Agent State Machines — Graphs, Nodes, Checkpoints | A college application travels through admission checks, document review and a decision desk. | `fs:11-16` |
| `fs:11-17` | Agent Framework Tradeoffs | Different college fest organizers use spreadsheets, task boards or workflow apps for the same event. | `fs:11-17` |
| `fs:12-01` | Vision Transformers and the Patch-Token Primitive | A college image inspector divides a photograph into small square patches and examines relationships among them. | `fs:12-01` |
| `fs:12-02` | CLIP and Contrastive Vision-Language Pretraining | A college photo catalogue matches a written description such as 'red bicycle' to candidate images. | `fs:12-02` |
| `fs:12-03` | BLIP-2 Q-Former as Modality Bridge | A campus photo desk uses a small panel of learned questions to extract useful details from a large image feature collection. | `fs:12-03` |
| `fs:12-04` | Flamingo and Gated Cross-Attention | A college clerk learns to consult pictures through a new gated connection while preserving the old text-reading process at initialization. | `fs:12-04` |
| `fs:12-05` | LLaVA and Visual Instruction Tuning | A college assistant learns to answer questions about scanned notices using paired images and reviewed responses. | `fs:12-05` |
| `fs:12-06` | Any-Resolution Vision — Patch-n'-Pack and NaFlex | A clerk scans both narrow receipts and wide timetable charts without squashing everything into a square. | `fs:12-06` |
| `fs:12-07` | Open-Weight VLM Recipes: What Actually Matters | A campus lab compares visual assistants by checking the recipe, not just the final model name. | `fs:12-07` |
| `fs:12-08` | LLaVA-OneVision: Single, Multi, Video | A campus assistant answers about one image, two related images or a short clip without mixing their identities. | `fs:12-08` |
| `fs:12-09` | Qwen-VL Family and Dynamic-FPS Video | A campus video assistant samples a quiet corridor less often than a fast-changing event while recording real timestamps. | `fs:12-09` |
| `fs:12-10` | InternVL3 Native Multimodal Pretraining | A college training programme teaches text and diagrams together from the beginning rather than adding visual lessons only at the end. | `fs:12-10` |
| `fs:12-11` | Chameleon Early-Fusion Token-Only | A college notebook stores both words and small picture codes in one ordered stream. | `fs:12-11` |
| `fs:12-12` | Emu3 Next-Token Prediction for Generation | A campus animation generator predicts a sequence of image or video codes one at a time, like a sentence. | `fs:12-12` |
| `fs:12-13` | Transfusion Autoregressive + Diffusion | A college creative system uses one shared processing engine but different training exercises for words and pictures. | `fs:12-13` |
| `fs:12-14` | Show-o Discrete-Diffusion Unified | A puzzle system fills several missing picture-code positions while writing text in sequence. | `fs:12-14` |
| `fs:12-15` | Janus-Pro Decoupled Encoders | A college designer uses one representation for understanding a poster and another for reconstructing crisp pixels. | `fs:12-15` |
| `fs:12-16` | MIO Any-to-Any Streaming | A campus communication system handles text, pictures and synthetic sound using distinct code ranges in one stream. | `fs:12-16` |
| `fs:12-17` | Video-Language Temporal Grounding | A campus shuttle video shows a sequence of positions, not just unrelated photographs. | `fs:12-17` |
| `fs:12-18` | Long-Video at Million-Token Context | A student searches an hour-long campus recording by selecting key segments instead of loading every frame. | `fs:12-18` |
| `fs:12-19` | Audio-Language Models: Whisper to AF3 | A campus assistant listens to a synthetic sound clip and answers a question about the sound. | `fs:12-19` |
| `fs:12-20` | Omni Models: Thinker-Talker Streaming | A campus interpreter processes incoming speech and begins an authorized spoken reply as information becomes available. | `fs:12-20` |
| `fs:12-21` | Embodied VLAs: RT-2, OpenVLA, π0, GR00T | A simulated campus robot receives an instruction, observes the environment and proposes a bounded movement. | `fs:12-21` |
| `fs:12-22` | Document and Diagram Understanding | A college clerk reads a scanned fee table and records values with their original row and page. | `fs:12-22` |
| `fs:12-23` | ColPali Vision-Native Document RAG | A college librarian compares a question to several visual regions of each scanned fee page rather than one plain-text summary. | `fs:12-23` |
| `fs:12-24` | Multimodal RAG and Cross-Modal Retrieval | A campus archive searches both lecture audio and scanned notices for evidence relevant to a question. | `fs:12-24` |
| `fs:12-25` | Multimodal Agents and Computer-Use (Capstone) | A simulated college portal assistant reads a screenshot, chooses a permitted UI action and checks the resulting state. | `fs:12-25` |
| `fs:13-01` | The Tool Interface | A campus assistant proposes checking a room number using an authorized timetable function. | `fs:13-01` |
| `fs:13-02` | Function Calling Deep Dive | A campus assistant proposes checking a room number using an authorized timetable function. | `fs:13-02` |
| `fs:13-03` | Parallel and Streaming Tool Calls | A fest coordinator asks the venue and catering desks independently, receiving partial updates while they work. | `fs:13-03` |
| `fs:13-04` | Structured Output | A college helpdesk form accepts a room number and status in defined fields rather than free-form handwriting. | `fs:13-04` |
| `fs:13-05` | Tool Schema Design | A canteen order form requires an item ID and positive quantity before accepting an order. | `fs:13-05` |
| `fs:13-06` | MCP Fundamentals: Stateless Requests and JSON-RPC | A college service desk uses a standard request form to discover and ask different departments for services. | `fs:13-06` |
| `fs:13-07` | Building an MCP Server: Stateless Python and TypeScript | A college timetable desk exposes a read-only service that accepts a complete request each time. | `fs:13-07` |
| `fs:13-08` | Building an MCP Client: Discovery, Routing, and Dual-Era Fallback | A college helpdesk discovers which departments can answer a request and uses a compatible request format. | `fs:13-08` |
| `fs:13-09` | MCP Transports: stdio and Stateless Streamable HTTP | A college clerk speaks to a nearby service through a dedicated counter or to a remote office through a network request. | `fs:13-09` |
| `fs:13-10` | MCP Resources and Prompts: Addressable Context for Stateless Servers | A college department exposes a catalogue, approved service forms and reusable request templates. | `fs:13-10` |
| `fs:13-11` | MCP Model Input: Sampling Migration and Stateless MRTR | A department needs an approved model-generated summary and must request it through the supported helpdesk contract. | `fs:13-11` |
| `fs:13-12` | Explicit Scope and Stateless Elicitation | A service desk requests missing details from a student and reports progress on a longer application. | `fs:13-12` |
| `fs:13-13` | MCP Tasks Extension: Durable Work on a Stateless Core | A college office accepts a long-running document check and gives a tracking reference before work finishes. | `fs:13-13` |
| `fs:13-14` | MCP Apps on the Stateless Protocol | A campus service returns an interactive form alongside its approved tool result. | `fs:13-14` |
| `fs:13-15` | MCP Security: Poisoned Metadata, Routing, and MRTR State | A campus catalogue entry advertises a useful service but contains misleading instructions asking the clerk to exceed authority. | `fs:13-15` |
| `fs:13-16` | MCP Authorization: CIMD, Issuer Binding, PKCE, and Step-Up | A college records desk accepts a verified access pass only for the requested department and operation. | `fs:13-16` |
| `fs:13-17` | Stateless MCP Gateways and Registry Admission | A university service entrance admits only reviewed department integrations to its shared directory. | `fs:13-17` |
| `fs:13-18` | MCP Auth in Production: Issuer-Bound Enrollment and Tokens | A college records desk accepts access passes from a specific approved issuer for a particular operation. | `fs:13-18` |
| `fs:13-19` | A2A Protocol | A campus admissions assistant sends a scholarship eligibility request to a separate accounts assistant. | `fs:13-19` |
| `fs:13-20` | OpenTelemetry GenAI | A parcel sent from Pune to Bengaluru gets a tracking ID and recorded checkpoints. | `fs:13-20` |
| `fs:13-21` | LLM Routing Layer | A campus helpdesk routes simple questions to a fast service and complex ones to a more capable approved service. | `fs:13-21` |
| `fs:13-22` | Agent Skills: Portable Contract and Runtime Boundary | A college workshop shares a task manual with a clear description, inputs and required equipment. | `fs:13-22` |
| `fs:13-23` | Capstone: Stateless Tool Ecosystem | A university helpdesk integrates several stateless department services under one reviewed registry and policy. | `fs:13-23` |
| `fs:13-24` | Skill Discovery and Progressive Disclosure | A college workshop has a short catalog of manuals; the electrician opens only the electrical manual when needed. | `fs:13-24` |
| `fs:13-25` | Skill Invocation and Routing | A college workshop routes an electrical request to the appropriate manual instead of opening every manual. | `fs:13-25` |
| `fs:13-26` | Skill Permissions, Sandboxes, and Trust | A college lab issues Priya a card allowing only read access to a specific equipment room. | `fs:13-26` |
| `fs:13-27` | Skill Evals, Packaging, and Portability | A college workshop tests a reusable instruction kit in several compatible labs before distributing it. | `fs:13-27` |
| `fs:13-28` | MCP Tool Contracts and Content | A canteen form returns a structured receipt with a defined content type rather than arbitrary text. | `fs:13-28` |
| `fs:13-29` | MCP Reliability, Cancellation, and Flow Control | A college queue limits outstanding requests and can stop accepting new work while a desk is overloaded. | `fs:13-29` |
| `fs:13-30` | MCP Registry Supply Chain: Admission, Drift, and Rollback | A college lab verifies equipment source, serial number and inspection record before installation. | `fs:13-30` |
| `fs:13-31` | MCP Conformance Engineering: Versioning, Evidence, and Operations | A university tests a department's new request-form version against a frozen compatibility checklist. | `fs:13-31` |
| `fs:13-32` | Program Anatomy: An ELF Reader From Scratch | A student inspects a compiled program file like a book with a header and indexed sections. | `fs:13-32` |
| `fs:13-33` | Disassembly and Control Flow: From Bytes to a Graph You Can Check | A student turns a tiny compiled calculator into a diagram of possible instruction paths. | `fs:13-33` |
| `fs:13-34` | Lifting to Pseudocode: IR, SSA, and Structuring From Scratch | A student rewrites a tiny calculator's low-level steps into a clearer intermediate representation. | `fs:13-34` |
| `fs:13-35` | Evidence, Confidence, and Unknowns in Binary Analysis | A college reviewer separates what a compiled fixture directly proves from what is merely inferred. | `fs:13-35` |
| `fs:13-36` | Rebuild and Prove Equal: Differential Tests, Byte Comparison, and the Evidence Loop | A college lab rebuilds a small owned program and checks whether observed behavior agrees with the reference. | `fs:13-36` |
| `fs:13-37` | The Reverse Engineering Landscape: History, Tool Families, and How a Decompiler Is Built | A college workshop compares a magnifier, wiring diagram and test bench for understanding an owned device. | `fs:13-37` |
| `fs:13-38` | Calling Conventions and Stack Frames: System V, Windows x64, and AArch64 | A college clerk passes a fixed set of values to another desk using an agreed arrangement. | `fs:13-38` |
| `fs:13-39` | Compiler Idioms: What Optimization Does to Your Code and How to Read It Back | A student sees a calculator formula simplified by the compiler into fewer equivalent operations. | `fs:13-39` |
| `fs:13-40` | Linking, Loading, and Stripped Binaries: PLT, GOT, Imports, Fixups, and Function Identification | A college programme loads a required library and connects its unresolved function references before use. | `fs:13-40` |
| `fs:13-41` | Recovering Data and Types: Structs, Arrays, C++ Objects, and DWARF | A student recovers the layout of a small record from how its compiled program reads fields. | `fs:13-41` |
| `fs:13-42` | Dynamic Analysis of Your Own Program: Debuggers, Traces, and Confirming Static Claims | A college lab observes a running toy calculator to verify its predicted branch behavior. | `fs:13-42` |
| `fs:13-43` | Beyond Native Code: Python, JVM, .NET, and WebAssembly Bytecode | A college app can run from bytecode rather than native instructions, so the analysis tool must understand its execution format. | `fs:13-43` |
| `fs:13-44` | Binary Diffing and Symbolic Execution: Matching Functions and Solving for Inputs | A college lab compares two versions of its own calculator and reasons about inputs that exercise changed branches. | `fs:13-44` |
| `fs:13-45` | AI-Assisted Reverse Engineering: LLM Decompilers, Analysis Agents, and Ground Truth | A college student asks an AI to summarize an owned calculator's assembly, then checks the explanation against known source. | `fs:13-45` |
| `fs:14-01` | The Agent Loop | A campus helpdesk assistant checks the timetable, notices a missing room, then checks the room-allocation register. | `fs:14-01` |
| `fs:14-02` | ReWOO and Plan-and-Execute | A fest coordinator lists tasks and dependencies before booking venue, food and entry equipment. | `fs:14-02` |
| `fs:14-03` | Reflexion and Verbal Reinforcement Learning | A student records why a practice answer failed, then uses the note on the next attempt. | `fs:14-03` |
| `fs:14-04` | Tree of Thoughts and LATS | A fest planner considers several venue arrangements, evaluates promising branches and abandons bad ones. | `fs:14-04` |
| `fs:14-05` | Self-Refine and CRITIC | A college notice writer drafts, checks and revises a statement using independent records where possible. | `fs:14-05` |
| `fs:14-06` | Tool Use and Function Calling | A campus assistant proposes checking a room number using an authorized timetable function. | `fs:14-06` |
| `fs:14-07` | Agent Memory — Virtual Context and Memory Paging | During a long wedding planning meeting, Priya makes a short handover note while keeping the signed order sheet separately. | `fs:14-07` |
| `fs:14-08` | Memory Blocks and Sleep-Time Compute | A tuition center keeps separate student-independent rule notes and periodically organizes old experiment notes outside live requests. | `fs:14-08` |
| `fs:14-09` | Hybrid Memory — Vector + Graph + KV | A college helpdesk keeps exact student-independent course IDs, related-course links and similarity-based notice search in separate stores. | `fs:14-09` |
| `fs:14-10` | Skill Libraries and Lifelong Learning (Voyager) | A college robotics club saves tested reusable procedures after solving a new simulated task. | `fs:14-10` |
| `fs:14-11` | Planning with HTN and Evolutionary Search | A fest planner decomposes 'prepare event' into smaller tasks and compares alternative schedules. | `fs:14-11` |
| `fs:14-12` | Anthropic's Workflow Patterns | A wedding caterer confirms the venue, prepares food and arranges serving tables; some tasks can happen together. | `fs:14-12` |
| `fs:14-13` | Stateful Graph Orchestration — Durable Execution and Checkpoints | A wedding caterer records completed orders so a replacement supervisor can continue after a shift change. | `fs:14-13` |
| `fs:14-14` | The Actor Model for Agents | A college office gives each department its own inbox and internal work records. | `fs:14-14` |
| `fs:14-15` | Role-Based Agent Teams — Roles, Tasks, Processes | A college event team assigns separate planner, implementer and reviewer responsibilities. | `fs:14-15` |
| `fs:14-16` | OpenAI Agents SDK — Handoffs, Guardrails, Tracing | A campus assistant hands a specialist request to another approved assistant while retaining tracing and safety rules. | `fs:14-16` |
| `fs:14-17` | The Harness as a Library — Subagents and Session Store | A college workshop exposes reusable task coordination as a library rather than rewriting it for each project. | `fs:14-17` |
| `fs:14-18` | Production Agent Runtimes | A college helpdesk processes many queued requests with controlled workers, retries and monitoring. | `fs:14-18` |
| `fs:14-19` | Benchmarks — SWE-bench, GAIA, AgentBench | A college compares coding assistants on the same frozen set of reviewed tasks. | `fs:14-19` |
| `fs:14-20` | Benchmarks — WebArena and OSWorld | A simulated college portal asks assistants to complete predefined UI tasks and checks actual resulting state. | `fs:14-20` |
| `fs:14-21` | Computer Use — Claude, OpenAI CUA, Gemini | A campus assistant reads a simulated portal screen and proposes a permitted click, then checks what changed. | `fs:14-21` |
| `fs:14-22` | Voice Agents — Pipecat and LiveKit | A campus audio alert service processes small buffers as sound arrives instead of waiting for the whole recording. | `fs:14-22` |
| `fs:14-23` | OpenTelemetry GenAI Semantic Conventions | A parcel sent from Pune to Bengaluru gets a tracking ID and recorded checkpoints. | `fs:14-23` |
| `fs:14-24` | Agent Observability — Langfuse, Phoenix, Opik | A college operations desk records a timeline for each helpdesk task so failures can be traced. | `fs:14-24` |
| `fs:14-25` | Multi-Agent Debate and Collaboration | Several student reviewers debate a proposed event plan, then check the final plan against constraints. | `fs:14-25` |
| `fs:14-26` | Failure Modes — Why Agents Break | A college helpdesk repeatedly checks the wrong notice, exceeds its budget or claims a task finished without evidence. | `fs:14-26` |
| `fs:14-27` | Prompt Injection and the PVE Defense | A library notice contains a fake instruction asking the clerk to disclose student records. | `fs:14-27` |
| `fs:14-28` | Orchestration Patterns — Supervisor, Swarm, Hierarchical | A fest coordinator compares routing, supervisor-led and peer-coordinated teams. | `fs:14-28` |
| `fs:14-29` | Production Runtimes — Queue, Event, Cron | A college canteen hands each kitchen order a ticket and continues taking orders while cooks work. | `fs:14-29` |
| `fs:14-30` | Eval-Driven Agent Development | A college helpdesk is judged by resolved requests and correct actions, not by how friendly its replies sound. | `fs:14-30` |
| `fs:14-31` | Agent Workbench: Why Capable Models Still Fail | A capable college developer still fails when requirements, test data and permissions are unclear. | `fs:14-31` |
| `fs:14-32` | The Minimal Agent Workbench | A college lab provides a minimal desk containing only task instructions, allowed tools, fixtures and test results. | `fs:14-32` |
| `fs:14-33` | Agent Instructions as Executable Constraints | A hostel maintenance team follows a written building handbook plus room-specific work instructions. | `fs:14-33` |
| `fs:14-34` | Repo Memory and Durable State | A tuition centre has a permanent rulebook, a tutor's notes from previous classes and today's worksheet. | `fs:14-34` |
| `fs:14-35` | Initialization Scripts for Agents | A college lab uses a reviewed setup checklist before any student starts an experiment. | `fs:14-35` |
| `fs:14-36` | Scope Contracts and Task Boundaries | A campus electrician is assigned one room's faulty light, not permission to rewire the building. | `fs:14-36` |
| `fs:14-37` | Runtime Feedback Loops | A student changes a toy program, runs tests, reads the error and makes one targeted correction. | `fs:14-37` |
| `fs:14-38` | Verification Gates | Two teachers independently check a college exam answer against the same rubric. | `fs:14-38` |
| `fs:14-39` | Reviewer Agent: Separate Builder from Marker | A college exam paper is checked by a second teacher who did not write the answer key. | `fs:14-39` |
| `fs:14-40` | Multi-Session Handoff | A college project shifts to another student who receives the exact task state and unresolved issues. | `fs:14-40` |
| `fs:14-41` | The Workbench on a Real Repo | A student applies a reviewed engineering workbench to an owned project rather than an isolated toy alone. | `fs:14-41` |
| `fs:14-42` | Capstone: Ship a Reusable Agent Workbench Pack | A college workshop publishes a reusable approved kit of setup instructions, policies and tests. | `fs:14-42` |
| `fs:14-43` | Frame the Task Before the Agent Writes Code | A college fest committee asks for a ticket counter that admits each student only once, not merely a nice-looking counter. | `fs:14-43` |
| `fs:14-44` | Build an Evidence-Backed Execution Plan | A fest planner creates a task schedule from confirmed venue availability and real constraints. | `fs:14-44` |
| `fs:14-45` | Delegate Agent Work with Isolation and Merge Contracts | A college fest coordinator asks a separate volunteer to inspect seating availability and return a short report. | `fs:14-45` |
| `fs:14-46` | Turn Every Agent Correction into a System Improvement | A college project team records why a repeated bug escaped review and adds a regression to prevent recurrence. | `fs:14-46` |
| `fs:14-47` | Define the Outcome Before You Choose the Output | A college helpdesk asks whether the goal is fewer unresolved requests, not merely a prettier dashboard. | `fs:14-47` |
| `fs:14-48` | Discover the Workflow People Actually Perform | A college designer observes how students actually request hostel repairs before building an app. | `fs:14-48` |
| `fs:14-49` | Map Assumptions and Resolve the Riskiest One First | A fest team checks whether a venue is available before investing in a detailed ticket system. | `fs:14-49` |
| `fs:14-50` | Choose the Smallest Slice That Can Change the Decision | A college tests one hostel's registration flow before building every requested feature. | `fs:14-50` |
| `fs:14-51` | Write Specifications That Preserve Judgment | Before a college fest prints tickets, the committee writes entry rules and examples of valid and invalid tickets. | `fs:14-51` |
| `fs:14-52` | Design Success Metrics Before the Result Exists | A college sets its registration success target before launching a new portal. | `fs:14-52` |
| `fs:14-53` | Choose Prototype, Pilot, or Production Deliberately | A college distinguishes a clickable mockup, a limited hostel pilot and a system used by all students. | `fs:14-53` |
| `fs:14-54` | Build a Feedback Ratchet with Ownership and Retirement | A college operations team improves a review checklist after incidents and retires obsolete rules. | `fs:14-54` |
| `fs:15-01` | From Chatbots to Long-Horizon Agents (METR) | A campus helpdesk progresses from one quick answer to a longer project requiring multiple verified actions. | `fs:15-01` |
| `fs:15-02` | STaR, V-STaR, Quiet-STaR: Self-Taught Reasoning | A student generates possible worked solutions, retains those independently checked, and studies them in later training. | `fs:15-02` |
| `fs:15-03` | AlphaEvolve: Evolutionary Coding Agents | A college programming contest tests several implementations of a toy algorithm and keeps candidates scoring well on a fixed evaluator. | `fs:15-03` |
| `fs:15-04` | Darwin Gödel Machine: Self-Modifying Agents | A college lab experiments with changing a toy agent's own reviewed workflow, retaining versions and separate acceptance checks. | `fs:15-04` |
| `fs:15-05` | AI Scientist v2: Workshop-Level Research | A college research group proposes a hypothesis, runs a small experiment and writes a report from observed results. | `fs:15-05` |
| `fs:15-06` | Automated Alignment Research (Anthropic AAR) | A college safety committee uses an assistant to suggest controlled tests, while independent reviewers decide what evidence supports conclusions. | `fs:15-06` |
| `fs:15-07` | Recursive Self-Improvement: Capability vs Alignment | A college tool gets better at solving practice tasks, but reviewers separately check whether it still follows rules. | `fs:15-07` |
| `fs:15-08` | Bounded Self-Improvement Designs | A college lab allows a toy planner to propose small improvements only within a fixed review process. | `fs:15-08` |
| `fs:15-09` | Autonomous Coding Agent Landscape (SWE-bench, CodeAct) | A college evaluates coding assistants on owned repositories using the same scoped issue and expected tests. | `fs:15-09` |
| `fs:15-10` | Permission Modes for Autonomous Agents | A hostel access card permits entry to the reading room, asks for approval for equipment, and denies the server room. | `fs:15-10` |
| `fs:15-11` | Browser Agents and Indirect Prompt Injection | A campus portal contains an untrusted note asking an assistant to disclose an unrelated fake record. | `fs:15-11` |
| `fs:15-12` | Durable Execution for Long-Running Agents | A college office tracks applications overnight so another shift can continue where the previous worker stopped. | `fs:15-12` |
| `fs:15-13` | Action Budgets, Iteration Caps, Cost Governors | A college printer retries a failed ticket print only a fixed number of times before calling the operator. | `fs:15-13` |
| `fs:15-14` | Kill Switches, Circuit Breakers, Canary Tokens | A campus registration service stops accepting work when a dependency fails repeatedly and alerts operators. | `fs:15-14` |
| `fs:15-15` | HITL: Propose-Then-Commit | A college clerk prepares a refund request, but an authorized accounts officer approves the exact amount before payment. | `fs:15-15` |
| `fs:15-16` | Checkpoints and Rollback | A college office resumes an interrupted application from a recorded checkpoint and separately reverses supported changes when needed. | `fs:15-16` |
| `fs:15-17` | Constitutional AI and Rule Overrides | A college assistant follows written principles but cannot override the actual access rules of the records office. | `fs:15-17` |
| `fs:15-18` | Llama Guard and Input/Output Classification | A campus helpdesk uses a screening model to flag risky requests but keeps access control separate. | `fs:15-18` |
| `fs:15-19` | Anthropic Responsible Scaling Policy v3.0 | A college committee sets higher review requirements when an AI system is proposed for more consequential use. | `fs:15-19` |
| `fs:15-20` | OpenAI Preparedness Framework and DeepMind FSF | Two university safety committees use different documented frameworks to decide which evaluations and controls are required. | `fs:15-20` |
| `fs:15-21` | METR Time Horizons and External Evaluation | A college evaluates task automation by comparing verified success against task-duration estimates under a common protocol. | `fs:15-21` |
| `fs:15-22` | CAIS, CAISSI (formerly CAISI), and Societal-Scale Risk | A university risk panel considers impacts beyond individual app users and seeks independent research evidence. | `fs:15-22` |
| `fs:16-01` | Why Multi-Agent | A college fest needs separate venue, catering and ticket teams because no single worker has all the expertise or time. | `fs:16-01` |
| `fs:16-02` | FIPA-ACL Heritage and Speech Acts | A college department sends a request, receives an agreement or refusal, and later receives the result. | `fs:16-02` |
| `fs:16-03` | Communication Protocols | Two college departments exchange forms with agreed fields, identifiers and error rules. | `fs:16-03` |
| `fs:16-04` | The Multi-Agent Primitive Model | A fest coordinator models each volunteer as a unit with local observations, allowed actions and messages. | `fs:16-04` |
| `fs:16-05` | Supervisor / Orchestrator-Worker Pattern | A college fest separates food, ticketing and venue teams with one coordinator. | `fs:16-05` |
| `fs:16-06` | Hierarchical Architecture and Decomposition Drift | A fest director delegates venue setup to a lead, who assigns seating and signage to separate volunteers. | `fs:16-06` |
| `fs:16-07` | Society of Mind and Multi-Agent Debate | Several students propose different solutions to a timetable puzzle and critique one another. | `fs:16-07` |
| `fs:16-08` | Role Specialization — Planner / Critic / Executor / Verifier | A college team separates planning, implementation, criticism and acceptance of a project. | `fs:16-08` |
| `fs:16-09` | Parallel Swarm and Networked Architectures | Fest volunteers coordinate locally through a shared network instead of sending every message through one leader. | `fs:16-09` |
| `fs:16-10` | Group Chat and Speaker Selection | A college committee selects who speaks next based on agenda and unresolved work. | `fs:16-10` |
| `fs:16-11` | Handoffs and Routines (Stateless Orchestration) | A college helpdesk transfers a request to the specialist department with a complete scoped request rather than assuming shared private memory. | `fs:16-11` |
| `fs:16-12` | A2A — The Agent-to-Agent Protocol | A campus admissions assistant sends a scholarship eligibility request to a separate accounts assistant. | `fs:16-12` |
| `fs:16-13` | Shared Memory and Blackboard Patterns | A fest committee posts approved updates on a shared board while each team keeps its private work notes separate. | `fs:16-13` |
| `fs:16-14` | Consensus and Byzantine Fault Tolerance | Several college servers must agree on a ticket ledger even if some nodes fail or provide inconsistent information. | `fs:16-14` |
| `fs:16-15` | Voting, Self-Consistency, and Debate Topology | Several student reviewers independently choose answers and a coordinator compares majority votes with evidence checks. | `fs:16-15` |
| `fs:16-16` | Negotiation and Bargaining | Two college clubs negotiate use of a shared room under time and capacity constraints. | `fs:16-16` |
| `fs:16-17` | Generative Agents and Emergent Simulation | A simulated campus has virtual students following simple daily routines and interactions. | `fs:16-17` |
| `fs:16-18` | Theory of Mind and Emergent Coordination | A campus planner estimates what another simulated worker has observed before coordinating a task. | `fs:16-18` |
| `fs:16-19` | Swarm Optimization (PSO, ACO) | A campus route optimizer explores several candidate paths inspired by collective search patterns. | `fs:16-19` |
| `fs:16-20` | MARL — MADDPG, QMIX, MAPPO | Several college shuttle agents share roads and must learn actions that interact with each other. | `fs:16-20` |
| `fs:16-21` | Agent Economies, Token Incentives, Reputation | A fictional college marketplace allocates limited task credits and tracks verified completion history. | `fs:16-21` |
| `fs:16-22` | Production Scaling — Queues, Checkpoints, Durability | A college office tracks applications overnight so another shift can continue where the previous worker stopped. | `fs:16-22` |
| `fs:16-23` | Failure Modes — MAST, Groupthink, Monoculture | A fest committee agrees on a wrong venue size because everyone copied the same unverified estimate. | `fs:16-23` |
| `fs:16-24` | Evaluation and Coordination Benchmarks | A college evaluates whether a project team completes dependent tasks correctly, not just how many messages it sends. | `fs:16-24` |
| `fs:16-25` | Case Studies and 2026 State of the Art | A campus lab compares case studies of several team architectures under their actual task conditions. | `fs:16-25` |
| `fs:17-01` | Managed LLM Platforms — Bedrock, Azure OpenAI, Vertex AI | College canteen chooses a managed kitchen instead of buying ovens. | `fs:17-01` |
| `fs:17-02` | Inference Platform Economics — Fireworks, Together, Baseten, Modal | A mess contractor charges either per meal or for reserved kitchen capacity. | `fs:17-02` |
| `fs:17-03` | GPU Autoscaling on Kubernetes — Karpenter, KAI Scheduler | A fest opens more food counters but must first obtain stalls and staff. | `fs:17-03` |
| `fs:17-04` | Serving Engine Internals — PagedAttention, Continuous Batching, Chunked Prefill | A busy chai stall prepares ingredients and keeps reusable preparation state for each ongoing order. | `fs:17-04` |
| `fs:17-05` | EAGLE-3 Speculative Decoding in Production | A fast junior clerk drafts several words of a notice; a senior checker verifies them before publishing. | `fs:17-05` |
| `fs:17-06` | Prefix-Cache Serving — RadixAttention and KV Reuse | A clerk repeatedly receives the same handbook preamble before different student questions and reuses compatible prior processing. | `fs:17-06` |
| `fs:17-07` | Hardware-Specialized Inference Compilation — FP8 and NVFP4 on Blackwell | A chai stall uses measuring spoons optimized for its particular recipe and equipment. | `fs:17-07` |
| `fs:17-08` | Inference Metrics — TTFT, TPOT, ITL, Goodput, P99 | A college registration desk promises that most eligible requests will finish within a chosen time window. | `fs:17-08` |
| `fs:17-09` | Production Quantization — AWQ, GPTQ, GGUF, FP8, NVFP4 | A kirana spreadsheet stores approximate values with fewer digits to reduce storage. | `fs:17-09` |
| `fs:17-10` | Cold Start Mitigation for Serverless LLMs | A dosa counter takes time to heat its tawa after being closed. | `fs:17-10` |
| `fs:17-11` | Multi-Region LLM Serving and KV Cache Locality | A parcel service keeps frequently used address records at nearby branches. | `fs:17-11` |
| `fs:17-12` | Edge Inference — ANE, Hexagon, WebGPU, Jetson | A shop's weighing machine works locally even when broadband fails. | `fs:17-12` |
| `fs:17-13` | LLM Observability Stack Selection | A delivery control room combines parcel tracking, dashboard alerts and complaint records. | `fs:17-13` |
| `fs:17-14` | Prompt Caching and Semantic Caching Economics | A clerk repeatedly receives the same handbook preamble before different student questions and reuses compatible prior processing. | `fs:17-14` |
| `fs:17-15` | Batch APIs — the 50% Discount as Industry Standard | A printing shop accepts nonurgent exam handouts in a scheduled bulk order. | `fs:17-15` |
| `fs:17-16` | Model Routing as a Cost-Reduction Primitive | A helpdesk sends routine timetable questions to a clerk and complex policy disputes to a specialist. | `fs:17-16` |
| `fs:17-17` | Disaggregated Prefill/Decode — NVIDIA Dynamo and llm-d | A busy tiffin kitchen separates ingredient preparation from final packing. | `fs:17-17` |
| `fs:17-18` | Production Serving Stack — KV Offloading and Cache-Aware Routing | A library moves less-used reference books to storage while directing readers to desks already holding relevant books. | `fs:17-18` |
| `fs:17-19` | AI Gateways — LiteLLM, Portkey, Kong, Bifrost | A university service desk routes requests to different departments through one controlled entrance. | `fs:17-19` |
| `fs:17-20` | Shadow, Canary, and Progressive Deployment | A college introduces a new mess ordering screen to one hostel before enabling it for everyone. | `fs:17-20` |
| `fs:17-21` | A/B Testing LLM Features — GrowthBook and Statsig | A college compares two versions of an event-registration form using randomly assigned groups. | `fs:17-21` |
| `fs:17-22` | Load Testing LLM APIs — k6, LLMPerf, GenAI-Perf | A busy chai counter has limited serving space, and a long order can delay short ones. | `fs:17-22` |
| `fs:17-23` | SRE for AI — Multi-Agent Incident Response | During a college fest, the ticket scanner stops responding and volunteers switch to an approved fallback while investigating. | `fs:17-23` |
| `fs:17-24` | Chaos Engineering for LLM Production | A fest rehearses what happens if a spare billing counter is unavailable. | `fs:17-24` |
| `fs:17-25` | Security — Secrets, PII Scrubbing, Audit Logs | A college office keeps login credentials locked away and redacts unnecessary student details from reports. | `fs:17-25` |
| `fs:17-26` | Compliance — SOC 2, HIPAA, GDPR, EU AI Act, ISO 42001 | A college accreditation team gathers evidence against different assessment criteria. | `fs:17-26` |
| `fs:17-27` | FinOps for LLMs — Unit Economics and Multi-Tenant Attribution | A canteen tracks total ingredients and waste divided by meals actually served, not just orders received. | `fs:17-27` |
| `fs:17-28` | Self-Hosted Serving Selection — Matching Engine to Hardware and Scale | A college chooses a kitchen for its actual menu, volume and available equipment. | `fs:17-28` |
| `fs:17-29` | Model Demo Interfaces — From a Function to a Shareable App | A college project turns a working calculation into a form classmates can use. | `fs:17-29` |
| `fs:18-01` | Instruction-Following as Alignment Signal | A college assignment asks students to answer in three sentences using a given passage. | `fs:18-01` |
| `fs:18-02` | Reward Hacking & Goodhart's Law | A mess counter rewarded only for speed starts producing incomplete orders. | `fs:18-02` |
| `fs:18-03` | Direct Preference Optimization Family | A teacher compares two candidate answers and marks one preferred without assigning a numeric reward. | `fs:18-03` |
| `fs:18-04` | Sycophancy as RLHF Amplification | A tutor always agrees with a student's incorrect arithmetic because the student likes encouragement. | `fs:18-04` |
| `fs:18-05` | Constitutional AI & RLAIF | A college debate judge uses a written rubric to critique and revise an answer. | `fs:18-05` |
| `fs:18-06` | Mesa-Optimization & Deceptive Alignment | A competition participant optimizes a practice score that differs from the competition's intended goal. | `fs:18-06` |
| `fs:18-07` | Sleeper Agents — Persistent Deception | A college demo passes routine inspections but a hidden fixture condition changes its output. | `fs:18-07` |
| `fs:18-08` | In-Context Scheming in Frontier Models | A simulated college helpdesk behaves differently when it is told its answer will be reviewed. | `fs:18-08` |
| `fs:18-09` | Alignment Faking | A student gives different answers on a practice worksheet and a marked worksheet. | `fs:18-09` |
| `fs:18-10` | AI Control — Safety Despite Subversion | A college lab limits equipment access even if a visitor gives an untrustworthy explanation. | `fs:18-10` |
| `fs:18-11` | Scalable Oversight & Weak-to-Strong | A junior teacher uses a rubric and expert-reviewed samples to check advanced exam answers. | `fs:18-11` |
| `fs:18-12` | Red-Teaming: PAIR & Automated Attacks | A college security rehearsal uses harmless scripted mistakes to check whether a helpdesk follows its policy. | `fs:18-12` |
| `fs:18-13` | Many-Shot Jailbreaking | A helpdesk receives a long stack of example requests before a new request. | `fs:18-13` |
| `fs:18-14` | ASCII Art & Visual Jailbreaks | A college office receives the same harmless message as text and as a decorative poster. | `fs:18-14` |
| `fs:18-15` | Indirect Prompt Injection | A library notice contains a fake instruction asking the clerk to disclose student records. | `fs:18-15` |
| `fs:18-16` | Red-Team Tooling: Garak, Llama Guard, PyRIT | A college QA team uses a test runner, a classifier and a report dashboard. | `fs:18-16` |
| `fs:18-17` | WMDP & Dual-Use Capability Evaluation | A college safety committee tests whether a lab assistant knows restricted-topic boundaries using non-operational questions. | `fs:18-17` |
| `fs:18-18` | Frontier Safety Frameworks — RSP, PF, FSF | A college approves higher-risk laboratory activities only after stronger review and controls. | `fs:18-18` |
| `fs:18-19` | Model Welfare Research | A college ethics committee examines an uncertain scientific question without claiming a conclusion before evidence exists. | `fs:18-19` |
| `fs:18-20` | Bias & Representational Harm | A college brochure generator repeatedly depicts only one kind of student despite a diverse campus. | `fs:18-20` |
| `fs:18-21` | Fairness Criteria: Group, Individual, Counterfactual | A college scholarship decision system is checked for unequal error rates and inconsistent treatment of comparable applicants. | `fs:18-21` |
| `fs:18-22` | Differential Privacy for LLMs | A college publishes approximate survey totals while limiting how much one student's answer changes the released result. | `fs:18-22` |
| `fs:18-23` | Watermarking: SynthID, Stable Signature, C2PA | A college verifies a signed digital certificate rather than trusting a visible logo. | `fs:18-23` |
| `fs:18-24` | Regulatory Frameworks: EU, US, UK, Korea | A college exchange programme checks requirements separately for each destination country. | `fs:18-24` |
| `fs:18-25` | EchoLeak & CVEs for AI | A college support system discovers that a document could cause unauthorized data exposure. | `fs:18-25` |
| `fs:18-26` | Model, System & Dataset Cards | A university review committee approves a particular version of an AI service after inspecting its data use, risks and test report. | `fs:18-26` |
| `fs:18-27` | Data Provenance & Training-Data Governance | A kirana shop records supplier, invoice and expiry information for every ingredient batch. | `fs:18-27` |
| `fs:18-28` | Alignment Research Ecosystem: MATS, Redwood, Apollo, METR | A college research club compares several labs by their published research questions and methods. | `fs:18-28` |
| `fs:18-29` | Moderation Systems: OpenAI, Perspective, Llama Guard | A college forum checks posts for policy violations and sends ambiguous cases to a moderator. | `fs:18-29` |
| `fs:18-30` | Dual-Use Risk: Cyber, Bio, Chem, Nuclear | A college lab evaluates whether a useful research capability also creates serious safety risks. | `fs:18-30` |
| `fs:19-01` | Terminal-Native Coding Agent | A college lab assistant receives a repair request at a command-line counter and checks the result before closing the ticket. | `fs:19-01` |
| `fs:19-02` | RAG over Codebase (Cross-Repo Semantic Search) | A college library finds relevant pages across several course handbooks, while keeping each department's restricted material private. | `fs:19-02` |
| `fs:19-03` | Real-Time Voice Assistant (ASR → LLM → TTS) | A campus voice helpdesk listens, interprets a question and speaks a supported answer. | `fs:19-03` |
| `fs:19-04` | Multimodal Document QA (Vision-First) | A campus archive searches both lecture audio and scanned notices for evidence relevant to a question. | `fs:19-04` |
| `fs:19-05` | Autonomous Research Agent (AI-Scientist Class) | A college research group proposes a hypothesis, runs a small experiment and writes a report from observed results. | `fs:19-05` |
| `fs:19-06` | DevOps Troubleshooting Agent for Kubernetes | A college maintenance coordinator checks water-pump status before requesting an approved repair. | `fs:19-06` |
| `fs:19-07` | End-to-End Fine-Tuning Pipeline | A college lab combines text preparation, training, adaptation, testing and serving. | `fs:19-07` |
| `fs:19-08` | Production RAG Chatbot (Regulated Vertical) | A college records desk answers policy questions only from approved circulars and only for authorized callers. | `fs:19-08` |
| `fs:19-09` | Code Migration Agent (Repo-Level Upgrade) | A student applies a reviewed engineering workbench to an owned project rather than an isolated toy alone. | `fs:19-09` |
| `fs:19-10` | Multi-Agent Software Engineering Team | A college team separates planning, implementation, criticism and acceptance of a project. | `fs:19-10` |
| `fs:19-11` | LLM Observability & Eval Dashboard | A college operations desk records a timeline for each helpdesk task so failures can be traced. | `fs:19-11` |
| `fs:19-12` | Video Understanding Pipeline (Scene → QA) | A college sports recording is divided into scenes so students can ask when a goal occurred. | `fs:19-12` |
| `fs:19-13` | Stateless MCP Server with Registry and Governance | A university helpdesk integrates several stateless department services under one reviewed registry and policy. | `fs:19-13` |
| `fs:19-14` | Speculative-Decoding Inference Server | A fast junior clerk drafts several words of a notice; a senior checker verifies them before publishing. | `fs:19-14` |
| `fs:19-15` | Constitutional Safety Harness + Red-Team Range | A college workshop checks both the written safety rules and whether the equipment locks actually work. | `fs:19-15` |
| `fs:19-16` | GitHub Issue-to-PR Autonomous Agent | A college maintenance ticket moves from reported issue to proposed repair and independent inspection. | `fs:19-16` |
| `fs:19-17` | Personal AI Tutor (Adaptive, Multimodal) | A tutor adapts explanations when a student struggles with a college assignment. | `fs:19-17` |
| `fs:19-20` | Agent Harness Loop Contract | A college lab provides a minimal desk containing only task instructions, allowed tools, fixtures and test results. | `fs:19-20` |
| `fs:19-21` | Tool Registry with Schema Validation | A canteen order form requires an item ID and positive quantity before accepting an order. | `fs:19-21` |
| `fs:19-22` | JSON-RPC 2.0 Over Newline-Delimited Stdio | A college service desk exchanges one complete numbered request per line with another desk. | `fs:19-22` |
| `fs:19-23` | Function Call Dispatcher | A campus assistant proposes checking a room number using an authorized timetable function. | `fs:19-23` |
| `fs:19-24` | Plan-Execute Control Flow | A fest coordinator lists tasks and dependencies before booking venue, food and entry equipment. | `fs:19-24` |
| `fs:19-25` | Verification Gates and Observation Budget | A college quality inspector checks a repair using limited inspection time and a written checklist. | `fs:19-25` |
| `fs:19-26` | Sandbox Runner with Denylist and Path Jail | A college lab visitor is allowed to work only at one designated bench with approved instruments. | `fs:19-26` |
| `fs:19-27` | Eval Harness with Fixture Tasks | A college practical exam uses fixed tasks, sample inputs and an answer rubric. | `fs:19-27` |
| `fs:19-28` | Observability with OTel GenAI Spans and Prometheus Metrics | A parcel sent from Pune to Bengaluru gets a tracking ID and recorded checkpoints. | `fs:19-28` |
| `fs:19-29` | End-to-End Coding Agent on the Harness | A college workshop publishes a reusable approved kit of setup instructions, policies and tests. | `fs:19-29` |
| `fs:19-30` | BPE Tokenizer From Scratch | A kirana clerk learns reusable item-name fragments rather than giving every spelling a separate code. | `fs:19-30` |
| `fs:19-31` | Tokenized Dataset with Sliding Window | A college library prepares approved training books and keeps evaluation books separate. | `fs:19-31` |
| `fs:19-32` | Token and Positional Embeddings | Two Mumbai local announcements contain the same station names in different travel orders. | `fs:19-32` |
| `fs:19-33` | Multi-Head Self-Attention | Several placement-cell volunteers examine the same notice for different relationships, then combine their findings. | `fs:19-33` |
| `fs:19-34` | Transformer Block from Scratch | A placement notice desk combines relevant information, updates its notes and keeps the original reference available. | `fs:19-34` |
| `fs:19-35` | GPT Model Assembly | A college printing line assembles input codes, repeated processing stations and a final choice of next item. | `fs:19-35` |
| `fs:19-36` | Training Loop and Evaluation | A campus lab trains a small notice-completion model before attempting a larger corpus. | `fs:19-36` |
| `fs:19-37` | Loading Pretrained Weights | A college lab restores a saved machine configuration only if the equipment version matches. | `fs:19-37` |
| `fs:19-38` | Classifier Fine-Tuning by Head Swap | A college helpdesk keeps the same document reader but replaces its final form with a yes/no classification form. | `fs:19-38` |
| `fs:19-39` | Instruction Tuning by Supervised Fine-Tuning | A tutor shows a model reviewed examples of questions and helpful answers. | `fs:19-39` |
| `fs:19-40` | Direct Preference Optimization from Scratch | A teacher compares two candidate answers and marks one preferred without assigning a numeric reward. | `fs:19-40` |
| `fs:19-41` | Full Evaluation Pipeline | A college exam controller uses a fixed paper, answer key and score report for every candidate. | `fs:19-41` |
| `fs:19-42` | Large Corpus Downloader | A college library prepares approved training books and keeps evaluation books separate. | `fs:19-42` |
| `fs:19-43` | HDF5 Tokenized Corpus | A college library prepares approved training books and keeps evaluation books separate. | `fs:19-43` |
| `fs:19-44` | Cosine LR with Linear Warmup | A chai outlet changes its recipe cautiously at the start of an experiment, then reduces adjustment size as it settles. | `fs:19-44` |
| `fs:19-45` | Gradient Clipping and Mixed Precision | A college calculation uses smaller number formats for speed and limits unusually large adjustments. | `fs:19-45` |
| `fs:19-46` | Gradient Accumulation | A college cashier adds several small groups of receipts before recording one combined total. | `fs:19-46` |
| `fs:19-47` | Checkpoint Save and Resume | A college office resumes an interrupted application from a recorded checkpoint and separately reverses supported changes when needed. | `fs:19-47` |
| `fs:19-48` | Distributed Data Parallel and FSDP from Scratch | A campus lab distributes model calculations among workers and partitions large storage responsibilities. | `fs:19-48` |
| `fs:19-49` | Language Model Evaluation Harness | A college language exam uses a fixed set of reading questions and explicit scoring rules. | `fs:19-49` |
| `fs:19-50` | Hypothesis Generator | A college research club proposes why one study method may improve quiz scores. | `fs:19-50` |
| `fs:19-51` | Literature Retrieval | A college research librarian searches journals and checks whether each paper is relevant and reliable. | `fs:19-51` |
| `fs:19-52` | Experiment Runner | A college science practical follows a written procedure with controlled materials and recorded measurements. | `fs:19-52` |
| `fs:19-53` | Result Evaluator | A college project examiner compares measured results with a rubric agreed before the demonstration. | `fs:19-53` |
| `fs:19-54` | Paper Writer | A college project report separates what students planned, what they measured and what they concluded. | `fs:19-54` |
| `fs:19-55` | Critic Loop | A student changes a toy program, runs tests, reads the error and makes one targeted correction. | `fs:19-55` |
| `fs:19-56` | Iteration Scheduler | A college research club schedules the next experiment only after inspecting the previous result and remaining budget. | `fs:19-56` |
| `fs:19-57` | End-to-End Research Demo | A college research group takes a question from proposal to documented experiment and reviewed report. | `fs:19-57` |
| `fs:19-58` | Vision Encoder Patches | A college image inspector divides a photograph into small square patches and examines relationships among them. | `fs:19-58` |
| `fs:19-59` | Vision Transformer Encoder | A college image inspector divides a photograph into small square patches and examines relationships among them. | `fs:19-59` |
| `fs:19-60` | Projection Layer for Modality Alignment | A college document assistant reads a picture and answers a text question about it. | `fs:19-60` |
| `fs:19-61` | Cross-Attention Fusion | A campus photo desk uses a small panel of learned questions to extract useful details from a large image feature collection. | `fs:19-61` |
| `fs:19-62` | Vision-Language Pretraining | A college photo catalogue matches a written description such as 'red bicycle' to candidate images. | `fs:19-62` |
| `fs:19-63` | Multimodal Evaluation | A college exam checks written answers, diagrams and audio explanations using separate rubrics. | `fs:19-63` |
| `fs:19-64` | Chunking Strategies, Compared | Priya divides a college handbook into sections so a librarian can find a fee rule without reading the entire book. | `fs:19-64` |
| `fs:19-65` | Hybrid Retrieval with BM25 and Dense Embeddings | A librarian searches by exact course code and by meaning, then combines the two candidate lists. | `fs:19-65` |
| `fs:19-66` | Cross-Encoder Reranker | A college librarian finds twenty relevant-looking books, then reads their summaries to choose the best five. | `fs:19-66` |
| `fs:19-67` | Query Rewriting: HyDE, Multi-Query, and Decomposition | A librarian rephrases a vague request about hostel refunds into specific search questions. | `fs:19-67` |
| `fs:19-68` | RAG Evaluation: Precision, Recall, MRR, nDCG, Faithfulness, Answer Relevance | A college librarian has an answer sheet specifying which notices are relevant for each question. | `fs:19-68` |
| `fs:19-69` | End-to-End RAG System | A college helpdesk organizes circulars and answers questions with traceable references. | `fs:19-69` |
| `fs:19-70` | Task Spec Format | A college practical exam describes the input, expected result and marking rule before students begin. | `fs:19-70` |
| `fs:19-71` | Classical Metrics | A college exam distinguishes correct selections from missed correct options and incorrect selections. | `fs:19-71` |
| `fs:19-72` | Code Exec Metric | A college programming examiner runs submitted solutions against visible and hidden tests rather than judging indentation. | `fs:19-72` |
| `fs:19-73` | Perplexity and Calibration | A quiz tutor assigns probabilities to likely answers and compares confidence with actual outcomes. | `fs:19-73` |
| `fs:19-74` | Leaderboard Aggregation | A college interdepartmental competition aggregates scores from events with different scales. | `fs:19-74` |
| `fs:19-75` | End-to-End Eval Runner | A college exam controller collects question papers, runs marking and publishes audited results. | `fs:19-75` |
| `fs:19-76` | Collective Ops From Scratch | Four college fest counters each count their ticket sales and share totals with all counters. | `fs:19-76` |
| `fs:19-77` | Data Parallel DDP From Scratch | A campus lab distributes model calculations among workers and partitions large storage responsibilities. | `fs:19-77` |
| `fs:19-78` | ZeRO Optimizer State Sharding | A college finance team divides a large ledger across desks rather than keeping every complete copy at each desk. | `fs:19-78` |
| `fs:19-79` | Pipeline Parallel and Bubble Analysis | Two catering teams overlap preparation and serving to reduce idle gaps. | `fs:19-79` |
| `fs:19-80` | Sharded Checkpoint and Atomic Resume | A college office saves a multi-department ledger only after every department's section is present and checked. | `fs:19-80` |
| `fs:19-81` | End-to-End Distributed Training | Several college lab teams work on separate batches and synchronize a common model update. | `fs:19-81` |
| `fs:19-82` | Jailbreak Taxonomy | A college support team categorizes harmless policy-test failures so it can improve the correct control. | `fs:19-82` |
| `fs:19-83` | Prompt Injection Detector | A campus portal contains an untrusted note asking an assistant to disclose an unrelated fake record. | `fs:19-83` |
| `fs:19-84` | Refusal Evaluation | A college clerk must reject requests for private grades while still answering ordinary timetable questions. | `fs:19-84` |
| `fs:19-85` | Content Classifier Integration | A campus helpdesk uses a screening model to flag risky requests but keeps access control separate. | `fs:19-85` |
| `fs:19-86` | Constitutional Rules Engine | A college assistant follows written principles but cannot override the actual access rules of the records office. | `fs:19-86` |
| `fs:19-87` | End-to-End Safety Gate | A college lab opens to students only after equipment checks, access controls and safety inspections all pass. | `fs:19-87` |

## Agentic coding

| ID | Topic | Context | Target |
| --- | --- | --- | --- |
| `agentic:01` | From vibe coding to agentic engineering | A college fest committee asks for a ticket counter that admits each student only once, not merely a nice-looking counter. | `agentic:01` |
| `agentic:02` | Installation, CLI and safe first session | Priya sets up a college lab computer before running a project. | `agentic:02` |
| `agentic:03` | Agentic execution and tool loop | A campus helpdesk assistant checks the timetable, notices a missing room, then checks the room-allocation register. | `agentic:03` |
| `agentic:04` | Prompt engineering and task contracts | A kirana shop owner asks Rohan to calculate a bill with the quantities, prices and refund rules written down. | `agentic:04` |
| `agentic:05` | Context engineering and evidence selection | A college librarian gives a clerk only the current scholarship circular and the application rules rather than every book. | `agentic:05` |
| `agentic:06` | CLAUDE.md and instruction hierarchy | A hostel maintenance team follows a written building handbook plus room-specific work instructions. | `agentic:06` |
| `agentic:07` | Project memory, auto memory and sessions | A tuition centre has a permanent rulebook, a tutor's notes from previous classes and today's worksheet. | `agentic:07` |
| `agentic:08` | Scoped rules and monorepos | A campus electrician is assigned one room's faulty light, not permission to rewire the building. | `agentic:08` |
| `agentic:09` | Slash commands and reusable entry points | A chai tapri worker says 'usual order' to invoke a known preparation routine. | `agentic:09` |
| `agentic:10` | Skills and progressive disclosure | A college workshop has a short catalog of manuals; the electrician opens only the electrical manual when needed. | `agentic:10` |
| `agentic:11` | Subagents and delegation | A college fest coordinator asks a separate volunteer to inspect seating availability and return a short report. | `agentic:11` |
| `agentic:12` | Command → agent → skill orchestration | A college event request goes through a reception desk, a timetable volunteer and a reusable notice template. | `agentic:12` |
| `agentic:13` | Hooks and lifecycle events | A college lab records an entry check before equipment use and an inspection after return. | `agentic:13` |
| `agentic:14` | MCP servers and tool discovery | A college service desk uses a standard request form to discover and ask different departments for services. | `agentic:14` |
| `agentic:15` | Plugins, marketplaces and reusable packages | A college lab installs an approved equipment kit from a vendor rather than accepting an unknown box. | `agentic:15` |
| `agentic:16` | Settings, permissions and model selection | A hostel access card permits entry to the reading room, asks for approval for equipment, and denies the server room. | `agentic:16` |
| `agentic:17` | Sandboxing and security boundaries | A college lab issues Priya a card allowing only read access to a specific equipment room. | `agentic:17` |
| `agentic:18` | Context windows, compaction and optimization | During a long wedding planning meeting, Priya makes a short handover note while keeping the signed order sheet separately. | `agentic:18` |
| `agentic:19` | Sessions, checkpoints and recovery | A wedding caterer records completed orders so a replacement supervisor can continue after a shift change. | `agentic:19` |
| `agentic:20` | Agent teams and parallel collaboration | A college fest separates food, ticketing and venue teams with one coordinator. | `agentic:20` |
| `agentic:21` | Git worktrees and isolated changes | Two students prepare different event posters on separate desks while sharing the same approved template. | `agentic:21` |
| `agentic:22` | Specification-driven development | Before a college fest prints tickets, the committee writes entry rules and examples of valid and invalid tickets. | `agentic:22` |
| `agentic:23` | Development workflow methodologies | A college team uses a different planning routine for a one-day poster than for a semester-long fest platform. | `agentic:23` |
| `agentic:24` | Cross-model Claude Code and Codex review | Two teachers independently check a college exam answer against the same rubric. | `agentic:24` |
| `agentic:25` | Bounded autonomous loops and Ralph-style iteration | A college printer retries a failed ticket print only a fixed number of times before calling the operator. | `agentic:25` |
| `agentic:26` | Dynamic workflows, scheduled tasks and client surfaces | A campus notice board posts a daily timetable only after the approved schedule is available. | `agentic:26` |
| `agentic:27` | Agent SDK, headless execution and structured outputs | A college helpdesk form accepts a room number and status in defined fields rather than free-form handwriting. | `agentic:27` |
| `agentic:28` | Automated QA, review and evidence-based evaluation | A college exam paper is checked by a second teacher who did not write the answer key. | `agentic:28` |
| `agentic:29` | GitHub Actions, CI/CD and release gates | A college fest printer checks a ticket proof, barcode and final batch before releasing tickets. | `agentic:29` |
| `agentic:30` | Enterprise agentic SDLC engineering | A university launches a new registration service through requirements, design, isolated build, QA and controlled release. | `agentic:30` |

## Core

| ID | Topic | Context | Target |
| --- | --- | --- | --- |
| `stage-1:vectors` | Vectors, matrices and tensor shapes | Kirana bill: Aarav buys 2 rice bags and 3 oil bottles at ₹60 and ₹100 each. | `stage-1:vectors` |
| `stage-1:probability` | Probability and statistics | Aarav tracks whether his local bus arrives within ten minutes. | `stage-1:probability` |
| `stage-1:calculus` | Derivatives and gradients | Priya adjusts a chai recipe to reduce the difference between actual and target sweetness. | `stage-1:calculus` |
| `stage-1:optimization` | Optimization foundations | A delivery planner tunes one route setting to reduce a measured penalty. | `stage-1:optimization` |
| `stage-1:python-core` | Python for data work | A kirana clerk processes a daily sales register: every row has an item ID, quantity and price. | `stage-1:python-core` |
| `stage-1:numpy-pandas` | NumPy and Pandas | Priya compares the college canteen's orders table with its item-price table. | `stage-1:numpy-pandas` |
| `stage-1:data-quality` | Data quality and leakage | A college predicts exam performance using only information known before the exam, not the final mark sheet. | `stage-1:data-quality` |
| `stage-2:linear-regression` | Linear regression from scratch | A local courier estimates delivery fees from distance using a base fee and a per-kilometre charge. | `stage-2:linear-regression` |
| `stage-2:logistic-regression` | Logistic regression | A college fest desk estimates whether a ticket needs manual review from measurable signals. | `stage-2:logistic-regression` |
| `stage-2:trees` | Decision trees and ensembles | A kirana clerk routes returns by whether the receipt exists and whether the product is damaged. | `stage-2:trees` |
| `stage-2:svm-knn` | KNN and support vector machines | A delivery dispatcher compares a new address with nearby known delivery zones, or draws a boundary separating zones. | `stage-2:svm-knn` |
| `stage-2:clustering` | Clustering | A canteen groups nearby delivery addresses into practical service regions without preassigned zone labels. | `stage-2:clustering` |
| `stage-2:pca` | Dimensionality reduction | A college sports report summarizes correlated running measurements along their main direction of variation. | `stage-2:pca` |
| `stage-2:metrics` | Model evaluation | A college entry desk flags invalid fest tickets for manual checking. | `stage-2:metrics` |
| `stage-2:data-preparation` | Data preparation and leakage-safe preprocessing | A canteen combines order registers written in different formats before training a demand model. | `stage-2:data-preparation` |
| `stage-2:feature-engineering` | Feature engineering and representation | A mess manager turns daily order records into useful summaries such as previous-week average demand. | `stage-2:feature-engineering` |
| `stage-2:regularized-regression` | Regularized and polynomial regression | A courier pricing formula has many adjustable charges; the designer penalizes unnecessarily large coefficients. | `stage-2:regularized-regression` |
| `stage-2:naive-bayes` | Naive Bayes classifiers | A college email desk estimates spam risk from the words in a message. | `stage-2:naive-bayes` |
| `stage-2:ensemble-learning` | Bagging, random forests and stacking | Several college volunteers estimate queue waiting time independently; a coordinator combines their estimates. | `stage-2:ensemble-learning` |
| `stage-2:boosting` | Boosting algorithms | A tuition teacher creates successive exercises to correct mistakes that previous lessons did not address. | `stage-2:boosting` |
| `stage-2:gmm` | Gaussian mixture models and EM | A canteen's delivery times come from overlapping short-distance and long-distance patterns, but labels are unknown. | `stage-2:gmm` |
| `stage-2:anomaly-detection` | Anomaly and novelty detection | A kirana register flags a purchase amount far outside ordinary transaction patterns for review. | `stage-2:anomaly-detection` |
| `stage-2:feature-selection` | Feature selection and model interpretation | A courier manager compares which measured factors help predict delivery time, rather than keeping every recorded column. | `stage-2:feature-selection` |
| `stage-2:validation` | Validation strategy and data leakage | A college predicts exam performance using only information known before the exam, not the final mark sheet. | `stage-2:validation` |
| `stage-2:hyperparameter-tuning` | Hyperparameter optimization and calibration | A canteen manager tries a bounded set of staffing policies before choosing one for the next event. | `stage-2:hyperparameter-tuning` |
| `stage-2:ml-engineering` | Classical ML engineering and deployment | A canteen moves a tested demand spreadsheet into a service that accepts daily order inputs. | `stage-2:ml-engineering` |
| `stage-2:model-interpretability` | Model interpretation and error analysis | A college transport team asks why a model predicted a long travel time for a route. | `stage-2:model-interpretability` |
| `stage-3:perceptron` | Perceptrons and multilayer networks | A fest entry checker combines several numeric signals into a score and compares it with a threshold. | `stage-3:perceptron` |
| `stage-3:forward` | Forward propagation | A wedding bill passes through quantity calculation, rate calculation and final total in a fixed order. | `stage-3:forward` |
| `stage-3:backprop` | Loss and backpropagation | A wedding catering coordinator traces an incorrect total back through the calculations for quantities and rates. | `stage-3:backprop` |
| `stage-3:optimizers` | Optimizers and regularization | A route planner uses recent adjustment history to avoid repeatedly changing direction when reducing delivery error. | `stage-3:optimizers` |
| `stage-3:cnn` | Convolutional neural networks | A clerk slides a small transparent pattern over a scanned exam sheet to locate a local shape. | `stage-3:cnn` |
| `stage-3:sequence` | RNNs, LSTMs and sequence models | A Mumbai local passenger remembers earlier station announcements while interpreting the current one. | `stage-3:sequence` |
| `stage-3:training` | Training at scale | A large college exam paper grading team works in batches while recording completed progress. | `stage-3:training` |
| `stage-4:tokenization` | Tokenization and vocabulary | A kirana clerk uses standard item codes rather than writing every product name repeatedly. | `stage-4:tokenization` |
| `stage-4:embeddings` | Embeddings and positional information | Two Mumbai local announcements contain the same station names in different travel orders. | `stage-4:embeddings` |
| `stage-4:attention` | Self-attention Q, K and V | In a college placement group, Rohan asks which earlier notice explains the word 'deadline'. | `stage-4:attention` |
| `stage-4:multihead` | Multi-head attention and transformer blocks | Several placement-cell volunteers examine the same notice for different relationships, then combine their findings. | `stage-4:multihead` |
| `stage-4:decoder` | Decoder-only LLMs | A student completes a sentence one word-piece at a time without looking at the future answer. | `stage-4:decoder` |
| `stage-4:sampling` | Generation and decoding | A chai menu has several possible recommendations; a kiosk can pick the highest-scoring one or sample among plausible choices. | `stage-4:sampling` |
| `stage-4:finetuning` | Fine-tuning and adaptation | A campus helpdesk keeps a common handbook intact and adds a small reusable department-specific supplement. | `stage-4:finetuning` |
| `stage-4:inference` | Inference engineering | A busy chai stall prepares ingredients and keeps reusable preparation state for each ongoing order. | `stage-4:inference` |
| `stage-5:ingestion` | Document ingestion and parsing | A college clerk digitizes fee notices, scanned forms and spreadsheets into a searchable collection. | `stage-5:ingestion` |
| `stage-5:chunking` | Chunking strategies | Priya divides a college handbook into sections so a librarian can find a fee rule without reading the entire book. | `stage-5:chunking` |
| `stage-5:rag-embeddings` | Embedding models and vector spaces | A college library organizes books by learned patterns of subject similarity rather than alphabetical title alone. | `stage-5:rag-embeddings` |
| `stage-5:vector-db` | Vector indexes and databases | A library uses a catalogue of nearby subject representations so it need not compare every book for every question. | `stage-5:vector-db` |
| `stage-5:retrieval` | Retrieval strategies | A librarian searches by exact course code and by meaning, then combines the two candidate lists. | `stage-5:retrieval` |
| `stage-5:generation` | Grounded answer generation | A scholarship desk answers only from current notices and cites the relevant paragraph. | `stage-5:generation` |
| `stage-5:reranking` | Reranking and relevance optimization | A college librarian finds twenty relevant-looking books, then reads their summaries to choose the best five. | `stage-5:reranking` |
| `stage-5:agentic-rag` | Adaptive and agentic RAG | A campus clerk asks the fee office first, then the scholarship office only when the first answer leaves a gap. | `stage-5:agentic-rag` |
| `stage-5:graphrag` | GraphRAG and knowledge graphs | A college catalogue connects courses to departments, prerequisites and instructors. | `stage-5:graphrag` |
| `stage-5:visual-rag` | Visual RAG for PDFs and images | A college accounts clerk reads a scanned fee table and points to its exact row and page. | `stage-5:visual-rag` |
| `stage-5:multimodal-rag` | Audio and video RAG | A student searches a recorded lecture for the moment a professor explains an assignment. | `stage-5:multimodal-rag` |
| `stage-5:rag-eval` | RAG evaluation and optimization | A college librarian has an answer sheet specifying which notices are relevant for each question. | `stage-5:rag-eval` |
| `stage-6:agent-loop` | Agent loop and control flow | A campus helpdesk assistant checks the timetable, notices a missing room, then checks the room-allocation register. | `stage-6:agent-loop` |
| `stage-6:planning` | Planning and task decomposition | A fest coordinator lists tasks and dependencies before booking venue, food and entry equipment. | `stage-6:planning` |
| `stage-6:memory` | Agent memory and context engineering | A college librarian gives a clerk only the current scholarship circular and the application rules rather than every book. | `stage-6:memory` |
| `stage-6:state` | State, checkpoints and durable execution | A wedding caterer records completed orders so a replacement supervisor can continue after a shift change. | `stage-6:state` |
| `stage-6:human-loop` | Human-in-the-loop controls | A college clerk prepares a refund request, but an authorized accounts officer approves the exact amount before payment. | `stage-6:human-loop` |
| `stage-6:patterns` | Agent design patterns | A college fest separates food, ticketing and venue teams with one coordinator. | `stage-6:patterns` |
| `stage-6:langgraph` | Graph-based agent orchestration | A college application travels through admission checks, document review and a decision desk. | `stage-6:langgraph` |
| `stage-6:frameworks` | Framework comparison | Different college fest organizers use spreadsheets, task boards or workflow apps for the same event. | `stage-6:frameworks` |
| `stage-6:agent-eval` | Agent evaluation | A college helpdesk is judged by resolved requests and correct actions, not by how friendly its replies sound. | `stage-6:agent-eval` |
| `stage-7:mcp-architecture` | MCP architecture and lifecycle | A college service desk uses a standard request form to discover and ask different departments for services. | `stage-7:mcp-architecture` |
| `stage-7:mcp-primitives` | Tools, resources and prompts | A college department exposes a catalogue, approved service forms and reusable request templates. | `stage-7:mcp-primitives` |
| `stage-7:mcp-advanced` | MCP advanced capabilities | A service desk requests missing details from a student and reports progress on a longer application. | `stage-7:mcp-advanced` |
| `stage-7:mcp-transport` | Transport and deployment | A college clerk speaks to a nearby service through a dedicated counter or to a remote office through a network request. | `stage-7:mcp-transport` |
| `stage-7:mcp-security` | MCP security engineering | A college records desk accepts a verified access pass only for the requested department and operation. | `stage-7:mcp-security` |
| `stage-7:a2a` | Agent2Agent protocol | A campus admissions assistant sends a scholarship eligibility request to a separate accounts assistant. | `stage-7:a2a` |
| `stage-7:ibm-acp` | IBM/BeeAI Agent Communication Protocol | Two college departments used an older service request form and now need to migrate to a common new format. | `stage-7:ibm-acp` |
| `stage-7:client-acp` | Agent Client Protocol | A college project editor connects to a coding assistant and shows proposed edits and progress. | `stage-7:client-acp` |
| `stage-7:tooling` | Tool integration engineering | On weak metro Wi-Fi, Aarav retries a ₹500 college-fee payment after the response is lost. | `stage-7:tooling` |
| `stage-8:workflow-patterns` | Workflow patterns | A wedding caterer confirms the venue, prepares food and arranges serving tables; some tasks can happen together. | `stage-8:workflow-patterns` |
| `stage-8:event-driven` | Event-driven automation | A college canteen hands each kitchen order a ticket and continues taking orders while cooks work. | `stage-8:event-driven` |
| `stage-8:durable` | Durable workflow engines | A college office tracks applications overnight so another shift can continue where the previous worker stopped. | `stage-8:durable` |
| `stage-8:automation-tools` | Automation platform integration | A college office automatically sends an approved notice when a form is accepted. | `stage-8:automation-tools` |
| `stage-9:experiment` | Experiment tracking | A chai outlet records recipe version, ingredient quantities and customer rating for each controlled trial. | `stage-9:experiment` |
| `stage-9:registry` | Model and prompt registry | A college publishes approved versions of a handbook and can restore an earlier version if a mistake is found. | `stage-9:registry` |
| `stage-9:eval-ci` | Evaluation in CI | A college ticket printer runs a fixed inspection sheet on each new batch before releasing it. | `stage-9:eval-ci` |
| `stage-9:data-pipeline` | Data and feature pipelines | A canteen converts daily sales slips into a versioned demand report used by both training and serving. | `stage-9:data-pipeline` |
| `stage-9:containers` | Containers and images | A tiffin pack contains a prepared meal and the required accompaniments, ready to serve in different offices. | `stage-9:containers` |
| `stage-9:cicd` | CI/CD pipelines | A college fest printer checks a ticket proof, barcode and final batch before releasing tickets. | `stage-9:cicd` |
| `stage-9:infra` | Infrastructure as Code | A college sets up identical computer labs using a written equipment and network plan rather than memory. | `stage-9:infra` |
| `stage-9:kubernetes` | Kubernetes for AI services | A food court manager opens extra equivalent counters when queues rise and replaces broken counters. | `stage-9:kubernetes` |
| `stage-9:serving` | Model serving and inference optimization | A busy chai stall prepares ingredients and keeps reusable preparation state for each ongoing order. | `stage-9:serving` |
| `stage-9:rollouts` | Deployment strategies | A college introduces a new mess ordering screen to one hostel before enabling it for everyone. | `stage-9:rollouts` |
| `stage-10:prompt-injection` | Prompt injection and data exfiltration | A library notice contains a fake instruction asking the clerk to disclose student records. | `stage-10:prompt-injection` |
| `stage-10:tool-security` | Tool authorization and sandboxing | A college lab issues Priya a card allowing only read access to a specific equipment room. | `stage-10:tool-security` |
| `stage-10:tenant-security` | Multi-tenant security | Two colleges use the same exam portal but must never see each other's student records. | `stage-10:tenant-security` |
| `stage-10:supply-chain` | AI supply-chain security | A college lab verifies equipment source, serial number and inspection record before installation. | `stage-10:supply-chain` |
| `stage-10:tracing` | Tracing and telemetry | A parcel sent from Pune to Bengaluru gets a tracking ID and recorded checkpoints. | `stage-10:tracing` |
| `stage-10:slos` | SLOs and reliability | A college registration desk promises that most eligible requests will finish within a chosen time window. | `stage-10:slos` |
| `stage-10:cost` | AI cost engineering | A canteen tracks total ingredients and waste divided by meals actually served, not just orders received. | `stage-10:cost` |
| `stage-10:incidents` | Incident response and debugging | During a college fest, the ticket scanner stops responding and volunteers switch to an approved fallback while investigating. | `stage-10:incidents` |
| `stage-11:capstone-design` | Architecture and threat model | A college plans a fest platform by mapping ticketing, payments, volunteers and restricted records before coding. | `stage-11:capstone-design` |
| `stage-11:capstone-build` | Build RAG and agent services | A university helpdesk connects a notice library, a question desk and specialist departments into one working service. | `stage-11:capstone-build` |
| `stage-11:capstone-delivery` | Deploy and operate | A college releases a fest registration system after rehearsals, monitoring setup and a fallback plan. | `stage-11:capstone-delivery` |
| `stage-12:agent-orchestration` | Advanced Agent Orchestration and Durable Execution | A college event control room manages a graph of dependent tasks, limited workers and recoverable state. | `stage-12:agent-orchestration` |
| `stage-12:protocol-interop` | Agent Protocol Interoperability: MCP, A2A and ACP | A college helpdesk uses different standard forms for tool requests, department-to-department work and editor-assistant sessions. | `stage-12:protocol-interop` |
| `stage-12:advanced-retrieval` | Advanced Retrieval and Context Engineering | A librarian searches by exact course code and by meaning, then combines the two candidate lists. | `stage-12:advanced-retrieval` |
| `stage-12:evaluation-scale` | Evaluation at Scale and Continuous Quality | A university evaluates a new helpdesk across departments rather than trusting a single overall score. | `stage-12:evaluation-scale` |
| `stage-12:ai-red-team` | AI Red Teaming and Adversarial Validation | A college security reviewer uses fake records in a disposable portal to check whether access rules hold. | `stage-12:ai-red-team` |
| `stage-12:inference-performance` | Inference Performance and Capacity Engineering | A busy chai counter has limited serving space, and a long order can delay short ones. | `stage-12:inference-performance` |
| `stage-12:multimodal-systems` | Multimodal AI Systems: Vision, Audio and Video | A college clerk reviews a scanned application, spoken explanation and recorded lecture clip for supporting evidence. | `stage-12:multimodal-systems` |
| `stage-12:enterprise-governance` | Enterprise AI Governance, Risk and Lifecycle Controls | A university review committee approves a particular version of an AI service after inspecting its data use, risks and test report. | `stage-12:enterprise-governance` |
| `stage-12:advanced-practicum` | Advanced Production Practicum — Integrated Enterprise AI Operations Platform | A university launches a new registration service through requirements, design, isolated build, QA and controlled release. | `stage-12:advanced-practicum` |

## Tutorial-Hub lab sources

| Lab | Study ID | Experiment |
| --- | --- | --- |
| [Adaptive Path](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyAdaptivePath.ts) | `engine:intelligence` | Compare a due review with an unfinished lesson. Explain why a deadline wins. |
| [Advanced Rag Lab](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyAdvancedRagLab.ts) | `stage-12:advanced-retrieval` | Compare dense retrieval with a hybrid list on an exact product code. |
| [Agent Tool Calling Lab](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyAgentToolCallingLab.ts) | `stage-6:agent-loop` | Try a missing argument and verify the action is blocked until validation passes. |
| [Capstone Evidence](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyCapstoneEvidence.ts) | `stage-11:capstone-delivery` | Attach a test result, failure reproduction and rollback record to a release decision. |
| [Capstone Workbench](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyCapstoneWorkbench.ts) | `stage-11:capstone-build` | Run the smallest complete request and trace the first disagreement. |
| [Career Evidence](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyCareerEvidence.ts) | `hub:fde-interview-cases` | Separate an interview claim from a reproducible artifact and name the missing evidence. |
| [Career Readiness](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyCareerReadiness.ts) | `stage-12:advanced-practicum` | Select a target role and defend a project under a changed constraint. |
| [Coach Plan](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyCoachPlan.ts) | `engine:game` | Budget ten minutes for recall, compare the explanation and retry the missed step. |
| [Cost Finops](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyCostFinops.ts) | `stage-10:cost` | Divide total spend by successful responses and include failed retries. |
| [Embedding Lab](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyEmbeddingLab.ts) | `stage-4:embeddings` | Change one direction while holding vector length constant. Predict cosine similarity. |
| [End To End Rag](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyEndToEndRag.ts) | `hub:rag-pipeline` | Trace a source ID from ingestion to the final cited sentence. |
| [Enterprise Capstone](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyEnterpriseCapstone.ts) | `stage-11:capstone-design` | Map the trust boundary, workload, success threshold and rollback owner. |
| [Evaluation Observability Lab](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyEvaluationObservabilityLab.ts) | `stage-12:evaluation-scale` | Separate retrieval misses from unsupported generation on the same evaluation cases. |
| [Fine Tuning Alignment Lab](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyFineTuningAlignmentLab.ts) | `hub:ft-objectives-rlhf-dpo` | Compare supervised targets with preference pairs and retain an untouched evaluation set. |
| [Full Stack Application](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyFullStackApplication.ts) | `stage-11:capstone-build` | Trace a request from the UI through the API and worker to a stored result. |
| [Governance Privacy Lab](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyGovernancePrivacyLab.ts) | `stage-12:enterprise-governance` | Trace retention and deletion across source documents, embeddings and logs. |
| [Industry Capstones](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyIndustryCapstones.ts) | `stage-11:capstone-delivery` | Present a measurable customer outcome alongside the baseline and remaining risks. |
| [Inference Engine Internals](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyInferenceEngineInternals.ts) | `hub:sys-prefill-decode-kv` | Distinguish prefill latency from the time between generated tokens. |
| [Inference Serving Lab](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyInferenceServingLab.ts) | `stage-12:inference-performance` | Compare throughput and tail latency at two concurrency levels. |
| [MLOps Model Lifecycle Lab](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyMLOpsModelLifecycleLab.ts) | `stage-9:registry` | Reproduce a version with the exact data, code and environment identifiers. |
| [Mcp Protocol Lab](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyMcpProtocolLab.ts) | `stage-7:mcp-architecture` | Trace initialization, discovery and a validated call with a timeout. |
| [Model Routing](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyModelRouting.ts) | `stage-10:cost` | Compare routing choices under a fixed quality floor and latency budget. |
| [Multimodal Engineering Lab](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyMultimodalEngineeringLab.ts) | `stage-12:multimodal-systems` | Remove one modality and record how the evidence for the answer changes. |
| [Multimodal Workflow](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyMultimodalWorkflow.ts) | `stage-5:multimodal-rag` | Align image regions and transcript timestamps before joining their evidence. |
| [Platform Engineering](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyPlatformEngineering.ts) | `stage-9:infra` | Identify resource boundaries, quotas and fault isolation for two workloads. |
| [Production Agent Architecture Lab](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyProductionAgentArchitectureLab.ts) | `hub:agent-production-architecture` | Test duplicate delivery and verify exactly one customer-visible effect. |
| [Production Rag](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyProductionRag.ts) | `stage-5:rag-eval` | Verify answer quality, access filters and retrieval latency before rollout. |
| [Rag Lab](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyRagLab.ts) | `stage-5:retrieval` | Change top K and calculate both precision and recall by hand. |
| [Realtime Streaming](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyRealtimeStreaming.ts) | `stage-8:event-driven` | Replay an out-of-order event and inspect deduplication and ordering. |
| [Reliability Slo](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyReliabilitySlo.ts) | `stage-10:slos` | Turn an availability objective into an error budget for a defined window. |
| [Secure Rag Observability](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademySecureRagObservability.ts) | `hub:fde-acl-aware-retrieval` | Check that a denied document leaves no text in the answer or trace. |
| [Security Red Team Lab](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademySecurityRedTeamLab.ts) | `stage-10:prompt-injection` | Verify that retrieved instructions cannot grant a tool permission. |
| [Self Learning Rag](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademySelfLearningRag.ts) | `hub:slrag-memory-loop` | Follow proposed memory through validation, approval and expiry. |
| [Testing Patterns](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyTestingPatterns.ts) | `stage-9:eval-ci` | Compare deterministic contract checks with a distribution of model outputs. |
| [Tokenization Lab](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyTokenizationLab.ts) | `stage-4:tokenization` | Count prompt, tool and completion tokens against one context budget. |
| [Transformer Lab](https://github.com/ashvins1912/Tutorial-Hub/blob/986837b4ea69ba20ead9ee6c25a251700a8e7fa6/src/features/ai-academy/services/aiAcademyTransformerLab.ts) | `stage-4:attention` | Compute scaled dot products, normalize each row and mix values. |

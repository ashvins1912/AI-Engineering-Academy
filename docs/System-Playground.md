# AI system playground

Choose **Build an AI system · 50 labs** from the home page or open the builder from the system design studio. Append a route from the catalog to the application root. For a first exercise, use `?playground=docs`. Work through ingestion, preparation, core processing, coordination, controls, evaluation and serving. Choose **Learn** for the analogy, use and skip conditions and neighboring stages. Open **Compare options** for six estimates before committing. In free build, select any node to change its implementation. The builder fixes stage order and supports stage-compatible substitutions. The request animation separates serving from offline evaluation.

## Run a controlled experiment

1. Start with the minimum viable path. Compare demand with the narrowest stage and inspect the queue warning. Try the production path and identify the new constraint.
2. Run the four tests. They check capacity at ten times the workload, drift detection, evidence checks and worker recovery. A drift pass means the modelled alert fired. It does not mean model quality recovered.
3. Make a hypothesis before changing the design. Search for a component in the tutor. The local intelligence engine retrieves related options from the current system. The simulator substitutes each option independently and reports changes. Review the trace, change one stage and retest. The linked puzzle opens in a new tab.
4. Export a Markdown blueprint containing Mermaid, the selected stack, estimates, gaps, fault outcomes and a starter checklist. Run a real benchmark with representative inputs before using any design in production.

## Interpretation

These are teaching scenarios. Names inspired by public products imply no access to their private architectures. Each workload is synthetic, including service objectives, prices and stress outcomes. The training scenarios model a release pipeline and its serving endpoint. Request cost excludes full training costs.

The [component schema](../src/playground/components.schema.json) describes the [library](../src/playground/components.json). Each impact vector stores quality points, latency units, cost units, capacity multiplier, reliability points and effort units. The [engine](../src/playground/engine.ts) weights these by stage and workload. Quality is a task-specific pass percentage proxy. Evaluation alone earns no quality gain. Execution time starts at 12% of the target deadline and adds weighted stage times. Evaluation is offline. An overloaded stage incurs one extra deadline as a warning. Cost starts at $0.02 per thousand requests and adds scenario-weighted cost units. Capacity is the minimum online stage throughput. The cache preset assumes useful authorized hits. The fraud exercise imposes a streaming feature requirement for its velocity window. Other implementations may meet similar objectives differently.

Coverage contributes 60 points and each stress test contributes 10. The scale-ready reference deliberately favors resilience over effort and cost. Compare all six metrics when selecting a smaller architecture. Passing is a classroom outcome only. The planner recommends practice using the latest tested build for each system. Storage is browser-local. Untouched previews do not save results. A failed build gets a one-day review interval and a passing build gets seven days. The radar summarizes eligible stages from those builds. Untested drafts are discarded when switching systems.

## Catalog

### Foundation LLMs

| System and route | Level | RPS / ms | Target | Production path in build order |
|---|---|---|---|---|
| Mini-GPT `?playground=mini` | Beginner | 5 / 800 | 82% continuations passing a coherence rubric | Validated API → Tokenizer and masks → Supervised fine-tuning → Validated workflow → Policy checks → Held-out checks → Replica pool |
| ChatGPT-style assistant `?playground=chat` | Intermediate | 300 / 1800 | 90% instructions followed | Validated API → Tokenizer and masks → LoRA adapter → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Claude-style long context `?playground=context` | Advanced | 30 / 6000 | 89% key facts preserved | Validated API → Tokenizer and masks → LoRA adapter → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Grok-style live answers `?playground=live` | Advanced | 200 / 2300 | 91% answers with current evidence | Validated API → Vector DB → Cited synthesis → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Multilingual translator `?playground=polyglot` | Intermediate | 120 / 950 | 90% translations preserving intent | Validated API → Tokenizer and masks → LoRA adapter → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Code completion model `?playground=code` | Intermediate | 500 / 300 | 86% completions passing tests | Validated API → Tokenizer and masks → LoRA adapter → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Gemini-style multimodal assistant `?playground=visual` | Advanced | 45 / 2900 | 87% visually supported answers | Validated API → Tiled encoder → Adapted visual head → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Frontier model release `?playground=frontier` | Advanced | 800 / 3500 | 92% held-out tasks passed | Validated API → Tokenizer and masks → Supervised fine-tuning → Validated workflow → Policy checks → Held-out checks → Replica pool |

### RAG & Knowledge

| System and route | Level | RPS / ms | Target | Production path in build order |
|---|---|---|---|---|
| Enterprise document search `?playground=docs` | Beginner | 80 / 550 | 89% queries with relevant top-three hit | Validated API → Vector DB → Cited synthesis → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Policy help desk `?playground=policy` | Beginner | 30 / 900 | 92% current citations | Validated API → Vector DB → Cited synthesis → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Legal contract analyzer `?playground=law` | Intermediate | 10 / 4800 | 93% amendments correctly linked | Validated API → Vector DB → Cited synthesis → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Codebase Q&A `?playground=codeqa` | Intermediate | 25 / 1900 | 88% answers locating the right symbol | Validated API → Vector DB → Cited synthesis → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Medical research assistant `?playground=papers` | Advanced | 12 / 4000 | 93% claims supported by cited abstracts | Validated API → Vector DB → Cited synthesis → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Spare parts finder `?playground=parts` | Beginner | 400 / 250 | 91% correct part in top three | Validated API → Filtered hybrid retrieval → Cited synthesis → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Multilingual wiki search `?playground=wiki` | Intermediate | 90 / 630 | 88% relevant first results | Validated API → Vector DB → Cited synthesis → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Annual report explorer `?playground=finance` | Intermediate | 20 / 2000 | 92% figures with correct units | Validated API → Filtered hybrid retrieval → Cited synthesis → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Maintenance manual assistant `?playground=manual` | Intermediate | 35 / 700 | 92% correct model revisions | Validated API → Filtered hybrid retrieval → Cited synthesis → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Research graph explorer `?playground=graph` | Advanced | 15 / 3200 | 87% paths supported on every hop | Validated API → Vector DB → Bounded graph traversal → Validated workflow → Policy checks → Held-out checks → Replica pool |

### Multi-Agent Apps

| System and route | Level | RPS / ms | Target | Production path in build order |
|---|---|---|---|---|
| Customer support swarm `?playground=support` | Beginner | 100 / 3000 | 89% correct resolutions on replay | Validated API → Typed session state → Role-based workers → Bounded tool loop → Evidence and policy gate → Held-out checks → Replica pool |
| Interview reviewer `?playground=interview` | Beginner | 5 / 8000 | 90% rubric judgments matching reviewers | Validated API → Typed session state → Role-based workers → Bounded tool loop → Evidence and policy gate → Held-out checks → Replica pool |
| Travel planner `?playground=travel` | Beginner | 25 / 4300 | 89% itineraries respecting constraints | Validated API → Typed session state → Role-based workers → Bounded tool loop → Evidence and policy gate → Held-out checks → Replica pool |
| Autonomous research team `?playground=research` | Advanced | 5 / 30000 | 90% claims with working evidence | Validated API → Typed session state → Role-based workers → Bounded tool loop → Evidence and policy gate → Held-out checks → Replica pool |
| AI software engineer `?playground=engineer` | Advanced | 4 / 60000 | 87% patches passing held-out tests | Validated API → Typed session state → Role-based workers → Bounded tool loop → Evidence and policy gate → Held-out checks → Replica pool |
| Incident investigator `?playground=triage` | Intermediate | 12 / 7500 | 89% causes located in replay | Validated API → Typed session state → Role-based workers → Bounded tool loop → Evidence and policy gate → Held-out checks → Replica pool |
| Analytics team `?playground=sql` | Intermediate | 20 / 4800 | 91% queries matching reference results | Validated API → Typed session state → Role-based workers → Bounded tool loop → Evidence and policy gate → Held-out checks → Replica pool |
| Pull request reviewers `?playground=review` | Intermediate | 10 / 12000 | 88% findings accepted on review | Validated API → Typed session state → Role-based workers → Bounded tool loop → Evidence and policy gate → Held-out checks → Replica pool |
| Refund coordinator `?playground=refund` | Advanced | 100 / 2200 | 93% valid proposals without duplicates | Validated API → Typed session state → Role-based workers → Bounded tool loop → Evidence and policy gate → Held-out checks → Replica pool |
| Procurement comparison `?playground=procurement` | Intermediate | 8 / 9300 | 91% totals including delivery fees | Validated API → Typed session state → Role-based workers → Bounded tool loop → Evidence and policy gate → Held-out checks → Replica pool |
| Editorial team `?playground=editor` | Intermediate | 15 / 9500 | 87% drafts retaining source meaning | Validated API → Typed session state → Role-based workers → Bounded tool loop → Evidence and policy gate → Held-out checks → Replica pool |
| Adaptive study coach `?playground=tutor` | Intermediate | 50 / 1900 | 90% plans satisfying prerequisites | Validated API → Typed session state → Role-based workers → Bounded tool loop → Evidence and policy gate → Held-out checks → Replica pool |

### Classical & Real-Time

| System and route | Level | RPS / ms | Target | Production path in build order |
|---|---|---|---|---|
| Spam filter `?playground=spam` | Beginner | 900 / 80 | 90% spam recall at fixed false alarm rate | Validated API → Online feature store → Boosted trees → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Real-time fraud detector `?playground=fraud` | Advanced | 2400 / 45 | 93% fraud recall at fixed review budget | Validated API → Streaming feature store → Boosted trees → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Churn prediction `?playground=churn` | Beginner | 40 / 500 | 85% churn recall at fixed outreach budget | Validated API → Online feature store → Boosted trees → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Recommendation engine `?playground=recs` | Intermediate | 1800 / 110 | 85% sessions with a relevant top-ten item | Validated API → Online feature store → Two-tower scoring → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Dynamic pricing `?playground=price` | Advanced | 700 / 130 | 88% proposals inside margin and demand targets | Validated API → Online feature store → Feature regression → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Demand forecasting `?playground=demand` | Beginner | 20 / 1100 | 87% forecasts within ten percent | Validated API → Online feature store → Feature regression → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Delivery ETA `?playground=eta` | Intermediate | 850 / 140 | 89% predictions within five minutes | Validated API → Online feature store → Feature regression → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Predictive maintenance `?playground=maintenance` | Intermediate | 450 / 180 | 90% failures detected before downtime | Validated API → Online feature store → Boosted trees → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Power load forecast `?playground=energy` | Intermediate | 150 / 300 | 88% estimates within five percent | Validated API → Online feature store → Feature regression → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Ad ranking `?playground=auction` | Advanced | 5000 / 35 | 86% top selections matching held-out relevance | Validated API → Online feature store → Two-tower scoring → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Abuse moderation `?playground=abuse` | Intermediate | 1200 / 90 | 90% flagged cases confirmed by reviewers | Validated API → Online feature store → Boosted trees → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Telemetry anomaly detection `?playground=anomaly` | Intermediate | 3200 / 60 | 89% incident windows detected | Validated API → Online feature store → Boosted trees → Validated workflow → Policy checks → Held-out checks → Replica pool |

### Multimodal & Voice

| System and route | Level | RPS / ms | Target | Production path in build order |
|---|---|---|---|---|
| Image search engine `?playground=images` | Beginner | 250 / 400 | 89% queries with relevant top-five result | Validated API → Tiled encoder → Adapted visual head → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Image captioning `?playground=caption` | Beginner | 65 / 1400 | 88% captions with accurate objects | Validated API → Tiled encoder → Adapted visual head → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Real-time voice assistant `?playground=voice` | Advanced | 300 / 550 | 90% spoken intents handled correctly | Validated API → Voice activity detector → Streaming ASR → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Meeting summarizer `?playground=meeting` | Intermediate | 15 / 15000 | 89% actions with correct owner | Validated API → Voice activity detector → Streaming ASR → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Live subtitles `?playground=subtitle` | Intermediate | 80 / 800 | 90% segments meeting transcription tolerance | Validated API → Voice activity detector → Streaming ASR → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Invoice extraction `?playground=invoice` | Intermediate | 140 / 1300 | 93% correct totals and currency | Validated API → Tiled encoder → Adapted visual head → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Video ad generator `?playground=video` | Advanced | 2 / 90000 | 87% clips passing brand review | Validated API → Tiled encoder → Conditional diffusion → Validated workflow → Policy checks → Held-out checks → Replica pool |
| Product image generator `?playground=art` | Advanced | 8 / 15000 | 90% mockups preserving product features | Validated API → Tiled encoder → Conditional diffusion → Validated workflow → Policy checks → Held-out checks → Replica pool |

## Real experiments

Open `?playground=support`, `?playground=spam` or `?playground=fraud` and expand **Train a model and measure inference**. Other briefs link to these three baselines. Use only fictional examples. The data and case counts are deliberately small.

1. Train for one step and inspect loss. Repeat at 150 steps. The browser fits a binary logistic classifier with full-batch gradient descent and binary token indicators. All 12 examples participate in each update. The model starts at zero and uses a learning rate of 0.8.
2. Check the six holdout examples separately from the two deliberately hard cases. Raise the threshold to 99% and count unresolved examples. Unknown-only text and three explicit negations trigger review. This is a narrow teaching rule. Repeated tuning on the same examples invalidates their use for independent evaluation.
3. Measure inference. One warmup and 30 timed batches of 200 predictions use the browser CPU. The displayed percentiles describe batch averages. Inspect the exported JSON weights alongside the vocabulary. Changing the threshold changes the decision policy only. The export contains weights, not that policy.
4. For HTTP measurements, install the repository dependencies and run `npm run lab` with Node 22 or 24. Open [the local support lab](http://127.0.0.1:4198/?playground=support). The loopback service trains a separate 150-step support router at startup. Compare one and four clients. The fixed service uses a 65% threshold and does not accept model uploads.
5. For the isolated PyTorch run, follow [the CPU setup](../examples/support-training/README.md) and run `sh examples/support-training/rehearse.sh` from the repository root with Docker available. CI runs the same command. Import the resulting support-http.json or extract it from the **support-router-measurements** CI artifact. Verify the model digest against metrics.json from the same run. The browser checks format and recomputes summaries. It cannot authenticate an imported file.

The benchmark checks model identity before and after eight warmups and 120 timed requests. Six holdout and two challenge inputs repeat 15 times each. Client wall time drives successful requests per second. Nearest-rank p50 and p95 include successful responses, including review decisions. Failed calls remain in the task denominator. Repetition improves timing visibility without increasing the number of independent examples. The container uses PyTorch for training and a portable Python scorer for serving. Its initialization differs from the browser model.

All lab results stay separate from architecture estimates and mastery scores. A real release still requires an approved environment, independent labeled data, representative traffic, sustained soak tests, resource and cost measurement, monitoring and rollback verification.

### Optional model-assisted tutor

With a local Ollama installation and a downloaded local model, set ACADEMY_TUTOR_MODEL to its installed model name before running `npm run lab`. Run stress tests in any brief, choose a stage hypothesis and request another question. The lab posts a server-constructed scenario and trace to the [local chat API](https://docs.ollama.com/api/chat) at 127.0.0.1 port 11434. Use a local-only model. The app excludes free-text search and example text. The generated question cannot assign grades or execute actions. If the endpoint is absent, slow, or returns an invalid question, the existing retrieval and diagnostic tutor remains available.

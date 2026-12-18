# Can I explain, implement and check this lesson?

Open **Open Next Lesson → Simple English · Hinglish practice → Python lab**. Start with a bill, then move to a model. A programmer who can reproduce one output may still have misunderstood the rule. Change the input and predict what must stay the same.

[Browse all 710 records](learning-evidence.csv) · [Python examples](../src/data/algorithmPatterns.json) · [System designs](AI-System-Design.md)

## Reading the review

| Area | What works | Where to be careful |
| --- | --- | --- |
| 106 staged lessons | Each has a direct Python pattern, a scenario with reasoning, an analogy and its limits, a worked result, a visual sequence, implementation and test paths. | Run the small example first. The project exercises may require other files. |
| 2 extra MCP records | Transport framing and observability have data and tested examples. | These records are outside the 106-lesson stage index. They do not increase the student-facing count. |
| 542 From Scratch lessons | All pinned English documents split into readable sections. Each has an Academy practice question, analogy and linked prerequisite. | 540 folders include code and 134 include test files. File counts do not show correctness. The Python lab teaches a prerequisite and the phase simulator is shared. |
| 30 agentic coding lessons | Each has a setup, steps, evidence, failure, three-step visual and a practice case. | A command example cannot certify an autonomous agent. Reproduce failures on a disposable project. |
| 30 design studies | Component flow, fault, metric, recovery, verification and interview follow-up. All diagrams and scenarios have automated checks. | Simulated timings are assumptions. Measure latency and quality together before choosing a design. |

The CSV separates original question counts from the Academy case. The two extra MCP rows and design studies are separate from the **678** learning entries. A shared prerequisite can occur in many rows. The 504 analogy cards and 146 programming patterns are reused. Find a pattern by its key in the linked JSON. The inventory covers these collections. Other specialist studios and reference pages are outside this row count.

## A practice path for a Java developer

| Pattern | When to use it | Predict before running | What could go wrong |
| --- | --- | --- | --- |
| Matrix × vector | Estimate totals across baskets or weighted features | Rows [1,2] and [3,4] with prices [2,1] give [4,10]. Swapping prices gives [5,11]. | Dimensions can match even when features arrive in the wrong order. Assert the feature names too. |
| Gradient descent | Fit a weight to observations | For y=2x and x in {1,2,3}, MSE slope at w=0 is −56/3. At learning rate 0.1, w becomes 1.8667. | The sign matters. Compute the new loss before taking the next step. |
| Attention | Mix token values using query–key relevance | A zero query gives equal weights with two unmasked keys. For values [1,0] and [0,2], output is [0.5,1]. | Weights sum to one. Output coordinates have no such requirement. |
| Retrieval | Find a policy before generating an answer | With ten relevant IDs, four hits in five give 40% recall and 80% precision. First hit at rank 2 gives reciprocal rank 0.5. | Eight unique hits in five slots is impossible. A retrieved document can still fail to support an answer. |
| Serving | Size a cache before increasing concurrency | For 32 layers, 8 KV heads, width 128 and 2-byte elements, one 2,048-token sequence needs 256 MiB of KV data. | Add model weights, temporary buffers and overhead. Verify actual peak memory under representative traffic. |
| Coding agent | Fix a reproducible regression | Start with a failing test. Run it after a minimal change, then run a nearby negative control. | If the test passed before the patch, it provides no evidence the patch fixed the defect. |

**Interview drill.** A Spring Boot search API starts returning fewer useful policy documents after a Kafka reindex. Pehle kaunsa number check karoge?

**Sample answer.** I would replay a fixed set of labeled queries on the old and new index with identical tenant filters, document versions and k. I would compare retrieved IDs before inspecting generated text. If the new index returns only two of ten relevant IDs instead of four, recall falls from 0.4 to 0.2. I would check consumer lag, missing IDs, embedding version and chunk boundaries. If exact search also fails, I would investigate ingestion and representation first. If exact search succeeds, I would inspect approximate search settings. I would switch back to the known-good index if the agreed quality floor is breached, then verify recovery with the same queries and compare p95 latency.

## What the checks establish

- 146 small Python functions have two input/output pairs each. The UI reveals saved outputs. CI runs the Python. Independent checks cover selected gradients, Bayes, attention, retrieval and recurrent state. There are 21 extra worked traces. The two-case check cannot prove general correctness.
- The 108 canonical records contain 389 quiz prompts, 318 distinct by exact text. Repeated fundamentals remain. The UI varies the correct option position while preserving the answer key. The 678 additional scenario questions are distinct by text and include a reason. Two choices still allow guessing.
- In 54 records the original solution was a comment pointing at project files. In 54 it contained project code or excerpts. Those references now sit behind a project disclosure alongside a runnable mini-example. An implementation path existing does not prove every displayed command works.
- All 392 imported quizzes parse. The reader previously rejected 55 top-level lists and 83 files containing empty explanations. Of 2,362 questions, 511 lack an explanation. The UI flags that gap. The other 150 imported lessons have no original quiz. The Academy case remains available. Scoring checks exercise all-correct and all-wrong inputs against the supplied keys. They do not independently establish that the keys, prices or product behavior are current.
- The recurrent state example now rounds its second state to 0.363. The retrieval example separates precision and recall. A production build and responsive tests cover selected workflows. Static rendering is broader than browser coverage.

## Check understanding with a person

Ask a learner to explain the input in their own words, work the baseline by hand, implement without copying, predict an unseen case, and describe a failure plus a metric. Record each as **independent**, **with hint**, or **needs practice**. Repeat two days later on a new example. A correct choice with no reasoning needs follow-up. No learner study or independent expert review of every source statement was performed.

## Reproduce the audit

Run from the repository root after installing dependencies. Use Python 3.10+ and Node 22. Run repository code only from a reviewed checkout. The isolated Python interpreter is not a security sandbox.

```sh
python3 scripts/verify-patterns.py
npx --no-install tsx --tsconfig tsconfig.app.json scripts/test-study-guide.tsx
node --import tsx scripts/design-study.ts
npm run build
node scripts/test-pattern-browser.mjs
```

The browser check needs Playwright with Chromium as installed by CI. For the full source pass, use the pinned checkout in the offline distribution workflow. The importer copies text only.

```sh
python3 scripts/import-from-scratch.py _upstream-source
python3 scripts/assess-from-scratch.py
python3 scripts/audit-learning.py --check
node --import tsx scripts/test-imported-quizzes.ts
```

After intentional source changes regenerate the table with `python3 scripts/audit-learning.py` and inspect the diff.

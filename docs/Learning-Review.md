# Can I explain, implement and check this lesson?

[Explore live lesson ranking](Live-Ranking.md) · The same trained model runs locally across the lesson guides. Independent subject review and student comprehension testing remain pending.

Open **Open Next Lesson → Simple English · Hinglish practice → Python lab**. Start with a bill, then move to a model. A programmer who can reproduce one output may still have misunderstood the rule. Change the input and predict what must stay the same.

[Browse all 710 records](learning-evidence.csv) · [Python examples](../src/data/algorithmPatterns.json) · [System designs](AI-System-Design.md)

## Reading the review

| Area | What works | Where to be careful |
| --- | --- | --- |
| 106 staged lessons | Each has a direct Python pattern, a scenario with reasoning, an analogy and its limits, a worked result, a visual sequence, implementation and test paths. | Run the small example first. The project exercises may require other files. |
| 2 extra MCP records | Transport framing and observability have data and tested examples. | These records are outside the 106-lesson stage index. They do not increase the student-facing count. |
| 542 From Scratch lessons | All pinned English documents split into readable sections. Each has a four-question Academy quiz, a decision lab, an analogy and a linked Python prerequisite. | 540 folders include code and 134 include test files. File counts do not show correctness. The Python lab teaches a prerequisite and the phase simulator is shared. |
| 30 agentic coding lessons | Each has a setup, steps, evidence, failure, three-step visual and a practice case. | A command example cannot certify an autonomous agent. Reproduce failures on a disposable project. |
| 30 design studies | Component flow, fault, metric, recovery, verification and interview follow-up. All diagrams and scenarios have automated checks. | Simulated timings are assumptions. Measure latency and quality together before choosing a design. |

The CSV separates original question counts from the Academy case. The two extra MCP rows and design studies are separate from the **678** learning entries. A shared prerequisite can occur in many rows. The 504 analogy cards and 146 programming patterns are reused. Find a pattern by its key in the linked JSON. The inventory covers these collections. Other specialist studios and reference pages are outside this row count.

## How to test a claim

Under **From Scratch → Study & quiz**, choose **Open Academy quiz**. Work through a decision, a definition, a sequence and a recovery. Reset for a different failure and option order. Each of 542 lessons reuses its own case plus material from its analogy card. These are 2,168 question slots. Some analogies and repair choices recur. A perfect result is evidence of practice only.

Under **Visualize**, advance through the example, select a response and switch between two failures. Try the wrong repair first. The lab should explain what the attempted repair addresses. The lesson decision and the shared phase demonstration are separate. This simulation evaluates choices against saved scenarios. It does not run a production model.

| Worked check | Calculation | What to watch |
| --- | --- | --- |
| 06-01 audio | 16,000 samples/s × 2 s = 32,000 mono samples | Doubling channels doubles stored sample values, leaving duration unchanged. |
| 11-15 prompt caching | With base cost 1, one eligible write and read cost 1.25 + 0.10 = 1.35 versus 2. A single reuse saves 0.65. | Two calls include one reuse. A 2× write versus 1.25× costs 1.6× as much. The premiums alone differ fourfold. Check [pricing and exceptions](https://platform.claude.com/docs/en/build-with-claude/prompt-caching). |
| 19-27 pass@5 | In the independent-trial approximation, 1 − (1 − 3/5)⁵ = 0.98976. | Sampling all five without replacement gives 1 for at least one success. Identify the estimator first. |
| 19-83 precision | 6 correct flags / (6 correct + 2 false) = 0.75 | For recall the denominator would require missed positives. |

The original pack remains unmodified. Academy notes match a lesson, question, ordered options and selected key. Unknown blank explanations are excluded from the score. The [source scoring tests](../scripts/test-imported-quizzes.ts) check 11 numerical results independently. [Case math](../scripts/check-case-math.py) checks 121 numerical and shape answers against calculations from the given inputs. The [practice tests](../scripts/test-academy-practice.tsx) exercise 17,344 right/wrong combinations across two attempts. These are deterministic checks, not a study of human understanding.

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
- All 392 imported quizzes parse. The reader previously rejected 55 top-level lists and 83 files containing empty explanations. Of 2,362 questions, 511 lack an explanation. All 511 now have separately labeled Academy explanations. Fourteen disputed or context-sensitive items appear as ungraded reading, leaving 2,348 scorable questions. The 150 imported lessons without a source quiz open Academy practice without requesting a nonexistent file. Scoring checks exercise correct and incorrect inputs against the supplied keys. They do not independently establish that the keys, prices or product behavior are current.
- The recurrent state example now rounds its second state to 0.363. The retrieval example separates precision and recall. A production build and responsive tests cover selected workflows. Static rendering is broader than browser coverage.

## Check understanding with a person

Ask a learner to explain the input in their own words, work the baseline by hand, implement without copying, predict an unseen case, and describe a failure plus a metric. Record each as **independent**, **with hint**, or **needs practice**. Repeat two days later on a new example. A correct choice with no reasoning needs follow-up. No learner study or independent expert review of every source statement was performed.

## Reproduce the audit

Run from the repository root after installing dependencies. Use Python 3.10+ and Node 22. Run repository code only from a reviewed checkout. The isolated Python interpreter is not a security sandbox.

```sh
python3 scripts/verify-patterns.py
python3 scripts/check-case-math.py
npx --no-install tsx --tsconfig tsconfig.app.json scripts/test-academy-practice.tsx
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

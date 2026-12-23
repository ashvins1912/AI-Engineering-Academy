# Study notes and practice

[Browse all 978 entries and 36 implementation links](Study-Index.md). In the app choose **Study notes & practice games** on the home screen. Each selection has a shareable query parameter. For example, open `?study=hub:fde-acl-aware-retrieval`. The **Linked notes & games** link in course readers returns to the associated entry.

## Browse by subject

The previous interface split learning between Study, six Guided Studio tabs, ten Frontier & Ops tabs, three Virtual Lab modes and the curriculum reader. The [subject directory](../src/context/subjects.ts) now exposes all 33 destinations in one place. From the home screen filter by resource name, topic title or study ID. **Browse topics** shows matching lessons across collections. For example, `?study=subject:models` combines retrieval and language model notes from several learning paths. Opening a list alone does not change reading progress.

A [topic classification](../src/context/topicSubject.ts) assigns each study ID one primary subject. This classification controls browsing and related tools. A learner reading a retrieval topic in the From Scratch sequence can open the RAG simulator without changing the topic's original position. Shared cases, cross-links and paths remain available. The seven subject totals count study entries only. Studios, visual labs and assessment screens remain available as additional destinations.

The study reader presents **What it is**, **Why it matters**, **How the parts work together** and **When to use it**. Check the work using the verification prompt or FDE assignment. Open **Technical reference** for the original section structure, code and diagrams. [Editorial corrections](../src/context/editorial.ts) apply to the displayed snapshot before indexing, without editing the generated import.

The [per-entry report](Subject-Review.md) shows subjects, reference depth, decision and game counts and repeated teaching fields. The checks flag exact text reuse within a collection. A shared analogy may be appropriate for several applications. This report cannot establish that every subject assignment or claim is correct. After edits regenerate the reports with `node --import tsx scripts/check-study-context.ts --write`.

## Follow a learning path

Open **Study** to return to your last topic. Choose a collection to resume that collection, then use **Previous**, **Next** or **Jump to topic**. **FDE learning path** on the home screen goes directly to the last FDE lesson on the device, starting with the operating model for a new learner. The URL changes to the actual topic ID so you can share the lesson. Search within the current selection or change the search filter to **All collections** after typing.

The [intelligence engine](../src/context/intelligence/learningPlan.ts) orders all 978 entries in 13 paths. It keeps catalog order unless a declared prerequisite needs to come first. The 185 Core and 60 FDE dependencies are directional. For example, the agent loop comes before agentic RAG in guided study. The other collections follow their source sequence. Related examples and search scores never create prerequisites. You can open a later topic directly.

The recommendation first checks for an unpassed foundation, then a missed attempt on this topic, a confident puzzle error in the path, a due review in the path, another missed round or fresh practice. The progress bar counts topics whose latest scored round passed. A subsequent missed round can lower the count. Ungraded interview cards display position instead. Bookmarks use local keys prefixed with `academy.reading.` and do not establish mastery.

### Content review

| Collection | What the reader shows |
| --- | --- |
| Core and Agentic coding | Course intuition and numerical examples, or a setup followed by action and result pairs. Compare the output with failure cases or required evidence. |
| From Scratch | 542 distinct opening explanations. The 20 phase primers connect the lesson to the larger mechanism. Shared analogies remain available alongside topic-specific explanations. |
| AI & ML, AI systems, Handbook, Spring AI | Concept or analogy, worked example, method or component flow, then limitations, lab or experiment. |
| Patterns | A plain-language introduction before the expandable formula, algorithm steps and limitations. |
| FDE, Field game, Incident game | Guided cases, linked preparation for customer decisions, and component effects with simulated acceptance conditions. |
| Engine notes and Agent interviews | Worked engine examples or chapter explanations with follow-up questions and recall. |

The [content mapping](../src/context/theory.ts) uses source fields and curated explanations. The validation suite checks coverage, distinct introductions within each collection, graph ordering and working targets. These checks do not independently certify the facts in each source, assess reader comprehension or replace expert review.

## Find a game

Every entry has at least one game. The index lists each available mode. There are 2,958 direct game routes across 978 entries. These are routes into reusable game types, not a count of distinct lessons.

| Mode | Topic routes | Activity |
| --- | ---: | --- |
| Company coding agent | 1 | Build 13 decisions and predict three traces on `agentic:30`. |
| P.R.O.B.E. | 3 | Compare five design decisions, review trade-offs and replay the case. |
| Guided puzzle | 978 | Walk through a process, predict, solve three checkpoints and explain a new case. |
| Decision | 962 | Choose between competing responses and inspect the reason. These rounds contain 1,018 questions in total. |
| Sequence | 978 | Rebuild a published walkthrough and locate the first mismatched step. |
| Interview | 20 | Retrieve an answer aloud before revealing a reference. Each chapter includes ten cards. |
| Incident | 16 | Select controls and inspect budget, trap and test outcomes. |

For example, open `?study=hub%3Aml-knn&play=decision` to practise nearest-neighbor voting. Choose **Back to topic** for the explanation. **Open lesson** takes you to the corresponding course reader. Use **Return to original topic** there to revisit the originating note. The course links follow each track's published order. Explicit prerequisites appear separately from shared examples.

All 108 canonical records offer **Play topic scenarios**. In standalone studios, expand **Topic game and independent practice** or use **Play topic game**. The ML roadmap matches pitfalls to individual topics. System design cases match failures to recovery steps. Other studios use the selected walkthrough, case, experiment or debugging guidance. These inline exercises remain in their own studio. They do not add to the study library totals or change its review schedule.

## Forward deployed engineering

Choose **FDE learning path** on the home screen or open `?study=hub:fde-role-mindset`. All 36 lessons are available directly. Prior lessons are recommendations, so you can also work backward from the capstone. Start with a skill check and the key term, then predict each result before revealing it. The 11 skill primers recur where needed.

Each lesson adds four worked steps and a self-reviewed assignment to the original material. Keep a case log with your assumptions, inputs, predicted and observed results, counterexample, recovery test and decision owner. Use invented data in an isolated environment. These examples use illustrative thresholds. The reader does not provision infrastructure or verify a deployment.

The decision game grades both the original question and a new scenario. The sequence game uses the original **Practical Steps** order. Both write to the existing topic review history. Step reveals and assignments do not affect scores. Finish the capstone with the **FDE readiness review** and have a peer challenge your release decision.

The [practice cases](../src/context/fdeLessons.json) join the imported lessons by ID. Keep them in prerequisite order and update [skill primers](../src/context/fde.ts) independently of the source importer. Run `npm run validate:study-context` after edits. The checks require a matching ID set, earlier prerequisites, a connected path to the capstone and valid exercises.

For implementation details consult [PostgreSQL row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html), [Kubernetes container probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/) and [Stripe webhook delivery](https://docs.stripe.com/webhooks). Confirm behavior against your provider and deployed version.

## What to study

| Track | Where to begin | What to demonstrate |
| --- | --- | --- |
| Data and mathematics | Python data structures, NumPy, vectors, probability, gradient descent | Distinguish absent data from zero, predict shapes and trace a gradient update. |
| Machine learning | Data preparation, features, regression, trees, clustering, evaluation | Fit preprocessing on training data, inspect class imbalance and compare a baseline with a calibrated model. |
| Deep learning | Backpropagation, attention, training and fine-tuning | Check tensor dimensions, explain how attention weights mix values and separate training memory from inference cache. |
| Retrieval and agents | Chunking, hybrid retrieval, reranking, memory, MCP and tool use | Trace document identity into a grounded answer and show where validation and human approval apply. |
| Operations | Capacity, accelerators, observability, rollouts and incidents | Compare throughput with tail latency, set a budget, select controls and replay a failure. |
| Forward deployed engineering (FDE) | Discovery, integration, deployment, field operations and handoff | Turn a customer constraint into a measurable objective, working slice, regression test and reversible rollout. |
| Game and intelligence engines | Search for `engine:game` and `engine:intelligence` | Explain how a round is scored, how search candidates are ranked and why the reader opens a fixed ID. |

Use **Full topic** below a core practice round to open the existing canonical lesson with its diagram, worked example, code instructions, failure cases and practice. The 106 core readers cover 108 topic records. The transport reader also offers the MCP deployment lab, and the advanced MCP reader offers the observability lab. Use **Back to study notes** to return. Canonical exercises retain their existing progress rules.

## Walk through one case

1. Search for **tenant ACL** and press **Find related**. Open the permission-aware retrieval note.
2. Read the customer scenario. Identify the tenant and document permissions needed before retrieval. Rebuild the practical steps and answer the decision.
3. Under **Continue studying**, open the FDE RAG incident. Choose controls, run the simulation and inspect each failed requirement. Change one control and compare the outcome.
4. Open the linked tenant-security lesson. Design a test with two fictional tenants. Confirm that authorized content is retrieved and denied text is absent from both the answer and trace.
5. Return to the notes for a due review. A correct selection measures this exercise only. A real deployment needs a separate review of its evidence.

## Definition, rendering and links

| Layer | Source and responsibility |
| --- | --- |
| Existing curriculum | The core curriculum, From Scratch catalog and agentic coding reader own their 678 lesson IDs. The study view joins lessonCases and indianIntuitionLessons on those IDs. Shared analogies may intentionally recur across tracks. |
| Supplemental data | [The importer](../scripts/import-tutorial-context.mjs) reads the pinned Tutorial-Hub source. The [snapshot](../src/context/bank) contains AI phases, checks, architecture notes, handbooks, interviews, Spring AI, field data and incident fixtures. Source quizzes are joined by lesson ID. |
| Study contract | [catalog.ts](../src/context/catalog.ts) builds a unique map and reverse links. A note has an ID, collection, title, context, sections, optional ordered steps and decisions, and a fixed target. Related lessons indicate useful study context, not equivalence or required prerequisites. |
| Display | [Study.tsx](../src/context/Study.tsx) loads on demand. It renders escaped text, code, diagram source, related notes, experiments and explicit reader buttons. It does not run snippets or fetch remote lesson data. The 36 lab links open the pinned source on GitHub. |
| Intelligence | [Search projection](../src/context/search.ts) sends bounded excerpts to a worker. The adapted [intelligence engine](../src/context/intelligence) uses lexical and character features, a weighted graph, context caching and score fusion. Fast keyword matching searches the note text directly. Neither ranking mode can assign a grade or change a target. |
| Practice | [Games.tsx](../src/context/Games.tsx) shuffles choices, checks a published sequence and shows the first mismatch. Field decisions explain tradeoffs. The [simulation](../src/context/simulation/evaluate.ts) evaluates distinct controls against synthetic budget, tag, threshold and trap checks. |
| Recall | Local key `academy.study-practice.v1` stores attempts, streak, due time and last result per entry. A completed sequence, decision set or incident updates that entry. A miss resets recall to one day. Successful scheduled practice advances to three then seven days. Early success does not advance a scheduled interval. The Due now list shows the oldest due entry first. Clearing browser data clears this history. |
| Boundaries | These are supplementary study notes. They do not add canonical topic records, automatically award mastery, submit official assessments or replace the Live model. Scores and answer keys are client-visible. The full DSA coding judge and account file service are outside this AI study integration. |

## Refresh and verify

The [source revision](../src/context/bank/provenance.json) is pinned. Use a trusted clean checkout of Tutorial-Hub because the importer executes TypeScript data modules. The importer refreshes content. Engine code and the explicit lab associations require review separately. No sibling checkout is required to build or study.

```sh
node --import tsx scripts/import-tutorial-context.mjs ../Tutorial-Hub
node --import tsx scripts/check-study-context.ts --write
npm run validate:study-context
npm run build
```

Review changed links and answer explanations before publishing. The checker verifies IDs, destination closure, answer shape, source coverage, incident fixtures, ranking and review intervals. Those tests cannot establish the technical accuracy of every imported statement or demonstrate learner outcomes. New canonical lessons still follow [content authoring](CONTENT_AUTHORING.md) and the [topic contract](TOPIC_CONTENT_CONTRACT.md).

## Reviewing examples

The [reasoning report](Reasoning-Review.md) lists structural coverage, tested calculations and passages that need context. Review the final lesson after editorial changes. Preserve the imported snapshots so a refresh remains reproducible.

- For an Academy reader, use its existing card mapping in `lessonReasoning.ts`. Add a lesson-specific application to `topicExercises.json` when the shared example misses a decision. Check that the ordered solution, answer and game agree.
- For AI & ML and Handbook topics, pair the existing example with a limit in `exampleLimits.json`. Other imported topics use `comparisons.json`. A field game uses its linked FDE lesson.
- For each change, verify what the comparison represents, which assumption breaks it, and what observation would change the decision. Update the calculation fixtures when changing the inputs. Review the detailed reference and feedback for conflicting advice.

## Guided practice

Open `?study=fs%3A19-31&play=puzzle` for a complete example. The [topic audit](Subject-Review.md) lists each entry’s available formats. Practice uses existing explanations, cases, checkpoints, steps and reference sections. Distinct practice points count unique answer bodies per topic after excluding duration, level and navigation metadata. One point can cover several concepts.

1. **Beginner** — Choose **Walkthrough**. Start with the definition and an everyday comparison. In **Process**, use the numbered player, predict the next step, reveal it and compare. Playback follows the authored order. Several engineering approaches may be valid.
2. **Practitioner** — Choose **Experiment**. For ten tokens, width four and stride two, predict four input windows. Compare their coverage bars. A next-token target reduces the valid starts to three. Change the stride to five and identify which tokens are skipped. These are local mathematical models with explicit assumptions.
3. **Advanced** — Choose **Solve puzzle**. Match the topic to its example, make a decision and connect an example to its result or limit. The middle check uses a rotating question, a simulated trap or the published sequence. Two association checks measure recognition. A correct choice alone cannot demonstrate independent reasoning.
4. **Expert practice** — Choose **Teach back**, pick a reference point, and give a new case, failure and recovery check before revealing the source. Demonstrate the claim in a separate implementation and ask a reviewer to challenge your result. Drafts and self-checks are ungraded.

### Evidence and review

Rate confidence before each answer. Completing all three checkpoints saves the first score, most recent outcomes, ratings, round count and timestamp in the topic’s local practice history. Browser storage can be cleared. A perfect round earns a pass under the existing spaced-review rules. A missed checkpoint brings that skill forward on replay, with confident errors first. Ratings never add points. The subject browser can filter for missed puzzles even if a later decision game passed. Practice progress, self-reported confidence and content feature counts answer different questions. None is a calibrated probability of passing an interview.

### Research and verification

- The [IES practice guide](https://ies.ed.gov/ncee/wwc/PracticeGuide/1) informed the use of worked examples, visual explanations, retrieval, delayed practice and explanatory questions. The particular three-checkpoint structure and order are design choices awaiting learner evaluation.
- The [W3C guidance on motion](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) informed manual playback controls and reduced-motion styles. Text and numeric values remain available without transitions.
- The experiments isolate one variable at a time. Compare the causal mask with [Attention Is All You Need](https://arxiv.org/abs/1706.03762), the low-rank parameter count with [LoRA](https://arxiv.org/abs/2106.09685), the memory estimate with the [KV cache guide](https://huggingface.co/docs/transformers/en/cache_explanation), and denominators with [Google’s classification metrics guide](https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall).
- Run `node --import tsx scripts/check-study-context.ts` for source mappings, complete routes, answer bounds, step counts, numerical settings and review priorities. The browser test also exercises confidence, mistakes, reload, experiment input changes and teach-back. Expert review and learner outcome studies remain separate.

## PROBE decision simulator

Use the home button or append one of these routes to the Academy URL.

| Case | Route | Decision to defend |
|---|---|---|
| Policy search | `?study=hub%3Arag-pipeline&play=probe` | When is reranking worth more than routing exact codes separately? |
| Refund assistant | `?study=hub%3Aagent-tool-contracts&play=probe` | Which decisions must remain under application control? |
| Incident investigator | `?study=hub%3Aagent-evaluation-tracing&play=probe` | When does a bounded loop improve on a runbook? |

The five checkpoints use the proposed P.R.O.B.E. mnemonic. Each checkpoint supplies a new observation from a fictional pilot. Observations stay fixed so you can compare approaches on the same evidence. Choices change the score, review and recommended puzzle. No model or external tool executes. All quantities are teaching fixtures.

Open **Hands-on lab** and predict which designs meet the goal. Compare three traces, then change one input and replay. The policy fixture alternates pre-ranked keyword and vector candidates. Check why a two-passage limit loses the rule after removing its code. The refund fixture compares blind retries, worker memory and a scoped atomic ledger key after an acknowledgement loss. The incident fixture charges each timeout and routing call against the same six-call budget. Try two timeouts on a new failure and explain why routing can exhaust the budget before direct investigation. Replays do not update progress.

For each decision, OK for exploration earns zero, Good earns one and Best fit earns two. The rubric favors the stated brief and constraints. Pass with at least eight points and no zero. Only the final decision records a result under the current study ID. The planner returns to this mode after a missed simulator run. A replay compares with the prior run while the panel remains open. Open the project in the panel to practise building a baseline, injecting a failure and verifying the fix.

Read in order. The teaching rubric and scenarios are specific to the Academy.

1. [Chip Huyen on platform architecture](https://huyenchip.com/2024/07/25/genai-platform.html)
2. [Eugene Yan on production patterns](https://eugeneyan.com/writing/llm-patterns/)
3. Anthropic on [workflows and agents](https://www.anthropic.com/research/building-effective-agents) and [implementation practice](https://claude.com/resources/articles/how-anthropics-engineers-turn-ideas-into-ai-agents)
4. Hamel Husain on [evaluation](https://hamel.dev/blog/posts/evals/index.html) and [error analysis](https://hamel.dev/blog/posts/evals-faq/)

# Study notes and practice

[Browse all 978 entries and 36 implementation links](Study-Index.md). In the app choose **Study notes & practice games** on the home screen. Each selection has a shareable query parameter. For example, open `?study=hub:fde-acl-aware-retrieval`. The **Linked notes & games** link in course readers returns to the associated entry.

## Find a game

Every entry has at least one game. The index lists each available mode. There are 1,876 direct game routes across 978 entries. These are routes into reusable game types, not a count of distinct lessons.

| Mode | Topic routes | Activity |
| --- | ---: | --- |
| Decision | 942 | Choose between competing responses and inspect the reason. These rounds contain 998 questions in total. |
| Sequence | 898 | Rebuild a published walkthrough and locate the first mismatched step. |
| Interview | 20 | Retrieve an answer aloud before revealing a reference. Each chapter includes ten cards. |
| Incident | 16 | Select controls and inspect budget, trap and test outcomes. |

For example, open `?study=hub%3Aml-knn&play=decision` to practise nearest-neighbor voting. Choose **Back to topic** for the explanation. **Open lesson** takes you to the corresponding course reader. Use **Return to original topic** there to revisit the originating note. The course links follow each track's published order. Explicit prerequisites appear separately from shared examples.

All 108 canonical records offer **Play topic scenarios**. In standalone studios, expand **Topic game and independent practice** or use **Play topic game**. The ML roadmap matches pitfalls to individual topics. System design cases match failures to recovery steps. Other studios use the selected walkthrough, case, experiment or debugging guidance. These inline exercises remain in their own studio. They do not add to the study library totals or change its review schedule.

## Forward deployed engineering

Choose **Start FDE pathway** or open `?study=hub:fde-role-mindset`. All 36 lessons are available directly. Prior lessons are recommendations, so you can also work backward from the capstone. Start with a skill check and the key term, then predict each result before revealing it. The 11 skill primers recur where needed.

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
| Recall | Local key `academy.study-practice.v1` stores attempts, streak, due time and last result per entry. A completed sequence, decision set or incident updates that entry. A miss resets recall to one day. Successful scheduled practice advances to three then seven days. Early success does not advance a scheduled interval. Oldest due entry comes first, followed by a missed round and then new practice. Clearing browser data clears this history. |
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

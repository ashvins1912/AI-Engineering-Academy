# Knowledge transfer and learner readiness — evidence-based review

## Scope and verified baseline

The merged PR #110, commit b0fd2447ab6436049e6c46efc84ca365e414f35a, passed push CI #875. PR CI #874 logs establish 504 distinct teaching cards, 678 distinct mapped lesson entries (106 canonical, 542 source, 30 agentic), 1,008 recall questions and 1,008 failure/fix pairs. The canonical readiness report found 106/106 topic JSON records, lab-pack sections, tailored practice entries and specialist routes. Its route and file checks are structural, not independent proof of topic-specific runtime behavior. Source CI found 542 hash-verified English documents, 392 source quizzes, 540 lessons with detected code paths, 134 with detected test paths, and 20 shared phase labs. 672 phase and 120 agentic simulator combinations and 124 backend tests passed.

The entire 504-card dataset was inventoried: whitespace-separated word count min 77, median 110, max 180; 83 cards under 100 words; 133 cards map to more than one lesson. Exact duplicate scenario, step-array and question-array groups: zero. This does not prove semantic accuracy or comprehension. The original detailed lessons remain necessary. Other standalone studios (ML Roadmap, DS/DE, LLM Development, AI Systems, AI Tools/Protocols, Harness, Frontier Architecture, Virtual Lab, Interview Studio, Plain English Playbooks and AI Stack Lab) need separate lesson-level inventory and reviewed mappings.

## Instructional judgment, not learner measurements

| Outcome | Reading-only estimate /10 | After successful deliberate practice /10 |
|---|---:|---:|
| Core understanding | 8 | 9 |
| Interview explanation | 6 | 8–9 |
| Numerical reasoning | 5 | 8 |
| Independent coding | 4 | 8 |
| Unfamiliar debugging | 3 | 8 |
| Application design | 4 | 8 |
| Production architecture defense | 3 | 8 |

These are subjective design-review estimates, not measured confidence, probability of success, benchmark scores or promises. Learner readiness must be established through observed performance.

## New progression

Eight recommended pathways (foundation, ML, deep learning, models, retrieval, agents, production, advanced) include prerequisites, build target and exit gate. A phase-level suggestion does not replace lesson prerequisites. All three indexed curricula receive a contextual six-step practice kit by exact lesson ID, using the existing topic's scenario, practice task, mechanism, failure cases and interview questions. This is guided scaffolding, not a claim of 678 new original implementations.

The six skills are explain, trace, write, debug, build and defend. Each is assessed on a 0–4 scale: unattempted, full guidance, some guidance, independent familiar task, independent unfamiliar task. Missing evidence text earns zero. Interview readiness requires explain/trace/interview each at least 3; coding requires trace/write/debug each at least 3; system building requires write/debug/build each at least 3. Scores are local self-reports, not validated by a reviewer; no high score compensates for an unpracticed required dimension.

## Practice starter kit

Run:
```sh
python -m unittest discover -s examples/knowledge-transfer -v
npx --no-install tsx scripts/test-knowledge-transfer.ts
npx --no-install tsx scripts/test-from-scratch-learning.ts
```

For each fixture, predict output, implement a blank-file solution, run positive and negative tests, and explain trade-offs:
1. Kirana dot product: [2,3] × [60,100] gives 420. Reject shape mismatch and nonfinite values.
2. Ticket classification: TP=8, FP=2, FN=2 gives precision/recall/F1 0.8; define empty denominator behavior.
3. Causal attention: scores [1,2], values [10,20] gives about 17.31; first position must not see future values.
4. Tenant-scoped lexical retrieval: retrieve only authorized matching documents; absent matches yield empty result. This is not a vector index or authentication implementation.
5. Payment-intent deduplication: repeat same key/amount, count one logical accepted operation; reject conflicting amount. Single-threaded memory fixture, not an atomic concurrent payment service.
6. Release gate: require matching candidate SHA and all three required checks; stale or missing evidence fails.

## Remaining release and education acceptance

- Per-topic independent implementation review and tests, including 150 missing source quiz exports and 408 lessons with no detected source test paths.
- Separate inventory and enrichment of standalone studios.
- Verify browser reflow, keyboard and screen-reader behavior on actual devices; execute offline distribution checks and confirm deployment.
- Run a learner pilot: pretest, read, unseen trace, blank-file coding, seeded failure diagnosis, architecture defense, delayed recall. Use independent grading with rubric, record sample size and uncertainty, never infer ability from completion counts.
- Require exact-head CI evidence before merging. No production deployment or learner certification is asserted.

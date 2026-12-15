# From Scratch curriculum — completion assessment and closure gates

Scope: pinned upstream commit ac53ac7987889b1889f08c5a34f339c024f314cd, 542 published entries, 20 phases. The existing Academy canonical curriculum remains separate.

## Evidence states

| Requirement | Delivered in this branch | Verification / remaining gate |
|---|---|---|
| Index and stable identities | 542 entries, 20 phases, pinned paths and source attribution | validate-from-scratch.mjs |
| English source bodies and quizzes | Pinned source reader and offline importer | Source-coverage CI job retrieves actual source; missing bodies fail the gate; quizzes are counted independently |
| Code, tests, notebooks and assets | Source-folder links and file inventory | Artifact availability only, not execution or reviewed instructional quality |
| Phase mapping | 20 recommended Academy stage crosswalks in assessment report | Individual semantic alignment still requires review |
| Phase-level explanations and animated flows | 20 guides | Structural checks and browser interaction verification |
| Numerical and systems playgrounds | 20 phase-specific fixtures with parameter and failure controls | Independent fixed expected outputs and exhaustive slider/fault matrix in test-from-scratch-labs.ts |
| Learner study checklists | 542 accessible via selected lesson; local self-report | Not objective mastery or cross-device persistence |
| Individual topic-specific learning implementation | Unassessed; source content is not an Academy-authored solution | Require individual explanation, diagram, simulator, code, tests, recovery, rubric and evidence |
| Source certification routes and projects | Pinned full source access and tracked-file inventory | Individual content and runtime assessment still needed |
| Deployment | No deployment asserted | Current candidate CI, browser smoke, review, merge and actual deployment checks |

## Generate actual evidence

With the pinned upstream checkout, run:

```sh
python scripts/import-from-scratch.py ../ai-engineering-from-scratch
python scripts/assess-from-scratch.py
python -m unittest discover -s scripts -p 'test_from_scratch_assessment.py' -v
node scripts/validate-from-scratch.mjs
npx --no-install tsx scripts/test-from-scratch-labs.ts
npm run typecheck
npm run build
```

The generated coverage-assessment.json contains one row per source lesson, source-file availability, hash-verified exported docs and quizzes, counts of code/test/notebook paths, recommended Academy stages and explicit unassessed original implementation and review states. The source-coverage CI job uploads inventory and assessment JSON even on a missing-source gate failure where available. The report is not checked in as fabricated results. Source files and imported examples are never executed by that job.

## Prioritized closure register

| Priority | Gate | Acceptance |
|---|---|---|
| P0 | Source snapshot and document integrity | 542 matching folders and English bodies, no duplicate IDs or hash failures; actual job evidence |
| P0 | Regression and build | Existing Academy checks, 20 lab fixtures, source assessor tests, TypeScript and build green on the exact head |
| P0 | Evidence semantics | No source index, file presence, shared phase fixture or self-report promoted to verified topic implementation |
| P1 | Topic implementation | For each of 542 IDs record reviewed concept scope, prerequisites, original worked example, component trace, runnable lab, negative tests, independent assessment and source attribution; reuse verified canonical implementations only when semantic correspondence is reviewed |
| P1 | Browser accessibility | Verify keyboard navigation, reduced motion, screen-reader status, loading/error states, safe inert reader, mobile layout and playback |
| P1 | Objective mastery | Version-bound assessment evidence with trusted execution, no arbitrary code execution in application process |
| P1 | Auxiliary materials | Inventory and review each project, route, certification, skill, research and book resource separately |
| Release | Production | Exact-candidate checks pass, browser deployment smoke test, reviewed approval and merge |

No percentage combines these unequal requirements. The 542/542 index is not equivalent to 100% learning implementation.

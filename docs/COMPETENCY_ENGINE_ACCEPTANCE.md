# Competency engine acceptance register

## Scope and evidence
PR #111 was merged at b6ae5747ab7309fb0bfaac7597d2e7abf95e024b; its PR CI #891 passed. This candidate adds the following without replacing original source material. Passing the tests below does not certify learners or all studio content.

| Roadmap item | Candidate implementation | Remaining acceptance |
|---|---|---|
| Foundations coding correctness | Remove false execution claims; local Python checker with public functional, negative, and mutation cases for 12 exercises. | Browser-hosted execution deliberately unsupported. Local report is not a credential. |
| Mastery integrity | Foundations manually marked topics labeled explored; consolidated competency view separates self-rated skills from scored practice. | Audit and rename remaining legacy mastery labels and migrate old progress. |
| Unified contracts | Versioned local checkpoint and six-skill evidence aggregation. | Server-verified evidence, identity, reviewed artifacts, full legacy migration. |
| Foundations integration | Contextual six-stage kit on each selected topic. | Per-topic browser and human review. |
| Prerequisites | 106 canonical nodes and 185 recommended edges; graph validation rejects cycles/unknown IDs. | Independent pedagogical review; 542 source and standalone units need topic-level mappings. |
| Difficulty/recovery | L0–L5 labels and difficulty-to-step recovery. | Separate authored simplified explanations, glossary, worked examples and independent exit gates for each level. |
| Targeted executable tests | All 12 Foundation reference solutions exercised in CI; 24 deliberately invalid submissions rejected by required test gate. | Private hidden holdout and secure isolated execution not implemented. |
| Reader | Inert headings/lists/fenced code and displayed formula notation, exact original retained. | Full Markdown tables, link policies, accessible typeset math and visual source diagram support. |
| Progress/revision | Consolidated local practice and recorded source/phase checkpoints; 1/3/7 day delayed review policy. | Legacy dashboards and all quiz formats not yet migrated; no sync or verified identities. |
| Careers | Nine specialization recommendations with stage navigation and portfolio goals. | Role-specific diagnostic, project and assessment validation. |
| Technical review / interviews | Explicit gap register; existing scenario review preserved. | Independent technical reviewers and unseen question bank, not inferred from generated content. |
| UX verification | Extended existing Chromium suite to exercise recovery. | Verify latest CI, other studio screens, Firefox/WebKit, screen reader and physical devices. |
| Learner study | Protocol below. | Recruit participants and collect consented, independently scored evidence. No study conducted. |

## Reproduction
```sh
npx --no-install tsx scripts/test-foundation-functional.ts
npx --no-install tsx scripts/test-competency-engine.ts
npm run typecheck
npm run build
node scripts/test-from-scratch-browser.mjs
```
Use Python on the trusted reference fixtures in CI. Learner submissions run only at the learner's explicit direction in their own disposable local environment; the supplied script is not a sandbox. Do not run arbitrary submitted code on the Academy backend. Public test answers are visible and must not be called hidden.

## Learner effectiveness protocol
Pre-register topic, target audience, prior skill, rubric, assessment questions, consent, data retention and analysis plan. Use a pretest and distinct unseen posttest; measure conceptual explanation, numerical trace, blank-file implementation, seeded debugging and architecture defense with independent reviewers. Compare against a matched reading-only or prior-content condition where feasible. Repeat a delayed assessment after 7–14 days, report denominators and missing data, uncertainty and inter-reviewer agreement. Keep individual artifacts private, aggregate outcomes, avoid guaranteeing employability. A proposed pilot sample is 30 consenting participants stratified by prior experience; sample size for comparative claims should be justified by power analysis. Do not claim a learner study or 9.5/10 maturity from these code changes alone.

## Release gates
Exact candidate CI must pass; no merge on a failed or incomplete run. Browser fixtures measure bounded workflows, not all devices. Deployment smoke tests and actual learner outcomes remain independent acceptance gates.

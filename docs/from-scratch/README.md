# AI Engineering from Scratch — source pathway

Source: [Rohit Ghumare's AI Engineering from Scratch](https://github.com/rohitg00/ai-engineering-from-scratch/tree/ac53ac7987889b1889f08c5a34f339c024f314cd), MIT. See [upstream license](UPSTREAM-LICENSE.txt). Snapshot commit: `ac53ac7987889b1889f08c5a34f339c024f314cd`; source README blob: `3d5546681766dc2267401bb6cc05fa0c9d204380`.

## Scope and evidence

The checked-in manifest indexes **all 542 unique lesson entries in the pinned README**, preserving original paths, titles, language labels and lesson types/tracks. It is not an assertion that all upstream files exist, every lesson has a quiz, each lesson is implemented in the Academy, or every code example passes. Existing Academy stages, 106 canonical topics and Agentic Coding (30) remain unchanged. There is overlap: do not add the counts together as unique concepts.

| Phase | Topic | Indexed entries |
|---|---|---:|
| 00 | Setup and Tooling | 13 |
| 01 | Math Foundations | 22 |
| 02 | ML Fundamentals | 21 |
| 03 | Deep Learning Core | 13 |
| 04 | Computer Vision | 28 |
| 05 | NLP Foundations to Advanced | 29 |
| 06 | Speech and Audio | 17 |
| 07 | Transformers Deep Dive | 16 |
| 08 | Generative AI | 15 |
| 09 | Reinforcement Learning | 12 |
| 10 | LLMs from Scratch | 24 |
| 11 | LLM Engineering | 17 |
| 12 | Multimodal AI | 25 |
| 13 | Tools and Protocols | 45 |
| 14 | Agent Engineering | 54 |
| 15 | Autonomous Systems | 22 |
| 16 | Multi-Agent and Swarms | 25 |
| 17 | Infrastructure and Production | 29 |
| 18 | Ethics, Safety and Alignment | 30 |
| 19 | Capstone Projects | 85 |
| | Total | 542 |

## Study in the Academy

1. Start with the phase-level goal and animated conceptual flow. Pause, step, replay or reset. The flow is a teaching outline, not a simulated implementation of each individual lesson.
2. Search all lessons or choose a phase and select a topic.
3. Open the original English lesson in the read-only reader; source quizzes are available when present. The reader first checks for a locally generated pack, then requests only the selected public pinned document. It displays inert text, not executable HTML. If blocked, use the pinned lesson-folder link. Code, tests, diagrams, notebooks and other assets are accessible via the source directory or full local checkout.
4. Identify inputs, outputs, constraints and prerequisites. Predict intermediate results before executing examples. Use isolated local development environments, inspect source code, and never blindly execute untrusted commands, install plugins or expose credentials.
5. Reproduce the original exercise, compare the result with the expected behavior, inject one failure, diagnose the root cause, and test the correction. The phase guide provides an additional practice assignment and expected evidence.
6. Complete the local self-report checklist only after capturing actual implementation evidence. The checklist is not objective assessment, certification or account-synchronized progress.

## Full original source and optional offline reader pack

Run from a machine with GitHub connectivity and Git/Python installed:

```bash
git clone https://github.com/rohitg00/ai-engineering-from-scratch.git ../ai-engineering-from-scratch
git -C ../ai-engineering-from-scratch checkout --detach ac53ac7987889b1889f08c5a34f339c024f314cd
python scripts/import-from-scratch.py ../ai-engineering-from-scratch
node scripts/validate-from-scratch.mjs
npm install
npm run dev
```

Open **Frontier & Ops → From Scratch (542)**. The clone contains the complete tracked upstream snapshot, including assets, code, tests, skills, books and projects. The importer verifies the commit and README blob, reads from Git objects (not working-tree edits), enumerates all tracked paths, exports available UTF-8 English lesson text and quizzes under public/from-scratch-source/<commit>/ as inert text, preserves the license, and emits inventory.json with exact availability, hashes, file sizes and missing/unsupported statuses. It does not execute source code. It exits nonzero if any English lesson body cannot be exported; inspect the inventory before claiming document coverage. The generated pack is excluded from Git and needs regeneration before building for offline distribution. Binary artifacts are not rendered or copied into the public reader.

## Verification and roadmap

- CI validates all 542 unique entries, phase counts, original path patterns, 20 phase guides, license and application mount.
- **Pending**: run offline importer against the actual snapshot, independently audit every lesson body and asset, and verify browser reading and deployment.
- **Pending**: map all 542 entries to existing canonical Academy topics with evidence and add original topic-specific explanations, animations, simulations, runnable examples, tests, assessments and objective mastery records where missing. Do not count generic checklists as substantive topic content.
- **Pending**: evaluate auxiliary source resources (focused learning routes, projects, certifications, book volumes, practice, skills, research, interviews) individually. The full pinned repository is linked, and the importer inventories tracked paths; these are not all integrated in the reader.
- Prioritize foundational mathematics and model training, attention/LLM internals, RAG/evaluation, MCP and agent runtimes, distributed serving, safety and capstones. Record each topic's status separately: indexed, source retrieved, explained, runnable, tested, visualized, reviewed, learner-pilot validated. No claim of complete learning implementation until these gates are met.

## Phase playgrounds

The reader includes one original numerical or systems simulator per phase (20 total). Change a parameter, predict a result, inject a failure, step through intermediate values and reveal the computed result. The test suite checks a fixed expected result for each phase, all integer slider values with both fault settings, determinism and invalid bounds. Run `npx --no-install tsx scripts/test-from-scratch-labs.ts`. These shared phase models do not establish individual runnable coverage for 542 lessons.

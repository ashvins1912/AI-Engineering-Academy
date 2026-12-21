import type { Note } from './catalog'

export const engines: Note[] = [
  {
    id: 'engine:game',
    group: 'Engine notes',
    section: 'Practice and feedback',
    title: 'Game engine · trace a decision',
    link: 'incident:fde-rag-acl-leak',
    summary:
      'A customer sees restricted payroll text in an answer. A good response needs evidence that the next retrieval respects access boundaries.',
    blocks: [
      [
        'Define the state',
        'An incident has an initial request rate, latency, error rate, database load, budget and test cases. Each mitigation has a cost, metric deltas and tags. A trap also explains its consequence. These numbers are teaching fixtures.',
      ],
      [
        'Run a simulation',
        'Choose a set of mitigation IDs. The evaluator starts from the same baseline each run, applies each selected mitigation once, checks required and forbidden tags and compares projected metrics with test limits. Inspect every failed check before changing one control and replaying.',
      ],
      [
        'Work an example',
        'For a five-unit budget, two changes costing three units each spend six. Even when every metric passes, six exceeds five. Remove one control, then verify which test regresses. The score alone cannot authorize a rollout.',
      ],
      [
        'Reasoning rounds',
        'Reconstruct the source walkthrough in order. Then attempt a shuffled question and inspect the explanation. The order is one published sequence. Other valid engineering sequences may exist. A field decision shows consequences for trust, velocity, security and reuse.',
      ],
      [
        'Recall',
        'A miss schedules a retry in one day. Successful due reviews move through one, three and seven days. Immediate repeats do not accelerate the interval. Only the last round result and scheduling counters are stored locally for each note.',
      ],
      [
        'Transfer task',
        'Explain why filtering after retrieval may expose unauthorized text to the prompt. Reproduce the blocked path with a synthetic document and verify both authorized retrieval and unauthorized exclusion.',
      ],
    ],
    steps: [
      'Read the baseline and constraints',
      'Choose distinct controls',
      'Evaluate tests, traps and budget',
      'Inspect the failed condition and replay',
    ],
    checks: [
      {
        prompt: 'All latency checks pass but the selection exceeds budget. Is the incident cleared?',
        options: ['Yes, latency dominates', 'No, budget is a separate gate'],
        correct: 1,
        why: 'All tests must pass with no traps and no overspend.',
      },
    ],
  },
  {
    id: 'engine:intelligence',
    group: 'Engine notes',
    section: 'Retrieval and study links',
    title: 'Intelligence engine · how a query becomes a lesson',
    link: 'stage-5:retrieval',
    summary:
      'Search for tenant ACL. An access-control lesson and its incident can both be useful, but only the published link identifies which lesson to open.',
    blocks: [
      [
        'Represent',
        'A node has a stable ID, title, section, summary, group and selected text. A curated edge connects the note to a specific reader or scenario. The reader resolves IDs directly. Search suggestions never rewrite those links.',
      ],
      [
        'Retrieve',
        'Normalization splits a question into tokens and stems. Word pairs and character fragments preserve local order and tolerate spelling differences. The engine uses lexical postings and weighted graph neighbors to assemble candidates.',
      ],
      [
        'Work an example',
        'For token sets {tenant, acl} and {tenant, acl, retrieval}, the Dice overlap is 2 × 2 / (2 + 3) = 0.8. This illustrates one similarity signal. The final ranking also uses title matches, rarity, relationships and other signals.',
      ],
      [
        'Cache and rank',
        'The query worker builds its index on first use. Its in-memory context cache can reuse related candidate sets. Graph propagation and reliability fusion rank suggestions. Query traces describe computation, not probabilities that an answer is correct.',
      ],
      [
        'Check the mapping',
        'A user can inspect the source ID and open the corresponding reader. If a keyword search misses, try related results. A broad query can favor common terms. Compare a specific query with a synonym and verify both against a known lesson.',
      ],
      [
        'Distinguish evidence',
        'The separate Live model trains a small lesson ranker. This search uses a deterministic index. Neither confirms learning. Only the practice scheduler consumes these round outcomes.',
      ],
    ],
    steps: [
      'Normalize the query',
      'Collect lexical candidates',
      'Combine graph and text signals',
      'Resolve the selected stable ID',
    ],
    checks: [
      {
        prompt:
          'A highly ranked candidate disagrees with a published core lesson ID. What should the study button use?',
        options: ['The top result', 'The checked ID'],
        correct: 1,
        why: 'A ranking estimates relevance. A validated link defines the destination.',
      },
    ],
  },
]

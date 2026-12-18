# Live inference lab · find the right lesson

Open **Live model · rank lessons and inspect weights** on the home screen. The same panel is available in 678 lesson guides. System design studies and the two additional MCP lab panels supply related example queries to this same index. The index contains 678 lessons. The experiment runs a trained linear ranking model in the browser. It does not contact an external model, send a ticket, operate a GPU cluster or execute the code shown in a lesson.

## Try three experiments

1. Enter **retrieval recall**, choose **Run both rankers** and switch to **Trained model**. RAG Evaluation should rank first. The matched words explain where the evidence comes from. Read its suggested exercise.
2. Enable **Ignore title matches**. Pehle guess karo kaunsa lesson upar aayega. Title ka contribution zero ho jaata hai. If the first lesson stays the same, look at the score and the other matching fields. A change in score need not change rank.
3. Enter **zzzzzxxxqqq**. The correct result is no match. A model cannot reorder an item the candidate generator never retrieved. Try a synonym and inspect which terms survived.

The panel starts with the higher-performing equal-weight comparison. Both methods run for the submitted query. Changing the text without submitting leaves the last scored question on screen. The first 400 input characters are used. The panel keeps no search history.

## Follow one request

```mermaid
flowchart TD
 A[Question] --> B[Normalize and split]
 B --> C[Word index]
 C --> D{Any candidates?}
 D -->|No| E[Ask for another term]
 D -->|Yes| F[Six field features]
 F --> G[Equal weights]
 F --> H[Trained weights]
 G --> I[Compare top three]
 H --> I
 I --> J[Inspect matched words]
```

**Input.** The index contains titles, concept mappings, steps, scenarios, failure cases and exercises from Academy material. The case question and answer key are excluded from these fields. The question supplies the training query. The originating lesson ID supplies a relevance label. This is a proxy for user intent. Multiple lessons can be relevant.

**Candidate generation.** Unicode normalization, lowercase conversion, word splitting and a small stop list run before lookup. Numbers alone and one-character tokens are omitted. Spelling variants, mixed scripts and synonyms can fail. Matching uses a term-to-document index. For a query with no overlap the ranker abstains.

**Feature calculation.** For each field, add the rarity of its shared terms and divide by the square root of the product of the unique query and field term counts. Rarity equals ln((N+1)/(df+1)), where N counts documents and df counts documents containing that term in any field. Rare terms get more weight. These values are lexical features.

**Worked arithmetic.** Suppose the two nonzero features out of six are title 0.8 and concepts 0.4, with other fields zero. Equal weights give 1.2. With the saved model the score is approximately 0.8 × 3.69631 + 0.4 × 3.49013 = 4.3531. Ignoring titles reduces it to about 1.3961. Only compare scores across candidates under one weighting scheme. Scores do not express correctness probabilities.

**Learning.** Each candidate has a six-element vector x. The score is w·x. For the expected candidate y, loss is log(sum(exp(score))) − score(y). Subtract the largest logit before exponentiation to prevent overflow. The update moves weights toward the target features and away from the probability-weighted average candidate, adds a small weight penalty and clips negative weights to zero. Thirty passes produce the saved weights. The browser only performs inference.

## Results for this snapshot

The corpus is fixed. A hash of the analogy card ID assigns all lessons sharing that card to one split. This prevents a shared card from appearing in both groups of query labels. The search index still contains all documents, including those needed for evaluation. We consulted the development split during iteration, so it is not an untouched final test.

| Check | Equal weights | Trained model |
| --- | ---: | ---: |
| Originating lesson first | 52/147 | 51/147 |
| Originating lesson in top three | 82/147 | 76/147 |
| Originating lesson absent from candidates | 8/147 | 8/147 |

Of 531 training queries, 490 retrieved their target and contributed gradients. The other 41 cannot be fixed by changing rank weights alone. Mean training loss on the 490 fell from 3.459171 to 2.514610. The model still missed six more top-three matches on the development split. Training rewards moving probability toward the labeled lesson. Top-three evaluation only asks whether that lesson crossed one cutoff. A better average loss can coexist with worse top-three performance.

**Interview answer.** “I would keep equal weights as the default, record missing candidates separately, and compare mistakes on short queries, synonyms and shared analogies. I would ask independent reviewers to label all acceptable lessons for new queries before changing the default. Then I would measure top-three success, latency and abstention on the same frozen set.”

## Reproduce

After installing project dependencies, use Node 22 from the repository root.

```sh
node --import tsx scripts/train-ranker.ts --check
npm run build
node scripts/test-pattern-browser.mjs
```

The browser test needs Playwright and Chromium as installed in CI. To deliberately refit after reviewing corpus changes, omit --check and inspect the resulting JSON diff. Revisit both the interface and this report if metrics change. CI recomputes the corpus checksum, weights and evaluation counts and checks all 678 titles. Title retrievability is a wiring check. It does not establish relevance for arbitrary user questions.

[Model and search](../src/data/lessonRanker.ts) · [Training and evaluation](../scripts/train-ranker.ts) · [Weights](../src/data/rankerWeights.json) · [Interface](../src/components/LiveRanking.tsx)

## Evidence still pending

- Independent review of external claims, source keys and relevance judgments. No independent reviewer sign-off has been recorded.
- Student comprehension study with comparable tasks before and after learning, followed by a new transfer task. Automated browser tests cannot supply this evidence.
- Production traffic and task-specific execution of every external system are outside this local experiment. No real deployment or production quality claim is implied.

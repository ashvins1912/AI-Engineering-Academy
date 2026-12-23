# Independent review and interview evidence

The [coverage matrix](Subject-Review.md) tests the presence of learning activities. Its 978 numerical mappings reuse 83 models. Some teach a domain equation directly. Others model an operational decision such as review capacity or test cost. The separate confidence slider uses synthetic scores. Neither a complete row nor a successful prediction measures interview readiness.

The [original triage](Claim-Triage.md) and [current scan](Reasoning-Review.md) support editorial review. Independent validation remains pending without external records. Running the tool without records reports zero observations and no estimated change.

## Prepare a review

Run these commands from the repository root. Keep packets and completed records outside the repository.

```sh
node --import tsx scripts/review-evidence.ts --pack hub:gradient-descent > /tmp/packet.json
node --import tsx scripts/review-evidence.ts --check /tmp/reviews.json
```

Give the reviewer the full packet. Give the learner only the relevant before or after prompt. Keep answer keys private until both attempts finish. Copy the required objects from templates into a JSON array. Retain the topic ID and revision. Use anonymous study IDs and opaque evidence references. Keep original evidence in a controlled location. Do not include names, contact details or transcripts in the file.

- An independent subject specialist should check the definition, assumptions, analogy limits, steps, quiz key, distractors and lab equations. Recompute every setting independently. Check that the lab teaches a relevant skill. Record the primary HTTPS source, exact section and rationale in notes, plus a reference to the claim-by-claim assessment in evidence. Use supported, revise or uncertain. A single concern keeps the topic unresolved. Rerun after edits.
- A separate assessor should prepare two equivalent unseen scenarios, each with a different constraint and a failure case. The packet's two settings are warmups. Changing a number alone does not establish transfer. Counterbalance case order across learners. Record case identifiers in beforeCase and afterCase. Use the same time limit without hints before and after study. Retain anonymized answer evidence and failures.
- Score four dimensions in order. Explain the mechanism and assumptions, derive and check the result, justify a trade-off against an alternative, then propose a test that detects failure. Give 0 for missing or wrong, 1 for partial and 2 for correct with justification. Store four integers in each of before and after. Compare independent ratings and resolve disagreements before submitting a single pair per learner and topic.

Set independent to true only after verifying the assessor did not author the evaluated material or assess their own performance. The checker validates record structure, duplicates and content revisions. It cannot authenticate reviewers, inspect referenced evidence or establish source quality. The reported mean is a paired descriptive change across submitted records. Review sampling, difficulty, attrition and scoring agreement separately before making any readiness claim. No universal hiring threshold is assumed.

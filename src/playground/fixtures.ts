// One counterexample for each brief. Keep the test fixed when comparing stacks.
export const fixtures: Record<string, string> = {
  mini: 'Train a tiny causal decoder on a story split. Hold out entire stories and check generated endings against training spans before adding instruction tuning.',
  chat: 'Ask a follow-up that reverses a previous constraint. Score the latest instruction and flag invented sources separately.',
  context:
    'Move the same critical clause from beginning to middle to end. Compare recall at a fixed token budget.',
  live: 'Give two contradictory feed updates one minute apart. Require the latest permitted timestamp and abstain if both expire.',
  polyglot:
    'Keep names, numbers and negation unchanged across a mixed Hindi and English example. Have a bilingual reviewer score intent.',
  code: 'Pin two library versions with different signatures. Run the completion against the version in the project manifest.',
  visual:
    'Swap two axis labels without moving the bars. Require the answer to change and cite the relevant marks.',
  frontier:
    'Freeze the pretraining mix, deduplicate against a private test split, checkpoint runs and compare instruction tuning with preference optimization. Keep rollback weights.',
  docs: 'Create two teams with matching document titles. Remove access after a cached hit and check both snippet and citation.',
  policy:
    'Give two offices different leave limits. Ask without naming an office, then supply the missing office and revision.',
  law: 'Add an amendment that replaces only one clause. Require both the original and superseding references for human review.',
  codeqa:
    'Create two modules with the same function name. Change one signature and require a citation to the correct commit.',
  papers:
    'Include a withdrawn paper with stronger results than its replacement. Preserve withdrawal status and route interpretation to an expert.',
  parts:
    'Compare a hyphenated SKU, its compact form and a nearby but incompatible model. Inspect the first three candidates.',
  wiki: 'Ask the same question in English and Romanized Hindi. Report retrieval results separately before averaging.',
  finance:
    'Put one value in lakhs and another in millions. Require explicit units, year and page before comparing.',
  manual:
    'Include two models differing by one suffix. Require clarification if a fault code belongs to both.',
  graph:
    'Insert two authors with identical names. Reject a path whose intermediate author lacks a matching identifier.',
  support:
    'Combine a billing question and access issue. Check the handoff preserves both without sending private billing details to the wrong role.',
  interview:
    'Remove names and compare evidence spans against a fixed rubric. Leave missing evidence unscored and keep decisions with the human panel.',
  travel:
    'Invalidate a connection after planning. Require revalidation of the full itinerary before suggesting it.',
  research:
    'Give workers conflicting reports citing the same original study. Count independent sources and describe the unresolved disagreement.',
  engineer:
    'Use an isolated test repository. Inject a flaky test and compare repeated runs against the unchanged baseline before attributing the failure.',
  triage:
    'Delete a span linking two services. Require the investigator to state the missing evidence and stop within its tool budget.',
  sql: 'Join orders to two line items and verify that the order total is counted once. Use read-only fixtures.',
  review:
    'Put equivalent warnings on two nearby lines. Require one finding with the exact changed line and a reproducible check.',
  refund:
    'Replay the same approved request after a lost reply. Count ledger effects separately from tool calls and reject changed payloads.',
  procurement:
    'Give one vendor tax-inclusive pricing and another exclusive pricing. Convert both to landed cost before ranking.',
  editor:
    'Let two reviewers change the same quote. Require a source comparison and preserve unresolved edits for approval.',
  tutor:
    'Start a new learner on an advanced exercise without history. Check that an untried prerequisite is suggested before repeated drills.',
  spam: 'Hold legitimate mail false alarms fixed. Include a forwarded legitimate message that quotes spam and inspect recall by campaign.',
  fraud:
    'Replay a burst of transfers inside one minute with an out-of-order event. Check event-time velocity, review volume and the 45 ms deadline.',
  churn:
    'Split customers by observation date. Exclude cancellation signals recorded after prediction time and test on the next cohort.',
  recs: 'Hide all clicks for a new item. Compare content-based fallback with popularity at the same list length.',
  price:
    'Simulate a demand spike with stale stock. Enforce margin and price caps outside the predictor before presenting a proposal.',
  demand:
    'Mark a stockout week explicitly. Compare the next forecast with one trained on zero sales as if demand vanished.',
  eta: 'Close the shortest road midway through a trip. Compare errors before and after rerouting, including late deliveries.',
  maintenance:
    'Change a sensor calibration without introducing a fault. Check the alarm rate against a machine with a real failing bearing.',
  energy:
    'Hold out the hottest week. Use only weather forecasts available at prediction time and measure error during peak hours.',
  auction:
    'Expire a campaign between candidate generation and ranking. Recheck eligibility before returning the winning placement.',
  abuse:
    'Compare literal and quoted slang using blinded reviewers. Inspect false positives by language before changing thresholds.',
  anomaly:
    'Replay a planned deployment and a real outage with similar CPU curves. Compare alert delay and duplicate pages.',
  images:
    'Photograph the same object in low light and add a near-identical color variant. Verify identity among the first five matches.',
  caption:
    'Show an occluded object. Compare a cautious description with an invented detail using a human-reviewed object list.',
  voice:
    'Interrupt a spoken reply and count audio still played after cancellation. Measure first response separately from full completion.',
  meeting:
    'Overlap two speakers during an assignment. Preserve timestamps and flag uncertain owners instead of guessing.',
  subtitle:
    'Switch languages in the middle of a sentence. Compare live caption delay and corrections to finalized text.',
  invoice:
    'Rotate a scan and include tax, subtotal and total. Verify currency and recompute the total before accepting extraction.',
  video:
    'Follow one product across a camera cut. Inspect label identity and motion continuity separately from style.',
  art: 'Render a product at three angles. Check logo geometry against the approved asset and composite exact text separately.',
}

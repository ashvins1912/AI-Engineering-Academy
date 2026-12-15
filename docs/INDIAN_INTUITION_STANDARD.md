# Indian everyday learning companions

These additive cards follow the five-section instructional contract: daily-life analogy and component mapping, stepwise plain English with motivation, Indian product-style use case and practice, failure/fix pairs, and two scenario questions with answers. Technical boundaries state where analogies stop. Named products are illustrative contexts, not assertions of proprietary implementation. Original technical lessons, code and source documents are preserved.

## Complete mapped coverage for the three indexed curricula

504 mechanism-specific cards, explicitly mapped to 678 lesson entries: 106/106 canonical, 542/542 From Scratch, 30/30 Agentic Coding. The 89 remaining source entries were filled in the infrastructure, safety and capstone batches. The full data inspection found no missing or duplicate lesson targets and no structural validation errors; 1,008 scenario questions and 1,008 failure/fix pairs are present. Shared concept cards are not separate full lesson rewrites. Unmapped lessons retain original content and display an explicit pending message. Coverage counts are lesson-entry counts, not unique concepts or verified mastery.

Run `node scripts/validate-indian-intuition.mjs` (also invoked by the existing From Scratch validator). It checks all required fields, two questions, two to three failure/fix pairs, known and unique target IDs, component integration, reports any remaining lesson ID, and fails if any expected lesson lacks a companion. It does not independently certify technical accuracy, one-minute comprehension, or completeness of each lesson's technical scope.

## Authoring acceptance

Review the original lesson's scope, code and versioned references before adding an exact target. Write original short explanations. Include precise formulas, complexity and protocol constraints where relevant; retain all original material. Avoid guessing how an Indian company implements its services. Use hypothetical designs unless supported by primary evidence. Test numerical examples and review technical mapping and limitations. Require a learner pilot before asserting a 60-second comprehension result. Use the remaining-ID report to plan further batches, rather than automatically assigning generic phase analogies.

The UI is an additive companion in the canonical Atlas and modal, From Scratch Study mode, and Agentic Coding Masterclass. Responsive tables wrap long text, buttons support answer reveal and have keyboard focus indicators. Device/browser verification remains a separate gate.

## Verification boundary

Full mapping and schema coverage is not a claim of comprehensive semantic coverage of every underlying lesson, independent technical review, tested learner comprehension within 60 seconds, executed labs, browser accessibility, or coverage of other Academy studios. Examples use hypothetical product-style scenarios. Check exact-head CI before release.

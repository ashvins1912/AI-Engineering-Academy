# Classical ML Virtual Playground — Implementation Specification

This is the implementation-ready contract for deterministic Stage 02 labs. The simulator must compute algorithm operations over small versioned fixtures; it must not display decorative counters as model outputs.

## Shared TypeScript contract

~~~ts
type LabStep = {
  id: string
  title: string
  narration: string
  state: Record<string, number | string | boolean | number[]>
  evidence: string[]
}
type LabResult = {
  steps: LabStep[]
  metrics: Record<string, number | string>
  warnings: string[]
  assertions: { name: string; passed: boolean; expected: string; actual: string }[]
}
type LabDefinition<P> = {
  id: string
  version: string
  fixtureId: string
  defaults: P
  validate(parameters: P): string[]
  run(parameters: P): LabResult
}
~~~

Keep pure deterministic calculation functions independent from React components. The runner validates inputs, calls the algorithm, renders snapshots, and maps each snapshot to narration and source lines.

## Lab 1 — Regression explorer
**Fixture:** points-v1, x=[1,2,3,4], y=[3,5,7,9].  
**Controls:** add/remove/drag points, OLS/Ridge/Lasso, alpha, learning rate, iterations.  
**Calculations:** slope/intercept, residuals, MSE, gradients and per-step parameter trace.  
**Assertions:** OLS slope=2/intercept=1; residuals zero; outlier changes fit; alpha=0 matches unregularized objective within tolerance.  
**Visual:** scatter, fitted line, residual segments and loss curve.

## Lab 2 — Logistic decision explorer
**Fixture:** two-dimensional separable and imbalanced samples.  
**Controls:** weights, bias, query point, threshold, class weighting.  
**Calculations:** logit, stable sigmoid, probability, decision and confusion metrics.  
**Assertions:** sigmoid(0)=0.5; probability lies in (0,1); increasing threshold cannot increase predicted-positive count; confusion counts sum to N.  
**Visual:** decision boundary, probability gauge and threshold slider.

## Lab 3 — Tree split builder
**Fixture:** labels [0,0,1,1] and sortable numeric feature.  
**Controls:** feature, threshold, Gini/entropy, max depth and minimum leaf.  
**Calculations:** candidate thresholds, child counts, weighted impurity, gain and stop rules.  
**Assertions:** perfect split has parent Gini .5, child Gini 0, gain .5; empty-child splits rejected.  
**Visual:** partitioned sample plane and evolving tree nodes.

## Lab 4 — KNN and SVM geometry
**Fixture:** labelled 2-D points and query point.  
**Controls:** K, Euclidean/Manhattan, scaling, SVM C and kernel.  
**Calculations:** pairwise distances, sorted neighbours, vote, margin and support vectors.  
**Assertions:** deterministic tie-break, invalid K rejected, scaling can change neighbour order.  
**Visual:** points, ranked neighbours and margin bands.

## Lab 5 — Clustering workbench
**Fixture:** blobs, concentric circles and noise.  
**Controls:** K, initialization seed, max iterations, DBSCAN epsilon/min_samples.  
**Calculations:** K-means assignment/update and inertia per iteration; DBSCAN core/border/noise expansion.  
**Assertions:** centroid means match expected values; seed reproduces results; noise label is -1; non-spherical K-means failure is visible.  
**Visual:** animated assignment/update and density neighbourhood.

## Lab 6 — PCA projection room
**Fixture:** correlated 2-D points and constant-feature case.  
**Controls:** centering/scaling and component count.  
**Calculations:** mean, covariance, eigenpairs or SVD, explained variance, projection and reconstruction.  
**Assertions:** transformed training mean near zero; eigenvalues descending; explained ratios sum to one within tolerance.  
**Visual:** principal axes and projected samples.

## Lab 7 — Naive Bayes evidence viewer
**Fixture:** tiny document-count matrix and two classes.  
**Controls:** priors, feature counts and smoothing alpha.  
**Calculations:** log prior, feature log-likelihood contributions, log posterior and normalized probabilities.  
**Assertions:** probabilities sum to one; smoothing avoids zero likelihood; negative Multinomial counts rejected.  
**Visual:** evidence waterfall and posterior bars.

## Lab 8 — Ensembles and boosting studio
**Fixture:** noisy 2-D classification data with fixed seed.  
**Controls:** estimator count, depth, learning rate, row/feature sampling and seed.  
**Calculations:** bootstrap indices, member predictions, aggregate vote, residual/gradient contribution per round.  
**Assertions:** seed reproduces samples; output derives from member predictions; validation loss can worsen while training loss improves.  
**Visual:** sequential learners and aggregate output.

## Lab 9 — Metrics and threshold lab
**Fixture:** labelled probabilities with rare positives.  
**Controls:** threshold, positive label and averaging method.  
**Calculations:** TP/FP/FN/TN, precision, recall, F1, specificity, balanced accuracy, ROC/PR points and Brier score.  
**Assertions:** counts sum to N; undefined denominators are explicit; raising threshold cannot increase positive predictions.  
**Visual:** confusion matrix and ROC/PR curves.

## Lab 10 — Leakage and validation detective
**Fixture:** repeated customer groups and temporal events.  
**Controls:** random/stratified/group/time split and preprocessing placement.  
**Calculations:** fold membership, group/time overlap and leaky-vs-fold-fitted scores.  
**Assertions:** group split has no group overlap; time split respects chronology; transforms fit only on fold training rows.  
**Visual:** fold matrix and timeline.

## UX and accessibility
- Sliders show numeric values and support keyboard input.
- Play, Pause, Step, Reset and speed controls are keyboard-operable.
- Plots have text/table alternatives; classes are not encoded by color alone.
- Respect prefers-reduced-motion and offer static step snapshots.
- Keep a "What is simulated?" disclosure visible.
- On mobile, stack code and visualization without horizontal scrolling for core content.
- Persist state by stable topic/lab/fixture version keys.
- Failure injection always has a deterministic restore-default action.

## Acceptance checklist
- [ ] Pure calculation functions have unit tests.
- [ ] Each step snapshot contains real intermediate values and matching narration.
- [ ] One fixture version powers examples, simulator, tests and code walkthrough.
- [ ] Invalid and edge inputs produce actionable errors.
- [ ] Random algorithms use explicit seeds.
- [ ] UI tests cover play/pause/step/reset and parameter changes.
- [ ] Reduced-motion, keyboard and screen-reader paths are tested.
- [ ] Arbitrary learner code never executes in the API process.
- [ ] Simulation and actual Python execution are clearly distinguished.

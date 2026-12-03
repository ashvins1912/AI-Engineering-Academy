# Stage 02 — Individual lesson lab pack: Classical Machine Learning

Run with Python 3.11+. Core reference algorithms are dependency-free; compare with NumPy/scikit-learn when available. Run the full suite with `python -m unittest discover -s examples/stage-02 -p 'test_*.py' -v`.

## linear-regression — Linear regression from scratch

**Implementation task:** Derive MSE gradients, implement one-feature least squares and gradient descent, and compare predictions.
**Worked fixture:** X=[1,2,3], y=[3,5,7].
**Expected result:** slope=2, intercept=1, MSE=0.
**Verification tests:** exact fit, constant feature, collinear matrix, outlier sensitivity and gradient convergence.
**Debugging checklist:** inspect shapes, residuals, conditioning, feature scales and gradient sign; compare a tiny example by hand.
**Interview checks:** When is QR/SVD safer than explicitly inverting XᵀX? What does a residual plot reveal?
**Submission evidence:** derivation, implementation output, tests, residual interpretation and extrapolation limitation.

## logistic-regression — Logistic regression

**Implementation task:** Implement stable sigmoid, binary cross-entropy, probability prediction and threshold decisions.
**Worked fixture:** logits=[−2,0,2], labels=[0,1,1].
**Expected result:** probabilities≈[0.119,0.5,0.881]; threshold 0.5 predicts [0,1,1].
**Verification tests:** extreme logits, invalid labels, imbalanced classes and thresholds 0.2/0.8.
**Debugging checklist:** stabilize exponentials, clip logs, inspect class distribution and separate probability calibration from threshold choice.
**Interview checks:** Why is threshold a policy rather than a learned model parameter? How do you handle rare positives?
**Submission evidence:** derivation, probability trace, threshold sweep and class-wise metrics.

## trees — Decision trees and ensembles

**Implementation task:** Calculate Gini/entropy gain, implement a greedy split, a seeded bagged-stump vote and AdaBoost decision stumps using weighted errors.
**Worked fixture:** parent labels=[0,0,1,1], children=[0,0] and [1,1].
**Expected result:** parent Gini=0.5, weighted child Gini=0, gain=0.5; five votes [1,1,0,1,0] produce class 1.
**Verification tests:** empty child, noisy split, bootstrap reproducibility, AdaBoost weighted-error boundary, tied votes and max-depth limit.
**Debugging checklist:** verify weighted child sizes, guard empty nodes, compare train/validation performance and inspect correlated base learners.
**Interview checks:** How do bagging and boosting differ? Why can impurity importance be biased?
**Submission evidence:** split trace, ensemble vote, deterministic seed and variance/overfit explanation.

## svm-knn — KNN and support vector machines

**Implementation task:** Implement sorted KNN distances and a primal linear SVM with hinge-loss subgradients; compare linear/RBF SVC after training-only scaling.
**Worked fixture:** points=(0,0):A,(0,2):A,(3,3):B; query=(1,1), k=3.
**Expected result:** distances=[√2,√2,√8], prediction=A.
**Verification tests:** ties, invalid k, mismatched dimensions, feature scale disparity, outliers, single-class SVM labels and non-finite inputs.
**Debugging checklist:** standardize using train-only statistics, sort ties deterministically and inspect margin/support vectors.
**Interview checks:** Why does distance concentration affect high-dimensional KNN? What is hinge loss?
**Submission evidence:** distance trace, scaled/unscaled comparison and SVM margin explanation.

## clustering — Clustering

**Implementation task:** Implement one K-means assignment/update iteration and DBSCAN region expansion, including explicit noise labels.
**Worked fixture:** points=[(1,1),(1,2),(8,8),(9,8)], centers=[(1,1),(8,8)].
**Expected result:** assignments=[0,0,1,1], new centers=[(1,1.5),(8.5,8)].
**Verification tests:** empty cluster, DBSCAN noise/border points, invalid eps/min_samples, seed sensitivity, outlier and non-spherical fixture.
**Debugging checklist:** inspect assignment distances, centroid means, feature scaling and stopping criteria.
**Interview checks:** When is DBSCAN preferable? Why is a cluster not a target label?
**Submission evidence:** assignment table, centroid trace, limitation and stability observation.

## pca — Dimensionality reduction

**Implementation task:** Center a 2D dataset, calculate covariance and project onto the first principal component.
**Worked fixture:** points=(2,0),(0,2),(3,1),(1,3).
**Expected result:** mean=(1.5,1.5); first component follows the high-variance anti-diagonal direction.
**Verification tests:** centered mean≈0, constant column, feature scaling and train-only fit.
**Debugging checklist:** center before covariance, inspect eigenvalue ordering and preserve fitted transform parameters.
**Interview checks:** What does explained variance ratio not tell you? Why can PCA hurt class separation?
**Submission evidence:** covariance matrix, eigenvalues, projection and train-only preprocessing test.

## metrics — Model evaluation

**Implementation task:** Implement confusion metrics, ROC-AUC, precision-recall curve, average precision and Brier score.
**Worked fixture:** TP=8, FP=2, FN=4, TN=16.
**Expected result:** precision=0.8, recall≈0.667, F1≈0.727, accuracy=0.8.
**Verification tests:** zero denominators, one-class ROC-AUC input, rare positives, invalid probabilities, calibration and macro/weighted aggregation.
**Debugging checklist:** label positive class, inspect confusion counts, separate ranking/calibration and slice errors by subgroup.
**Interview checks:** When is PR-AUC more informative than ROC-AUC? What is calibration?
**Submission evidence:** hand calculation, metrics report, threshold decision and subgroup-error analysis.


## data-preparation — Data preparation and leakage-safe preprocessing

**Implementation task:** Build a mixed-type preprocessing pipeline. Implement the core calculation and compare it with the relevant maintained SDK. Record the input schema, assumptions and package version.
**Worked fixture:** X=[1,2,3], y=[3,5,7] with one missing category and a validation-only unseen category.
**Expected result:** Training median=2; unseen categories are ignored by the fitted one-hot encoder.
**Verification tests:** normal case; boundary values; empty or missing inputs; invalid shape/type; deterministic seed; and a test proving transforms are fitted on training data only where applicable.
**Debugging checklist:** inspect data types and shapes, validate the feature contract, check numerical stability, confirm the split strategy, and compare intermediate values with the hand calculation.
**Interview checks:** Explain the objective or decision rule, assumptions, failure modes, model-selection trade-offs and production constraints.
**Submission evidence:** derivation, runnable implementation, expected output, unit tests, failure injection, evaluation report and a concise production-readiness note.

## feature-engineering — Feature engineering and representation

**Implementation task:** Engineer and validate a reproducible feature set. Implement the core calculation and compare it with the relevant maintained SDK. Record the input schema, assumptions and package version.
**Worked fixture:** A customer prediction at day 30 with events on days 23–31.
**Expected result:** Only events before the prediction timestamp enter the 7-day feature.
**Verification tests:** normal case; boundary values; empty or missing inputs; invalid shape/type; deterministic seed; and a test proving transforms are fitted on training data only where applicable.
**Debugging checklist:** inspect data types and shapes, validate the feature contract, check numerical stability, confirm the split strategy, and compare intermediate values with the hand calculation.
**Interview checks:** Explain the objective or decision rule, assumptions, failure modes, model-selection trade-offs and production constraints.
**Submission evidence:** derivation, runnable implementation, expected output, unit tests, failure injection, evaluation report and a concise production-readiness note.

## regularized-regression — Regularized and polynomial regression

**Implementation task:** Compare OLS, Ridge and Lasso under controlled noise. Implement the core calculation and compare it with the relevant maintained SDK. Record the input schema, assumptions and package version.
**Worked fixture:** Centered x has variance-sum 5 and covariance-sum 10; alpha=5.
**Expected result:** OLS slope=2; Ridge slope=10/(5+5)=1.
**Verification tests:** normal case; boundary values; empty or missing inputs; invalid shape/type; deterministic seed; and a test proving transforms are fitted on training data only where applicable.
**Debugging checklist:** inspect data types and shapes, validate the feature contract, check numerical stability, confirm the split strategy, and compare intermediate values with the hand calculation.
**Interview checks:** Explain the objective or decision rule, assumptions, failure modes, model-selection trade-offs and production constraints.
**Submission evidence:** derivation, runnable implementation, expected output, unit tests, failure injection, evaluation report and a concise production-readiness note.

## naive-bayes — Naive Bayes classifiers

**Implementation task:** Trace posterior probabilities from feature evidence. Implement the core calculation and compare it with the relevant maintained SDK. Record the input schema, assumptions and package version.
**Worked fixture:** P(spam)=.4, P(offer|spam)=.7, P(link|spam)=.8; P(ham)=.6, P(offer|ham)=.1, P(link|ham)=.2.
**Expected result:** Unnormalized posteriors .224 and .012; normalized spam probability ≈.949.
**Verification tests:** normal case; boundary values; empty or missing inputs; invalid shape/type; deterministic seed; and a test proving transforms are fitted on training data only where applicable.
**Debugging checklist:** inspect data types and shapes, validate the feature contract, check numerical stability, confirm the split strategy, and compare intermediate values with the hand calculation.
**Interview checks:** Explain the objective or decision rule, assumptions, failure modes, model-selection trade-offs and production constraints.
**Submission evidence:** derivation, runnable implementation, expected output, unit tests, failure injection, evaluation report and a concise production-readiness note.

## ensemble-learning — Bagging, random forests and stacking

**Implementation task:** Inspect bootstrap samples and ensemble aggregation. Implement the core calculation and compare it with the relevant maintained SDK. Record the input schema, assumptions and package version.
**Worked fixture:** Five seeded base predictions [1,1,0,1,0].
**Expected result:** Majority vote is class 1 with three of five votes.
**Verification tests:** normal case; boundary values; empty or missing inputs; invalid shape/type; deterministic seed; and a test proving transforms are fitted on training data only where applicable.
**Debugging checklist:** inspect data types and shapes, validate the feature contract, check numerical stability, confirm the split strategy, and compare intermediate values with the hand calculation.
**Interview checks:** Explain the objective or decision rule, assumptions, failure modes, model-selection trade-offs and production constraints.
**Submission evidence:** derivation, runnable implementation, expected output, unit tests, failure injection, evaluation report and a concise production-readiness note.

## boosting — Boosting algorithms

**Implementation task:** Trace sequential weak learners and validation loss. Implement the core calculation and compare it with the relevant maintained SDK. Record the input schema, assumptions and package version.
**Worked fixture:** A binary stump has weighted error 0.2.
**Expected result:** AdaBoost learner weight = 0.5 ln(0.8/0.2) ≈ 0.693.
**Verification tests:** normal case; boundary values; empty or missing inputs; invalid shape/type; deterministic seed; and a test proving transforms are fitted on training data only where applicable.
**Debugging checklist:** inspect data types and shapes, validate the feature contract, check numerical stability, confirm the split strategy, and compare intermediate values with the hand calculation.
**Interview checks:** Explain the objective or decision rule, assumptions, failure modes, model-selection trade-offs and production constraints.
**Submission evidence:** derivation, runnable implementation, expected output, unit tests, failure injection, evaluation report and a concise production-readiness note.

## gmm — Gaussian mixture models and EM

**Implementation task:** Animate soft assignments and EM updates. Implement the core calculation and compare it with the relevant maintained SDK. Record the input schema, assumptions and package version.
**Worked fixture:** Two equal-prior unit-variance Gaussians have means 1 and 3; query x=2.
**Expected result:** Responsibilities are 0.5 and 0.5 by symmetry.
**Verification tests:** normal case; boundary values; empty or missing inputs; invalid shape/type; deterministic seed; and a test proving transforms are fitted on training data only where applicable.
**Debugging checklist:** inspect data types and shapes, validate the feature contract, check numerical stability, confirm the split strategy, and compare intermediate values with the hand calculation.
**Interview checks:** Explain the objective or decision rule, assumptions, failure modes, model-selection trade-offs and production constraints.
**Submission evidence:** derivation, runnable implementation, expected output, unit tests, failure injection, evaluation report and a concise production-readiness note.

## anomaly-detection — Anomaly and novelty detection

**Implementation task:** Rank anomalies and tune a review threshold. Implement the core calculation and compare it with the relevant maintained SDK. Record the input schema, assumptions and package version.
**Worked fixture:** Values [10,11,10,12,11,25].
**Expected result:** The value 25 ranks as an outlier; median/MAD is less shifted by it than mean/std.
**Verification tests:** normal case; boundary values; empty or missing inputs; invalid shape/type; deterministic seed; and a test proving transforms are fitted on training data only where applicable.
**Debugging checklist:** inspect data types and shapes, validate the feature contract, check numerical stability, confirm the split strategy, and compare intermediate values with the hand calculation.
**Interview checks:** Explain the objective or decision rule, assumptions, failure modes, model-selection trade-offs and production constraints.
**Submission evidence:** derivation, runnable implementation, expected output, unit tests, failure injection, evaluation report and a concise production-readiness note.

## feature-selection — Feature selection and model interpretation

**Implementation task:** Compare selected features and held-out permutation importance. Implement the core calculation and compare it with the relevant maintained SDK. Record the input schema, assumptions and package version.
**Worked fixture:** A feature improves training AUC but not held-out AUC.
**Expected result:** Its held-out permutation importance is near zero or negative.
**Verification tests:** normal case; boundary values; empty or missing inputs; invalid shape/type; deterministic seed; and a test proving transforms are fitted on training data only where applicable.
**Debugging checklist:** inspect data types and shapes, validate the feature contract, check numerical stability, confirm the split strategy, and compare intermediate values with the hand calculation.
**Interview checks:** Explain the objective or decision rule, assumptions, failure modes, model-selection trade-offs and production constraints.
**Submission evidence:** derivation, runnable implementation, expected output, unit tests, failure injection, evaluation report and a concise production-readiness note.

## validation — Validation strategy and data leakage

**Implementation task:** Visualize fold boundaries and detect leakage. Implement the core calculation and compare it with the relevant maintained SDK. Record the input schema, assumptions and package version.
**Worked fixture:** A customer has five records; random row split distributes records across train and validation.
**Expected result:** GroupKFold keeps the customer wholly within one partition.
**Verification tests:** normal case; boundary values; empty or missing inputs; invalid shape/type; deterministic seed; and a test proving transforms are fitted on training data only where applicable.
**Debugging checklist:** inspect data types and shapes, validate the feature contract, check numerical stability, confirm the split strategy, and compare intermediate values with the hand calculation.
**Interview checks:** Explain the objective or decision rule, assumptions, failure modes, model-selection trade-offs and production constraints.
**Submission evidence:** derivation, runnable implementation, expected output, unit tests, failure injection, evaluation report and a concise production-readiness note.

## hyperparameter-tuning — Hyperparameter optimization and calibration

**Implementation task:** Compare search strategies on a reproducible objective. Implement the core calculation and compare it with the relevant maintained SDK. Record the input schema, assumptions and package version.
**Worked fixture:** A 6×5 parameter grid and a 12-trial randomized search.
**Expected result:** Grid evaluates 30 configurations; randomized search evaluates 12.
**Verification tests:** normal case; boundary values; empty or missing inputs; invalid shape/type; deterministic seed; and a test proving transforms are fitted on training data only where applicable.
**Debugging checklist:** inspect data types and shapes, validate the feature contract, check numerical stability, confirm the split strategy, and compare intermediate values with the hand calculation.
**Interview checks:** Explain the objective or decision rule, assumptions, failure modes, model-selection trade-offs and production constraints.
**Submission evidence:** derivation, runnable implementation, expected output, unit tests, failure injection, evaluation report and a concise production-readiness note.

## ml-engineering — Classical ML engineering and deployment

**Implementation task:** Package and serve a validated model pipeline. Implement the core calculation and compare it with the relevant maintained SDK. Record the input schema, assumptions and package version.
**Worked fixture:** A saved preprocessing-plus-classifier pipeline receives age=-5.
**Expected result:** Schema validation rejects the request before model prediction.
**Verification tests:** normal case; boundary values; empty or missing inputs; invalid shape/type; deterministic seed; and a test proving transforms are fitted on training data only where applicable.
**Debugging checklist:** inspect data types and shapes, validate the feature contract, check numerical stability, confirm the split strategy, and compare intermediate values with the hand calculation.
**Interview checks:** Explain the objective or decision rule, assumptions, failure modes, model-selection trade-offs and production constraints.
**Submission evidence:** derivation, runnable implementation, expected output, unit tests, failure injection, evaluation report and a concise production-readiness note.

## model-interpretability — Model interpretation and error analysis

**Implementation task:** Explain predictions without claiming causality. Implement the core calculation and compare it with the relevant maintained SDK. Record the input schema, assumptions and package version.
**Worked fixture:** Feature A shuffle lowers held-out AUC by 0.08; feature B by 0.01.
**Expected result:** A has greater permutation importance on this evaluation population.
**Verification tests:** normal case; boundary values; empty or missing inputs; invalid shape/type; deterministic seed; and a test proving transforms are fitted on training data only where applicable.
**Debugging checklist:** inspect data types and shapes, validate the feature contract, check numerical stability, confirm the split strategy, and compare intermediate values with the hand calculation.
**Interview checks:** Explain the objective or decision rule, assumptions, failure modes, model-selection trade-offs and production constraints.
**Submission evidence:** derivation, runnable implementation, expected output, unit tests, failure injection, evaluation report and a concise production-readiness note.

## Stage completion evidence

- [ ] Every algorithm has a runnable implementation and numerical fixture.
- [ ] Negative tests catch invalid input and known failure modes.
- [ ] Preprocessing is fitted inside each training fold only.
- [ ] Three model families are compared on identical deterministic folds.
- [ ] Model report documents metrics, limitations, calibration and rollback criteria.

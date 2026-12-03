# Classical Machine Learning — Complete Learning & Builder Playbook

> A practical companion for understanding the mathematics, selecting an algorithm, implementing it, configuring a maintained SDK, debugging it, and deploying it responsibly. The existing seven Stage 02 lessons remain the entry points; this guide deepens them and expands the missing classical-ML families.

## 1. The end-to-end mental model

Classical ML estimates a function from examples and tests whether it generalizes to unseen data. It is not simply calling fit().

~~~mermaid
flowchart TD
 A[Business question] --> B[Target, prediction time and success metric]
 B --> C[Collect and inspect data]
 C --> D[Split data before fitting transforms]
 D --> E[Preprocessing pipeline]
 E --> F[Baseline model]
 F --> G[Cross-validation and tuning]
 G --> H[Holdout evaluation]
 H --> I{Quality, fairness, latency and cost gates?}
 I -- No --> J[Error analysis and revision]
 J --> E
 I -- Yes --> K[Persist pipeline and metadata]
 K --> L[Batch or online inference]
 L --> M[Monitor drift, quality and latency]
 M --> N[Retrain, rollback or retire]
~~~

### Core objects
- **Example:** one observation or row.
- **Feature matrix X:** shape (n_samples, n_features); rows are examples.
- **Target y:** numeric outcome or class label; absent for unsupervised learning.
- **Estimator:** learns a model; common methods are fit, predict and predict_proba.
- **Transformer:** learns preprocessing state using fit, then applies transform.
- **Pipeline:** composes preprocessing and estimator so every CV fold fits transformations only on its training partition.
- **Hyperparameter:** selected before fitting, such as tree depth. **Parameter:** learned from data, such as a coefficient.

### The critical rule: split before learning
Imputation, scaling, feature selection, PCA, target encoding and resampling can leak information if fitted before splitting. Put learned transformations inside a Pipeline and cross-validate the entire pipeline. Use time-ordered splits for temporal prediction, group splits for repeated entities, and stratification for class balance where appropriate.

## 2. Select the right family

| Problem | First baseline | Next candidates | Watch out for |
|---|---|---|---|
| Numeric prediction | Mean/median, Linear | Ridge, Random Forest, Gradient Boosting | MAE, RMSE and R² answer different questions |
| Binary classification | Majority class, Logistic | Forests, boosting, SVM | Threshold and calibration matter |
| Multiclass | Most-frequent, Logistic | Trees, boosting, SVM | Macro vs weighted metrics |
| Sparse text | Naive Bayes, Logistic | Linear SVM | Fit vectorizer inside CV |
| Similarity | KNN | Approximate neighbours | Scaling and dimensionality |
| Segmentation | K-means | GMM, hierarchical, DBSCAN | No single score proves useful segments |
| Compression | PCA | SVD, LDA | Fit transforms on training folds |
| Rare-event discovery | Robust statistics | Isolation Forest, LOF, One-Class SVM | Alert burden and review capacity |

## 3. Concepts, theory, builder decisions and failure modes

### 3.1 Foundations and problem framing
**Theory.** Learning estimates fθ(x) by minimizing empirical loss, often plus a complexity penalty. Generalization is performance on data not used for model decisions. Bias comes from restrictive assumptions; variance from sensitivity to the sample; irreducible noise cannot be eliminated by a more complex model.

**Build.** Write a problem contract: prediction consumer, prediction time, available-at-prediction features, target definition, unit of analysis, positive class, false-positive/false-negative costs, latency, privacy and fallback. Establish a dumb baseline first.

**Failure lab.** Predicting churn with a cancellation timestamp or a post-cancellation event is leakage, not intelligence.

### 3.2 Data preparation and feature engineering
**Theory.** Imputation handles missingness; encoding maps categories; scaling changes feature units; feature construction injects domain structure. Learned transformations belong inside the training pipeline.

**Build.** Inspect missingness by cohort. Use SimpleImputer, OneHotEncoder(handle_unknown="ignore"), StandardScaler for scale-sensitive estimators, and ColumnTransformer for mixed columns. Tree models usually do not need scaling.

**Failure lab.** Fit a scaler on all rows before splitting. Compare with fold-fitted pipeline results and explain the optimistic estimate.

### 3.3 Linear regression — existing lesson: linear-regression
**Theory.** Predict a continuous value with y_hat = Xw + b. OLS minimizes mean squared residuals. For one feature, slope = Cov(x,y)/Var(x), and intercept = mean(y) − slope × mean(x). A coefficient is not automatically causal.

**Build.** Start with a mean baseline and residual plot. Check linearity, heteroscedasticity, influential points, multicollinearity and extrapolation. Use LinearRegression as baseline; use numerically stable QR/SVD solvers rather than explicitly inverting XᵀX.

**Worked trace.** x=[1,2,3], y=[3,5,7] gives slope 2, intercept 1 and zero residuals. Change the final target to 8 while keeping the line: residuals are [0,0,-1] and MSE is 1/3.

### 3.4 Regularization and polynomial regression
**Theory.** Ridge adds alpha times the squared coefficient norm; Lasso adds alpha times the absolute coefficient norm and can zero coefficients; Elastic Net combines them. Polynomial features increase flexibility and variance; regularization controls complexity.

**Build.** Scale numeric features inside a Pipeline before Ridge/Lasso/ElasticNet. Tune alpha using CV, never the final holdout. Compare train and validation errors as degree changes.

**Failure lab.** Increase polynomial degree without regularization and observe training error improve while validation performance worsens.

### 3.5 Logistic regression — existing lesson: logistic-regression
**Theory.** Logistic regression models P(y=1|x)=sigmoid(wᵀx+b). Binary cross-entropy penalizes confident wrong predictions. A threshold converts scores to actions; it is a policy decision, not an immutable model property.

**Build.** Evaluate ranking and probability quality separately. Tune threshold against real costs or capacity. For imbalance inspect PR-AUC, recall at fixed precision, class weights and calibration. Distinguish multinomial and one-vs-rest multiclass strategies.

**Worked trace.** Logits [-2,0,2] map to probabilities about [0.119,0.5,0.881]. Threshold 0.5 predicts [0,1,1]; threshold 0.8 predicts [0,0,1].

### 3.6 Naive Bayes
**Theory.** Bayes' rule gives P(y|x) proportional to P(y)P(x|y). Conditional independence is the simplifying assumption. Gaussian NB models continuous features; Multinomial NB suits non-negative counts; Bernoulli NB suits binary indicators.

**Build.** Match the variant to feature semantics, tune smoothing alpha, inspect class priors and calibration. Compare text baselines with TF-IDF + Logistic or Linear SVM.

**Failure lab.** Pass negative standardized values to Multinomial NB and reject the invalid domain rather than silently shifting values.

### 3.7 K-nearest neighbours
**Theory.** KNN predicts from nearby training examples. Small k has high variance; large k smooths local structure. Distance-weighted voting gives closer points greater influence. In high dimensions, distances concentrate.

**Build.** Scale features, choose a meaningful metric, tune k inside CV, and benchmark memory and prediction latency. For large datasets consider approximate neighbour indexes.

**Failure lab.** Add one feature measured in thousands and another in decimals. Compare neighbour rankings before and after train-only scaling.

### 3.8 Decision trees — existing lesson: trees
**Theory.** Trees recursively partition feature space. Gini = 1 − sum(p_k²); entropy = −sum(p_k log₂ p_k). Split gain is parent impurity minus weighted child impurity. Depth and leaf-size limits control complexity.

**Build.** Tune max_depth, min_samples_leaf, min_samples_split and class weights using validation. Check stability. Prefer held-out permutation importance over causal interpretations of impurity importance.

**Worked trace.** Parent labels [0,0,1,1] have Gini 0.5. A perfect split into [0,0] and [1,1] has child Gini 0 and gain 0.5.

### 3.9 Bagging, Random Forests and Extra Trees
**Theory.** Bagging trains models on bootstrap samples and aggregates predictions, reducing variance when errors are imperfectly correlated. Random Forests also sample candidate features. Extra Trees randomize thresholds further. Voting combines families; stacking trains a meta-model on out-of-fold predictions.

**Build.** Use explicit seeds. Compare out-of-bag estimates where available with CV. Generate stacking meta-features out-of-fold. Check model size, latency and feature-importance bias.

### 3.10 Boosting: AdaBoost, Gradient Boosting, XGBoost, LightGBM, CatBoost
**Theory.** Boosting adds weak learners sequentially. AdaBoost reweights difficult examples; gradient boosting fits learners to negative gradients of a loss. Learning rate, rounds, tree depth/leaves, subsampling and regularization trade fit against overfitting.

**Build.** Start with a simple baseline. Use validation-based early stopping, not the final test set. XGBoost, LightGBM and CatBoost have different APIs, defaults and categorical semantics; do not treat them as interchangeable.

**Failure lab.** Increase boosting rounds while tracking validation loss. Identify the best checkpoint even when training loss keeps improving.

### 3.11 Support Vector Machines
**Theory.** A linear SVM seeks a large-margin hyperplane. Hinge loss is max(0, 1 − y(wᵀx+b)). Support vectors determine the margin. RBF kernel similarity is exp(−gamma ||x−x'||²). C controls the margin/violation trade-off; gamma controls locality.

**Build.** Scale features inside a Pipeline. Tune C and kernel parameters with CV. Kernel SVM can be costly as sample count grows; compare linear SVM for sparse high-dimensional data.

### 3.12 Clustering: K-means, hierarchical and DBSCAN
**Theory.** K-means alternates nearest-centroid assignment and centroid recomputation, minimizing within-cluster squared distance. It needs K and favours roughly spherical groups. Hierarchical clustering builds a merge tree. DBSCAN identifies dense regions and can label noise as -1.

**Build.** Use K-means++ and multiple initializations; assess stability and domain utility as well as silhouette. DBSCAN epsilon is scale-dependent. Choose hierarchical methods when hierarchy matters.

**Worked trace.** Points (1,1),(1,2),(8,8),(9,8) with centers (1,1),(8,8) assign [0,0,1,1]. New centers are (1,1.5) and (8.5,8).

### 3.13 Gaussian Mixture Models and EM
**Theory.** GMM represents data as weighted Gaussian components. EM alternates expectation (soft responsibilities) and maximization (weights, means, covariance) until convergence. Unlike K-means, assignments are probabilistic and covariance shapes can differ.

**Build.** Use multiple initializations, covariance regularization and convergence checks. Compare BIC/AIC cautiously; components must make domain sense.

### 3.14 Dimensionality reduction: PCA, SVD, LDA, t-SNE and UMAP
**Theory.** PCA finds orthogonal directions of maximum variance after centering; SVD provides a numerically robust route. LDA is supervised and seeks class separation. t-SNE and UMAP are nonlinear embedding tools; 2-D distances and cluster sizes must not be over-interpreted.

**Build.** Fit transforms inside training folds. Decide whether scaling is justified by units. Report PCA explained variance. Use t-SNE/UMAP for exploration, not proof of separability.

### 3.15 Anomaly detection
**Theory.** Isolation Forest isolates unusual samples with randomized partitions. LOF compares local density. One-Class SVM learns a boundary around nominal data. Robust z-scores are useful baselines. Anomaly scores are not automatically probabilities.

**Build.** Define alert budget and missed-event cost. Validate with time-aware or curated labels; monitor alert rate and reviewer feedback.

### 3.16 Feature selection and importance
**Theory.** Filter methods score features independently; wrapper methods evaluate subsets; embedded methods select during fitting (L1, tree splits). Permutation importance measures score degradation after shuffling a feature on held-out data. Correlated features can mask one another.

**Build.** Select inside CV. Keep a justified all-feature baseline. Report stability and do not interpret predictive importance as causality.

### 3.17 Validation strategy and leakage
**Theory.** Train data estimates parameters; validation supports choices; test estimates final generalization once. K-fold rotates validation partitions. Stratified CV preserves class ratios; GroupKFold separates entities; TimeSeriesSplit preserves order. Nested CV estimates a tuning procedure.

**Build.** Choose splits from deployment reality. Deduplicate related records before splitting. Respect group and temporal boundaries.

### 3.18 Metrics, calibration and decision analysis — existing lesson: metrics
**Theory.** Precision=TP/(TP+FP), recall=TP/(TP+FN), F1 is their harmonic mean. ROC-AUC measures ranking across thresholds; PR-AUC often better exposes rare-positive performance. MAE, RMSE and R² answer different regression questions. Brier score and reliability diagrams assess probability quality.

**Build.** Define positive class, averaging method, baseline and costs. Report confusion counts and threshold; slice errors across meaningful cohorts. Accuracy alone is inadequate for imbalance.

**Worked trace.** TP=8, FP=2, FN=4, TN=16 gives precision 0.8, recall about 0.667, F1 about 0.727, accuracy 0.8.

### 3.19 Hyperparameter optimization
**Theory.** Grid search enumerates; randomized search samples; Bayesian optimization uses prior trials to choose promising configurations. Tuning can overfit a small validation set.

**Build.** Start with meaningful ranges and a compute budget. Use randomized search for broad spaces, nested CV when procedure estimates matter, and early stopping where supported. Log parameters, seeds and versions.

### 3.20 End-to-end ML engineering
**Theory.** The deployed artifact is the fitted preprocessing-plus-estimator pipeline, not only the classifier. Reproducibility requires data lineage, code version, schema, feature definitions, metrics, threshold, environment and approval metadata.

**Build.** Serialize trusted artifacts, validate schema, expose predict/health endpoints, monitor latency/errors/drift, and retain a rollback version. Pickle/joblib artifacts are executable trusted objects; never load untrusted files. Do not train inside request handlers.

## 4. Scikit-learn builder recipe

### Environment
Use a virtual environment and pin versions in a lock file.

~~~bash
python -m venv .venv
# macOS/Linux
source .venv/bin/activate
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
python -m pip install --upgrade pip
python -m pip install scikit-learn pandas numpy joblib
python -m pip freeze > requirements-lock.txt
~~~

### Mixed-type classification pipeline

~~~python
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

numeric = ["age", "monthly_spend"]
categorical = ["region", "plan"]
preprocess = ColumnTransformer([
    ("numeric", Pipeline([
        ("impute", SimpleImputer(strategy="median")),
        ("scale", StandardScaler()),
    ]), numeric),
    ("categorical", Pipeline([
        ("impute", SimpleImputer(strategy="most_frequent")),
        ("encode", OneHotEncoder(handle_unknown="ignore")),
    ]), categorical),
])
model = Pipeline([
    ("preprocess", preprocess),
    ("classifier", LogisticRegression(max_iter=1000, class_weight="balanced")),
])
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
scores = cross_validate(
    model, X_train, y_train, cv=cv,
    scoring={"roc_auc": "roc_auc", "precision": "precision",
             "recall": "recall", "f1": "f1"},
    return_train_score=True,
)
model.fit(X_train, y_train)
probabilities = model.predict_proba(X_test)[:, 1]
~~~

**Important:** create train/test partitions with a split appropriate to deployment. Keep test data untouched until choices are complete. Select thresholds on validation or out-of-fold predictions, never the test set.

### Persist and serve
~~~python
import joblib
joblib.dump(model, "model.joblib")
# Only load a trusted, versioned artifact:
loaded = joblib.load("model.joblib")
predictions = loaded.predict(X_test)
~~~

Record model version, schema, training-data reference, git commit, Python/package versions, metrics, threshold and approval. Validate schema before inference.

### Minimal FastAPI inference contract
~~~python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
import joblib

app = FastAPI(title="Classical ML inference", version="1.0.0")
pipeline = joblib.load("model.joblib")

class PredictionInput(BaseModel):
    age: float = Field(ge=0, le=120)
    monthly_spend: float = Field(ge=0)
    region: str
    plan: str

@app.get("/health")
def health():
    return {"status": "ok", "model_version": "1.0.0"}

@app.post("/predict")
def predict(payload: PredictionInput):
    try:
        probability = float(pipeline.predict_proba([payload.model_dump()])[0, 1])
        return {"probability": probability, "model_version": "1.0.0"}
    except (ValueError, TypeError) as exc:
        raise HTTPException(status_code=422, detail="Invalid prediction input") from exc
~~~

Production: load once at startup, validate schema, authenticate, rate-limit, avoid logging sensitive raw payloads, and fail readiness if model loading fails. Retraining does not belong in the request handler.

## 5. From-scratch numerical references

These are teaching references, not production replacements.

### Stable sigmoid and binary cross-entropy
~~~python
import math

def sigmoid(z: float) -> float:
    if z >= 0:
        return 1.0 / (1.0 + math.exp(-z))
    ez = math.exp(z)
    return ez / (1.0 + ez)

def binary_cross_entropy(y: int, p: float, eps: float = 1e-12) -> float:
    p = min(max(p, eps), 1.0 - eps)
    return -(y * math.log(p) + (1 - y) * math.log(1 - p))
~~~

### One-dimensional least squares
~~~python
def fit_line(x, y):
    if len(x) != len(y) or len(x) < 2:
        raise ValueError("x and y must have equal length >= 2")
    mx, my = sum(x) / len(x), sum(y) / len(y)
    variance = sum((v - mx) ** 2 for v in x)
    if variance == 0:
        raise ValueError("feature has zero variance")
    slope = sum((a - mx) * (b - my) for a, b in zip(x, y)) / variance
    return slope, my - slope * mx

w, b = fit_line([1, 2, 3], [3, 5, 7])
assert abs(w - 2.0) < 1e-10 and abs(b - 1.0) < 1e-10
~~~

### One K-means assignment/update step
~~~python
def kmeans_step(points, centers):
    if not points or not centers:
        raise ValueError("points and centers must be non-empty")
    dims = len(points[0])
    if any(len(p) != dims for p in points + centers):
        raise ValueError("inconsistent dimensions")
    buckets, labels = [[] for _ in centers], []
    for point in points:
        distances = [sum((a-b)**2 for a, b in zip(point, c)) for c in centers]
        label = min(range(len(distances)), key=distances.__getitem__)
        labels.append(label)
        buckets[label].append(point)
    updated = []
    for old, bucket in zip(centers, buckets):
        updated.append(old[:] if not bucket else [
            sum(row[j] for row in bucket) / len(bucket) for j in range(dims)
        ])
    return labels, updated

labels, centers = kmeans_step(
    [(1, 1), (1, 2), (8, 8), (9, 8)], [(1, 1), (8, 8)]
)
assert labels == [0, 0, 1, 1]
assert centers == [(1.0, 1.5), (8.5, 8.0)]
~~~

## 6. Algorithm-specific virtual simulator contract

A simulator must calculate real intermediate values. A generic quality score controlled by a slider is not an algorithm simulator.

| Lab | Learner controls | Live computed state | Visual |
|---|---|---|---|
| Regression | add/move points, alpha, learning rate, steps | coefficients, residuals, MSE/MAE, gradient trace | scatter, fitted line, residuals, loss curve |
| Logistic | weights/bias, sample, threshold | logit, sigmoid, class, confusion counts | boundary, probability and threshold |
| Trees | feature, split threshold, depth | Gini, entropy, information gain | partitions and tree nodes |
| KNN/SVM | query, K, metric, C, kernel | distances/vote, margin/support vectors | point map, neighbours and margin |
| Clustering | K, epsilon, min_samples, seed | assignments, centroids, inertia, noise | assignment/update animation |
| PCA | scaling, component count | mean, covariance, eigenpairs, projection | principal axes and projection |
| GMM | component count, covariance | responsibilities, means, weights, log likelihood | Gaussian contours |
| Naive Bayes | priors, counts, smoothing | log prior, likelihood, posterior | evidence waterfall |
| Ensembles | rounds, depth, learning rate, seed | member predictions, vote/gradient updates | sequential learners |
| Metrics | threshold, positive class | TP/FP/FN/TN and curves | confusion matrix, ROC/PR |
| Anomaly | contamination, neighbours, threshold | score, rank and alert count | flagged samples |
| Validation | split and preprocessing placement | fold membership, overlap and scores | fold matrix/timeline |

Every simulator needs deterministic reset, one-step execution, play/pause, speed, parameter controls, exact narration, named failure injection, baseline comparison, code-line mapping and assertion-based verification.

### DFD — safe learner execution boundary
~~~mermaid
flowchart LR
 U[Learner] --> UI[Learning Studio]
 UI --> F[Versioned fixture and parameters]
 F --> S[Deterministic simulator]
 S --> V[Plots, steps and metrics]
 UI --> C[Code walkthrough]
 UI --> R[Run request]
 R --> G[Validation gateway]
 G --> Z[Isolated sandbox]
 Z --> O[Output and tests]
 O --> UI
 UI --> P[Progress service]
 P --> DB[(Learner progress)]
 Z -. no access .-> DB
~~~

**Execution truthfulness:** local deterministic fixture = simulation; isolated Python runtime = code execution; hosted provider = external service. Never claim Python ran when only an animation played. Never execute arbitrary learner code inside the FastAPI application process. Do not expose provider secrets in the browser.

## 7. Assessment rubric

Mastery requires explaining assumptions, deriving the objective, calculating a small example, predicting parameter effects, implementing and testing a minimal version, reproducing it with an SDK, avoiding leakage, interpreting metrics against costs, and describing deployment/monitoring/rollback.

Suggested evidence: derivation 20%, implementation/tests 25%, simulator prediction 15%, evaluation 20%, production/debugging 20%. Do not grade only quiz accuracy.

## 8. Curated primary resources

Use official maintained docs for API signatures and verify versions before publishing runnable examples.

### Core foundations and APIs
- [scikit-learn User Guide](https://scikit-learn.org/stable/user_guide.html) — estimators, preprocessing, pipelines, model selection and inspection.
- [scikit-learn API reference](https://scikit-learn.org/stable/modules/classes.html)
- [scikit-learn common pitfalls](https://scikit-learn.org/stable/common_pitfalls.html) — leakage and preprocessing.
- [scikit-learn model evaluation](https://scikit-learn.org/stable/modules/model_evaluation.html)
- [NumPy](https://numpy.org/doc/stable/), [SciPy](https://docs.scipy.org/doc/scipy/), [Pandas](https://pandas.pydata.org/docs/user_guide/)

### Visual and conceptual learning
- [StatQuest](https://statquest.org/) — approachable derivations of regression, trees, boosting and PCA.
- [Google Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course)
- [An Introduction to Statistical Learning](https://www.statlearning.com/) — accessible textbook and labs.
- [Elements of Statistical Learning](https://hastie.su.domains/ElemStatLearn/) — advanced foundations.
- [Seeing Theory](https://seeing-theory.brown.edu/) — probability/statistics visualizations.
- [Distill](https://distill.pub/) — interactive explanatory articles.

### Algorithm-specific references
- [Linear models](https://scikit-learn.org/stable/modules/linear_model.html) · [Naive Bayes](https://scikit-learn.org/stable/modules/naive_bayes.html) · [Nearest neighbours](https://scikit-learn.org/stable/modules/neighbors.html)
- [Decision trees](https://scikit-learn.org/stable/modules/tree.html) · [Ensembles](https://scikit-learn.org/stable/modules/ensemble.html) · [SVM](https://scikit-learn.org/stable/modules/svm.html)
- [Clustering](https://scikit-learn.org/stable/modules/clustering.html) · [Gaussian mixtures](https://scikit-learn.org/stable/modules/mixture.html) · [PCA/decomposition](https://scikit-learn.org/stable/modules/decomposition.html)
- [Outlier detection](https://scikit-learn.org/stable/modules/outlier_detection.html) · [Feature selection](https://scikit-learn.org/stable/modules/feature_selection.html) · [Cross-validation](https://scikit-learn.org/stable/modules/cross_validation.html) · [Permutation importance](https://scikit-learn.org/stable/modules/permutation_importance.html)

### Complementary libraries
- [XGBoost](https://xgboost.readthedocs.io/) · [LightGBM](https://lightgbm.readthedocs.io/) · [CatBoost](https://catboost.ai/docs/)
- [imbalanced-learn](https://imbalanced-learn.org/stable/) — resampling inside CV-safe pipelines.
- [SHAP](https://shap.readthedocs.io/) — explanations are not causal effects.
- [MLflow](https://mlflow.org/docs/latest/) — experiment tracking and model lifecycle.

## 9. Resource and API maintenance policy
- Pin Python/package versions; each example states tested versions.
- SDK examples include imports, schema, complete code, expected output, tests and failure notes.
- Reuse one canonical fixture for theory, simulator, tests and code walkthrough.
- Link official docs near APIs and record a verification date during release review.
- Core lessons require no paid API key.
- Re-check URLs and deprecated APIs periodically; explain concepts in original words rather than copying textbooks.

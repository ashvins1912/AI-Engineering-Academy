import { useMemo, useState } from 'react'

type Point = { x: number; y: number }
const points: Point[] = [{ x: 1, y: 3 }, { x: 2, y: 5 }, { x: 3, y: 7 }, { x: 4, y: 9 }]
const samples = [
  { x: 1, y: 1, label: 0 }, { x: 1, y: 2, label: 0 },
  { x: 2, y: 1, label: 0 }, { x: 7, y: 7, label: 1 },
  { x: 8, y: 7, label: 1 }, { x: 8, y: 9, label: 1 }
]
const probabilities = [
  { p: 0.92, y: 1 }, { p: 0.78, y: 1 }, { p: 0.63, y: 0 },
  { p: 0.48, y: 1 }, { p: 0.31, y: 0 }, { p: 0.12, y: 0 }
]
const panel: React.CSSProperties = { border: '1px solid var(--border, #334155)', borderRadius: 14, padding: 16, background: 'var(--surface, rgba(15,23,42,.35))' }
const metric: React.CSSProperties = { fontSize: 22, fontWeight: 750, fontVariantNumeric: 'tabular-nums' }
const muted: React.CSSProperties = { color: 'var(--muted, #94a3b8)', fontSize: 12 }
const field: React.CSSProperties = { display: 'grid', gap: 6, minWidth: 150, flex: '1 1 150px' }

function mean(values: number[]) { return values.reduce((a, b) => a + b, 0) / values.length }
function gini(labels: number[]) {
  if (!labels.length) return 0
  const p = labels.filter(x => x === 1).length / labels.length
  return 1 - p * p - (1 - p) * (1 - p)
}

export default function ClassicalMLPlayground({ topicId }: { topicId: string }) {
  const [alpha, setAlpha] = useState(0.5)
  const [threshold, setThreshold] = useState(0.5)
  const [k, setK] = useState(3)
  const [split, setSplit] = useState(4.5)
  const [centers, setCenters] = useState<[Point, Point]>([{ x: 1, y: 1 }, { x: 8, y: 8 }])
  const [showMath, setShowMath] = useState(false)
  const [gmmX, setGmmX] = useState(2)
  const [boostingError, setBoostingError] = useState(0.2)

  const regression = useMemo(() => {
    const mx = mean(points.map(p => p.x)), my = mean(points.map(p => p.y))
    const slope = points.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) /
      points.reduce((s, p) => s + (p.x - mx) ** 2, 0)
    const intercept = my - slope * mx
    const mse = mean(points.map(p => (p.y - (slope * p.x + intercept)) ** 2))
    const ridgeSlope = slope * 5 / (5 + alpha)
    const ridgeIntercept = my - ridgeSlope * mx
    const ridgeMse = mean(points.map(p => (p.y - (ridgeSlope * p.x + ridgeIntercept)) ** 2))
    return { slope, intercept, mse, ridgeSlope, ridgeIntercept, ridgeMse }
  }, [alpha])

  const logistic = useMemo(() => {
    const sigmoid = 1 / (1 + Math.exp(-((1.1 * 2) + (-0.9 * 2) - 2.5)))
    return { logit: 1.1 * 2 - 0.9 * 2 - 2.5, probability: sigmoid, decision: sigmoid >= threshold ? 1 : 0 }
  }, [threshold])

  const confusion = useMemo(() => probabilities.reduce((acc, row) => {
    const predicted = row.p >= threshold ? 1 : 0
    if (predicted === 1 && row.y === 1) acc.tp++
    else if (predicted === 1) acc.fp++
    else if (row.y === 1) acc.fn++
    else acc.tn++
    return acc
  }, { tp: 0, fp: 0, fn: 0, tn: 0 }), [threshold])

  const clustering = useMemo(() => {
    const buckets: Point[][] = [[], []]
    const assignments = samples.map(point => {
      const d0 = (point.x - centers[0].x) ** 2 + (point.y - centers[0].y) ** 2
      const d1 = (point.x - centers[1].x) ** 2 + (point.y - centers[1].y) ** 2
      const group = d0 <= d1 ? 0 : 1
      buckets[group].push(point)
      return group
    })
    const next = buckets.map((bucket, i) => bucket.length
      ? { x: mean(bucket.map(p => p.x)), y: mean(bucket.map(p => p.y)) }
      : centers[i]) as [Point, Point]
    const inertia = samples.reduce((sum, point, i) => {
      const c = centers[assignments[i]]
      return sum + (point.x - c.x) ** 2 + (point.y - c.y) ** 2
    }, 0)
    return { assignments, next, inertia, sizes: buckets.map(b => b.length) }
  }, [centers])

  const tree = useMemo(() => {
    const left = samples.filter(p => p.x <= split).map(p => p.label)
    const right = samples.filter(p => p.x > split).map(p => p.label)
    const parent = gini(samples.map(p => p.label))
    const weighted = (left.length * gini(left) + right.length * gini(right)) / samples.length
    return { left: left.length, right: right.length, parent, weighted, gain: parent - weighted }
  }, [split])

  const neighbours = useMemo(() => samples.map(p => ({
    ...p, distance: Math.hypot(p.x - 4.5, p.y - 4.5)
  })).sort((a, b) => a.distance - b.distance).slice(0, k), [k])

  const isRegression = topicId === 'linear-regression' || topicId === 'regularized-regression'
  const isNaiveBayes = topicId === 'naive-bayes'
  const isEnsemble = topicId === 'ensemble-learning'
  const isBoosting = topicId === 'boosting'
  const isGmm = topicId === 'gmm'
  const isAnomaly = topicId === 'anomaly-detection'
  const isFeatureSelection = topicId === 'feature-selection'
  const isValidation = topicId === 'validation'
  const isHyperparameter = topicId === 'hyperparameter-tuning'
  const isMlEngineering = topicId === 'ml-engineering'
  const isFeatureEngineering = topicId === 'feature-engineering'
  const isInterpretability = topicId === 'model-interpretability'
  const isLogistic = topicId === 'logistic-regression'
  const isTree = topicId === 'trees'
  const isCluster = topicId === 'clustering'
  const isMetrics = topicId === 'metrics'
  const isPca = topicId === 'pca'
  const isNeighbour = topicId === 'svm-knn'

  const title = isRegression ? 'Regression & regularization lab'
    : isLogistic ? 'Logistic probability & threshold lab'
    : isTree ? 'Decision-tree split lab'
    : isCluster ? 'K-means assignment & centroid lab'
    : isMetrics ? 'Classification metrics lab'
    : isPca ? 'PCA intuition lab'
    : isNeighbour ? 'K-nearest-neighbour distance lab'
    : isNaiveBayes ? 'Naive Bayes posterior explorer'
    : isEnsemble ? 'Ensemble voting lab'
    : isBoosting ? 'AdaBoost learner-weight lab'
    : isGmm ? 'Gaussian mixture responsibility lab'
    : isAnomaly ? 'Anomaly score lab'
    : isFeatureSelection ? 'Feature selection and permutation lab'
    : isValidation ? 'Validation and leakage detective'
    : isHyperparameter ? 'Hyperparameter search lab'
    : isMlEngineering ? 'Model pipeline and deployment lab'
    : isFeatureEngineering ? 'Feature engineering lab'
    : isInterpretability ? 'Model interpretation lab'
    : 'Classical ML algorithm lab'

  return (
    <section aria-labelledby="classical-ml-playground-title" style={{ ...panel, margin: '18px 0', display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'start' }}>
        <div>
          <div style={{ ...muted, letterSpacing: '.08em', fontWeight: 700 }}>STAGE 02 · COMPUTED PLAYGROUND</div>
          <h3 id="classical-ml-playground-title" style={{ margin: '5px 0', fontSize: 19 }}>{title}</h3>
          <p style={{ ...muted, margin: 0 }}>Change a parameter and inspect the actual calculation on a small deterministic fixture.</p>
        </div>
        <button type="button" onClick={() => { setAlpha(.5); setThreshold(.5); setK(3); setSplit(4.5); setCenters([{ x: 1, y: 1 }, { x: 8, y: 8 }]); setGmmX(2); setBoostingError(.2); setShowMath(false) }}>Reset fixture</button>
      </div>

      {isRegression && <>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ ...panel, flex: '1 1 130px' }}><div style={muted}>OLS slope</div><div style={metric}>{regression.slope.toFixed(3)}</div></div>
          <div style={{ ...panel, flex: '1 1 130px' }}><div style={muted}>OLS intercept</div><div style={metric}>{regression.intercept.toFixed(3)}</div></div>
          <div style={{ ...panel, flex: '1 1 130px' }}><div style={muted}>OLS MSE</div><div style={metric}>{regression.mse.toFixed(4)}</div></div>
          <div style={{ ...panel, flex: '1 1 130px' }}><div style={muted}>Ridge MSE</div><div style={metric}>{regression.ridgeMse.toFixed(4)}</div></div>
        </div>
        <label style={field}>Ridge alpha: <strong>{alpha.toFixed(2)}</strong><input type="range" min="0" max="5" step=".1" value={alpha} onChange={e => setAlpha(Number(e.target.value))}/></label>
        <div style={panel}><strong>Prediction trace</strong><div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 8, marginTop: 10 }}>{points.map(p => <div key={p.x} style={muted}>x={p.x} · y={p.y}<br/>OLS ŷ={(regression.slope*p.x+regression.intercept).toFixed(2)}<br/>Ridge ŷ={(regression.ridgeSlope*p.x+regression.ridgeIntercept).toFixed(2)}</div>)}</div></div>
        <p style={muted}>Ridge uses the centered one-feature solution slope = covariance-sum / (variance-sum + alpha), with variance-sum = 5 for this fixture. The intercept is recomputed around the feature mean. This tiny example is pedagogical; it is not a general-purpose optimizer.</p>
      </>}

      {isLogistic && <>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ ...panel, flex: '1 1 140px' }}><div style={muted}>Logit z</div><div style={metric}>{logistic.logit.toFixed(3)}</div></div>
          <div style={{ ...panel, flex: '1 1 140px' }}><div style={muted}>Sigmoid probability</div><div style={metric}>{(logistic.probability*100).toFixed(1)}%</div></div>
          <div style={{ ...panel, flex: '1 1 140px' }}><div style={muted}>Predicted class</div><div style={metric}>{logistic.decision}</div></div>
        </div>
        <label style={field}>Decision threshold: <strong>{threshold.toFixed(2)}</strong><input type="range" min="0" max="1" step=".01" value={threshold} onChange={e => setThreshold(Number(e.target.value))}/></label>
        <p style={muted}>Fixed example: z = 1.1×2 + (−0.9)×2 − 2.5. The threshold changes the action, not the probability.</p>
      </>}

      {isTree && <>
        <label style={field}>Candidate split: feature x ≤ <strong>{split.toFixed(1)}</strong><input type="range" min="1" max="8" step=".5" value={split} onChange={e => setSplit(Number(e.target.value))}/></label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ ...panel, flex: '1 1 130px' }}><div style={muted}>Parent Gini</div><div style={metric}>{tree.parent.toFixed(3)}</div></div>
          <div style={{ ...panel, flex: '1 1 130px' }}><div style={muted}>Weighted child Gini</div><div style={metric}>{tree.weighted.toFixed(3)}</div></div>
          <div style={{ ...panel, flex: '1 1 130px' }}><div style={muted}>Information gain</div><div style={metric}>{tree.gain.toFixed(3)}</div></div>
        </div>
        <p style={muted}>Split sizes: left {tree.left}, right {tree.right}. Gain = parent impurity − weighted child impurity.</p>
      </>}

      {isCluster && <>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ ...panel, flex: '1 1 140px' }}><div style={muted}>Cluster 1 size</div><div style={metric}>{clustering.sizes[0]}</div></div>
          <div style={{ ...panel, flex: '1 1 140px' }}><div style={muted}>Cluster 2 size</div><div style={metric}>{clustering.sizes[1]}</div></div>
          <div style={{ ...panel, flex: '1 1 140px' }}><div style={muted}>Current inertia</div><div style={metric}>{clustering.inertia.toFixed(2)}</div></div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{centers.map((c, i) => <div key={i} style={panel}>Centroid {i+1}: ({c.x.toFixed(2)}, {c.y.toFixed(2)}) → ({clustering.next[i].x.toFixed(2)}, {clustering.next[i].y.toFixed(2)})</div>)}</div>
        <button type="button" onClick={() => setCenters(clustering.next)}>Step: update centroids</button>
        <p style={muted}>Each click performs one centroid update after nearest-centroid assignment. Empty clusters retain their previous center.</p>
      </>}

      {isMetrics && <>
        <label style={field}>Probability threshold: <strong>{threshold.toFixed(2)}</strong><input type="range" min="0" max="1" step=".01" value={threshold} onChange={e => setThreshold(Number(e.target.value))}/></label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {Object.entries(confusion).map(([name, value]) => <div key={name} style={{ ...panel, flex: '1 1 100px' }}><div style={muted}>{name.toUpperCase()}</div><div style={metric}>{value}</div></div>)}
          <div style={{ ...panel, flex: '1 1 150px' }}><div style={muted}>Precision</div><div style={metric}>{(confusion.tp/(confusion.tp+confusion.fp)||0).toFixed(3)}</div></div>
          <div style={{ ...panel, flex: '1 1 150px' }}><div style={muted}>Recall</div><div style={metric}>{(confusion.tp/(confusion.tp+confusion.fn)||0).toFixed(3)}</div></div>
        </div>
        <p style={muted}>Six fixed labelled probabilities are reclassified at your threshold. Undefined precision/recall is displayed as zero in this small teaching fixture.</p>
      </>}

      {isNeighbour && <>
        <label style={field}>Number of neighbours K: <strong>{k}</strong><input type="range" min="1" max={samples.length} step="1" value={k} onChange={e => setK(Number(e.target.value))}/></label>
        <div style={panel}><strong>Query point (4.5, 4.5)</strong>{neighbours.map((p, i) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border, #334155)' }}><span>#{i+1} · ({p.x},{p.y}) · class {p.label}</span><strong>{p.distance.toFixed(3)}</strong></div>)}</div>
        <p style={muted}>The majority class among these K neighbours is {neighbours.filter(p => p.label === 1).length > k/2 ? '1' : '0'}. This visualizes KNN distance voting; SVM margin theory is covered in the lesson guide.</p>
      </>}

      {isPca && <>
        <div style={panel}>
          <strong>Two-dimensional covariance intuition</strong>
          <p style={muted}>Fixture points: (2,0), (0,2), (3,1), (1,3). Their mean is (1.5,1.5). PCA centers features, calculates covariance and selects the eigenvector with the largest eigenvalue.</p>
          <div style={metric}>Mean = (1.50, 1.50)</div>
          <div style={metric}>Principal direction ≈ (−0.707, 0.707)</div>
          <p style={muted}>This symmetric fixture has one dominant anti-diagonal direction. Use the linked theory guide for the full covariance/eigenvalue derivation and numerical code.</p>
        </div>
      </>}


      {isNaiveBayes && <div style={panel}><strong>Posterior calculation</strong><p style={muted}>P(spam)=.4, P(ham)=.6. Evidence: offer and link.</p><div style={metric}>Spam unnormalized: 0.4×0.7×0.8 = 0.224</div><div style={metric}>Ham unnormalized: 0.6×0.1×0.2 = 0.012</div><div style={metric}>P(spam | evidence) = {(0.224/(0.224+0.012)).toFixed(3)}</div><p style={muted}>The values are normalized by the sum of both class likelihoods. Smoothing prevents unseen feature counts from collapsing likelihood to zero.</p></div>}
      {isEnsemble && <div style={panel}><strong>Bagging vote trace</strong>{[1,1,0,1,0].map((v,i)=><div key={i} style={{display:'flex',justifyContent:'space-between',padding:6,borderBottom:'1px solid var(--border, #334155)'}}>Base estimator {i+1}<strong>class {v}</strong></div>)}<div style={metric}>Majority vote = class 1 (3 / 5)</div><p style={muted}>Each learner contributes one vote. Bootstrap sampling and feature subsampling create diversity; stacking requires out-of-fold base predictions.</p></div>}
      {isBoosting && <div style={panel}><strong>AdaBoost learner weight</strong><label style={field}>Weighted error: <strong>{alpha===0?0.01:Math.min(.49,alpha/10).toFixed(2)}</strong><input type="range" min=".1" max="4.9" step=".1" value={boostingError} onChange={e=>setBoostingError(Number(e.target.value))}/></label><div style={metric}>Learner weight α = {(.5*Math.log((1-boostingError)/Math.min(.49,Math.max(.01,alpha/10)))).toFixed(3)}</div><p style={muted}>For weighted error ε, learner weight is ½ ln((1−ε)/ε). At ε=0.5 the learner adds no useful vote.</p></div>}
      {isGmm && <div style={panel}><strong>Two-component Gaussian mixture</strong><p style={muted}>Equal priors, unit standard deviation, means μ₁=1 and μ₂=3. Move the observation and compare responsibilities.</p><label style={field}>Observation x: <strong>{split.toFixed(1)}</strong><input type="range" min="0" max="4" step=".1" value={gmmX} onChange={e=>setGmmX(Number(e.target.value))}/></label>{(() => {const a=Math.exp(-.5*(gmmX-1)**2),b=Math.exp(-.5*(gmmX-3)**2);return <><div style={metric}>Responsibility 1: {(a/(a+b)).toFixed(3)}</div><div style={metric}>Responsibility 2: {(b/(a+b)).toFixed(3)}</div></>})()}<p style={muted}>The E-step computes soft assignments. The M-step updates weights, means and covariance using those responsibilities.</p></div>}
      {isAnomaly && <div style={panel}><strong>Robust anomaly ranking</strong><p style={muted}>Fixture: 10, 11, 10, 12, 11, 25. Median=11; median absolute deviation=1.</p><div style={metric}>Robust deviation of 25 = 14 MAD units</div><p style={muted}>This robust score is a teaching baseline, not a calibrated probability or a production alert threshold.</p></div>}
      {isFeatureSelection && <div style={panel}><strong>Held-out permutation importance</strong><div style={metric}>Feature A score drop: 0.080</div><div style={metric}>Feature B score drop: 0.010</div><p style={muted}>Shuffle one feature at a time on held-out data and measure score degradation. Correlated features may mask each other's contribution; importance is not causality.</p></div>}
      {isValidation && <div style={panel}><strong>Group-aware validation</strong><div style={metric}>Entity records: 5</div><p style={muted}>A random row split can place records from the same customer in both partitions. GroupKFold keeps the entity together. For temporal prediction, require max(train timestamp) &lt; min(validation timestamp).</p><div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{['train','train','train','train','train'].map((v,i)=><span key={i} style={{padding:8,borderRadius:6,border:'1px solid var(--border, #334155)'}}>Group {i+1}: {v}</span>)}</div></div>}
      {isHyperparameter && <div style={panel}><strong>Search budget comparison</strong><div style={metric}>Grid: 6 × 5 = 30 trials</div><div style={metric}>Randomized search: 12 trials</div><p style={muted}>The search method should match the search-space geometry and compute budget. Use nested CV when you need to estimate the entire tuning procedure without reusing the final test set.</p></div>}
      {isMlEngineering && <div style={panel}><strong>Inference pipeline contract</strong><div style={muted}>Input schema → fitted preprocessing → estimator → output + model version</div><div style={metric}>Invalid age = −5 → HTTP 422</div><p style={muted}>Persist preprocessing and estimator together, load a trusted artifact once at startup, validate the schema and keep training outside request handlers.</p></div>}
      {isFeatureEngineering && <div style={panel}><strong>Point-in-time feature contract</strong><div style={metric}>Prediction timestamp: day 30</div><div style={metric}>Allowed event window: day 23–30</div><p style={muted}>Events after the prediction timestamp must not enter a feature. Point-in-time joins protect against future leakage.</p></div>}
      {isInterpretability && <div style={panel}><strong>Explanation scope</strong><div style={metric}>Permutation score drop A: 0.080</div><div style={metric}>Permutation score drop B: 0.010</div><p style={muted}>This says A mattered more to this model on this evaluation sample. It does not prove changing A causes the outcome to change.</p></div>}

      {!isRegression && !isLogistic && !isTree && !isCluster && !isMetrics && !isPca && !isNeighbour && !isNaiveBayes && !isEnsemble && !isBoosting && !isGmm && !isAnomaly && !isFeatureSelection && !isValidation && !isHyperparameter && !isMlEngineering && !isFeatureEngineering && !isInterpretability && (
        <p style={muted}>This topic uses its specialist lab above. The expanded playbook contains the additional algorithm families and implementation references.</p>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <button type="button" onClick={() => setShowMath(v => !v)}>{showMath ? 'Hide' : 'Show'} calculation notes</button>
        {showMath && <p style={{ ...muted, flexBasis: '100%' }}>All displayed values are computed from the deterministic fixture in this component. They are teaching simulations, not a call to a remote Python runtime or a production training pipeline.</p>}
      </div>
    </section>
  )
}

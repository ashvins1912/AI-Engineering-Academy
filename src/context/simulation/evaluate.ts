import type {
  GameGrade,
  MitigationLayer,
  SystemCrisisScenario,
  SystemSimEvaluation,
} from './types';

function computeGrade(score: number): GameGrade {
  if (score >= 920) return 'S';
  if (score >= 760) return 'A';
  if (score >= 580) return 'B';
  return 'C';
}

export function evaluateSystemScenario(
  scenario: SystemCrisisScenario,
  selectedIds: string[],
): SystemSimEvaluation {
  const selectedSet = new Set(selectedIds);
  const chosen = scenario.mitigations.filter((m) => selectedSet.has(m.id));

  let rpsCapacity = scenario.baseMetrics.rpsCapacity;
  let latencyMs = scenario.baseMetrics.latencyMs;
  let errorRatePct = scenario.baseMetrics.errorRatePct;
  let dbCpuPct = scenario.baseMetrics.dbCpuPct;
  let budgetUsed = 0;

  const activeTags = new Set<string>();
  const trapWarnings: string[] = [];
  const layerMitigated: Record<MitigationLayer, boolean> = {
    edge: false,
    gateway: false,
    compute: false,
    cache: false,
    queue: false,
    database: false,
  };

  for (const m of chosen) {
    rpsCapacity += m.rpsCapacityBoost;
    latencyMs += m.latencyDeltaMs;
    errorRatePct += m.errorRateDeltaPct;
    dbCpuPct += m.dbCpuDeltaPct;
    budgetUsed += m.cost;
    layerMitigated[m.layer] = true;
    for (const tag of m.tags) activeTags.add(tag);
    if (m.isTrap && m.trapReason) {
      trapWarnings.push(m.trapReason);
    }
  }

  rpsCapacity = Math.max(10_000, rpsCapacity);
  latencyMs = Math.max(18, Math.round(latencyMs));
  errorRatePct = Math.max(0.1, Math.min(99, Math.round(errorRatePct * 10) / 10));
  dbCpuPct = Math.max(8, Math.min(100, Math.round(dbCpuPct)));
  const uptimePct = Math.max(1, Math.min(99.99, Math.round((100 - errorRatePct) * 100) / 100));
  const overBudget = budgetUsed > scenario.budget;

  const testResults = scenario.testCases.map((tc) => {
    const missingRequired = (tc.requiredTags ?? []).some((t) => !activeTags.has(t));
    const hasForbidden = (tc.forbiddenTags ?? []).some((t) => activeTags.has(t));
    const failsRps = tc.minRpsCapacity !== undefined && rpsCapacity < tc.minRpsCapacity;
    const failsLatency = tc.maxLatencyMs !== undefined && latencyMs > tc.maxLatencyMs;
    const failsError = tc.maxErrorPct !== undefined && errorRatePct > tc.maxErrorPct;
    const failsCpu = tc.maxDbCpuPct !== undefined && dbCpuPct > tc.maxDbCpuPct;

    const passed = !missingRequired && !hasForbidden && !failsRps && !failsLatency && !failsError && !failsCpu;
    return {
      id: tc.id,
      name: tc.name,
      passed,
      message: passed ? tc.passReason : tc.failReason,
    };
  });

  const passedCount = testResults.filter((t) => t.passed).length;
  const allPassed = passedCount === testResults.length && !overBudget && trapWarnings.length === 0;

  const passRatio = testResults.length > 0 ? passedCount / testResults.length : 0;
  let score = Math.round(passRatio * 750);
  if (!overBudget && chosen.length > 0) {
    score += 100;
    const headroomBonus = Math.min(100, Math.round(((scenario.budget - budgetUsed) / scenario.budget) * 250));
    score += Math.max(0, headroomBonus);
  }
  if (allPassed) score += 50;
  score -= trapWarnings.length * 160;
  if (overBudget) score -= 120;
  score = Math.max(0, score);

  const loadRatio = scenario.incomingRps / Math.max(1, rpsCapacity);
  const nodeHealth: Record<MitigationLayer, 'nominal' | 'elevated' | 'critical'> = {
    edge: layerMitigated.edge ? 'nominal' : loadRatio > 1.2 ? 'critical' : 'elevated',
    gateway: activeTags.has('retry-storm')
      ? 'critical'
      : layerMitigated.gateway
        ? 'nominal'
        : errorRatePct > 15
          ? 'critical'
          : 'elevated',
    compute: activeTags.has('sync-fanout')
      ? 'critical'
      : layerMitigated.compute
        ? 'nominal'
        : latencyMs > 500
          ? 'elevated'
          : 'nominal',
    cache: layerMitigated.cache ? 'nominal' : dbCpuPct > 65 ? 'critical' : 'elevated',
    queue: activeTags.has('data-loss')
      ? 'critical'
      : layerMitigated.queue
        ? 'nominal'
        : dbCpuPct > 70
          ? 'elevated'
          : 'nominal',
    database:
      activeTags.has('no-locks') || dbCpuPct > 75
        ? 'critical'
        : dbCpuPct > 40
          ? 'elevated'
          : 'nominal',
  };

  return {
    rpsCapacity,
    latencyMs,
    errorRatePct,
    dbCpuPct,
    uptimePct,
    budgetUsed,
    overBudget,
    testResults,
    allPassed,
    score,
    grade: computeGrade(score),
    trapWarnings,
    nodeHealth,
  };
}

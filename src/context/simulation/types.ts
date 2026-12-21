export type GameGrade = 'S' | 'A' | 'B' | 'C';
export type MitigationLayer = 'edge' | 'gateway' | 'compute' | 'cache' | 'queue' | 'database';

export interface SystemMitigation {
  id: string;
  name: string;
  layer: MitigationLayer;
  cost: number;
  shortEffect: string;
  why: string;
  /** Positive reduces load/latency/errors. */
  rpsCapacityBoost: number;
  latencyDeltaMs: number;
  errorRateDeltaPct: number;
  dbCpuDeltaPct: number;
  tags: string[];
  isTrap?: boolean;
  trapReason?: string;
}

export interface SystemTestCase {
  id: string;
  name: string;
  description: string;
  requiredTags?: string[];
  forbiddenTags?: string[];
  maxLatencyMs?: number;
  maxErrorPct?: number;
  maxDbCpuPct?: number;
  minRpsCapacity?: number;
  failReason: string;
  passReason: string;
}

export interface SystemCrisisScenario {
  id: string;
  number: number;
  title: string;
  flashAlert: string;
  subtitle: string;
  severity: 'P0' | 'P1';
  incomingRps: number;
  budget: number;
  baseMetrics: {
    rpsCapacity: number;
    latencyMs: number;
    errorRatePct: number;
    dbCpuPct: number;
  };
  incidentStory: string;
  mitigations: SystemMitigation[];
  testCases: SystemTestCase[];
  optimalSummary: string;
}

export interface SystemSimEvaluation {
  rpsCapacity: number;
  latencyMs: number;
  errorRatePct: number;
  dbCpuPct: number;
  uptimePct: number;
  budgetUsed: number;
  overBudget: boolean;
  testResults: Array<{
    id: string;
    name: string;
    passed: boolean;
    message: string;
  }>;
  allPassed: boolean;
  score: number;
  grade: GameGrade;
  trapWarnings: string[];
  nodeHealth: Record<MitigationLayer, 'nominal' | 'elevated' | 'critical'>;
}

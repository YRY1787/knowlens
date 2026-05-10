import type { Lifecycle, SourceOfTruth } from "../types/domain";

export type ScoreCategory =
  | "findability"
  | "authority"
  | "ownership"
  | "lifecycle"
  | "process_alignment"
  | "handoff"
  | "decision_support"
  | "redundancy_risk"
  | "gap_risk"
  | "ai_readiness";

export type FindingType =
  | "missing_owner"
  | "unknown_lifecycle"
  | "missing_source_of_truth"
  | "missing_process"
  | "low_findability";

export interface AnalysisItem {
  id: string;
  name: string;
  path: string;
  owner?: string;
  process?: string;
  lifecycle?: Lifecycle;
  sourceOfTruth?: SourceOfTruth;
}

export interface AnalysisInput {
  items: AnalysisItem[];
}

export interface AnalysisFinding {
  type: FindingType;
  category: ScoreCategory;
  itemId: string;
  path: string;
  message: string;
  recommendation: string;
}

export interface AnalysisResult {
  scores: Record<ScoreCategory, number>;
  findings: AnalysisFinding[];
}

type ScoreAdjustments = Partial<Record<ScoreCategory, number>>;

const SCORE_CATEGORIES: ScoreCategory[] = [
  "findability",
  "authority",
  "ownership",
  "lifecycle",
  "process_alignment",
  "handoff",
  "decision_support",
  "redundancy_risk",
  "gap_risk",
  "ai_readiness"
];

const RECOMMENDATIONS: Record<FindingType, string> = {
  missing_owner: "Assign a clear owner so accountability and review workflows are explicit.",
  unknown_lifecycle: "Set a lifecycle state so review, approval, and retirement decisions are trackable.",
  missing_source_of_truth:
    "Mark the source of truth to reduce duplicate content and conflicting guidance.",
  missing_process: "Map this item to a documented process so handoffs and operations stay consistent.",
  low_findability: "Improve naming and folder placement so this item is easier to locate quickly."
};

const PENALTIES: Record<FindingType, ScoreAdjustments> = {
  missing_owner: {
    ownership: 35,
    handoff: 20,
    decision_support: 15,
    ai_readiness: 10
  },
  unknown_lifecycle: {
    lifecycle: 35,
    gap_risk: 15,
    decision_support: 10
  },
  missing_source_of_truth: {
    authority: 30,
    redundancy_risk: 25,
    decision_support: 10,
    ai_readiness: 10
  },
  missing_process: {
    process_alignment: 30,
    handoff: 15,
    gap_risk: 10
  },
  low_findability: {
    findability: 30,
    ai_readiness: 10
  }
};

function buildEmptyScores(): Record<ScoreCategory, number> {
  return SCORE_CATEGORIES.reduce(
    (scores, category) => {
      scores[category] = 100;
      return scores;
    },
    {} as Record<ScoreCategory, number>
  );
}

function clampScore(value: number): number {
  if (value < 0) {
    return 0;
  }
  if (value > 100) {
    return 100;
  }
  return value;
}

function addFinding(
  findings: AnalysisFinding[],
  item: AnalysisItem,
  type: FindingType,
  category: ScoreCategory,
  message: string
): void {
  findings.push({
    type,
    category,
    itemId: item.id,
    path: item.path,
    message,
    recommendation: RECOMMENDATIONS[type]
  });
}

function applyPenalties(
  scores: Record<ScoreCategory, number>,
  findings: AnalysisFinding[]
): Record<ScoreCategory, number> {
  const nextScores = { ...scores };

  for (const finding of findings) {
    const penalties = PENALTIES[finding.type];
    for (const category of SCORE_CATEGORIES) {
      const penalty = penalties[category] ?? 0;
      if (penalty > 0) {
        nextScores[category] = clampScore(nextScores[category] - penalty);
      }
    }
  }

  return nextScores;
}

function hasMeaningfulPath(path: string): boolean {
  const trimmed = path.trim();
  return trimmed.length > 1 && trimmed.includes("/");
}

export function runAnalysis(input: AnalysisInput): AnalysisResult {
  const findings: AnalysisFinding[] = [];

  for (const item of input.items) {
    if (!item.owner?.trim()) {
      addFinding(
        findings,
        item,
        "missing_owner",
        "ownership",
        `Item "${item.name}" is missing an owner.`
      );
    }

    if (!item.lifecycle || item.lifecycle === "unknown") {
      addFinding(
        findings,
        item,
        "unknown_lifecycle",
        "lifecycle",
        `Item "${item.name}" has no known lifecycle state.`
      );
    }

    if (!item.sourceOfTruth || item.sourceOfTruth === "unknown") {
      addFinding(
        findings,
        item,
        "missing_source_of_truth",
        "authority",
        `Item "${item.name}" has no source-of-truth marker.`
      );
    }

    if (!item.process?.trim()) {
      addFinding(
        findings,
        item,
        "missing_process",
        "process_alignment",
        `Item "${item.name}" is not mapped to a process.`
      );
    }

    if (!hasMeaningfulPath(item.path)) {
      addFinding(
        findings,
        item,
        "low_findability",
        "findability",
        `Item "${item.name}" has a low-signal path for navigation.`
      );
    }
  }

  const baseScores = buildEmptyScores();
  const scores = applyPenalties(baseScores, findings);

  return { scores, findings };
}

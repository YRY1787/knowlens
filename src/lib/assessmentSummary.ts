import type { AnalysisResult, ScoreCategory } from "./analysisRules";
import { getProfileCopy, type UserProfile } from "./profiles";

export interface SummaryMetric {
  label: string;
  value: string;
}

export interface AssessmentSummary {
  title: string;
  keyMetrics: SummaryMetric[];
  priorityRisks: string[];
  questionsToResolve: string[];
  nextSteps: string[];
  aiReadinessNote: string;
}

interface BuildSummaryInput {
  profile: UserProfile;
  manifestItemCount: number;
  result: AnalysisResult;
}

function formatCategory(category: ScoreCategory): string {
  return category.replace(/_/g, " ");
}

function getLowestScore(scores: AnalysisResult["scores"]): { category: ScoreCategory; score: number } {
  return Object.entries(scores).reduce(
    (lowest, [category, score]) =>
      score < lowest.score ? { category: category as ScoreCategory, score } : lowest,
    { category: "findability" as ScoreCategory, score: 100 }
  );
}

export function buildAssessmentSummary(input: BuildSummaryInput): AssessmentSummary {
  const copy = getProfileCopy(input.profile);
  const lowest = getLowestScore(input.result.scores);
  const topFindings = input.result.findings.slice(0, 5);

  return {
    title: copy.summaryLabel,
    keyMetrics: [
      { label: "Items reviewed", value: String(input.manifestItemCount) },
      { label: "Findings", value: String(input.result.findings.length) },
      {
        label: "Lowest score",
        value: `${formatCategory(lowest.category).replace(/\b\w/g, (char) => char.toUpperCase())}: ${lowest.score.toFixed(1)}`
      }
    ],
    priorityRisks:
      topFindings.length > 0
        ? topFindings.map((finding) => `${formatCategory(finding.category)}: ${finding.recommendation}`)
        : ["No priority risks were generated from the available structure and context."],
    questionsToResolve:
      topFindings.length > 0
        ? topFindings.map((finding) => `What should be clarified for ${finding.path}?`)
        : ["What areas should be reviewed manually before relying on this assessment?"],
    nextSteps: [
      "Review the highest-risk areas first.",
      "Add missing context where the tool asks clarification questions.",
      "Rerun the assessment after context is updated."
    ],
    aiReadinessNote: copy.aiReadinessNote
  };
}

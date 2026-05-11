import { buildAssessmentSummary } from "../lib/assessmentSummary";
import type { AnalysisResult } from "../lib/analysisRules";

const result: AnalysisResult = {
  scores: {
    findability: 80,
    authority: 70,
    ownership: 60,
    lifecycle: 90,
    process_alignment: 65,
    handoff: 75,
    decision_support: 78,
    redundancy_risk: 82,
    gap_risk: 88,
    ai_readiness: 72
  },
  findings: [
    {
      type: "missing_owner",
      category: "ownership",
      itemId: "one",
      path: "/root/policies",
      message: "Item is missing an owner.",
      recommendation: "Assign a clear owner."
    },
    {
      type: "missing_process",
      category: "process_alignment",
      itemId: "two",
      path: "/root/projects",
      message: "Item is not mapped to a process.",
      recommendation: "Map this item to a documented process."
    }
  ]
};

test("builds scannable profile-aware summary", () => {
  const summary = buildAssessmentSummary({
    profile: "organization_agency",
    manifestItemCount: 12,
    result
  });

  expect(summary.title).toBe("Organization/Agency Assessment");
  expect(summary.keyMetrics).toEqual([
    { label: "Items reviewed", value: "12" },
    { label: "Findings", value: "2" },
    { label: "Lowest score", value: "Ownership: 60.0" }
  ]);
  expect(summary.priorityRisks[0]).toContain("ownership");
  expect(summary.nextSteps.length).toBeGreaterThan(0);
  expect(summary.aiReadinessNote).toContain("directional");
});

import { runAnalysis } from "../lib/analysisRules";

test("flags missing owner as governance risk", () => {
  const result = runAnalysis({
    items: [{ id: "1", name: "Policies", path: "/Policies", owner: undefined }]
  });
  expect(result.findings.some((f) => f.type === "missing_owner")).toBe(true);
});

test("flags unknown lifecycle and missing source of truth markers", () => {
  const result = runAnalysis({
    items: [
      {
        id: "1",
        name: "Playbook",
        path: "/ops/playbook.md",
        owner: "ops",
        lifecycle: "unknown",
        sourceOfTruth: "unknown"
      }
    ]
  });

  expect(result.findings.some((f) => f.type === "unknown_lifecycle")).toBe(true);
  expect(result.findings.some((f) => f.type === "missing_source_of_truth")).toBe(true);
});

test("returns all required score categories", () => {
  const result = runAnalysis({
    items: [{ id: "1", name: "Policy", path: "/policy", owner: "ops" }]
  });

  expect(result.scores).toHaveProperty("findability");
  expect(result.scores).toHaveProperty("authority");
  expect(result.scores).toHaveProperty("ownership");
  expect(result.scores).toHaveProperty("lifecycle");
  expect(result.scores).toHaveProperty("process_alignment");
  expect(result.scores).toHaveProperty("handoff");
  expect(result.scores).toHaveProperty("decision_support");
  expect(result.scores).toHaveProperty("redundancy_risk");
  expect(result.scores).toHaveProperty("gap_risk");
  expect(result.scores).toHaveProperty("ai_readiness");
});

test("maps findings to recommendations", () => {
  const result = runAnalysis({
    items: [{ id: "1", name: "Policies", path: "/Policies", owner: undefined }]
  });

  const missingOwnerFinding = result.findings.find((f) => f.type === "missing_owner");
  expect(missingOwnerFinding?.recommendation).toContain("owner");
});

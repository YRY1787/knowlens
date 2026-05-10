import { runAnalysis } from "../lib/analysisRules";
import { LIFECYCLE_VALUES, SOURCE_OF_TRUTH_VALUES } from "../types/domain";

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

test("flags missing process and low findability", () => {
  const result = runAnalysis({
    items: [
      {
        id: "1",
        name: "FlatFile",
        path: "FlatFile",
        owner: "ops",
        lifecycle: "active",
        sourceOfTruth: "authoritative"
      }
    ]
  });

  expect(result.findings.some((f) => f.type === "missing_process")).toBe(true);
  expect(result.findings.some((f) => f.type === "low_findability")).toBe(true);
});

test("treats backslash as a valid path separator for findability", () => {
  const result = runAnalysis({
    items: [
      {
        id: "1",
        name: "WindowsPathDoc",
        path: "root\\policy\\doc.md",
        owner: "ops",
        process: "review",
        lifecycle: "active",
        sourceOfTruth: "authoritative"
      }
    ]
  });

  expect(result.findings.some((f) => f.type === "low_findability")).toBe(false);
});

test("returns no findings for fully qualified item context", () => {
  const result = runAnalysis({
    items: [
      {
        id: "1",
        name: "Playbook",
        path: "/ops/playbook.md",
        owner: "ops",
        process: "intake",
        lifecycle: "approved",
        sourceOfTruth: "authoritative"
      }
    ]
  });

  expect(result.findings).toEqual([]);
  for (const value of Object.values(result.scores)) {
    expect(value).toBe(100);
  }
});

test("normalizes score impact by item-set size", () => {
  const single = runAnalysis({
    items: [{ id: "1", name: "A", path: "/a", owner: undefined, process: "p" }]
  });

  const many = runAnalysis({
    items: Array.from({ length: 20 }, (_, index) => ({
      id: `${index + 1}`,
      name: `Item ${index + 1}`,
      path: `/folder/item-${index + 1}`,
      owner: undefined,
      process: "p"
    }))
  });

  expect(single.scores.ownership).toBe(65);
  expect(many.scores.ownership).toBe(65);
});

test("one issue in a large dataset still lowers score with fractional precision", () => {
  const items = Array.from({ length: 400 }, (_, index) => ({
    id: `${index + 1}`,
    name: `Item ${index + 1}`,
    path: `/folder/item-${index + 1}.md`,
    owner: "ops",
    process: "review",
    lifecycle: "active" as const,
    sourceOfTruth: "authoritative" as const
  }));

  items[0].owner = "";

  const result = runAnalysis({ items });
  expect(result.findings.filter((f) => f.type === "missing_owner")).toHaveLength(1);
  expect(result.scores.ownership).toBeLessThan(100);
  expect(result.scores.ownership).toBeCloseTo(99.9125, 10);
});

test("keeps scores clamped to 0..100", () => {
  const result = runAnalysis({
    items: Array.from({ length: 1000 }, (_, index) => ({
      id: `${index + 1}`,
      name: `Item ${index + 1}`,
      path: "flat",
      owner: undefined
    }))
  });

  for (const value of Object.values(result.scores)) {
    expect(value).toBeGreaterThanOrEqual(0);
    expect(value).toBeLessThanOrEqual(100);
  }
});

test("handles malformed runtime input without crashing", () => {
  expect(() => runAnalysis({ items: [{ id: "1", name: "BadPath", path: 123 }] as never[] })).not.toThrow();

  const malformedInput = runAnalysis({
    items: [{ id: "1", name: "BadPath", path: 123, owner: "ops", process: "intake" }] as never[]
  });

  expect(malformedInput.findings.some((f) => f.type === "low_findability")).toBe(true);
});

test("accepts canonical domain values from shared constants", () => {
  const lifecycleValue = LIFECYCLE_VALUES[2];
  const sourceValue = SOURCE_OF_TRUTH_VALUES[0];

  const result = runAnalysis({
    items: [
      {
        id: "1",
        name: "CanonicalDoc",
        path: "/ops/canonical.md",
        owner: "ops",
        process: "intake",
        lifecycle: lifecycleValue,
        sourceOfTruth: sourceValue
      }
    ]
  });

  expect(result.findings.some((f) => f.type === "unknown_lifecycle")).toBe(false);
  expect(result.findings.some((f) => f.type === "missing_source_of_truth")).toBe(false);
});

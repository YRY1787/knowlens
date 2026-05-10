import { buildJsonReport, buildCsvSummary } from "../lib/exporter";

test("creates JSON report with scores and findings", () => {
  const json = buildJsonReport({ scores: { findability: 70 }, findings: [] });
  expect(json).toContain("\"findability\":70");
});

test("builds CSV summary with header and row values", () => {
  const csv = buildCsvSummary([
    { category: "ownership", score: 65 },
    { category: "authority", score: 70 }
  ]);

  expect(csv).toContain("category,score");
  expect(csv).toContain("\"ownership\",65");
  expect(csv).toContain("\"authority\",70");
});

test("returns an empty CSV string when no rows are provided", () => {
  expect(buildCsvSummary([])).toBe("");
});

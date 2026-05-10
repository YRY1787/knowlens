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

  expect(csv).toContain("\"category\",\"score\"");
  expect(csv).toContain("\"ownership\",65");
  expect(csv).toContain("\"authority\",70");
});

test("returns an empty CSV string when no rows are provided", () => {
  expect(buildCsvSummary([])).toBe("");
});

test("retains heterogeneous columns discovered in later rows", () => {
  const csv = buildCsvSummary([
    { id: "1", name: "Alpha" },
    { id: "2", owner: "ops" }
  ]);

  expect(csv).toBe("\"id\",\"name\",\"owner\"\n\"1\",\"Alpha\",\"\"\n\"2\",\"\",\"ops\"");
});

test("escapes headers and cell values for commas quotes and newlines", () => {
  const csv = buildCsvSummary([
    {
      "header,one": "line one\nline two",
      "he\"ader": "value \"quoted\" and,comma"
    }
  ]);

  expect(csv).toBe(
    "\"header,one\",\"he\"\"ader\"\n\"line one\nline two\",\"value \"\"quoted\"\" and,comma\""
  );
});

test("buildJsonReport always returns a string for runtime inputs", () => {
  const circular: { self?: unknown } = {};
  circular.self = circular;

  expect(typeof buildJsonReport(undefined)).toBe("string");
  expect(typeof buildJsonReport(() => "noop")).toBe("string");
  expect(typeof buildJsonReport(10n)).toBe("string");
  expect(typeof buildJsonReport(circular)).toBe("string");
});

test("serializes shared non-circular references in both branches", () => {
  const shared = { tag: "shared" };
  const input = {
    left: { ref: shared },
    right: { ref: shared }
  };

  const json = buildJsonReport(input);
  expect(json).toContain("\"left\":{\"ref\":{\"tag\":\"shared\"}}");
  expect(json).toContain("\"right\":{\"ref\":{\"tag\":\"shared\"}}");
  expect(json).not.toContain("[Circular]");
});

test("serializes true circular references safely", () => {
  const input: { name: string; self?: unknown } = { name: "root" };
  input.self = input;

  const json = buildJsonReport(input);
  expect(json).toContain("\"name\":\"root\"");
  expect(json).toContain("\"self\":\"[Circular]\"");
});

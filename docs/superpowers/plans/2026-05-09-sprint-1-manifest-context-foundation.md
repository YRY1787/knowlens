# Sprint 1 Manifest and Context Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a first working prototype that imports a knowledge tree, captures folder and document context, runs rule-based structural analysis, and exports findings.

**Architecture:** Build a small local web app with a React frontend and a TypeScript domain layer. Keep all logic local and read-only. Use JSON input only in Sprint 1 to reduce parser complexity and focus on the manifest, context schema, and scoring rules.

**Tech Stack:** Node.js, TypeScript, React, Vite, Zod, Vitest, Testing Library

---

## Scope Lock For Sprint 1

These decisions are locked for Sprint 1 unless the user explicitly changes them:

1. Prototype type: local web app.
2. First input format: JSON only.
3. Analysis mode: rule-based only, no external AI API calls.
4. Data handling: read-only and local processing only.
5. Export format: JSON report plus CSV summary.

## File Structure

### New files

- `package.json` - app scripts and dependencies.
- `tsconfig.json` - TypeScript config.
- `vite.config.ts` - Vite and test config.
- `index.html` - app host page.
- `src/main.tsx` - React bootstrap.
- `src/App.tsx` - app shell and workflow.
- `src/styles.css` - minimal layout styles.
- `src/types/domain.ts` - manifest, context, analysis, and export types.
- `src/schemas/inputSchema.ts` - Zod validation for tree input.
- `src/lib/manifestBuilder.ts` - normalize raw input to canonical manifest.
- `src/lib/contextEngine.ts` - context inheritance and conflict detection.
- `src/lib/analysisRules.ts` - rule-based scoring and findings.
- `src/lib/exporter.ts` - JSON and CSV export builders.
- `src/components/InputPanel.tsx` - JSON upload and parse UI.
- `src/components/TreeView.tsx` - basic tree preview.
- `src/components/ContextEditor.tsx` - folder or document context form.
- `src/components/FindingsPanel.tsx` - scorecards and recommendation list.
- `src/components/ExportPanel.tsx` - export actions.
- `src/test/fixtures/sampleTreeGov.json` - sample government dataset.
- `src/test/fixtures/sampleTreeMidMarket.json` - sample mid-market dataset.
- `src/test/manifestBuilder.test.ts` - manifest builder tests.
- `src/test/contextEngine.test.ts` - context inheritance tests.
- `src/test/analysisRules.test.ts` - scoring and finding tests.
- `src/test/exporter.test.ts` - export output tests.
- `src/test/App.flow.test.tsx` - integration flow test.
- `README.md` - setup and usage instructions.

### Modified files

- `PROJECT-LOG.md` - add Sprint 1 execution results after implementation.

## Task 1: Project Skeleton

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/styles.css`
- Test: `src/test/App.flow.test.tsx`

- [ ] **Step 1: Create failing app flow test**

```tsx
import { render, screen } from "@testing-library/react";
import App from "../App";

test("shows analyzer shell title", () => {
  render(<App />);
  expect(screen.getByText("Knowledge Base Analyzer")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- App.flow.test.tsx`
Expected: FAIL with module or component missing errors.

- [ ] **Step 3: Add minimal Vite + React + TypeScript app shell**

```tsx
// src/App.tsx
export default function App() {
  return <h1>Knowledge Base Analyzer</h1>;
}
```

- [ ] **Step 4: Run tests to verify pass**

Run: `npm test -- App.flow.test.tsx`
Expected: PASS for title rendering test.

- [ ] **Step 5: Commit**

```bash
git add package.json tsconfig.json vite.config.ts index.html src/main.tsx src/App.tsx src/styles.css src/test/App.flow.test.tsx
git commit -m "chore: scaffold sprint-1 analyzer app shell"
```

## Task 2: Manifest Model and Input Validation

**Files:**
- Create: `src/types/domain.ts`, `src/schemas/inputSchema.ts`, `src/lib/manifestBuilder.ts`, `src/test/manifestBuilder.test.ts`

- [ ] **Step 1: Create failing manifest builder test**

```ts
import { buildManifest } from "../lib/manifestBuilder";
import sample from "./fixtures/sampleTreeGov.json";

test("builds canonical manifest with stable ids and parent links", () => {
  const manifest = buildManifest(sample);
  expect(manifest.items.length).toBeGreaterThan(0);
  expect(manifest.items[0]).toHaveProperty("id");
  expect(manifest.items.some((x) => x.parentId === null)).toBe(true);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- manifestBuilder.test.ts`
Expected: FAIL because `buildManifest` does not exist yet.

- [ ] **Step 3: Implement manifest types, schema, and builder**

```ts
// src/types/domain.ts
export type ItemType = "folder" | "document" | "asset" | "link" | "unknown";

export interface ManifestItem {
  id: string;
  parentId: string | null;
  type: ItemType;
  name: string;
  path: string;
  depth: number;
  sourceSystem: string;
}

export interface Manifest {
  items: ManifestItem[];
  createdAt: string;
}
```

- [ ] **Step 4: Run tests to verify pass**

Run: `npm test -- manifestBuilder.test.ts`
Expected: PASS with canonical manifest assertions.

- [ ] **Step 5: Commit**

```bash
git add src/types/domain.ts src/schemas/inputSchema.ts src/lib/manifestBuilder.ts src/test/manifestBuilder.test.ts src/test/fixtures/sampleTreeGov.json
git commit -m "feat: add canonical manifest model and input validation"
```

## Task 3: Context Schema and Inheritance Engine

**Files:**
- Create: `src/lib/contextEngine.ts`, `src/test/contextEngine.test.ts`
- Modify: `src/types/domain.ts`

- [ ] **Step 1: Create failing context inheritance test**

```ts
import { applyContextInheritance } from "../lib/contextEngine";

test("inherits folder owner and process context to child items", () => {
  const result = applyContextInheritance({
    folderContext: { "root/policy": { owner: "ops", process: "intake" } },
    itemPaths: ["root/policy/doc-a.md"]
  });
  expect(result["root/policy/doc-a.md"].owner).toBe("ops");
  expect(result["root/policy/doc-a.md"].process).toBe("intake");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- contextEngine.test.ts`
Expected: FAIL because `applyContextInheritance` is missing.

- [ ] **Step 3: Implement context types and inheritance logic**

```ts
// src/types/domain.ts
export interface ItemContext {
  purpose?: string;
  audience?: string;
  owner?: string;
  process?: string;
  sourceOfTruth?: "authoritative" | "duplicate" | "draft" | "outdated" | "archive" | "unknown";
  lifecycle?: "active" | "under_review" | "approved" | "retired" | "unknown";
  sensitivity?: "public" | "internal" | "confidential" | "restricted" | "unknown";
}
```

- [ ] **Step 4: Run tests to verify pass**

Run: `npm test -- contextEngine.test.ts`
Expected: PASS with inherited values and explicit child overrides.

- [ ] **Step 5: Commit**

```bash
git add src/types/domain.ts src/lib/contextEngine.ts src/test/contextEngine.test.ts
git commit -m "feat: add context schema and inheritance engine"
```

## Task 4: Rule-Based Analysis Engine

**Files:**
- Create: `src/lib/analysisRules.ts`, `src/test/analysisRules.test.ts`

- [ ] **Step 1: Create failing analysis rule tests**

```ts
import { runAnalysis } from "../lib/analysisRules";

test("flags missing owner as governance risk", () => {
  const result = runAnalysis({
    items: [{ id: "1", name: "Policies", path: "/Policies", owner: undefined }]
  });
  expect(result.findings.some((f) => f.type === "missing_owner")).toBe(true);
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- analysisRules.test.ts`
Expected: FAIL because rule engine is not implemented.

- [ ] **Step 3: Implement scoring and recommendation mapping**

```ts
// analysis output categories
type ScoreCategory =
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
```

- [ ] **Step 4: Run tests to verify pass**

Run: `npm test -- analysisRules.test.ts`
Expected: PASS with findings for missing owner, unknown lifecycle, and missing source-of-truth markers.

- [ ] **Step 5: Commit**

```bash
git add src/lib/analysisRules.ts src/test/analysisRules.test.ts
git commit -m "feat: add rule-based structural analysis and findings"
```

## Task 5: Export Layer

**Files:**
- Create: `src/lib/exporter.ts`, `src/test/exporter.test.ts`

- [ ] **Step 1: Create failing export tests**

```ts
import { buildJsonReport, buildCsvSummary } from "../lib/exporter";

test("creates JSON report with scores and findings", () => {
  const json = buildJsonReport({ scores: { findability: 70 }, findings: [] });
  expect(json).toContain("\"findability\":70");
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- exporter.test.ts`
Expected: FAIL because export functions do not exist.

- [ ] **Step 3: Implement JSON and CSV exports**

```ts
export function buildCsvSummary(rows: Array<Record<string, string | number>>): string {
  const headers = Object.keys(rows[0] ?? {});
  const lines = rows.map((row) => headers.map((h) => JSON.stringify(row[h] ?? "")).join(","));
  return [headers.join(","), ...lines].join("\n");
}
```

- [ ] **Step 4: Run tests to verify pass**

Run: `npm test -- exporter.test.ts`
Expected: PASS for JSON structure and CSV header-row outputs.

- [ ] **Step 5: Commit**

```bash
git add src/lib/exporter.ts src/test/exporter.test.ts
git commit -m "feat: add JSON and CSV export builders"
```

## Task 6: Basic Workflow UI Integration

**Files:**
- Create: `src/components/InputPanel.tsx`, `src/components/TreeView.tsx`, `src/components/ContextEditor.tsx`, `src/components/FindingsPanel.tsx`, `src/components/ExportPanel.tsx`
- Modify: `src/App.tsx`, `src/test/App.flow.test.tsx`

- [ ] **Step 1: Add failing integration test**

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";

test("runs analysis after valid JSON import", async () => {
  render(<App />);
  await userEvent.click(screen.getByRole("button", { name: "Run Analysis" }));
  expect(screen.getByText("Findings")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `npm test -- App.flow.test.tsx`
Expected: FAIL because full workflow controls are not wired.

- [ ] **Step 3: Implement minimal UI workflow**

```tsx
// Flow: import JSON -> build manifest -> edit context -> run analysis -> export
// Keep first UI intentionally simple and text-heavy for fast iteration.
```

- [ ] **Step 4: Run full test suite**

Run: `npm test`
Expected: PASS for all unit and integration tests.

- [ ] **Step 5: Build verification**

Run: `npm run build`
Expected: PASS with production bundle generated and no TypeScript errors.

- [ ] **Step 6: Commit**

```bash
git add src/components src/App.tsx src/test/App.flow.test.tsx
git commit -m "feat: wire sprint-1 analyzer workflow"
```

## Verification Checklist Before Declaring Sprint Complete

Run these commands and verify expected results:

1. `npm test`
   Expected: all tests pass.
2. `npm run build`
   Expected: build succeeds with no TypeScript errors.
3. `npm run dev`
   Expected: app loads locally and supports import, context edits, analysis, and export flow.

## Spec Coverage Check

Coverage against `docs/superpowers/specs/2026-05-09-knowledge-base-analyzer-design.md`:

1. Knowledge Tree Manifest: covered by Task 2.
2. Context Schema with inheritance: covered by Task 3.
3. Rule-based structural analysis: covered by Task 4.
4. Recommendation and findings output: covered by Task 4 and Task 5.
5. Export outputs: covered by Task 5.
6. Basic review workspace: covered by Task 6.
7. Read-only and no full-ingestion behavior: enforced by Scope Lock and input model.

No spec gaps were found for Sprint 1 scope.

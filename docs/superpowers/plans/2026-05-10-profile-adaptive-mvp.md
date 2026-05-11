# Profile-Adaptive MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Sprint 2 so KnowLens supports profile-adaptive assessment, beginner-friendly CSV inventory import, paste-only folder tree import, and scannable profile-aware summaries.

**Architecture:** Keep the existing React, TypeScript, and Vite app. Add small focused domain modules for profiles, import parsing, and assessment summaries, then wire them into the current app state. All import paths must normalize into the existing Knowledge Tree Manifest before analysis.

**Tech Stack:** React 18, TypeScript, Vite, Vitest, Testing Library. CSV and pasted tree text should use local TypeScript parsing with no new dependency. Native `.xlsx` support requires a dependency approval checkpoint before implementation.

---

## Scope Lock For Sprint 2

These decisions are locked unless the user explicitly changes them:

1. Profiles: Individual, Small Team, Organization/Agency.
2. Primary import path: CSV inventory upload or paste.
3. Secondary import path: paste-only folder tree text.
4. `.xlsx` import: dependency-gated. Do not add a spreadsheet parser package until the user approves the dependency.
5. JSON import: compatibility fallback only if cheap to preserve; do not expand JSON as a user-facing Sprint 2 feature.
6. Analysis mode: rule-based only, no AI API calls.
7. Data handling: local and read-only.
8. Assessment output: concise, scannable, and usable; use bullets, numbered next steps, and simple tables instead of long narrative by default.

## Planned File Structure

### New files

- `src/lib/profiles.ts` - profile types, labels, field visibility, and profile wording.
- `src/lib/importers/csvInventoryImporter.ts` - parse CSV inventory text into normalized input tree data.
- `src/lib/importers/treeTextImporter.ts` - parse pasted folder tree text into normalized input tree data.
- `src/lib/importers/importErrors.ts` - shared plain-English import error helpers.
- `src/lib/assessmentSummary.ts` - build concise profile-aware summary sections from analysis results.
- `src/components/ProfileSelector.tsx` - select Individual, Small Team, or Organization/Agency.
- `src/components/ImportPanel.tsx` - profile-aware import UI for CSV inventory and pasted tree text.
- `src/components/AssessmentSummaryPanel.tsx` - scannable summary with bullets, tables, and next steps.
- `src/test/profiles.test.ts`
- `src/test/csvInventoryImporter.test.ts`
- `src/test/treeTextImporter.test.ts`
- `src/test/assessmentSummary.test.ts`

### Modified files

- `src/types/domain.ts` - add optional manifest metadata fields used by imports.
- `src/lib/manifestBuilder.ts` - accept normalized input nodes from new importers without weakening existing validation.
- `src/components/ContextEditor.tsx` - show profile-relevant context fields.
- `src/components/FindingsPanel.tsx` - show profile-aware wording and scannable findings.
- `src/components/ExportPanel.tsx` - include summary fields in export if available.
- `src/App.tsx` - wire profile, import, parsed manifest, analysis gating, and summary state.
- `src/styles.css` - add restrained layout support for profile selector, import choices, and summary tables.
- `src/test/App.flow.test.tsx` - update integration tests around the new flow.
- `README.md` - document Sprint 2 usage.
- `PROJECT-LOG.md` - add Sprint 2 completion notes after implementation and verification.

## Task 1: Profile Model

**Files:**
- Create: `src/lib/profiles.ts`
- Test: `src/test/profiles.test.ts`

- [ ] **Step 1: Write failing profile tests**

```ts
import {
  CONTEXT_FIELDS_BY_PROFILE,
  getProfileCopy,
  PROFILE_OPTIONS,
  type UserProfile
} from "../lib/profiles";

test("defines the three approved user profiles", () => {
  expect(PROFILE_OPTIONS.map((profile) => profile.id)).toEqual([
    "individual",
    "small_team",
    "organization_agency"
  ]);
});

test("organization profile exposes the richest context model", () => {
  expect(CONTEXT_FIELDS_BY_PROFILE.organization_agency).toEqual([
    "purpose",
    "audience",
    "owner",
    "process",
    "sourceOfTruth",
    "lifecycle",
    "sensitivity"
  ]);
});

test("individual profile keeps fields lightweight", () => {
  expect(CONTEXT_FIELDS_BY_PROFILE.individual).toEqual([
    "purpose",
    "audience",
    "lifecycle",
    "sensitivity"
  ]);
});

test("profile copy is plain English", () => {
  const copy = getProfileCopy("small_team" satisfies UserProfile);
  expect(copy.findingTone).toContain("team");
  expect(copy.summaryLabel).toBe("Small Team Assessment");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm.cmd test -- profiles.test.ts`

Expected: FAIL because `src/lib/profiles.ts` does not exist.

- [ ] **Step 3: Implement profile model**

```ts
export type UserProfile = "individual" | "small_team" | "organization_agency";

export type ContextField =
  | "purpose"
  | "audience"
  | "owner"
  | "process"
  | "sourceOfTruth"
  | "lifecycle"
  | "sensitivity";

export interface ProfileOption {
  id: UserProfile;
  label: string;
  description: string;
}

export interface ProfileCopy {
  summaryLabel: string;
  findingTone: string;
  aiReadinessNote: string;
}

export const PROFILE_OPTIONS: ProfileOption[] = [
  {
    id: "individual",
    label: "Individual",
    description: "Personal files, notes, projects, learning material, and life administration."
  },
  {
    id: "small_team",
    label: "Small Team",
    description: "Shared folders, team knowledge, repeated work, and ownership clarity."
  },
  {
    id: "organization_agency",
    label: "Organization/Agency",
    description: "Governance, process alignment, handoffs, source-of-truth risk, and AI-readiness."
  }
];

export const CONTEXT_FIELDS_BY_PROFILE: Record<UserProfile, ContextField[]> = {
  individual: ["purpose", "audience", "lifecycle", "sensitivity"],
  small_team: ["purpose", "audience", "owner", "process", "sourceOfTruth", "lifecycle", "sensitivity"],
  organization_agency: [
    "purpose",
    "audience",
    "owner",
    "process",
    "sourceOfTruth",
    "lifecycle",
    "sensitivity"
  ]
};

const PROFILE_COPY: Record<UserProfile, ProfileCopy> = {
  individual: {
    summaryLabel: "Individual Assessment",
    findingTone: "personal knowledge system",
    aiReadinessNote:
      "AI-readiness is directional only because this assessment reviews structure and metadata, not file contents."
  },
  small_team: {
    summaryLabel: "Small Team Assessment",
    findingTone: "team knowledge system",
    aiReadinessNote:
      "AI-readiness is directional only because shared ownership and source-of-truth details still need human review."
  },
  organization_agency: {
    summaryLabel: "Organization/Agency Assessment",
    findingTone: "organizational knowledge system",
    aiReadinessNote:
      "AI-readiness is directional only because governance, permissions, and lifecycle decisions require human review."
  }
};

export function getProfileCopy(profile: UserProfile): ProfileCopy {
  return PROFILE_COPY[profile];
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm.cmd test -- profiles.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/profiles.ts src/test/profiles.test.ts
git commit -m "Sprint 2: add profile model"
```

## Task 2: CSV Inventory Importer

**Files:**
- Create: `src/lib/importers/importErrors.ts`
- Create: `src/lib/importers/csvInventoryImporter.ts`
- Test: `src/test/csvInventoryImporter.test.ts`

- [ ] **Step 1: Write failing CSV inventory tests**

```ts
import { parseCsvInventory } from "../lib/importers/csvInventoryImporter";

test("parses PowerShell-style inventory CSV into a tree", () => {
  const csv = [
    "FullName,PSIsContainer,LastWriteTime,Length",
    '"C:\\Users\\me\\Knowledge",true,"2026-03-01 10:00:00",',
    '"C:\\Users\\me\\Knowledge\\Projects",true,"2026-03-02 10:00:00",',
    '"C:\\Users\\me\\Knowledge\\Projects\\Plan.docx",false,"2026-03-03 10:00:00",1234'
  ].join("\n");

  const tree = parseCsvInventory(csv);

  expect(tree.name).toBe("Knowledge");
  expect(tree.type).toBe("folder");
  expect(tree.sourceSystem).toBe("inventory");
  expect(tree.children?.[0].name).toBe("Projects");
  expect(tree.children?.[0].children?.[0].name).toBe("Plan.docx");
  expect(tree.children?.[0].children?.[0].type).toBe("document");
});

test("accepts lowercase path column variants", () => {
  const csv = ["path,isFolder", "Root,true", "Root/Notes,false"].join("\n");
  const tree = parseCsvInventory(csv);
  expect(tree.name).toBe("Root");
  expect(tree.children?.[0].name).toBe("Notes");
});

test("throws a plain-English error when path column is missing", () => {
  expect(() => parseCsvInventory("Name,Length\nDoc,12")).toThrowError(
    /could not find a path column/i
  );
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm.cmd test -- csvInventoryImporter.test.ts`

Expected: FAIL because the importer does not exist.

- [ ] **Step 3: Implement shared import error helper**

```ts
export class ImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImportError";
  }
}

export function createImportError(message: string): ImportError {
  return new ImportError(message);
}
```

- [ ] **Step 4: Implement CSV inventory importer**

```ts
import type { InputNode } from "../../schemas/inputSchema";
import { createImportError } from "./importErrors";

type CsvRow = Record<string, string>;

interface MutableNode extends InputNode {
  children: MutableNode[];
}

const PATH_COLUMNS = ["fullname", "full_name", "path", "filepath", "file_path", "location"];
const FOLDER_COLUMNS = ["psiscontainer", "isfolder", "is_folder", "folder", "type"];

function parseCsvLine(line: string): string[] {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];

    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      values.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  values.push(current.trim());
  return values;
}

function parseRows(csvText: string): CsvRow[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw createImportError("The inventory needs a header row and at least one item row.");
  }

  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    return headers.reduce<CsvRow>((row, header, index) => {
      row[header] = values[index] ?? "";
      return row;
    }, {});
  });
}

function normalizeHeader(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

function findColumn(row: CsvRow, candidates: string[]): string | null {
  const entries = Object.keys(row).map((key) => [normalizeHeader(key), key] as const);
  const match = entries.find(([normalized]) => candidates.includes(normalized));
  return match?.[1] ?? null;
}

function splitPath(path: string): string[] {
  return path
    .replace(/^[a-zA-Z]:[\\/]/, "")
    .split(/[\\/]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function isFolderValue(value: string, path: string): boolean {
  const normalized = value.trim().toLowerCase();
  if (["true", "yes", "1", "folder", "directory"].includes(normalized)) {
    return true;
  }
  if (["false", "no", "0", "file", "document"].includes(normalized)) {
    return false;
  }
  return !/\.[a-z0-9]{1,10}$/i.test(path);
}

function getOrCreateChild(parent: MutableNode, name: string, type: string): MutableNode {
  const existing = parent.children.find((child) => child.name === name);
  if (existing) {
    if (existing.type === "unknown" && type !== "unknown") {
      existing.type = type;
    }
    return existing;
  }

  const child: MutableNode = {
    name,
    type,
    sourceSystem: "inventory",
    children: []
  };
  parent.children.push(child);
  return child;
}

function pruneEmptyChildren(node: MutableNode): InputNode {
  return {
    name: node.name,
    type: node.type,
    sourceSystem: node.sourceSystem,
    children: node.children.length > 0 ? node.children.map(pruneEmptyChildren) : undefined
  };
}

export function parseCsvInventory(csvText: string): InputNode {
  const rows = parseRows(csvText);
  const pathColumn = findColumn(rows[0], PATH_COLUMNS);
  if (!pathColumn) {
    throw createImportError(
      "Could not find a path column. Use a column named FullName, Path, FilePath, or Location."
    );
  }

  const folderColumn = findColumn(rows[0], FOLDER_COLUMNS);
  const pathParts = rows.map((row) => splitPath(row[pathColumn])).filter((parts) => parts.length > 0);
  if (pathParts.length === 0) {
    throw createImportError("The inventory did not contain any usable paths.");
  }

  const shortestPath = pathParts.reduce((shortest, parts) =>
    parts.length < shortest.length ? parts : shortest
  );
  const root: MutableNode = {
    name: shortestPath[shortestPath.length - 1],
    type: "folder",
    sourceSystem: "inventory",
    children: []
  };

  for (const row of rows) {
    const parts = splitPath(row[pathColumn]);
    const rootIndex = parts.indexOf(root.name);
    const relativeParts = rootIndex >= 0 ? parts.slice(rootIndex + 1) : parts.slice(1);
    let current = root;

    relativeParts.forEach((part, index) => {
      const isLast = index === relativeParts.length - 1;
      const type = isLast && !isFolderValue(folderColumn ? row[folderColumn] : "", part) ? "document" : "folder";
      current = getOrCreateChild(current, part, type);
    });
  }

  return pruneEmptyChildren(root);
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npm.cmd test -- csvInventoryImporter.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/lib/importers/importErrors.ts src/lib/importers/csvInventoryImporter.ts src/test/csvInventoryImporter.test.ts
git commit -m "Sprint 2: add CSV inventory importer"
```

## Task 3: Paste-Only Tree Text Importer

**Files:**
- Create: `src/lib/importers/treeTextImporter.ts`
- Test: `src/test/treeTextImporter.test.ts`

- [ ] **Step 1: Write failing tree text tests**

```ts
import { parseTreeText } from "../lib/importers/treeTextImporter";

test("parses pasted Windows tree output into a folder tree", () => {
  const text = [
    "Folder PATH listing for volume Windows",
    "C:.",
    "├───Knowledge",
    "│   ├───Projects",
    "│   │   └───Archive",
    "│   └───Notes"
  ].join("\n");

  const tree = parseTreeText(text);

  expect(tree.name).toBe("Knowledge");
  expect(tree.type).toBe("folder");
  expect(tree.children?.[0].name).toBe("Projects");
  expect(tree.children?.[0].children?.[0].name).toBe("Archive");
  expect(tree.children?.[1].name).toBe("Notes");
});

test("parses mojibake tree output copied from a mismatched encoding", () => {
  const text = ["C:.", "â”œâ”€â”€â”€Knowledge", "â”‚   â””â”€â”€â”€Notes"].join("\n");
  const tree = parseTreeText(text);
  expect(tree.name).toBe("Knowledge");
  expect(tree.children?.[0].name).toBe("Notes");
});

test("throws a plain-English error when no tree entries are found", () => {
  expect(() => parseTreeText("No folders here")).toThrowError(/could not find folder tree lines/i);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm.cmd test -- treeTextImporter.test.ts`

Expected: FAIL because `treeTextImporter.ts` does not exist.

- [ ] **Step 3: Implement tree text importer**

```ts
import type { InputNode } from "../../schemas/inputSchema";
import { createImportError } from "./importErrors";

interface TreeEntry {
  depth: number;
  name: string;
}

interface MutableNode extends InputNode {
  children: MutableNode[];
}

function extractEntry(line: string): TreeEntry | null {
  if (!/[├└â]/.test(line)) {
    return null;
  }

  const normalized = line
    .replaceAll("â”‚", "│")
    .replaceAll("â”œ", "├")
    .replaceAll("â””", "└")
    .replaceAll("â”€", "─");

  const markerIndex = Math.max(normalized.lastIndexOf("├"), normalized.lastIndexOf("└"));
  if (markerIndex < 0) {
    return null;
  }

  const prefix = normalized.slice(0, markerIndex);
  const depth = (prefix.match(/[│]/g) ?? []).length;
  const name = normalized
    .slice(markerIndex + 1)
    .replace(/[─]+/g, "")
    .trim();

  if (!name) {
    return null;
  }

  return { depth, name };
}

function pruneEmptyChildren(node: MutableNode): InputNode {
  return {
    name: node.name,
    type: "folder",
    sourceSystem: "tree-text",
    children: node.children.length > 0 ? node.children.map(pruneEmptyChildren) : undefined
  };
}

export function parseTreeText(text: string): InputNode {
  const entries = text
    .split(/\r?\n/)
    .map(extractEntry)
    .filter((entry): entry is TreeEntry => entry !== null);

  if (entries.length === 0) {
    throw createImportError(
      "Could not find folder tree lines. Paste output that includes tree branches like ├─── or └───."
    );
  }

  const rootEntry = entries[0];
  const root: MutableNode = {
    name: rootEntry.name,
    type: "folder",
    sourceSystem: "tree-text",
    children: []
  };
  const stack: MutableNode[] = [root];

  for (const entry of entries.slice(1)) {
    const node: MutableNode = {
      name: entry.name,
      type: "folder",
      sourceSystem: "tree-text",
      children: []
    };
    const parent = stack[entry.depth] ?? root;
    parent.children.push(node);
    stack[entry.depth + 1] = node;
    stack.length = entry.depth + 2;
  }

  return pruneEmptyChildren(root);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm.cmd test -- treeTextImporter.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/importers/treeTextImporter.ts src/test/treeTextImporter.test.ts
git commit -m "Sprint 2: add pasted tree text importer"
```

## Task 4: Profile-Aware Assessment Summary

**Files:**
- Create: `src/lib/assessmentSummary.ts`
- Test: `src/test/assessmentSummary.test.ts`

- [ ] **Step 1: Write failing summary tests**

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm.cmd test -- assessmentSummary.test.ts`

Expected: FAIL because `assessmentSummary.ts` does not exist.

- [ ] **Step 3: Implement assessment summary builder**

```ts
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
  return category.replaceAll("_", " ");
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm.cmd test -- assessmentSummary.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/assessmentSummary.ts src/test/assessmentSummary.test.ts
git commit -m "Sprint 2: add profile-aware assessment summary"
```

## Task 5: Profile Selector and Adaptive Context Fields

**Files:**
- Create: `src/components/ProfileSelector.tsx`
- Modify: `src/components/ContextEditor.tsx`
- Test: `src/test/App.flow.test.tsx`

- [ ] **Step 1: Add failing integration test for profile selection and context fields**

Append this test to `src/test/App.flow.test.tsx`:

```tsx
test("profile selection adapts visible context fields", () => {
  render(<App />);

  expect(screen.getByLabelText("Profile")).toBeInTheDocument();
  expect(screen.queryByLabelText("Owner")).not.toBeInTheDocument();

  fireEvent.change(screen.getByLabelText("Profile"), {
    target: { value: "small_team" }
  });

  expect(screen.getByLabelText("Owner")).toBeInTheDocument();
  expect(screen.getByLabelText("Process")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm.cmd test -- App.flow.test.tsx`

Expected: FAIL because `Profile` selector does not exist.

- [ ] **Step 3: Create ProfileSelector component**

```tsx
import { PROFILE_OPTIONS, type UserProfile } from "../lib/profiles";

interface ProfileSelectorProps {
  value: UserProfile;
  onChange: (profile: UserProfile) => void;
}

export default function ProfileSelector(props: ProfileSelectorProps) {
  return (
    <section className="panel">
      <h2>1. Choose Profile</h2>
      <label htmlFor="profile-select">Profile</label>
      <select
        id="profile-select"
        value={props.value}
        onChange={(event) => props.onChange(event.target.value as UserProfile)}
      >
        {PROFILE_OPTIONS.map((profile) => (
          <option key={profile.id} value={profile.id}>
            {profile.label}
          </option>
        ))}
      </select>
      <p className="helper-text">
        {PROFILE_OPTIONS.find((profile) => profile.id === props.value)?.description}
      </p>
    </section>
  );
}
```

- [ ] **Step 4: Modify ContextEditor to accept visible fields**

Update `src/components/ContextEditor.tsx` so its props include:

```ts
import type { ContextField } from "../lib/profiles";

interface ContextEditorProps {
  paths: string[];
  contextByPath: Record<string, ItemContext>;
  visibleFields: ContextField[];
  onSaveContext: (path: string, context: ItemContext) => void;
}
```

Then render each existing field only when `props.visibleFields.includes("<fieldName>")` is true. Keep the existing labels unchanged for fields that remain visible: `Purpose`, `Audience`, `Owner`, `Process`, `Source of Truth`, `Lifecycle`, and `Sensitivity`.

- [ ] **Step 5: Wire profile state in App**

In `src/App.tsx`, import:

```ts
import ProfileSelector from "./components/ProfileSelector";
import { CONTEXT_FIELDS_BY_PROFILE, type UserProfile } from "./lib/profiles";
```

Add state:

```ts
const [profile, setProfile] = useState<UserProfile>("individual");
```

Render `ProfileSelector` before the import panel:

```tsx
<ProfileSelector value={profile} onChange={setProfile} />
```

Pass visible fields to `ContextEditor`:

```tsx
visibleFields={CONTEXT_FIELDS_BY_PROFILE[profile]}
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npm.cmd test -- App.flow.test.tsx`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/components/ProfileSelector.tsx src/components/ContextEditor.tsx src/App.tsx src/test/App.flow.test.tsx
git commit -m "Sprint 2: add profile selector and adaptive context fields"
```

## Task 6: Import Panel and Analysis Gating

**Files:**
- Create: `src/components/ImportPanel.tsx`
- Modify: `src/App.tsx`
- Test: `src/test/App.flow.test.tsx`

- [ ] **Step 1: Add failing integration test for CSV and tree imports**

Append this test to `src/test/App.flow.test.tsx`:

```tsx
test("imports CSV inventory and prevents empty analysis before import", () => {
  render(<App />);

  expect(screen.getByRole("button", { name: "Run Analysis" })).toBeDisabled();

  fireEvent.change(screen.getByLabelText("Import Type"), {
    target: { value: "csv_inventory" }
  });
  fireEvent.change(screen.getByLabelText("CSV Inventory"), {
    target: {
      value: [
        "FullName,PSIsContainer",
        '"C:\\Users\\me\\Knowledge",true',
        '"C:\\Users\\me\\Knowledge\\Projects",true'
      ].join("\n")
    }
  });
  fireEvent.click(screen.getByRole("button", { name: "Import Structure" }));

  expect(screen.getByText(/Imported 2 items/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Run Analysis" })).not.toBeDisabled();
});

test("imports pasted folder tree text", () => {
  render(<App />);

  fireEvent.change(screen.getByLabelText("Import Type"), {
    target: { value: "tree_text" }
  });
  fireEvent.change(screen.getByLabelText("Folder Tree Text"), {
    target: { value: ["C:.", "├───Knowledge", "│   └───Notes"].join("\n") }
  });
  fireEvent.click(screen.getByRole("button", { name: "Import Structure" }));

  expect(screen.getByText(/Imported 2 items/i)).toBeInTheDocument();
  expect(screen.getByText("/knowledge/notes")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm.cmd test -- App.flow.test.tsx`

Expected: FAIL because the new import UI does not exist and Run Analysis is not disabled.

- [ ] **Step 3: Create ImportPanel component**

```tsx
type ImportType = "csv_inventory" | "tree_text";

interface ImportPanelProps {
  importType: ImportType;
  csvText: string;
  treeText: string;
  errorMessage: string | null;
  importedItemCount: number;
  onImportTypeChange: (importType: ImportType) => void;
  onCsvTextChange: (value: string) => void;
  onTreeTextChange: (value: string) => void;
  onImport: () => void;
}

export type { ImportType };

export default function ImportPanel(props: ImportPanelProps) {
  return (
    <section className="panel">
      <h2>2. Import Structure</h2>
      <label htmlFor="import-type">Import Type</label>
      <select
        id="import-type"
        value={props.importType}
        onChange={(event) => props.onImportTypeChange(event.target.value as ImportType)}
      >
        <option value="csv_inventory">CSV Inventory</option>
        <option value="tree_text">Folder Tree Text</option>
      </select>

      {props.importType === "csv_inventory" ? (
        <>
          <label htmlFor="csv-inventory">CSV Inventory</label>
          <textarea
            id="csv-inventory"
            className="text-area"
            value={props.csvText}
            onChange={(event) => props.onCsvTextChange(event.target.value)}
          />
        </>
      ) : (
        <>
          <label htmlFor="folder-tree-text">Folder Tree Text</label>
          <textarea
            id="folder-tree-text"
            className="text-area"
            value={props.treeText}
            onChange={(event) => props.onTreeTextChange(event.target.value)}
          />
        </>
      )}

      <button type="button" onClick={props.onImport}>
        Import Structure
      </button>
      {props.importedItemCount > 0 ? <p>Imported {props.importedItemCount} items.</p> : null}
      {props.errorMessage ? <p className="error-text">{props.errorMessage}</p> : null}
    </section>
  );
}
```

- [ ] **Step 4: Wire import panel in App**

Replace `InputPanel` usage in `src/App.tsx` with `ImportPanel`. Keep `InputPanel.tsx` in the repo only if JSON compatibility fallback is still used; otherwise remove it in a later cleanup task after tests are updated.

Add imports:

```ts
import ImportPanel, { type ImportType } from "./components/ImportPanel";
import { parseCsvInventory } from "./lib/importers/csvInventoryImporter";
import { parseTreeText } from "./lib/importers/treeTextImporter";
```

Add state:

```ts
const [importType, setImportType] = useState<ImportType>("csv_inventory");
const [csvText, setCsvText] = useState("");
const [treeText, setTreeText] = useState("");
```

Add handler:

```ts
function resetAfterImport(nextManifest: Manifest): void {
  setManifest(nextManifest);
  setFolderContext({});
  setImportError(null);
  setAnalysisResult(null);
  setHasRunAnalysis(false);
  setJsonReport("");
  setCsvSummary("");
  setContextEditorResetKey((previous) => previous + 1);
}

function handleImportStructure(): void {
  try {
    const inputTree =
      importType === "csv_inventory" ? parseCsvInventory(csvText) : parseTreeText(treeText);
    resetAfterImport(buildManifest(inputTree));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to import structure.";
    setImportError(message);
  }
}
```

Render:

```tsx
<ImportPanel
  importType={importType}
  csvText={csvText}
  treeText={treeText}
  errorMessage={importError}
  importedItemCount={manifest?.items.length ?? 0}
  onImportTypeChange={setImportType}
  onCsvTextChange={setCsvText}
  onTreeTextChange={setTreeText}
  onImport={handleImportStructure}
/>
```

Disable Run Analysis:

```tsx
<button type="button" onClick={handleRunAnalysis} disabled={!manifest}>
  Run Analysis
</button>
```

- [ ] **Step 5: Update old JSON-flow tests**

Replace old `Import JSON` interactions in `src/test/App.flow.test.tsx` with CSV import setup:

```tsx
function importBasicCsv(): void {
  fireEvent.change(screen.getByLabelText("Import Type"), {
    target: { value: "csv_inventory" }
  });
  fireEvent.change(screen.getByLabelText("CSV Inventory"), {
    target: {
      value: [
        "FullName,PSIsContainer",
        '"C:\\Users\\me\\Knowledge",true',
        '"C:\\Users\\me\\Knowledge\\Policies",true',
        '"C:\\Users\\me\\Knowledge\\Policies\\Handbook.docx",false'
      ].join("\n")
    }
  });
  fireEvent.click(screen.getByRole("button", { name: "Import Structure" }));
}
```

Use `importBasicCsv()` anywhere the old tests clicked `Import JSON`.

- [ ] **Step 6: Run test to verify it passes**

Run: `npm.cmd test -- App.flow.test.tsx`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/components/ImportPanel.tsx src/App.tsx src/test/App.flow.test.tsx
git commit -m "Sprint 2: add profile-aware import workflow"
```

## Task 7: Findings Panel and Assessment Summary UI

**Files:**
- Create: `src/components/AssessmentSummaryPanel.tsx`
- Modify: `src/components/FindingsPanel.tsx`
- Modify: `src/App.tsx`
- Test: `src/test/App.flow.test.tsx`

- [ ] **Step 1: Add failing integration test for scannable summary**

Append this test to `src/test/App.flow.test.tsx`:

```tsx
test("shows a scannable profile-aware assessment summary", () => {
  render(<App />);

  fireEvent.change(screen.getByLabelText("Profile"), {
    target: { value: "organization_agency" }
  });
  fireEvent.change(screen.getByLabelText("CSV Inventory"), {
    target: {
      value: [
        "FullName,PSIsContainer",
        '"C:\\Users\\me\\Knowledge",true',
        '"C:\\Users\\me\\Knowledge\\Policies",true'
      ].join("\n")
    }
  });
  fireEvent.click(screen.getByRole("button", { name: "Import Structure" }));
  fireEvent.click(screen.getByRole("button", { name: "Run Analysis" }));

  expect(screen.getByText("Organization/Agency Assessment")).toBeInTheDocument();
  expect(screen.getByText("Key Metrics")).toBeInTheDocument();
  expect(screen.getByText("Priority Risks")).toBeInTheDocument();
  expect(screen.getByText("Next Steps")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm.cmd test -- App.flow.test.tsx`

Expected: FAIL because summary UI does not exist.

- [ ] **Step 3: Create AssessmentSummaryPanel**

```tsx
import type { AssessmentSummary } from "../lib/assessmentSummary";

interface AssessmentSummaryPanelProps {
  summary: AssessmentSummary;
}

export default function AssessmentSummaryPanel(props: AssessmentSummaryPanelProps) {
  return (
    <section className="panel">
      <h2>{props.summary.title}</h2>

      <h3>Key Metrics</h3>
      <table className="summary-table">
        <tbody>
          {props.summary.keyMetrics.map((metric) => (
            <tr key={metric.label}>
              <th scope="row">{metric.label}</th>
              <td>{metric.value}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Priority Risks</h3>
      <ul className="simple-list">
        {props.summary.priorityRisks.map((risk) => (
          <li key={risk}>{risk}</li>
        ))}
      </ul>

      <h3>Questions To Resolve</h3>
      <ol className="simple-list">
        {props.summary.questionsToResolve.map((question) => (
          <li key={question}>{question}</li>
        ))}
      </ol>

      <h3>Next Steps</h3>
      <ol className="simple-list">
        {props.summary.nextSteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>

      <p className="helper-text">{props.summary.aiReadinessNote}</p>
    </section>
  );
}
```

- [ ] **Step 4: Wire summary into App**

In `src/App.tsx`, import:

```ts
import AssessmentSummaryPanel from "./components/AssessmentSummaryPanel";
import { buildAssessmentSummary, type AssessmentSummary } from "./lib/assessmentSummary";
```

Add state:

```ts
const [assessmentSummary, setAssessmentSummary] = useState<AssessmentSummary | null>(null);
```

In `handleRunAnalysis`, after `const result = runAnalysis({ items: analysisItems });`, add:

```ts
setAssessmentSummary(
  buildAssessmentSummary({
    profile,
    manifestItemCount: manifestItems.length,
    result
  })
);
```

Clear `assessmentSummary` anywhere `analysisResult` is cleared.

Render before `FindingsPanel`:

```tsx
{assessmentSummary ? <AssessmentSummaryPanel summary={assessmentSummary} /> : null}
```

- [ ] **Step 5: Make FindingsPanel more scannable**

Update `src/components/FindingsPanel.tsx` to keep scores and recommendations compact:

```tsx
import type { AnalysisResult } from "../lib/analysisRules";

interface FindingsPanelProps {
  result: AnalysisResult;
}

function formatLabel(value: string): string {
  return value.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function FindingsPanel(props: FindingsPanelProps) {
  return (
    <section className="panel">
      <h2>Detailed Findings</h2>
      <h3>Scores</h3>
      <table className="summary-table">
        <tbody>
          {Object.entries(props.result.scores).map(([category, score]) => (
            <tr key={category}>
              <th scope="row">{formatLabel(category)}</th>
              <td>{score.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Recommendations</h3>
      {props.result.findings.length === 0 ? (
        <p>No findings generated.</p>
      ) : (
        <ul className="simple-list">
          {props.result.findings.slice(0, 25).map((finding, index) => (
            <li key={`${finding.itemId}:${finding.type}:${index}`}>
              <strong>{formatLabel(finding.type)}</strong> - {finding.path}: {finding.recommendation}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npm.cmd test -- App.flow.test.tsx`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/components/AssessmentSummaryPanel.tsx src/components/FindingsPanel.tsx src/App.tsx src/test/App.flow.test.tsx
git commit -m "Sprint 2: add scannable assessment summary"
```

## Task 8: Exports, Styles, and Documentation

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/styles.css`
- Modify: `README.md`
- Modify: `PROJECT-LOG.md`
- Test: `src/test/exporter.test.ts`, `src/test/App.flow.test.tsx`

- [ ] **Step 1: Add failing export flow assertion**

In the existing export test in `src/test/App.flow.test.tsx`, after building exports, assert the report includes profile and summary data:

```tsx
const parsedReport = JSON.parse((screen.getByLabelText("JSON Report") as HTMLTextAreaElement).value);
expect(parsedReport.profile).toBeDefined();
expect(parsedReport.assessmentSummary).toBeDefined();
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm.cmd test -- App.flow.test.tsx`

Expected: FAIL because exports do not include profile or assessment summary.

- [ ] **Step 3: Include profile and summary in exports**

In `src/App.tsx`, update the export report object:

```ts
const report = {
  generatedAt: new Date().toISOString(),
  profile,
  manifestItemCount: manifest?.items.length ?? 0,
  assessmentSummary,
  scores: analysisResult.scores,
  findings: analysisResult.findings
};
```

- [ ] **Step 4: Add restrained table and helper styles**

Append to `src/styles.css`:

```css
.helper-text {
  color: #4b5563;
  font-size: 0.95rem;
  line-height: 1.4;
}

.summary-table {
  border-collapse: collapse;
  width: 100%;
}

.summary-table th,
.summary-table td {
  border-bottom: 1px solid #d1d5db;
  padding: 0.5rem;
  text-align: left;
  vertical-align: top;
}

.summary-table th {
  width: 35%;
}
```

- [ ] **Step 5: Update README usage notes**

Add this section to `README.md`:

```md
## Sprint 2 MVP Workflow

1. Choose a profile: Individual, Small Team, or Organization/Agency.
2. Import a knowledge structure using CSV inventory text or pasted folder tree text.
3. Review the parsed tree.
4. Add context where useful.
5. Run analysis.
6. Review the assessment summary and detailed findings.
7. Export the report.

The app analyzes structure and metadata only. It does not read document contents.
```

- [ ] **Step 6: Update PROJECT-LOG after verification**

Add a new section to `PROJECT-LOG.md` only after tests and build pass:

```md
## 2026-05-10 - Sprint 2 Profile-Adaptive MVP Complete

### Completed

- Added profile selection for Individual, Small Team, and Organization/Agency.
- Added CSV inventory import.
- Added paste-only folder tree text import.
- Added profile-adaptive context fields.
- Added scannable assessment summary output.
- Preserved local/read-only processing.

### Verification Run

- Command: `npm.cmd test`
  - Result: PASS.
- Command: `npm.cmd run build`
  - Result: PASS.

### Pending

- Decide whether to add native `.xlsx` import with an approved browser-side spreadsheet parsing dependency.
- Plan future drag-and-drop upload support.
```

- [ ] **Step 7: Run targeted tests**

Run: `npm.cmd test -- App.flow.test.tsx exporter.test.ts`

Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add src/App.tsx src/styles.css README.md PROJECT-LOG.md src/test/App.flow.test.tsx
git commit -m "Sprint 2: update exports and documentation"
```

## Task 9: XLSX Dependency Decision Checkpoint

**Files:**
- No files changed unless the user approves adding a dependency.

- [ ] **Step 1: Present dependency decision to user**

Explain:

```text
CSV inventory import is implemented without adding dependencies. Native .xlsx import requires adding a browser-side spreadsheet parser dependency. That affects security review, bundle size, and public website performance. Do you want Sprint 2 to include native .xlsx import now, or should Excel users save/export as CSV for this sprint?
```

- [ ] **Step 2: If user says no, skip native XLSX**

No code change. Keep README clear that CSV inventory is the Sprint 2 supported spreadsheet path.

- [ ] **Step 3: If user says yes, create a separate implementation plan addendum**

Create `docs/superpowers/plans/2026-05-10-xlsx-import-addendum.md` covering:

- dependency choice
- dependency install command
- parser tests
- UI changes
- security and bundle-size notes
- final verification

Do not install the dependency until the user approves the addendum.

## Task 10: Final Verification

**Files:**
- May modify `PROJECT-LOG.md` if verification results differ from expected output.

- [ ] **Step 1: Run full tests**

Run: `npm.cmd test`

Expected: PASS, including all existing Sprint 1 tests and new Sprint 2 tests.

- [ ] **Step 2: Run production build**

Run: `npm.cmd run build`

Expected: PASS, production build completes successfully.

- [ ] **Step 3: Inspect git status**

Run: `git status --short`

Expected: only intended Sprint 2 files changed before final commit, or clean after final commit.

- [ ] **Step 4: Commit any verification doc update**

If `PROJECT-LOG.md` was updated after final verification:

```bash
git add PROJECT-LOG.md
git commit -m "Sprint 2: record verification results"
```


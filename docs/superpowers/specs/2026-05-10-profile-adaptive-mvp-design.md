# Profile-Adaptive MVP Design

Date: 2026-05-10

## 1. Purpose

Sprint 2 should turn KnowLens from a JSON-only technical foundation into a lightweight public-facing assessment tool that can serve individuals, small teams, and small to mid-sized organizations.

The product should remain a process-aware knowledge structure analyzer. It should not ingest full document contents, promise a complete consulting answer, or require users to understand technical formats before they can begin. The first public-facing experience should help users see high-level patterns in their knowledge structure and decide what needs human attention.

## 2. Product Direction

KnowLens should be flexible enough for:

- An individual organizing personal files, notes, projects, learning material, or life administration.
- A small team or small company trying to understand shared folders, ownership, repeated work, and source-of-truth confusion.
- A small to mid-sized organization or agency reviewing process alignment, governance, handoffs, and AI-readiness.

The full knowledge management and process-aware assessment model should remain underneath the product. The user interface should adapt based on the profile selected by the user, so the tool stays approachable without weakening the methodology.

## 3. Sprint 2 Outcome

Sprint 2 should deliver a profile-adaptive MVP layer.

MVP means Minimum Viable Product. In plain English, it is the smallest useful version that proves the product direction without trying to build every future feature.

The Sprint 2 user should be able to:

1. Choose a profile: Individual, Small Team, or Organization/Agency.
2. Provide a knowledge structure through a non-technical import path.
3. Review a parsed tree or inventory before analysis.
4. Add only the context fields that are relevant to the selected profile.
5. Run a high-level assessment.
6. Read profile-aware findings and a plain-English summary.
7. Export useful results without exposing document contents.

## 4. Profiles

### Individual

This profile is for personal files, notes, projects, creative work, learning systems, and life administration.

The experience should emphasize:

- Folder clarity.
- Mixed-purpose areas.
- Stale or forgotten areas.
- Repeated or confusing names.
- Missing purpose.
- Basic sensitivity awareness.
- Personal AI-readiness, framed cautiously.

Fields should be lightweight. Ownership should usually default to the user unless they choose otherwise.

### Small Team

This profile is for shared folders, small business operations, team documentation, and cross-functional work.

The experience should emphasize:

- Clear owner or accountable role.
- Shared source-of-truth status.
- Team handoffs.
- Repeated work.
- Draft versus approved materials.
- Missing process context.
- Areas that may slow onboarding or delivery.

Fields should support owner, audience, process, source-of-truth status, lifecycle status, and sensitivity.

### Organization/Agency

This profile is for small to mid-sized organizations, agencies, departments, programs, and operational units.

The experience should emphasize:

- Governance risk.
- Process alignment.
- Department or program ownership.
- Handoffs between teams or roles.
- Lifecycle clarity.
- Decision-support gaps.
- Source-of-truth risk.
- AI-readiness based on knowledge structure, not document content.

Fields should expose the richest version of the context model while still allowing users to skip unknown items.

## 5. Input Workflow

Sprint 1 used JSON as the first input format to reduce parser complexity and prove the internal manifest foundation. Sprint 2 should make the normal user path more approachable.

Sprint 2 should support two primary input paths:

1. Excel or CSV inventory.
2. Paste-only folder tree text.

JSON should not be treated as a Sprint 2 user-facing feature. If the current JSON import is inexpensive to preserve as an internal or advanced fallback, it may remain available behind clear wording. Sprint 2 should not spend meaningful effort expanding JSON import unless needed for compatibility with existing tests or data flow.

### Excel or CSV Inventory

This should be the preferred import path for richer assessment.

The MVP parser should support inventory files with columns similar to:

- Full path.
- Folder/file indicator.
- Last modified date.
- File size.

Known example columns include:

- `FullName`
- `PSIsContainer`
- `LastWriteTime`
- `Length`

The parser should normalize these into the existing Knowledge Tree Manifest. It should not read document contents.

CSV support should be treated as the simplest baseline because browsers can read CSV text without a large dependency. Native `.xlsx` support may require a browser-side spreadsheet parsing library. That dependency choice should be reviewed during implementation planning for security, bundle size, maintainability, and public website performance.

### Paste-Only Folder Tree Text

This should be the lightweight fallback path for users who can paste a folder tree but do not have a spreadsheet inventory.

The MVP should support pasted text similar to a Windows `tree` command output. The parser should extract folder hierarchy where possible and produce a manifest with limited metadata.

This import path should be labeled as a basic structure assessment because tree text usually lacks file size, modified date, lifecycle, ownership, and source-of-truth metadata.

### Future Upload Handling

The Sprint 2 architecture should separate data entry from parsing.

In plain English, the app should not hard-code the parser to the text area or file input. The same parser should be reusable later when the product adds drag-and-drop upload for `.xlsx`, `.csv`, `.txt`, or `.md` files.

The likely future import flow is:

1. User selects profile.
2. User drags in or selects a file.
3. App identifies the import type.
4. App parses the file into the same internal manifest.
5. User reviews the parsed structure.
6. App runs the same analysis pipeline.

## 6. Architecture

Sprint 2 should keep the existing local React, TypeScript, and Vite app structure.

The core architecture should remain:

1. Input adapters.
2. Manifest builder.
3. Context layer.
4. Analysis rules.
5. Export layer.

Sprint 2 should add:

- Profile definitions.
- Profile-aware field visibility.
- Inventory import parser.
- Tree text parser.
- Import type selection.
- Parsed input review state.
- Profile-aware finding explanations.
- Plain-English assessment summary.

All import types should normalize into the same Knowledge Tree Manifest before analysis. This prevents the app from developing separate analysis paths for each file type.

## 7. Data Handling and Privacy

Sprint 2 must preserve the local and read-only processing model.

The app should continue to avoid document content ingestion. It should analyze folder names, paths, file metadata, and user-provided context. This supports privacy and keeps the tool lightweight enough for public website use.

If the product later accepts uploads on a hosted website, the privacy model must be revisited before release. The public UI must clearly state whether processing happens locally in the browser or whether files are uploaded to a server.

## 8. Analysis and Reporting

Sprint 2 should produce high-level insight, not exhaustive consulting answers.

Findings should be profile-aware. The same structural signal may be explained differently depending on the selected profile.

Examples:

- Individual: "This folder may mix different life areas, which can make it harder to find things later."
- Small Team: "This shared area may need a clear owner so staff know who keeps it current."
- Organization/Agency: "This area may create governance or handoff risk because ownership and lifecycle status are unclear."

The assessment summary should include:

- Overall structure health.
- Most important risks.
- Questions to resolve.
- Suggested next steps.
- AI-readiness caution where relevant.

The summary should avoid certainty that the tool cannot support from structure and metadata alone.

The user-facing assessment should be easy to scan and act on. Narrative is allowed when it clarifies the finding, but the output should not become a long report by default. The MVP should favor concise headings, bullets, numbered next steps, and simple tables where they make the insight easier to use.

## 9. Out of Scope for Sprint 2

Sprint 2 should not include:

- Drag-and-drop upload implementation.
- Full hosted website deployment.
- User accounts.
- Cloud storage.
- External system connectors.
- AI-generated analysis.
- Full document content ingestion.
- A complete consultant report builder.
- Complex scoring calibration against real client examples.
- Broad file cleanup or automatic reorganization.

## 10. Production Risks

Primary risks to track:

- Non-technical users may still struggle to create an inventory file.
- Spreadsheet column names may vary across operating systems, scripts, and export methods.
- Native `.xlsx` parsing may require adding a dependency, which should be reviewed before implementation.
- Folder names and file names may reveal sensitive information even without file contents.
- The profile system may hide important fields if the defaults are too aggressive.
- Findings may appear more certain than the available data supports.
- Tree text parsing can be brittle if pasted output varies widely.
- Future upload support could change the privacy and security model if files leave the user's browser.

## 11. Testing Strategy

Before Sprint 2 is marked complete, tests should verify:

- Profile selection changes visible fields and wording.
- Excel/CSV-style inventory rows convert into the canonical manifest.
- Folder tree pasted text converts into the canonical manifest.
- Unsupported or malformed input shows plain-English validation errors.
- Analysis cannot run before a valid import, or shows a clear empty state.
- Profile-aware summary output changes by selected profile.
- Existing JSON-based tests continue to pass if JSON remains as a compatibility fallback.
- Export still produces valid JSON and CSV output.

The final verification should include:

- `npm.cmd test`
- `npm.cmd run build`

## 12. Recommended Implementation Sequence

1. Add profile types and profile configuration.
2. Update the UI to select a profile before analysis.
3. Add import type selection.
4. Add inventory parser for Excel/CSV-shaped rows.
5. Add paste-only tree text parser.
6. Normalize both import paths into the existing manifest model.
7. Add parsed structure review and validation messages.
8. Adapt context fields by profile.
9. Adapt finding explanations and assessment summary by profile.
10. Update tests.
11. Update README and PROJECT-LOG.

## 13. Acceptance Criteria

Sprint 2 is complete when:

- A user can select Individual, Small Team, or Organization/Agency.
- A user can import an Excel/CSV inventory and receive a parsed manifest.
- A user can paste folder tree text and receive a parsed manifest.
- The app explains validation problems in plain English.
- Context fields adapt to the selected profile.
- Findings and the assessment summary adapt to the selected profile.
- The app prevents confusing empty analysis before import.
- All processing remains local and read-only.
- Tests pass.
- Production build passes.

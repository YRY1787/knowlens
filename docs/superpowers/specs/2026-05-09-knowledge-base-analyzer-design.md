# Knowledge Base Analyzer Design

Date: 2026-05-09

## 1. Purpose

The Knowledge Base Analyzer is a process-aware knowledge structure assessment tool. It helps organizations understand whether their knowledge base supports real work, reliable decisions, project delivery, and safe AI use.

The product is not a document ingestion platform. It should not require copying or processing an entire client knowledge base, because many client repositories will be too large, too sensitive, or too poorly structured for that to be practical.

Instead, the first version will analyze the decision tree of the knowledge base: folders, document locations, naming patterns, metadata, ownership signals, lifecycle status, and user-provided context. The system will evaluate how well the knowledge structure supports a dependable source of truth, findability, governance, process handoffs, and future AI retrieval.

## 2. Methodology Anchor

The product should reflect Angelo Salazar's systems-first consulting methodology:

1. Knowledge Management as the foundation.
2. Project Management as the operating engine.
3. AI as the safe multiplier.

The analyzer should never reduce knowledge management to file organization alone. The core lens is process-aware KM: understanding where knowledge is needed, where it is created, who uses it, who owns it, where it changes hands, and where it breaks down.

AI-readiness should be evaluated only after the knowledge foundation is assessed. The product should reinforce the principle that AI cannot retrieve what humans cannot find, and AI will scale confusion if the knowledge system is fragmented.

## 3. Target Users

The primary users are leaders and staff inside client organizations who are accountable for reliable operations, delivery quality, onboarding, audit readiness, and AI adoption.

Likely buyer or sponsor roles include:

- Government deputy directors, division directors, program operations leaders, and service delivery leaders.
- Mid-market founders, CEOs, heads of PMO, delivery excellence leaders, strategic program directors, and operations leaders.

The app should use plain language and avoid technical jargon where possible. When technical concepts are necessary, they should be explained inside the product experience.

## 4. Core Problem

Many organizations have knowledge bases that grew organically instead of intentionally. The result is often:

- Staff do not know which version is right.
- Folders reflect old teams or habits instead of actual work.
- Important context lives in people's heads.
- Ownership is unclear.
- Similar documents exist in multiple places.
- Source-of-truth documents are mixed with drafts, outdated materials, and archive content.
- New staff take too long to become productive.
- Audit readiness is weak because traceability is unclear.
- Leaders feel pressure to use AI before the knowledge system is ready.

The analyzer should help clients see the system behind the mess, not just produce a prettier folder tree.

## 5. First-Build Scope

The first build should focus on the Knowledge Tree Manifest and Context Schema.

The Knowledge Tree Manifest is the standard representation of the client's knowledge structure. It should describe the map of folders, documents, assets, and known metadata without requiring the app to ingest full document content.

The Context Schema is the structured information users can attach to folders or documents so the analyzer can understand purpose, ownership, audience, process role, and AI-readiness factors.

Version one should support:

- Importing or manually creating a knowledge tree.
- Representing folders and documents in one consistent internal structure.
- Adding context at the folder level.
- Adding context at the document level where needed.
- Flagging unknown or missing context.
- Producing an initial structural assessment.
- Recommending questions to resolve ambiguity.
- Exporting the manifest and context in a structured format for future analysis.

Version one should not:

- Ingest entire client document libraries.
- Apply changes directly to client source systems.
- Promise complete duplicate detection based on content.
- Act as a production RAG system.
- Replace human review or governance decisions.

## 6. Knowledge Tree Manifest

Each folder or document should be represented as an item in a tree.

Recommended fields:

- Unique item ID.
- Parent item ID.
- Item type: folder, document, asset, link, unknown.
- Display name.
- Source path or location.
- Source system, if known.
- File type or asset type, if applicable.
- Depth in tree.
- Last modified date, if available.
- Created date, if available.
- Known owner, if available.
- Known department or team, if available.
- Permission summary, if available.
- Size or item count summary, if available.
- Import status.
- Analysis status.

This structure keeps the product flexible across local folders, SharePoint, Notion, Google Drive, exported spreadsheets, and manually entered inventories.

## 7. Context Schema

Users should be able to attach structured context to folders and documents.

Recommended context fields:

- Purpose: what this item is for.
- Audience: who uses it.
- Owner: who is accountable for keeping it current.
- Business process: which process or workflow it supports.
- Process role: input, output, reference, decision support, template, record, archive, or unknown.
- Source-of-truth status: authoritative, duplicate, draft, outdated, archive, unknown.
- Lifecycle status: active, under review, approved, retired, unknown.
- Sensitivity level: public, internal, confidential, restricted, unknown.
- Review cadence: how often it should be checked.
- Related items: folders, documents, teams, processes, or decisions connected to it.
- AI retrieval note: whether this item should be visible, excluded, restricted, summarized, or reviewed before use in AI search.
- Open questions: what still needs human clarification.

The app should make it easy to apply context at the folder level and inherit it downward, while still allowing exceptions at the document level.

## 8. Core Analysis Capabilities

The first analytical layer should evaluate structure before content.

Initial analysis categories:

- Findability: Can a staff member reasonably know where to look?
- Authority: Is it clear which item is the source of truth?
- Ownership: Is someone accountable for maintaining this area?
- Lifecycle: Is the difference between draft, approved, outdated, and archive content clear?
- Process alignment: Does the folder structure match how work actually happens?
- Handoffs: Are there points where knowledge moves between teams, roles, or process stages?
- Decision support: Are decision points supported by the right information?
- Redundancy risk: Do names, locations, and structures suggest likely duplication?
- Gap risk: Are there process areas or decision points with missing knowledge support?
- AI-readiness: Is the structure clear enough for future AI-assisted search or RAG?

RAG means Retrieval-Augmented Generation. In plain English, it means AI searches trusted company content first, then uses the retrieved information to generate an answer with better grounding.

## 9. Recommendation Model

Recommendations should be explainable and evidence-based.

Each recommendation should include:

- Recommendation type.
- Affected folder or document.
- Plain-English explanation.
- Evidence from structure, metadata, or user-provided context.
- Confidence level.
- Risk level.
- Suggested next action.
- Whether human review is required.

Example recommendation types:

- Clarify owner.
- Mark source of truth.
- Archive or review stale area.
- Rename folder for findability.
- Split mixed-purpose folder.
- Merge duplicate-looking areas.
- Add process context.
- Add missing decision support material.
- Restrict from AI retrieval until reviewed.
- Prepare for AI retrieval after governance review.

## 10. Proposed Application Architecture

Recommended first architecture: Context-Aware Knowledge Map Analyzer.

Core components:

1. Tree Input Layer
   - Accepts manually created trees, spreadsheet imports, exported folder inventories, or future connector outputs.

2. Manifest Builder
   - Converts incoming tree data into the standard Knowledge Tree Manifest.

3. Context Layer
   - Stores folder-level and document-level context.
   - Supports inheritance from parent folders.
   - Tracks missing, uncertain, or conflicting context.

4. Analysis Engine
   - Scores structure, findability, ownership, lifecycle clarity, process alignment, redundancy risk, gap risk, and AI-readiness.

5. Recommendation Engine
   - Converts analysis findings into plain-English recommendations and review questions.

6. Review Workspace
   - Lets users inspect findings, add context, resolve open questions, and mark recommendations as accepted, rejected, or deferred.

7. Export Layer
   - Produces reports, structured manifest exports, recommendation logs, and future AI-readiness packages.

## 11. Data Flow

1. User provides a folder/document tree, metadata export, spreadsheet, or manual entry.
2. Manifest Builder converts the input into the Knowledge Tree Manifest.
3. User adds context to folders and documents where needed.
4. Context Layer applies inheritance and flags missing or conflicting context.
5. Analysis Engine evaluates structure and process alignment.
6. Recommendation Engine generates findings and questions.
7. User reviews and refines findings.
8. Export Layer produces reports and structured outputs for consulting delivery, governance planning, and future AI readiness.

## 12. Security and Production Risks

Security and privacy risks must be treated as first-class design concerns.

Primary risks:

- Client data may include confidential, regulated, legal, HR, financial, or customer information.
- Even folder names can reveal sensitive information.
- Permissions may not be visible from exported trees.
- AI analysis may create risk if client data is sent to external services without approval.
- Recommendations could be wrong if context is incomplete.
- A tool that writes back to source systems could accidentally disrupt operations.

Initial mitigations:

- Start read-only.
- Do not ingest full document content by default.
- Make optional sampling explicit and controlled.
- Mark unknown permissions clearly.
- Keep source-system write-back out of the first build.
- Include human review before final recommendations.
- Track confidence and evidence for every recommendation.
- Allow clients to exclude sensitive areas.

## 13. Scalability Considerations

The product must work for very large knowledge bases.

Design implications:

- The manifest should support large trees without loading every item into the user interface at once.
- Analysis should work incrementally by folder, branch, department, or process area.
- The app should summarize large branches at the folder level before requiring document-level review.
- Context inheritance should reduce repetitive data entry.
- The first version should avoid full-text analysis so scale does not block value.

## 14. AI-Readiness Criteria

The analyzer should assess whether the knowledge structure is ready to support trustworthy AI search.

Initial AI-readiness criteria:

- Source-of-truth documents are identifiable.
- Outdated and archive content can be excluded or labeled.
- Ownership is clear enough to support review and updates.
- Sensitive areas are marked.
- Folder and document names are meaningful.
- Content areas map to business processes or user needs.
- Permissions are known or flagged as unknown.
- AI retrieval exclusions are documented.
- Context exists for ambiguous areas.

The product should not claim a knowledge base is AI-ready when permissions, ownership, lifecycle, or source-of-truth status are unclear.

## 15. First Build Sprint

The first sprint should produce the foundation, not the full application.

Recommended sprint goal:

Build the Knowledge Tree Manifest and Context Schema as a working design artifact and minimal prototype foundation.

Sprint outcomes:

- Define the manifest structure.
- Define the context schema.
- Define sample input formats.
- Create example knowledge trees.
- Create initial scoring categories.
- Create report output examples.
- Validate the model against at least two different fictional client scenarios: one government operations example and one mid-market operations example.

No live client connectors should be built in the first sprint.

## 16. Open Questions Before Coding

These questions should be resolved before implementation begins:

- Should the first prototype be a local desktop-style tool, a web app, or a simple browser-based prototype?
- What is the preferred first input format: spreadsheet, JSON, manual tree builder, or folder export?
- Should version one include AI-assisted analysis, or rule-based analysis only?
- Can any client data be sent to external AI APIs, or should the default assumption be local/private processing only?
- What report format matters most for consulting delivery: dashboard, PDF, spreadsheet, JSON, or a plain-English assessment document?
- Should the app be designed first for the consultant using it with clients, or for client staff using it directly?
- How much workflow/process mapping should be included in version one?

## 17. Recommended Next Step

Before coding, create a first implementation plan for the Knowledge Tree Manifest and Context Schema.

The plan should define:

- The exact first input format.
- The first internal data model.
- The first user workflow.
- The first analysis rules.
- The first export format.
- The tests needed to prove the foundation works.

This keeps the first build focused on the core product insight: useful knowledge analysis starts with understanding the structure and context of the knowledge system, not by ingesting every document.

import { useState } from "react";
import AssessmentSummaryPanel from "./components/AssessmentSummaryPanel";
import ContextEditor from "./components/ContextEditor";
import ExportPanel from "./components/ExportPanel";
import FindingsPanel from "./components/FindingsPanel";
import ImportPanel, { type ImportType } from "./components/ImportPanel";
import ProfileSelector from "./components/ProfileSelector";
import TreeView from "./components/TreeView";
import { runAnalysis, type AnalysisItem, type AnalysisResult } from "./lib/analysisRules";
import { buildAssessmentSummary, type AssessmentSummary } from "./lib/assessmentSummary";
import { applyContextInheritance } from "./lib/contextEngine";
import { buildJsonReport, buildCsvSummary } from "./lib/exporter";
import { parseCsvInventory } from "./lib/importers/csvInventoryImporter";
import { parseTreeText } from "./lib/importers/treeTextImporter";
import { buildManifest } from "./lib/manifestBuilder";
import { CONTEXT_FIELDS_BY_PROFILE, type UserProfile } from "./lib/profiles";
import type { ItemContext, Manifest } from "./types/domain";

export default function App() {
  const [profile, setProfile] = useState<UserProfile>("individual");
  const [importType, setImportType] = useState<ImportType>("csv_inventory");
  const [csvText, setCsvText] = useState("");
  const [treeText, setTreeText] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [folderContext, setFolderContext] = useState<Record<string, ItemContext>>({});
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [assessmentSummary, setAssessmentSummary] = useState<AssessmentSummary | null>(null);
  const [hasRunAnalysis, setHasRunAnalysis] = useState(false);
  const [jsonReport, setJsonReport] = useState("");
  const [csvSummary, setCsvSummary] = useState("");
  const [contextEditorResetKey, setContextEditorResetKey] = useState(0);

  function resetAfterImport(nextManifest: Manifest): void {
    setManifest(nextManifest);
    setFolderContext({});
    setImportError(null);
    setAnalysisResult(null);
    setAssessmentSummary(null);
    setHasRunAnalysis(false);
    setJsonReport("");
    setCsvSummary("");
    setContextEditorResetKey((previous) => previous + 1);
  }

  function normalizeTreeTextForImporter(value: string): string {
    const replacements: Array<[string, string]> = [
      ["├", "ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œ"],
      ["└", "ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Â"],
      ["│", "ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡"],
      ["─", "ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬"],
      ["â”œ", "ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œ"],
      ["â””", "ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Â"],
      ["â”‚", "ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡"],
      ["â”€", "ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬"]
    ];

    return replacements.reduce((nextValue, [from, to]) => nextValue.split(from).join(to), value);
  }

  function handleImportStructure(): void {
    try {
      let inputTree;
      if (importType === "csv_inventory") {
        inputTree = parseCsvInventory(csvText);
      } else {
        try {
          inputTree = parseTreeText(treeText);
        } catch {
          inputTree = parseTreeText(normalizeTreeTextForImporter(treeText));
        }
      }
      resetAfterImport(buildManifest(inputTree));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to import structure.";
      setImportError(message);
    }
  }

  function handleSaveContext(path: string, context: ItemContext): void {
    setFolderContext((previous) => ({
      ...previous,
      [path]: { ...previous[path], ...context }
    }));
    setAnalysisResult(null);
    setAssessmentSummary(null);
    setHasRunAnalysis(false);
    setJsonReport("");
    setCsvSummary("");
  }

  function handleRunAnalysis(): void {
    const manifestItems = manifest?.items ?? [];
    const inheritedContext = applyContextInheritance({
      folderContext,
      itemPaths: manifestItems.map((item) => item.path)
    });

    const analysisItems: AnalysisItem[] = manifestItems.map((item) => ({
      id: item.id,
      name: item.name,
      path: item.path,
      owner: inheritedContext[item.path]?.owner,
      process: inheritedContext[item.path]?.process,
      lifecycle: inheritedContext[item.path]?.lifecycle,
      sourceOfTruth: inheritedContext[item.path]?.sourceOfTruth
    }));

    const result = runAnalysis({ items: analysisItems });
    setAnalysisResult(result);
    setAssessmentSummary(
      buildAssessmentSummary({
        profile,
        manifestItemCount: manifestItems.length,
        result
      })
    );
    setHasRunAnalysis(true);
  }

  function handleBuildExports(): void {
    if (!analysisResult) {
      return;
    }

    const report = {
      generatedAt: new Date().toISOString(),
      profile,
      manifestItemCount: manifest?.items.length ?? 0,
      assessmentSummary,
      scores: analysisResult.scores,
      findings: analysisResult.findings
    };

    setJsonReport(buildJsonReport(report));
    const rows = analysisResult.findings.map((finding) => ({
      type: finding.type,
      category: finding.category,
      path: finding.path,
      recommendation: finding.recommendation
    }));
    setCsvSummary(buildCsvSummary(rows));
  }

  return (
    <main className="app-shell">
      <h1>Knowledge Base Analyzer</h1>
      <ProfileSelector value={profile} onChange={setProfile} />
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
      <TreeView items={manifest?.items ?? []} />
      <ContextEditor
        key={contextEditorResetKey}
        paths={manifest?.items.map((item) => item.path) ?? []}
        contextByPath={folderContext}
        visibleFields={CONTEXT_FIELDS_BY_PROFILE[profile]}
        onSaveContext={handleSaveContext}
      />
      <section className="panel">
        <h2>4. Run Analysis</h2>
        <button type="button" onClick={handleRunAnalysis} disabled={!manifest}>
          Run Analysis
        </button>
      </section>
      {assessmentSummary ? <AssessmentSummaryPanel summary={assessmentSummary} /> : null}
      {hasRunAnalysis ? <FindingsPanel result={analysisResult ?? runAnalysis({ items: [] })} /> : null}
      <ExportPanel
        jsonReport={jsonReport}
        csvSummary={csvSummary}
        onBuildExports={handleBuildExports}
        disabled={!analysisResult}
      />
    </main>
  );
}


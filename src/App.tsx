import { useState } from "react";
import ContextEditor from "./components/ContextEditor";
import ExportPanel from "./components/ExportPanel";
import FindingsPanel from "./components/FindingsPanel";
import InputPanel from "./components/InputPanel";
import TreeView from "./components/TreeView";
import { runAnalysis, type AnalysisItem, type AnalysisResult } from "./lib/analysisRules";
import { applyContextInheritance } from "./lib/contextEngine";
import { buildJsonReport, buildCsvSummary } from "./lib/exporter";
import { buildManifest } from "./lib/manifestBuilder";
import type { ItemContext, Manifest } from "./types/domain";

const SAMPLE_JSON = JSON.stringify(
  {
    name: "Knowledge Base",
    type: "folder",
    sourceSystem: "local",
    children: [
      { name: "Policies", type: "folder", children: [{ name: "Handbook", type: "document" }] }
    ]
  },
  null,
  2
);

export default function App() {
  const [jsonText, setJsonText] = useState(SAMPLE_JSON);
  const [importError, setImportError] = useState<string | null>(null);
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [folderContext, setFolderContext] = useState<Record<string, ItemContext>>({});
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [hasRunAnalysis, setHasRunAnalysis] = useState(false);
  const [jsonReport, setJsonReport] = useState("");
  const [csvSummary, setCsvSummary] = useState("");
  const [contextEditorResetKey, setContextEditorResetKey] = useState(0);

  function handleImportJson(): void {
    try {
      const parsed = JSON.parse(jsonText);
      const nextManifest = buildManifest(parsed);
      setManifest(nextManifest);
      setFolderContext({});
      setImportError(null);
      setAnalysisResult(null);
      setHasRunAnalysis(false);
      setJsonReport("");
      setCsvSummary("");
      setContextEditorResetKey((previous) => previous + 1);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to import JSON.";
      setImportError(message);
    }
  }

  function handleSaveContext(path: string, context: ItemContext): void {
    setFolderContext((previous) => ({
      ...previous,
      [path]: { ...previous[path], ...context }
    }));
    setAnalysisResult(null);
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
    setHasRunAnalysis(true);
  }

  function handleBuildExports(): void {
    if (!analysisResult) {
      return;
    }

    const report = {
      generatedAt: new Date().toISOString(),
      manifestItemCount: manifest?.items.length ?? 0,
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
      <InputPanel
        jsonText={jsonText}
        errorMessage={importError}
        onJsonTextChange={setJsonText}
        onImportJson={handleImportJson}
      />
      <TreeView items={manifest?.items ?? []} />
      <ContextEditor
        key={contextEditorResetKey}
        paths={manifest?.items.map((item) => item.path) ?? []}
        contextByPath={folderContext}
        onSaveContext={handleSaveContext}
      />
      <section className="panel">
        <h2>4. Run Analysis</h2>
        <button type="button" onClick={handleRunAnalysis}>
          Run Analysis
        </button>
      </section>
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

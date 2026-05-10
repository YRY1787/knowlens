interface ExportPanelProps {
  jsonReport: string;
  csvSummary: string;
  onBuildExports: () => void;
  disabled: boolean;
}

export default function ExportPanel(props: ExportPanelProps) {
  return (
    <section className="panel">
      <h2>5. Export</h2>
      <button type="button" onClick={props.onBuildExports} disabled={props.disabled}>
        Build Exports
      </button>

      <label htmlFor="json-report">JSON Report</label>
      <textarea id="json-report" className="text-area" value={props.jsonReport} readOnly />

      <label htmlFor="csv-summary">CSV Summary</label>
      <textarea id="csv-summary" className="text-area" value={props.csvSummary} readOnly />
    </section>
  );
}

import type { AnalysisResult } from "../lib/analysisRules";

interface FindingsPanelProps {
  result: AnalysisResult;
}

function formatLabel(value: string): string {
  return value.replace(/_/g, " ").replace(/\b\w/g, (char: string) => char.toUpperCase());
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

import type { AnalysisResult } from "../lib/analysisRules";

interface FindingsPanelProps {
  result: AnalysisResult;
}

export default function FindingsPanel(props: FindingsPanelProps) {
  return (
    <section className="panel">
      <h2>Findings</h2>
      <h3>Scores</h3>
      <ul className="simple-list">
        {Object.entries(props.result.scores).map(([category, score]) => (
          <li key={category}>
            {category}: {score.toFixed(2)}
          </li>
        ))}
      </ul>

      <h3>Recommendations</h3>
      {props.result.findings.length === 0 ? (
        <p>No findings generated.</p>
      ) : (
        <ul className="simple-list">
          {props.result.findings.map((finding, index) => (
            <li key={`${finding.itemId}:${finding.type}:${index}`}>
              {finding.type} on {finding.path}: {finding.recommendation}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

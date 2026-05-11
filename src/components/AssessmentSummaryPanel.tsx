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
        {props.summary.priorityRisks.map((risk, index) => (
          <li key={`risk-${index}`}>{risk}</li>
        ))}
      </ul>

      <h3>Questions To Resolve</h3>
      <ol className="simple-list">
        {props.summary.questionsToResolve.map((question, index) => (
          <li key={`question-${index}`}>{question}</li>
        ))}
      </ol>

      <h3>Next Steps</h3>
      <ol className="simple-list">
        {props.summary.nextSteps.map((step, index) => (
          <li key={`step-${index}`}>{step}</li>
        ))}
      </ol>

      <p className="helper-text">{props.summary.aiReadinessNote}</p>
    </section>
  );
}

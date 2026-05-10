interface InputPanelProps {
  jsonText: string;
  errorMessage: string | null;
  onJsonTextChange: (nextValue: string) => void;
  onImportJson: () => void;
}

export default function InputPanel(props: InputPanelProps) {
  return (
    <section className="panel">
      <h2>1. Import JSON</h2>
      <label htmlFor="json-input">Input JSON</label>
      <textarea
        id="json-input"
        className="text-area"
        value={props.jsonText}
        onChange={(event) => props.onJsonTextChange(event.target.value)}
      />
      <button type="button" onClick={props.onImportJson}>
        Import JSON
      </button>
      {props.errorMessage ? <p className="error-text">{props.errorMessage}</p> : null}
    </section>
  );
}

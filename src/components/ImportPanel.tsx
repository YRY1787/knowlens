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

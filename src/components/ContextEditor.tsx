import { useEffect, useState } from "react";
import type { ContextField } from "../lib/profiles";
import { LIFECYCLE_VALUES, SOURCE_OF_TRUTH_VALUES, type ItemContext } from "../types/domain";

interface ContextEditorProps {
  paths: string[];
  contextByPath: Record<string, ItemContext>;
  visibleFields: ContextField[];
  onSaveContext: (path: string, context: ItemContext) => void;
}

export default function ContextEditor(props: ContextEditorProps) {
  const [selectedPath, setSelectedPath] = useState("");
  const [owner, setOwner] = useState("");
  const [process, setProcess] = useState("");
  const [lifecycle, setLifecycle] = useState("");
  const [sourceOfTruth, setSourceOfTruth] = useState("");

  useEffect(() => {
    if (props.paths.length === 0) {
      setSelectedPath("");
      setOwner("");
      setProcess("");
      setLifecycle("");
      setSourceOfTruth("");
      return;
    }

    if (!props.paths.includes(selectedPath)) {
      setSelectedPath(props.paths[0]);
    }
  }, [props.paths, selectedPath]);

  useEffect(() => {
    if (!selectedPath) {
      setOwner("");
      setProcess("");
      setLifecycle("");
      setSourceOfTruth("");
      return;
    }

    const currentContext = props.contextByPath[selectedPath];
    setOwner(currentContext?.owner ?? "");
    setProcess(currentContext?.process ?? "");
    setLifecycle(currentContext?.lifecycle ?? "");
    setSourceOfTruth(currentContext?.sourceOfTruth ?? "");
  }, [selectedPath, props.contextByPath]);

  function handleSaveContext(): void {
    if (!selectedPath) {
      return;
    }

    props.onSaveContext(selectedPath, {
      owner: owner.trim() || undefined,
      process: process.trim() || undefined,
      lifecycle: lifecycle ? (lifecycle as ItemContext["lifecycle"]) : undefined,
      sourceOfTruth: sourceOfTruth ? (sourceOfTruth as ItemContext["sourceOfTruth"]) : undefined
    });
  }

  return (
    <section className="panel">
      <h2>3. Context Editor</h2>
      {props.paths.length === 0 ? <p>Import JSON first to edit context.</p> : null}
      <label htmlFor="context-path">Path</label>
      <select
        id="context-path"
        value={selectedPath}
        onChange={(event) => setSelectedPath(event.target.value)}
        disabled={props.paths.length === 0}
      >
        {props.paths.map((path) => (
          <option key={path} value={path}>
            {path}
          </option>
        ))}
      </select>

      {props.visibleFields.includes("owner") ? (
        <>
          <label htmlFor="context-owner">Owner</label>
          <input
            id="context-owner"
            value={owner}
            onChange={(event) => setOwner(event.target.value)}
            disabled={props.paths.length === 0}
          />
        </>
      ) : null}

      {props.visibleFields.includes("process") ? (
        <>
          <label htmlFor="context-process">Process</label>
          <input
            id="context-process"
            value={process}
            onChange={(event) => setProcess(event.target.value)}
            disabled={props.paths.length === 0}
          />
        </>
      ) : null}

      {props.visibleFields.includes("lifecycle") ? (
        <>
          <label htmlFor="context-lifecycle">Lifecycle</label>
          <select
            id="context-lifecycle"
            value={lifecycle}
            onChange={(event) => setLifecycle(event.target.value)}
            disabled={props.paths.length === 0}
          >
            <option value="">(unset)</option>
            {LIFECYCLE_VALUES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </>
      ) : null}

      {props.visibleFields.includes("sourceOfTruth") ? (
        <>
          <label htmlFor="context-source">Source Of Truth</label>
          <select
            id="context-source"
            value={sourceOfTruth}
            onChange={(event) => setSourceOfTruth(event.target.value)}
            disabled={props.paths.length === 0}
          >
            <option value="">(unset)</option>
            {SOURCE_OF_TRUTH_VALUES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </>
      ) : null}

      <button type="button" onClick={handleSaveContext} disabled={!selectedPath}>
        Save Context
      </button>

      <p>Saved Context Entries: {Object.keys(props.contextByPath).length}</p>
    </section>
  );
}

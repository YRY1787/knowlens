import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import App from "../App";
import * as treeTextImporter from "../lib/importers/treeTextImporter";

function importBasicCsv(): void {
  fireEvent.change(screen.getByLabelText("Import Type"), {
    target: { value: "csv_inventory" }
  });
  fireEvent.change(screen.getByLabelText("CSV Inventory"), {
    target: {
      value: [
        "FullName,PSIsContainer",
        '"C:\\Users\\me\\Knowledge",true',
        '"C:\\Users\\me\\Knowledge\\Policies",true',
        '"C:\\Users\\me\\Knowledge\\Policies\\Handbook.docx",false'
      ].join("\n")
    }
  });
  fireEvent.click(screen.getByRole("button", { name: "Import Structure" }));
}

test("shows analyzer shell title", () => {
  render(<App />);
  expect(screen.getByText("Knowledge Base Analyzer")).toBeInTheDocument();
});

test("shows findings after Run Analysis click", async () => {
  render(<App />);
  importBasicCsv();
  fireEvent.click(screen.getByRole("button", { name: "Run Analysis" }));
  expect(screen.getByText("Findings")).toBeInTheDocument();
});

test("reloads context fields when switching paths", () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText("Profile"), {
    target: { value: "organization_agency" }
  });
  importBasicCsv();

  const pathSelect = screen.getByLabelText("Path") as HTMLSelectElement;
  const ownerInput = screen.getByLabelText("Owner") as HTMLInputElement;
  const saveContextButton = screen.getByRole("button", { name: "Save Context" });
  const pathValues = Array.from(pathSelect.options).map((option) => option.value);

  expect(pathValues.length).toBeGreaterThan(1);

  fireEvent.change(ownerInput, { target: { value: "owner-root" } });
  fireEvent.click(saveContextButton);

  fireEvent.change(pathSelect, { target: { value: pathValues[1] } });
  expect(ownerInput.value).toBe("");

  fireEvent.change(ownerInput, { target: { value: "owner-child" } });
  fireEvent.click(saveContextButton);

  fireEvent.change(pathSelect, { target: { value: pathValues[0] } });
  expect(ownerInput.value).toBe("owner-root");

  fireEvent.change(pathSelect, { target: { value: pathValues[1] } });
  expect(ownerInput.value).toBe("owner-child");
});

test("clears saved context after importing a new manifest", () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText("Profile"), {
    target: { value: "organization_agency" }
  });
  importBasicCsv();

  const ownerInput = screen.getByLabelText("Owner") as HTMLInputElement;
  fireEvent.change(ownerInput, { target: { value: "legacy-owner" } });
  fireEvent.click(screen.getByRole("button", { name: "Save Context" }));
  expect(screen.getByText("Saved Context Entries: 1")).toBeInTheDocument();

  const inputCsv = screen.getByLabelText("CSV Inventory") as HTMLTextAreaElement;
  fireEvent.change(inputCsv, {
    target: {
      value: [
        "FullName,PSIsContainer",
        '"C:\\Users\\me\\Fresh Root",true',
        '"C:\\Users\\me\\Fresh Root\\Runbook.docx",false'
      ].join("\n")
    }
  });
  fireEvent.click(screen.getByRole("button", { name: "Import Structure" }));

  expect(screen.getByText("Saved Context Entries: 0")).toBeInTheDocument();
  expect((screen.getByLabelText("Owner") as HTMLInputElement).value).toBe("");
});

test("requires rerun analysis before exports after context change", () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText("Profile"), {
    target: { value: "organization_agency" }
  });
  importBasicCsv();

  fireEvent.click(screen.getByRole("button", { name: "Run Analysis" }));
  fireEvent.click(screen.getByRole("button", { name: "Build Exports" }));

  const jsonReport = screen.getByLabelText("JSON Report") as HTMLTextAreaElement;
  expect(jsonReport.value).not.toBe("");

  fireEvent.change(screen.getByLabelText("Owner"), { target: { value: "ops" } });
  fireEvent.click(screen.getByRole("button", { name: "Save Context" }));

  expect(screen.queryByText("Findings")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Build Exports" })).toBeDisabled();
  expect((screen.getByLabelText("JSON Report") as HTMLTextAreaElement).value).toBe("");

  fireEvent.click(screen.getByRole("button", { name: "Run Analysis" }));
  fireEvent.click(screen.getByRole("button", { name: "Build Exports" }));
  expect((screen.getByLabelText("JSON Report") as HTMLTextAreaElement).value).not.toBe("");
  const parsedReport = JSON.parse((screen.getByLabelText("JSON Report") as HTMLTextAreaElement).value);
  expect(parsedReport.profile).toBeDefined();
  expect(parsedReport.assessmentSummary).toBeDefined();
});

test("shows profile selector and adapts visible context fields", () => {
  render(<App />);
  importBasicCsv();

  expect(screen.getByLabelText("Profile")).toBeInTheDocument();
  expect(screen.queryByLabelText("Owner")).not.toBeInTheDocument();
  expect(screen.getByLabelText("Lifecycle")).toBeInTheDocument();
  expect(screen.queryByLabelText("Source Of Truth")).not.toBeInTheDocument();

  fireEvent.change(screen.getByLabelText("Profile"), {
    target: { value: "organization_agency" }
  });

  expect(screen.getByLabelText("Owner")).toBeInTheDocument();
  expect(screen.getByLabelText("Process")).toBeInTheDocument();
  expect(screen.getByLabelText("Source Of Truth")).toBeInTheDocument();
});

test("imports CSV inventory and prevents empty analysis before import", () => {
  render(<App />);

  expect(screen.getByRole("button", { name: "Run Analysis" })).toBeDisabled();

  fireEvent.change(screen.getByLabelText("Import Type"), {
    target: { value: "csv_inventory" }
  });
  fireEvent.change(screen.getByLabelText("CSV Inventory"), {
    target: {
      value: [
        "FullName,PSIsContainer",
        '"C:\\Users\\me\\Knowledge",true',
        '"C:\\Users\\me\\Knowledge\\Projects",true'
      ].join("\n")
    }
  });
  fireEvent.click(screen.getByRole("button", { name: "Import Structure" }));

  expect(screen.getByText(/Imported 2 items/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Run Analysis" })).not.toBeDisabled();
});

test("imports pasted folder tree text", () => {
  const parseTreeTextSpy = vi.spyOn(treeTextImporter, "parseTreeText").mockReturnValue({
    name: "Knowledge",
    type: "folder",
    sourceSystem: "tree-text",
    children: [{ name: "Notes", type: "folder", sourceSystem: "tree-text" }]
  });

  render(<App />);

  fireEvent.change(screen.getByLabelText("Import Type"), {
    target: { value: "tree_text" }
  });
  fireEvent.change(screen.getByLabelText("Folder Tree Text"), {
    target: { value: ["C:.", "├───Knowledge", "│   └───Notes"].join("\n") }
  });
  fireEvent.click(screen.getByRole("button", { name: "Import Structure" }));

  expect(parseTreeTextSpy).toHaveBeenCalled();
  expect(screen.getByText(/Imported 2 items/i)).toBeInTheDocument();
  expect(screen.getByText("/knowledge/notes")).toBeInTheDocument();
  parseTreeTextSpy.mockRestore();
});

test("shows a scannable profile-aware assessment summary", () => {
  render(<App />);

  fireEvent.change(screen.getByLabelText("Profile"), {
    target: { value: "organization_agency" }
  });
  fireEvent.change(screen.getByLabelText("CSV Inventory"), {
    target: {
      value: ["FullName,PSIsContainer", '"C:\\Users\\me\\Knowledge",true', '"C:\\Users\\me\\Knowledge\\Policies",true'].join("\n")
    }
  });
  fireEvent.click(screen.getByRole("button", { name: "Import Structure" }));
  fireEvent.click(screen.getByRole("button", { name: "Run Analysis" }));

  expect(screen.getByText("Organization/Agency Assessment")).toBeInTheDocument();
  expect(screen.getByText("Key Metrics")).toBeInTheDocument();
  expect(screen.getByText("Priority Risks")).toBeInTheDocument();
  expect(screen.getByText("Next Steps")).toBeInTheDocument();
});

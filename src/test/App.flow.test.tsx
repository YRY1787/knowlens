import { fireEvent, render, screen } from "@testing-library/react";
import App from "../App";

test("shows analyzer shell title", () => {
  render(<App />);
  expect(screen.getByText("Knowledge Base Analyzer")).toBeInTheDocument();
});

test("shows findings after Run Analysis click", async () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Run Analysis" }));
  expect(screen.getByText("Findings")).toBeInTheDocument();
});

test("reloads context fields when switching paths", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Import JSON" }));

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
  fireEvent.click(screen.getByRole("button", { name: "Import JSON" }));

  const ownerInput = screen.getByLabelText("Owner") as HTMLInputElement;
  fireEvent.change(ownerInput, { target: { value: "legacy-owner" } });
  fireEvent.click(screen.getByRole("button", { name: "Save Context" }));
  expect(screen.getByText("Saved Context Entries: 1")).toBeInTheDocument();

  const inputJson = screen.getByLabelText("Input JSON") as HTMLTextAreaElement;
  fireEvent.change(inputJson, {
    target: {
      value: JSON.stringify({
        name: "Fresh Root",
        type: "folder",
        sourceSystem: "local",
        children: [{ name: "Runbook", type: "document" }]
      })
    }
  });
  fireEvent.click(screen.getByRole("button", { name: "Import JSON" }));

  expect(screen.getByText("Saved Context Entries: 0")).toBeInTheDocument();
  expect((screen.getByLabelText("Owner") as HTMLInputElement).value).toBe("");
});

test("requires rerun analysis before exports after context change", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Import JSON" }));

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
});

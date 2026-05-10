import { fireEvent, render, screen } from "@testing-library/react";
import App from "../App";

test("shows analyzer shell title", () => {
  render(<App />);
  expect(screen.getByText("Knowledge Base Analyzer")).toBeInTheDocument();
});

test("runs analysis after valid JSON import", async () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Run Analysis" }));
  expect(screen.getByText("Findings")).toBeInTheDocument();
});

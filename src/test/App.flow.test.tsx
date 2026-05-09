import { render, screen } from "@testing-library/react";
import App from "../App";

test("shows analyzer shell title", () => {
  render(<App />);
  expect(screen.getByText("Knowledge Base Analyzer")).toBeInTheDocument();
});

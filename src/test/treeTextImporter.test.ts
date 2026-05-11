import { parseTreeText } from "../lib/importers/treeTextImporter";

test("parses pasted Windows tree output into a folder tree", () => {
  const text = [
    "Folder PATH listing for volume Windows",
    "C:.",
    "├───Knowledge",
    "│   ├───Projects",
    "│   │   └───Archive",
    "│   └───Notes"
  ].join("\n");

  const tree = parseTreeText(text);

  expect(tree.name).toBe("Knowledge");
  expect(tree.type).toBe("folder");
  expect(tree.children?.[0].name).toBe("Projects");
  expect(tree.children?.[0].children?.[0].name).toBe("Archive");
  expect(tree.children?.[1].name).toBe("Notes");
});

test("parses mojibake tree output copied from a mismatched encoding", () => {
  const text = [
    "C:.",
    "Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Knowledge",
    "Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Notes"
  ].join("\n");

  const tree = parseTreeText(text);
  expect(tree.name).toBe("Knowledge");
  expect(tree.children?.[0].name).toBe("Notes");
});

test("throws a plain-English error when no tree entries are found", () => {
  expect(() => parseTreeText("No folders here")).toThrowError(/could not find folder tree lines/i);
});

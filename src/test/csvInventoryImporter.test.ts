import { parseCsvInventory } from "../lib/importers/csvInventoryImporter";

test("parses PowerShell-style inventory CSV into a tree", () => {
  const csv = [
    "FullName,PSIsContainer,LastWriteTime,Length",
    '"C:\\Users\\me\\Knowledge",true,"2026-03-01 10:00:00",',
    '"C:\\Users\\me\\Knowledge\\Projects",true,"2026-03-02 10:00:00",',
    '"C:\\Users\\me\\Knowledge\\Projects\\Plan.docx",false,"2026-03-03 10:00:00",1234'
  ].join("\n");

  const tree = parseCsvInventory(csv);

  expect(tree.name).toBe("Knowledge");
  expect(tree.type).toBe("folder");
  expect(tree.sourceSystem).toBe("inventory");
  expect(tree.children?.[0].name).toBe("Projects");
  expect(tree.children?.[0].children?.[0].name).toBe("Plan.docx");
  expect(tree.children?.[0].children?.[0].type).toBe("document");
});

test("accepts lowercase path column variants", () => {
  const csv = ["path,isFolder", "Root,true", "Root/Notes,false"].join("\n");
  const tree = parseCsvInventory(csv);
  expect(tree.name).toBe("Root");
  expect(tree.children?.[0].name).toBe("Notes");
});

test("throws a plain-English error when path column is missing", () => {
  expect(() => parseCsvInventory("Name,Length\nDoc,12")).toThrowError(
    /could not find a path column/i
  );
});

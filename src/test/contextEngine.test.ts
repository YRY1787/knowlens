import { applyContextInheritance } from "../lib/contextEngine";

test("inherits folder owner and process context to child items", () => {
  const result = applyContextInheritance({
    folderContext: { "root/policy": { owner: "ops", process: "intake" } },
    itemPaths: ["root/policy/doc-a.md"]
  });
  expect(result["root/policy/doc-a.md"].owner).toBe("ops");
  expect(result["root/policy/doc-a.md"].process).toBe("intake");
});

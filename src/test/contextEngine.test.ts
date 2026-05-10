import { applyContextInheritance } from "../lib/contextEngine";

test("inherits folder owner and process context to child items", () => {
  const result = applyContextInheritance({
    folderContext: { "root/policy": { owner: "ops", process: "intake" } },
    itemPaths: ["root/policy/doc-a.md"]
  });
  expect(result["root/policy/doc-a.md"].owner).toBe("ops");
  expect(result["root/policy/doc-a.md"].process).toBe("intake");
});

test("inherits across multiple levels with nearest ancestor override", () => {
  const result = applyContextInheritance({
    folderContext: {
      "root/policy": { owner: "ops", process: "intake", sensitivity: "internal" },
      "root/policy/restricted": { owner: "security" }
    },
    itemPaths: ["root/policy/restricted/doc-a.md"]
  });

  expect(result["root/policy/restricted/doc-a.md"]).toEqual({
    owner: "security",
    process: "intake",
    sensitivity: "internal"
  });
});

test("applies root context from slash and empty-root keys", () => {
  const result = applyContextInheritance({
    folderContext: {
      "/": { owner: "ops" },
      "": { process: "governance", lifecycle: "active" }
    },
    itemPaths: ["root/policy/doc-a.md", "/root/policy/doc-b.md"]
  });

  expect(result["root/policy/doc-a.md"]).toEqual({
    owner: "ops",
    process: "governance",
    lifecycle: "active"
  });
  expect(result["/root/policy/doc-b.md"]).toEqual({
    owner: "ops",
    process: "governance",
    lifecycle: "active"
  });
});

test("returns an empty context object when no folder context matches", () => {
  const result = applyContextInheritance({
    folderContext: {},
    itemPaths: ["root/policy/doc-a.md"]
  });

  expect(result["root/policy/doc-a.md"]).toEqual({});
});

test("normalizes leading, trailing, and repeated slashes in paths", () => {
  const result = applyContextInheritance({
    folderContext: {
      "/a//b/": { owner: "ops", process: "intake" }
    },
    itemPaths: ["/a/b/", "a//b/doc-a.md", "a/b/doc-b.md"]
  });

  expect(result["/a/b/"]).toEqual({ owner: "ops", process: "intake" });
  expect(result["a//b/doc-a.md"]).toEqual({ owner: "ops", process: "intake" });
  expect(result["a/b/doc-b.md"]).toEqual({ owner: "ops", process: "intake" });
});

test("does not let undefined override inherited values", () => {
  const result = applyContextInheritance({
    folderContext: {
      root: { owner: "ops", process: "intake" },
      "root/policy": { owner: undefined, process: "review" }
    },
    itemPaths: ["root/policy/doc-a.md"]
  });

  expect(result["root/policy/doc-a.md"]).toEqual({
    owner: "ops",
    process: "review"
  });
});

import { buildManifest } from "../lib/manifestBuilder";
import sample from "./fixtures/sampleTreeGov.json";

test("builds canonical manifest with stable ids and parent links", () => {
  const manifest = buildManifest(sample);
  expect(manifest.items.length).toBeGreaterThan(0);
  expect(manifest.items[0]).toHaveProperty("id");
  expect(manifest.items.some((x) => x.parentId === null)).toBe(true);
});

test("resolves sibling slug collisions with deterministic suffixes", () => {
  const input = {
    name: "Root",
    type: "folder",
    children: [
      { name: "Policy & Rules", type: "document" },
      { name: "Policy - Rules", type: "document" },
      { name: "Policy   Rules", type: "document" }
    ]
  };

  const manifest = buildManifest(input);
  const childPaths = manifest.items
    .filter((item) => item.depth === 1)
    .map((item) => item.path)
    .sort();

  expect(childPaths).toEqual([
    "/root/policy-rules",
    "/root/policy-rules-2",
    "/root/policy-rules-3"
  ]);
  expect(new Set(manifest.items.map((item) => item.id)).size).toBe(manifest.items.length);
  expect(new Set(manifest.items.map((item) => item.path)).size).toBe(manifest.items.length);
});

test("normalizes case, trims whitespace, and maps unknown types", () => {
  const manifest = buildManifest({
    name: "  Root Space  ",
    type: " Folder ",
    children: [{ name: "  Child Doc  ", type: "  NotAType  " }]
  });

  expect(manifest.items[0].path).toBe("/root-space");
  expect(manifest.items[0].type).toBe("folder");
  expect(manifest.items[1].name).toBe("Child Doc");
  expect(manifest.items[1].type).toBe("unknown");
});

test("inherits sourceSystem from nearest ancestor", () => {
  const manifest = buildManifest({
    name: "Root",
    type: "folder",
    sourceSystem: " gov-system ",
    children: [
      {
        name: "Folder A",
        type: "folder",
        children: [{ name: "Doc A", type: "document" }]
      },
      {
        name: "Folder B",
        type: "folder",
        sourceSystem: "custom-system",
        children: [{ name: "Doc B", type: "document" }]
      }
    ]
  });

  const byPath = new Map(manifest.items.map((item) => [item.path, item]));
  expect(byPath.get("/root/folder-a")?.sourceSystem).toBe("gov-system");
  expect(byPath.get("/root/folder-a/doc-a")?.sourceSystem).toBe("gov-system");
  expect(byPath.get("/root/folder-b")?.sourceSystem).toBe("custom-system");
  expect(byPath.get("/root/folder-b/doc-b")?.sourceSystem).toBe("custom-system");
});

test("rejects invalid schema input", () => {
  expect(() =>
    buildManifest({
      name: "Root",
      type: "folder",
      children: { not: "an-array" }
    })
  ).toThrowError(/children: expected array/i);
});

test("rejects cyclic object input with clear json-only error path", () => {
  const root: {
    name: string;
    type: string;
    children: unknown[];
  } = {
    name: "Root",
    type: "folder",
    children: []
  };
  root.children.push(root);

  expect(() => buildManifest(root)).toThrowError(/cyclic reference/i);
});

test("produces deterministic ids for identical input across runs", () => {
  const input = {
    name: "Root",
    type: "folder",
    children: [
      { name: "A", type: "document" },
      { name: "B", type: "document" }
    ]
  };

  const runA = buildManifest(input).items.map((item) => item.id);
  const runB = buildManifest(input).items.map((item) => item.id);
  expect(runA).toEqual(runB);
});

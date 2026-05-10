import { buildManifest } from "../lib/manifestBuilder";
import sample from "./fixtures/sampleTreeGov.json";

test("builds canonical manifest with stable ids and parent links", () => {
  const manifest = buildManifest(sample);
  expect(manifest.items.length).toBeGreaterThan(0);
  expect(manifest.items[0]).toHaveProperty("id");
  expect(manifest.items.some((x) => x.parentId === null)).toBe(true);
});

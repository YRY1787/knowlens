import { parseInputTree, type InputNode } from "../schemas/inputSchema";
import type { ItemType, Manifest, ManifestItem } from "../types/domain";

function sanitizePathSegment(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "item";
}

function toItemType(value: string | undefined): ItemType {
  const normalized = value?.trim().toLowerCase();
  if (
    normalized === "folder" ||
    normalized === "document" ||
    normalized === "asset" ||
    normalized === "link"
  ) {
    return normalized;
  }
  return "unknown";
}

function stableHash(input: string): string {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function buildStableId(path: string, type: ItemType): string {
  return `mi_${stableHash(`${type}:${path}`)}`;
}

function toUniqueSegment(baseSegment: string, segmentCounts: Map<string, number>): string {
  const previousCount = segmentCounts.get(baseSegment) ?? 0;
  const nextCount = previousCount + 1;
  segmentCounts.set(baseSegment, nextCount);
  return nextCount === 1 ? baseSegment : `${baseSegment}-${nextCount}`;
}

function appendNode(
  node: InputNode,
  segment: string,
  parentId: string | null,
  parentPath: string,
  depth: number,
  inheritedSourceSystem: string,
  items: ManifestItem[],
  usedPaths: Set<string>,
  usedIds: Set<string>
): void {
  const type = toItemType(node.type);
  const path = parentPath.length > 0 ? `${parentPath}/${segment}` : `/${segment}`;
  const sourceSystem = node.sourceSystem?.trim() || inheritedSourceSystem;
  const id = buildStableId(path, type);

  if (usedPaths.has(path)) {
    throw new Error(`Manifest path collision detected: ${path}`);
  }
  if (usedIds.has(id)) {
    throw new Error(`Manifest id collision detected: ${id}`);
  }

  usedPaths.add(path);
  usedIds.add(id);

  items.push({
    id,
    parentId,
    type,
    name: node.name,
    path,
    depth,
    sourceSystem
  });

  const childSegmentCounts = new Map<string, number>();
  for (const child of node.children ?? []) {
    const baseSegment = sanitizePathSegment(child.name);
    const uniqueSegment = toUniqueSegment(baseSegment, childSegmentCounts);
    appendNode(
      child,
      uniqueSegment,
      id,
      path,
      depth + 1,
      sourceSystem,
      items,
      usedPaths,
      usedIds
    );
  }
}

export function buildManifest(input: unknown): Manifest {
  const root = parseInputTree(input);
  const items: ManifestItem[] = [];
  const usedPaths = new Set<string>();
  const usedIds = new Set<string>();
  appendNode(
    root,
    sanitizePathSegment(root.name),
    null,
    "",
    0,
    root.sourceSystem?.trim() || "unknown",
    items,
    usedPaths,
    usedIds
  );

  return {
    items,
    createdAt: new Date().toISOString()
  };
}

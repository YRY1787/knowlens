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

function walkTree(
  node: InputNode,
  parentId: string | null,
  parentPath: string,
  depth: number,
  inheritedSourceSystem: string,
  items: ManifestItem[]
): void {
  const type = toItemType(node.type);
  const segment = sanitizePathSegment(node.name);
  const path = parentPath.length > 0 ? `${parentPath}/${segment}` : `/${segment}`;
  const sourceSystem = node.sourceSystem?.trim() || inheritedSourceSystem;
  const id = buildStableId(path, type);

  items.push({
    id,
    parentId,
    type,
    name: node.name,
    path,
    depth,
    sourceSystem
  });

  for (const child of node.children ?? []) {
    walkTree(child, id, path, depth + 1, sourceSystem, items);
  }
}

export function buildManifest(input: unknown): Manifest {
  const root = parseInputTree(input);
  const items: ManifestItem[] = [];
  walkTree(root, null, "", 0, root.sourceSystem?.trim() || "unknown", items);

  return {
    items,
    createdAt: new Date().toISOString()
  };
}

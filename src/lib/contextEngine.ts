import type { ItemContext } from "../types/domain";

export interface ContextInheritanceInput {
  folderContext: Record<string, ItemContext>;
  itemPaths: string[];
}

export type ItemContextByPath = Record<string, ItemContext>;

function normalizePath(path: string): string {
  return path.trim().replace(/^\/+|\/+$/g, "");
}

function buildAncestorPaths(path: string): string[] {
  const normalized = normalizePath(path);
  if (!normalized) {
    return [];
  }

  const segments = normalized.split("/");
  const ancestors: string[] = [];

  for (let index = 0; index < segments.length; index += 1) {
    ancestors.push(segments.slice(0, index + 1).join("/"));
  }

  return ancestors;
}

export function applyContextInheritance(input: ContextInheritanceInput): ItemContextByPath {
  const normalizedContext = new Map<string, ItemContext>();

  for (const [path, context] of Object.entries(input.folderContext)) {
    normalizedContext.set(normalizePath(path), context);
  }

  const result: ItemContextByPath = {};

  for (const itemPath of input.itemPaths) {
    const inherited: ItemContext = {};

    for (const ancestorPath of buildAncestorPaths(itemPath)) {
      const ancestorContext = normalizedContext.get(ancestorPath);
      if (ancestorContext) {
        Object.assign(inherited, ancestorContext);
      }
    }

    result[itemPath] = inherited;
  }

  return result;
}

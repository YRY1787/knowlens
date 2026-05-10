import type { ItemContext } from "../types/domain";

export interface ContextInheritanceInput {
  folderContext: Record<string, ItemContext>;
  itemPaths: string[];
}

export type ItemContextByPath = Record<string, ItemContext>;

function normalizePath(path: string): string {
  return path
    .trim()
    .replace(/\/+/g, "/")
    .replace(/^\/+|\/+$/g, "");
}

function mergeDefinedValues(target: ItemContext, source: ItemContext): void {
  for (const [key, value] of Object.entries(source)) {
    if (value !== undefined) {
      (target as Record<string, unknown>)[key] = value;
    }
  }
}

function buildAncestorPaths(path: string): string[] {
  const normalized = normalizePath(path);
  const ancestors: string[] = [""];

  if (!normalized) {
    return ancestors;
  }

  const segments = normalized.split("/");

  for (let index = 0; index < segments.length; index += 1) {
    ancestors.push(segments.slice(0, index + 1).join("/"));
  }

  return ancestors;
}

export function applyContextInheritance(input: ContextInheritanceInput): ItemContextByPath {
  const normalizedContext = new Map<string, ItemContext>();

  for (const [path, context] of Object.entries(input.folderContext)) {
    const normalizedPath = normalizePath(path);
    const existingContext = normalizedContext.get(normalizedPath) ?? {};
    const mergedContext: ItemContext = { ...existingContext };
    mergeDefinedValues(mergedContext, context);
    normalizedContext.set(normalizedPath, mergedContext);
  }

  const result: ItemContextByPath = {};

  for (const itemPath of input.itemPaths) {
    const inherited: ItemContext = {};

    for (const ancestorPath of buildAncestorPaths(itemPath)) {
      const ancestorContext = normalizedContext.get(ancestorPath);
      if (ancestorContext) {
        mergeDefinedValues(inherited, ancestorContext);
      }
    }

    result[itemPath] = inherited;
  }

  return result;
}

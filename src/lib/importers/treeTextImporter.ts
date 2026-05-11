import type { InputNode } from "../../schemas/inputSchema";
import { createImportError } from "./importErrors";

interface TreeEntry {
  depth: number;
  name: string;
}

interface MutableNode extends InputNode {
  children: MutableNode[];
}

const TOKEN_REPLACEMENTS: Array<[string, string]> = [
  ["ÃƒÂ¢Ã¢â‚¬ÂÃ…â€œ", "├"],
  ["Ã¢â€Å“", "├"],
  ["â”œ", "├"],
  ["ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Â", "└"],
  ["Ã¢â€â€", "└"],
  ["â””", "└"],
  ["ÃƒÂ¢Ã¢â‚¬ÂÃ¢â‚¬Å¡", "│"],
  ["Ã¢â€â€š", "│"],
  ["â”‚", "│"],
  ["ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬", "─"],
  ["Ã¢â€â‚¬", "─"],
  ["â”€", "─"]
];

function normalizeTokens(value: string): string {
  return TOKEN_REPLACEMENTS.reduce((nextValue, [from, to]) => nextValue.split(from).join(to), value);
}

function extractEntry(line: string): TreeEntry | null {
  const normalized = normalizeTokens(line);
  const markerIndex = Math.max(normalized.lastIndexOf("├"), normalized.lastIndexOf("└"));
  if (markerIndex < 0) {
    return null;
  }

  const prefix = normalized.slice(0, markerIndex);
  const depth = (prefix.match(/[│]/g) ?? []).length;
  const name = normalized
    .slice(markerIndex + 1)
    .replace(/[─]+/g, "")
    .trim();

  if (!name) {
    return null;
  }

  return { depth, name };
}

function pruneEmptyChildren(node: MutableNode): InputNode {
  return {
    name: node.name,
    type: "folder",
    sourceSystem: "tree-text",
    children: node.children.length > 0 ? node.children.map(pruneEmptyChildren) : undefined
  };
}

export function parseTreeText(text: string): InputNode {
  const entries = text
    .split(/\r?\n/)
    .map(extractEntry)
    .filter((entry): entry is TreeEntry => entry !== null);

  if (entries.length === 0) {
    throw createImportError(
      "Could not find folder tree lines. Paste output that includes tree branches like â”œâ”€â”€â”€ or â””â”€â”€â”€."
    );
  }

  const rootEntry = entries[0];
  const root: MutableNode = {
    name: rootEntry.name,
    type: "folder",
    sourceSystem: "tree-text",
    children: []
  };
  const stack: MutableNode[] = [root];

  for (const entry of entries.slice(1)) {
    const node: MutableNode = {
      name: entry.name,
      type: "folder",
      sourceSystem: "tree-text",
      children: []
    };
    const parent = stack[entry.depth] ?? root;
    parent.children.push(node);
    stack[entry.depth + 1] = node;
    stack.length = entry.depth + 2;
  }

  return pruneEmptyChildren(root);
}

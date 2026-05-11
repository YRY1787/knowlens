import type { InputNode } from "../../schemas/inputSchema";
import { createImportError } from "./importErrors";

type CsvRow = Record<string, string>;

interface MutableNode extends InputNode {
  children: MutableNode[];
}

const PATH_COLUMNS = ["fullname", "full_name", "path", "filepath", "file_path", "location"];
const FOLDER_COLUMNS = ["psiscontainer", "isfolder", "is_folder", "folder", "type"];

function parseCsvLine(line: string): string[] {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];

    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      values.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  values.push(current.trim());
  return values;
}

function parseRows(csvText: string): CsvRow[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw createImportError("The inventory needs a header row and at least one item row.");
  }

  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    return headers.reduce<CsvRow>((row, header, index) => {
      row[header] = values[index] ?? "";
      return row;
    }, {});
  });
}

function normalizeHeader(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

function findColumn(row: CsvRow, candidates: string[]): string | null {
  const entries = Object.keys(row).map((key) => [normalizeHeader(key), key] as const);
  const match = entries.find(([normalized]) => candidates.includes(normalized));
  return match?.[1] ?? null;
}

function splitPath(path: string): string[] {
  return path
    .replace(/^[a-zA-Z]:[\\/]/, "")
    .split(/[\\/]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function isFolderValue(value: string, path: string): boolean {
  const normalized = value.trim().toLowerCase();
  if (["true", "yes", "1", "folder", "directory"].includes(normalized)) {
    return true;
  }
  if (["false", "no", "0", "file", "document"].includes(normalized)) {
    return false;
  }
  return !/\.[a-z0-9]{1,10}$/i.test(path);
}

function getOrCreateChild(parent: MutableNode, name: string, type: string): MutableNode {
  const existing = parent.children.find((child) => child.name === name);
  if (existing) {
    if (existing.type === "unknown" && type !== "unknown") {
      existing.type = type;
    }
    return existing;
  }

  const child: MutableNode = {
    name,
    type,
    sourceSystem: "inventory",
    children: []
  };
  parent.children.push(child);
  return child;
}

function pruneEmptyChildren(node: MutableNode): InputNode {
  return {
    name: node.name,
    type: node.type,
    sourceSystem: node.sourceSystem,
    children: node.children.length > 0 ? node.children.map(pruneEmptyChildren) : undefined
  };
}

export function parseCsvInventory(csvText: string): InputNode {
  const rows = parseRows(csvText);
  const pathColumn = findColumn(rows[0], PATH_COLUMNS);
  if (!pathColumn) {
    throw createImportError(
      "Could not find a path column. Use a column named FullName, Path, FilePath, or Location."
    );
  }

  const folderColumn = findColumn(rows[0], FOLDER_COLUMNS);
  const pathParts = rows.map((row) => splitPath(row[pathColumn])).filter((parts) => parts.length > 0);
  if (pathParts.length === 0) {
    throw createImportError("The inventory did not contain any usable paths.");
  }

  const shortestPath = pathParts.reduce((shortest, parts) =>
    parts.length < shortest.length ? parts : shortest
  );
  const root: MutableNode = {
    name: shortestPath[shortestPath.length - 1],
    type: "folder",
    sourceSystem: "inventory",
    children: []
  };

  for (const row of rows) {
    const parts = splitPath(row[pathColumn]);
    const rootIndex = parts.indexOf(root.name);
    const relativeParts = rootIndex >= 0 ? parts.slice(rootIndex + 1) : parts.slice(1);
    let current = root;

    relativeParts.forEach((part, index) => {
      const isLast = index === relativeParts.length - 1;
      const type = isLast && !isFolderValue(folderColumn ? row[folderColumn] : "", part) ? "document" : "folder";
      current = getOrCreateChild(current, part, type);
    });
  }

  return pruneEmptyChildren(root);
}

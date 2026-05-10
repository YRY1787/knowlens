export function buildJsonReport(input: unknown): string {
  const ancestors: object[] = [];

  try {
    const serialized = JSON.stringify(input, function (_key, value) {
      if (value === undefined) {
        return null;
      }

      if (typeof value === "bigint") {
        return value.toString();
      }

      if (typeof value === "function") {
        return `[Function${value.name ? `: ${value.name}` : ""}]`;
      }

      if (typeof value === "symbol") {
        return value.toString();
      }

      if (value && typeof value === "object") {
        while (ancestors.length > 0 && ancestors[ancestors.length - 1] !== this) {
          ancestors.pop();
        }

        if (ancestors.includes(value)) {
          return "[Circular]";
        }

        ancestors.push(value);
      }

      return value;
    });

    return typeof serialized === "string" ? serialized : "null";
  } catch {
    return "{\"error\":\"serialization_failed\"}";
  }
}

export function buildCsvSummary(rows: Array<Record<string, string | number>>): string {
  const headers: string[] = [];
  const seen = new Set<string>();

  for (const row of rows) {
    if (!row || typeof row !== "object" || Array.isArray(row)) {
      continue;
    }

    for (const key of Object.keys(row)) {
      if (!seen.has(key)) {
        seen.add(key);
        headers.push(key);
      }
    }
  }

  if (headers.length === 0) {
    return "";
  }

  const quoteCsv = (value: string): string => `"${value.replace(/"/g, "\"\"")}"`;
  const headerLine = headers.map((header) => quoteCsv(header)).join(",");
  const lines = rows.map((row) =>
    headers
      .map((header) => {
        const cell = (row as Record<string, unknown> | undefined)?.[header];
        if (cell === undefined || cell === null) {
          return "\"\"";
        }

        if (typeof cell === "number") {
          return Number.isFinite(cell) ? String(cell) : quoteCsv(String(cell));
        }

        return quoteCsv(String(cell));
      })
      .join(",")
  );

  return [headerLine, ...lines].join("\n");
}

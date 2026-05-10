export function buildJsonReport(input: unknown): string {
  return JSON.stringify(input);
}

export function buildCsvSummary(rows: Array<Record<string, string | number>>): string {
  const headers = Object.keys(rows[0] ?? {});
  if (headers.length === 0) {
    return "";
  }

  const lines = rows.map((row) => headers.map((header) => JSON.stringify(row[header] ?? "")).join(","));
  return [headers.join(","), ...lines].join("\n");
}

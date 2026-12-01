/** Builds CSV text; cells that spreadsheets would run as formulas are escaped. */
export function toCsv(rows: string[][]) {
  const cell = (value: string) => {
    const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
    return `"${safe.replace(/"/g, '""')}"`;
  };

  return rows.map((row) => row.map(cell).join(",")).join("\r\n");
}

export function downloadCsv(filename: string, rows: string[][]) {
  // The BOM makes Excel read Arabic and Kurdish text correctly.
  const blob = new Blob(["﻿", toCsv(rows)], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

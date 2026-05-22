import { COLUMNS } from "../data/columns";

export function exportToCSV(rows, filename = "table-export.csv") {
  const header = COLUMNS.map(c => c.label).join(",");

  const body = rows
    .map(row =>
      COLUMNS.map(col => {
        const val = String(row[col.key] ?? "").replace(/"/g, '""');
        return `"${val}"`;
      }).join(",")
    )
    .join("\n");

  const csv  = `${header}\n${body}`;
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url  = URL.createObjectURL(blob);

  const link    = document.createElement("a");
  link.href     = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}

export function formatSalary(n) {
  return "$" + Number(n).toLocaleString();
}

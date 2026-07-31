"use client";

export interface CSVHeader {
  key: string;
  label: string;
}

export function exportToCSV(data: any[], headers: CSVHeader[], filename: string) {
  const headerRow = headers.map(h => `"${h.label.replace(/"/g, '""')}"`).join(",");
  const rows = data.map(item => 
    headers.map(h => {
      const val = item[h.key];
      const stringVal = val === null || val === undefined 
        ? "" 
        : (typeof val === 'object' ? JSON.stringify(val) : String(val));
      return `"${stringVal.replace(/"/g, '""')}"`;
    }).join(",")
  );
  const csvContent = [headerRow, ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

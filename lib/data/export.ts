import * as XLSX from "xlsx";

export function generateCSV(rows: any[], headers: string[]): string {
  const headerRow = headers.map(h => `"${h.replace(/"/g, '""')}"`).join(",");
  const dataRows = rows.map(row =>
    headers.map(h => {
      const val = row[h];
      const str = val === null || val === undefined ? "" : String(val);
      return `"${str.replace(/"/g, '""')}"`;
    }).join(",")
  );
  return [headerRow, ...dataRows].join("\n");
}

export function generateExcelBuffer(rows: any[], headers: string[]): Buffer {
  const worksheetData = [
    headers,
    ...rows.map(row => headers.map(h => row[h] ?? ""))
  ];
  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  return buffer;
}

export function generateStudentExport(
  rows: any[],
  headers: string[],
  format: "csv" | "xlsx"
): { content: string; mimeType: string } {
  if (format === "csv") {
    const csvContent = generateCSV(rows, headers);
    const base64 = Buffer.from(csvContent, "utf-8").toString("base64");
    return {
      content: base64,
      mimeType: "text/csv;charset=utf-8;"
    };
  } else {
    const excelBuffer = generateExcelBuffer(rows, headers);
    const base64 = excelBuffer.toString("base64");
    return {
      content: base64,
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    };
  }
}

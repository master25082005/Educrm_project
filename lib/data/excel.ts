import * as XLSX from "xlsx";
import { ImportRow } from "./types";

export function parseExcel(buffer: Buffer): ImportRow[] {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json<any>(worksheet, { header: 1 });

  if (data.length === 0) return [];

  const headers = data[0].map((h: any) => String(h || "").trim());
  const rows: ImportRow[] = [];

  for (let i = 1; i < data.length; i++) {
    const values = data[i] || [];
    const row: ImportRow = {};
    headers.forEach((header: string, index: number) => {
      if (header) {
        row[header] = values[index] !== undefined ? String(values[index]).trim() : "";
      }
    });
    rows.push(row);
  }

  return rows;
}

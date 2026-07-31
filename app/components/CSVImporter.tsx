"use client";

import React, { useState, useRef } from "react";
import { X, CloudUpload, ArrowRight, Check, AlertCircle, FileText, CheckCircle2, ChevronRight } from "lucide-react";

export interface FieldDefinition {
  key: string;
  label: string;
  required?: boolean;
  defaultValue?: string | (() => string);
}

interface CSVImporterProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  fields: FieldDefinition[];
  onImport: (data: any[]) => void;
}

export default function CSVImporter({ isOpen, onClose, title, fields, onImport }: CSVImporterProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fileName, setFileName] = useState("");
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [csvRows, setCsvRows] = useState<string[][]>([]);
  const [mappings, setMappings] = useState<Record<string, string>>({});
  const [previewData, setPreviewData] = useState<Record<string, string>[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // CSV Parser supporting quotes and commas
  const parseCSV = (text: string): string[][] => {
    const lines: string[][] = [];
    let row: string[] = [];
    let inQuotes = false;
    let currentVal = "";
    
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];
      
      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          currentVal += '"';
          i++; // skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        row.push(currentVal.trim());
        currentVal = "";
      } else if ((char === '\r' || char === '\n') && !inQuotes) {
        if (char === '\r' && nextChar === '\n') {
          i++;
        }
        row.push(currentVal.trim());
        lines.push(row);
        row = [];
        currentVal = "";
      } else {
        currentVal += char;
      }
    }
    
    if (currentVal || row.length > 0) {
      row.push(currentVal.trim());
      lines.push(row);
    }
    
    return lines.filter(r => r.some(cell => cell.length > 0));
  };

  const handleFile = (file: File) => {
    if (!file) return;
    setFileName(file.name);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = (e.target?.result as string) || "";
      const parsed = parseCSV(text);
      
      if (parsed.length < 2) {
        alert("The uploaded CSV file is empty or missing headers.");
        return;
      }
      
      const headers = parsed[0];
      const rows = parsed.slice(1);
      
      setCsvHeaders(headers);
      setCsvRows(rows);
      
      // Auto-match headers to fields by similarity
      const initialMappings: Record<string, string> = {};
      fields.forEach(field => {
        const match = headers.find(h => 
          h.toLowerCase() === field.label.toLowerCase() ||
          h.toLowerCase() === field.key.toLowerCase() ||
          h.toLowerCase().includes(field.key.toLowerCase()) ||
          field.key.toLowerCase().includes(h.toLowerCase())
        );
        if (match) {
          initialMappings[field.key] = match;
        } else {
          initialMappings[field.key] = "";
        }
      });
      
      setMappings(initialMappings);
      setStep(2);
    };
    reader.readAsText(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleMappingChange = (fieldKey: string, csvHeader: string) => {
    setMappings(prev => ({
      ...prev,
      [fieldKey]: csvHeader
    }));
  };

  const generatePreview = () => {
    const preview: Record<string, string>[] = [];
    // Preview up to 5 rows
    const rowsToPreview = csvRows.slice(0, 5);
    
    rowsToPreview.forEach(row => {
      const record: Record<string, string> = {};
      fields.forEach(field => {
        const mappedHeader = mappings[field.key];
        const headerIdx = csvHeaders.indexOf(mappedHeader);
        
        if (headerIdx !== -1 && row[headerIdx] !== undefined) {
          record[field.key] = row[headerIdx];
        } else {
          // Apply default value
          record[field.key] = typeof field.defaultValue === "function" 
            ? (field.defaultValue as () => string)() 
            : field.defaultValue || "";
        }
      });
      preview.push(record);
    });
    
    setPreviewData(preview);
    setStep(3);
  };

  const handleConfirmImport = () => {
    const finalData = csvRows.map(row => {
      const record: Record<string, any> = {};
      fields.forEach(field => {
        const mappedHeader = mappings[field.key];
        const headerIdx = csvHeaders.indexOf(mappedHeader);
        
        if (headerIdx !== -1 && row[headerIdx] !== undefined) {
          record[field.key] = row[headerIdx];
        } else {
          record[field.key] = typeof field.defaultValue === "function" 
            ? (field.defaultValue as () => string)() 
            : field.defaultValue || "";
        }
      });
      return record;
    });
    
    onImport(finalData);
    resetState();
    onClose();
  };

  const resetState = () => {
    setStep(1);
    setFileName("");
    setCsvHeaders([]);
    setCsvRows([]);
    setMappings({});
    setPreviewData([]);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1.5px] z-[9999] flex items-center justify-center font-sans">
      <div 
        className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 w-[540px] z-[10000] animate-in zoom-in-95 duration-200 relative flex flex-col gap-3 max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-50 pb-2 flex-shrink-0">
          <div>
            <h3 className="text-xs font-black text-slate-800 tracking-tight flex items-center gap-1.5 uppercase">
              <FileText className="w-4 h-4 text-blue-550" /> {title}
            </h3>
            <p className="text-[8.5px] font-semibold text-slate-400 mt-0.5">
              Step {step} of 3: {step === 1 ? "Upload CSV File" : step === 2 ? "Map Columns" : "Data Preview & Import"}
            </p>
          </div>
          <button 
            onClick={() => { resetState(); onClose(); }}
            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator dots */}
        <div className="flex items-center justify-center gap-4 py-1 border-b border-slate-50/50 flex-shrink-0">
          {[1, 2, 3].map((num) => (
            <div key={num} className="flex items-center gap-1.5">
              <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-black ${
                step === num 
                  ? "bg-blue-600 text-white shadow-sm" 
                  : step > num 
                  ? "bg-emerald-500 text-white" 
                  : "bg-slate-100 text-slate-400"
              }`}>
                {step > num ? <Check className="w-2.5 h-2.5" /> : num}
              </div>
              <span className={`text-[8.5px] font-bold ${step === num ? "text-slate-800 font-extrabold" : "text-slate-400"}`}>
                {num === 1 ? "Upload" : num === 2 ? "Map Fields" : "Confirm"}
              </span>
              {num < 3 && <ChevronRight className="w-3 h-3 text-slate-350" />}
            </div>
          ))}
        </div>

        {/* Content area */}
        <div className="flex-grow overflow-y-auto pr-0.5 min-h-[220px] max-h-[360px] flex flex-col justify-center">
          
          {/* STEP 1: UPLOAD FILE */}
          {step === 1 && (
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                dragActive 
                  ? "border-blue-500 bg-blue-50/20" 
                  : "border-slate-300 hover:border-blue-400 hover:bg-slate-50/50"
              }`}
            >
              <input 
                type="file"
                ref={fileInputRef}
                onChange={handleFileInput}
                accept=".csv"
                className="hidden"
              />
              <CloudUpload className={`w-10 h-10 mb-2 transition-colors ${dragActive ? "text-blue-600" : "text-blue-500"}`} />
              <span className="text-[10px] font-extrabold text-slate-800">
                Drag and drop your CSV file here, or <span className="text-blue-600 hover:underline">click to browse</span>
              </span>
              <span className="text-[7.5px] text-slate-400 font-bold mt-1 uppercase tracking-wider">
                Only .csv files are supported (Max. 5MB)
              </span>
              <div className="mt-4 bg-slate-50 rounded-lg p-2 text-left border border-slate-100 max-w-[280px]">
                <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest block">Sample Headers:</span>
                <span className="text-[8px] font-bold text-slate-655 block mt-0.5 truncate">
                  {fields.map(f => f.label).join(", ")}
                </span>
              </div>
            </div>
          )}

          {/* STEP 2: COLUMN MAPPING */}
          {step === 2 && (
            <div className="flex flex-col gap-2.5 h-full justify-start">
              <p className="text-[9.5px] font-bold text-slate-500 leading-tight">
                Map your CSV columns to the CRM system fields. Fields marked with <span className="text-rose-500">*</span> are required.
              </p>
              
              <div className="border border-slate-100 rounded-xl overflow-hidden shadow-xs flex-grow max-h-[300px] overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-[8.5px] font-extrabold uppercase text-slate-400 border-b border-slate-100">
                      <th className="py-2 px-3">System Field</th>
                      <th className="py-2 px-3">CSV Header Mapping</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {fields.map((field) => (
                      <tr key={field.key} className="text-[9.5px] font-semibold text-slate-700">
                        <td className="py-2 px-3 flex items-center gap-1">
                          <span className="font-extrabold text-slate-800">{field.label}</span>
                          {field.required && <span className="text-rose-500 font-black">*</span>}
                        </td>
                        <td className="py-2 px-3">
                          <select
                            value={mappings[field.key] || ""}
                            onChange={(e) => handleMappingChange(field.key, e.target.value)}
                            className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[9.5px] font-bold text-slate-650 w-full focus:outline-none focus:border-blue-500 cursor-pointer shadow-sm"
                          >
                            <option value="">-- Ignore Field / Apply Default --</option>
                            {csvHeaders.map((header, i) => (
                              <option key={i} value={header}>{header}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* STEP 3: PREVIEW DATA */}
          {step === 3 && (
            <div className="flex flex-col gap-2.5 h-full justify-start">
              <p className="text-[9.5px] font-bold text-slate-500 leading-tight">
                Preview of the first 5 records to be imported. Verify the values look correct.
              </p>
              
              <div className="border border-slate-100 rounded-xl overflow-hidden shadow-xs flex-grow overflow-x-auto max-h-[300px]">
                <table className="min-w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-[8.5px] font-extrabold uppercase text-slate-400 border-b border-slate-100">
                      {fields.map(f => (
                        <th key={f.key} className="py-2 px-3 whitespace-nowrap">{f.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {previewData.map((row, idx) => (
                      <tr key={idx} className="text-[9px] font-semibold text-slate-600">
                        {fields.map(f => (
                          <td key={f.key} className="py-2 px-3 whitespace-nowrap font-bold text-slate-800">
                            {row[f.key] || <span className="text-slate-400 italic">—</span>}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center gap-2 p-2 bg-emerald-50 border border-emerald-100 rounded-xl flex-shrink-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span className="text-[9px] font-bold text-emerald-650">
                  Ready! Mappings confirmed. Clicking import will load all {csvRows.length} records into the page state.
                </span>
              </div>
            </div>
          )}

        </div>

        {/* Footer Buttons */}
        <div className="flex justify-end gap-2 border-t border-slate-50 pt-2 flex-shrink-0">
          <button 
            onClick={() => { resetState(); onClose(); }}
            className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-[9.5px] font-black text-slate-650 cursor-pointer shadow-sm transition-colors"
          >
            Cancel
          </button>
          
          {step === 2 && (
            <button 
              onClick={generatePreview}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[9.5px] font-black cursor-pointer flex items-center gap-1 shadow-sm shadow-blue-200 transition-colors"
            >
              Next: Preview <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {step === 3 && (
            <>
              <button 
                onClick={() => setStep(2)}
                className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-[9.5px] font-black text-slate-655 cursor-pointer shadow-sm transition-colors"
              >
                Back to Map
              </button>
              <button 
                onClick={handleConfirmImport}
                className="px-3 py-1.5 bg-emerald-650 hover:bg-emerald-700 text-white rounded-lg text-[9.5px] font-black cursor-pointer shadow-sm shadow-emerald-250 transition-colors"
              >
                Confirm & Import
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
}

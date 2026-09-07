"use client";

import React, { useState, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Trash2,
  ChevronDown,
  Upload,
  Info,
  CheckCircle2,
  AlertCircle,
  FileText,
  X,
  Loader2
} from "lucide-react";
import { saveJournalEntryAction, type SaveJournalEntryInput } from "../actions";

// Helper for conditional classnames
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

// Chart of Accounts for Educational Institution
const CHART_OF_ACCOUNTS = [
  {
    group: "Assets (Current & Bank)",
    accounts: [
      "1100 - Cash on Hand",
      "1110 - Bank Account (Primary)",
      "1120 - Petty Cash Account",
      "1150 - Staff Loans & Advances",
      "1200 - Tuition Fees Receivable",
      "1250 - Prepaid Expenses"
    ]
  },
  {
    group: "Liabilities & Institutional Capital",
    accounts: [
      "2100 - Accounts Payable",
      "2150 - Accrued Salaries & Expenses",
      "2200 - Student Caution / Security Deposit",
      "2300 - Tax Deducted at Source (TDS) Payable",
      "3000 - Institutional Reserve Fund"
    ]
  },
  {
    group: "Revenue & Income",
    accounts: [
      "4000 - Tuition Fee Revenue",
      "4100 - Admission & Registration Fees",
      "4200 - Examination Fees",
      "4300 - Transport & Bus Fees",
      "4400 - Hostel & Boarding Fees",
      "4500 - Library Income & Fines",
      "4600 - Interest & Investment Income",
      "4700 - Miscellaneous Income"
    ]
  },
  {
    group: "Expenses (Operating & Admin)",
    accounts: [
      "5100 - Faculty & Staff Salaries",
      "5150 - Staff Welfare & Benefits",
      "5200 - Office & Administrative Expenses",
      "5250 - Printing, Stationery & Books",
      "5300 - Campus & Building Maintenance",
      "5400 - Electricity, Water & Utilities",
      "5500 - Internet & Communication",
      "5600 - Travel, Field Trips & Conveyance",
      "5700 - Lab Equipment & Classroom Consumables",
      "5800 - Bank & Payment Gateway Charges",
      "5850 - Depreciation Expense",
      "5900 - Miscellaneous Expenses"
    ]
  }
];

interface JournalLine {
  id: string;
  account: string;
  accountCode?: string;
  description: string;
  debit: string;
  credit: string;
}

export default function AddJournalEntryPage() {
  const router = useRouter();

  // Today's date in YYYY-MM-DD
  const todayIso = useMemo(() => new Date().toISOString().split("T")[0], []);

  // --- Entry Details States ---
  const [entryDate, setEntryDate] = useState(todayIso);
  const [reference, setReference] = useState("");
  const [description, setDescription] = useState("");
  const [currency, setCurrency] = useState("INR - Indian Rupee (₹)");

  // --- Journal Lines State (at least 2 lines by default) ---
  const [lines, setLines] = useState<JournalLine[]>([
    { id: "line-1", account: "", description: "", debit: "", credit: "" },
    { id: "line-2", account: "", description: "", debit: "", credit: "" }
  ]);

  // --- Notes & Attachment States ---
  const [notes, setNotes] = useState("");
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: string; path?: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- UI Feedback States ---
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [showToast, setShowToast] = useState<string | null>(null);

  // --- Amount Sanitization (No negative, max 2 decimal places) ---
  const sanitizeAmount = (val: string) => {
    let cleaned = val.replace(/[^0-9.]/g, "");
    const parts = cleaned.split(".");
    if (parts.length > 2) {
      cleaned = parts[0] + "." + parts.slice(1).join("");
    }
    if (parts.length === 2 && parts[1].length > 2) {
      cleaned = parts[0] + "." + parts[1].slice(0, 2);
    }
    if (cleaned.startsWith("0") && cleaned.length > 1 && !cleaned.startsWith("0.")) {
      cleaned = cleaned.replace(/^0+(?=\d)/, "");
    }
    if (cleaned.startsWith(".")) {
      cleaned = "0" + cleaned;
    }
    return cleaned;
  };

  // Helper to parse paise/cents integer safely
  const getPaise = (valStr: string) => {
    const trimmed = (valStr || "").trim();
    if (!trimmed) return 0;
    const num = Number(trimmed);
    if (isNaN(num) || num <= 0) return 0;
    return Math.round(num * 100);
  };

  // --- Dynamic Total Calculations ---
  const { totalDebitPaise, totalCreditPaise, totalDebit, totalCredit, differencePaise, difference, isBalanced, statusMessage } = useMemo(() => {
    let debPaise = 0;
    let credPaise = 0;

    lines.forEach((l) => {
      debPaise += getPaise(l.debit);
      credPaise += getPaise(l.credit);
    });

    const diffPaise = Math.abs(debPaise - credPaise);
    const balanced = debPaise > 0 && credPaise > 0 && debPaise === credPaise;

    let msg = "";
    if (debPaise === 0 && credPaise === 0) {
      msg = "Enter Debit and Credit amounts on journal lines.";
    } else if (debPaise < credPaise) {
      msg = `Journal is not balanced. Debit is short by ₹${(diffPaise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`;
    } else if (credPaise < debPaise) {
      msg = `Journal is not balanced. Credit is short by ₹${(diffPaise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`;
    } else {
      msg = `Journal entry is balanced (₹${(debPaise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}).`;
    }

    return {
      totalDebitPaise: debPaise,
      totalCreditPaise: credPaise,
      totalDebit: debPaise / 100,
      totalCredit: credPaise / 100,
      differencePaise: diffPaise,
      difference: diffPaise / 100,
      isBalanced: balanced,
      statusMessage: msg
    };
  }, [lines]);

  // Currency Formatter
  const formatCurrency = (val: number) => {
    return `₹${val.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  // --- Line Item Handlers ---
  const handleAddLine = () => {
    setLines((prev) => [
      ...prev,
      {
        id: `line-${Date.now()}`,
        account: "",
        description: "",
        debit: "",
        credit: ""
      }
    ]);
  };

  const handleRemoveLine = (id: string) => {
    if (lines.length <= 2) {
      setLines((prev) =>
        prev.map((line) =>
          line.id === id
            ? { ...line, account: "", description: "", debit: "", credit: "" }
            : line
        )
      );
      return;
    }
    setLines((prev) => prev.filter((line) => line.id !== id));
  };

  const handleUpdateLine = (
    id: string,
    field: keyof JournalLine,
    value: string
  ) => {
    setServerError(null);
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy[field];
      delete copy[`${field}_${id}`];
      delete copy.lines;
      delete copy.balance;
      return copy;
    });

    setLines((prev) =>
      prev.map((line) => {
        if (line.id !== id) return line;

        if (field === "account") {
          let code = "";
          if (value.includes(" - ")) {
            code = value.split(" - ")[0].trim();
          }
          return { ...line, account: value, accountCode: code };
        }

        if (field === "debit") {
          const cleanedDebit = sanitizeAmount(value);
          return {
            ...line,
            debit: cleanedDebit,
            credit: cleanedDebit !== "" ? "" : line.credit
          };
        }

        if (field === "credit") {
          const cleanedCredit = sanitizeAmount(value);
          return {
            ...line,
            credit: cleanedCredit,
            debit: cleanedCredit !== "" ? "" : line.debit
          };
        }

        return { ...line, [field]: value };
      })
    );
  };

  // --- File Attachment Handlers ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("File size exceeds the 5MB limit. Please upload a smaller document.");
      return;
    }

    const sizeFormatted =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
        : `${Math.round(file.size / 1024)} KB`;

    setSelectedFile({
      name: file.name,
      size: sizeFormatted,
      path: `journal_attachments/${Date.now()}_${file.name.replace(/\s+/g, "_")}`
    });
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // --- Complete Accounting Validation Engine ---
  const validationResult = useMemo(() => {
    const newErrors: Record<string, string> = {};

    if (!entryDate || !/^\d{4}-\d{2}-\d{2}$/.test(entryDate.trim())) {
      newErrors.entryDate = "Entry Date is required.";
    }

    if (!description.trim()) {
      newErrors.description = "Description is required.";
    }

    if (lines.length < 2) {
      newErrors.lines = "At least 2 line items are required.";
    }

    let hasLineError = false;

    lines.forEach((line, idx) => {
      const lineNo = idx + 1;
      const debPaise = getPaise(line.debit);
      const credPaise = getPaise(line.credit);

      if (!line.account.trim()) {
        newErrors[`account_line_${line.id}`] = `Line ${lineNo}: Please select an account.`;
        hasLineError = true;
      }

      if (debPaise === 0 && credPaise === 0) {
        newErrors[`amount_line_${line.id}`] = `Line ${lineNo}: Enter a Debit or Credit amount.`;
        hasLineError = true;
      }

      if (debPaise > 0 && credPaise > 0) {
        newErrors[`exclusive_line_${line.id}`] = `Line ${lineNo}: Cannot have both Debit and Credit amounts.`;
        hasLineError = true;
      }
    });

    if (!isBalanced) {
      newErrors.balance = statusMessage;
    }

    const isValid =
      Object.keys(newErrors).length === 0 &&
      isBalanced &&
      !hasLineError &&
      lines.length >= 2;

    return { isValid, fieldErrors: newErrors };
  }, [entryDate, description, lines, isBalanced, statusMessage]);

  const isFormValid = validationResult.isValid;

  // --- Submission Handler ---
  const handleSaveJournalEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    setServerError(null);
    setErrors(validationResult.fieldErrors);

    if (!validationResult.isValid) {
      return;
    }

    setSaving(true);

    try {
      const payload: SaveJournalEntryInput = {
        entryDate,
        reference: reference.trim(),
        description: description.trim(),
        currency,
        notes: notes.trim(),
        lines: lines.map((l) => ({
          id: l.id,
          account: l.account.trim(),
          account_code: l.accountCode || "",
          description: l.description.trim(),
          debit: l.debit,
          credit: l.credit
        })),
        attachment: selectedFile
          ? {
              fileName: selectedFile.name,
              filePath: selectedFile.path || `attachments/${selectedFile.name}`,
              fileSize: 1024
            }
          : null
      };

      const result = await saveJournalEntryAction(payload);

      if (!result.success) {
        setServerError(result.error || "Failed to save journal entry.");
        if (result.fieldErrors) {
          setErrors(result.fieldErrors);
        }
        return;
      }

      setShowToast(`Journal entry ${result.entryId} saved successfully.`);

      setTimeout(() => {
        router.push("/accountant/journal-entries");
      }, 700);
    } catch (err: any) {
      console.error("Error saving journal entry:", err);
      setServerError("An unexpected error occurred while saving the journal entry.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 font-sans text-left max-w-6xl mx-auto pb-12 animate-in fade-in duration-200">
      
      {/* Toast Notification Banner */}
      {showToast && (
        <div className="fixed top-20 right-6 bg-slate-900/95 text-white backdrop-blur-md px-4 py-3 rounded-xl flex items-center gap-2.5 shadow-xl border border-slate-700/60 z-50 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-[12.5px] font-semibold tracking-wide">{showToast}</span>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 1. PAGE HEADER (Clean Single Navigation)             */}
      {/* ---------------------------------------------------- */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-1">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Add Journal Entry
          </h1>
          <p className="text-[12px] text-slate-500 font-normal mt-0.5">
            Record balanced double-entry accounting transactions
          </p>
        </div>

        {/* Single Top-Right Navigation Button */}
        <Link
          href="/accountant/journal-entries"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer w-fit shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
          <span>Back to Journal Entries</span>
        </Link>
      </div>

      {/* Global Server Error Banner */}
      {serverError && (
        <div className="bg-rose-50 border border-rose-200/90 rounded-xl p-3.5 flex items-start gap-2.5 text-rose-900 text-xs font-semibold">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold text-rose-950">Submission Error</p>
            <p className="mt-0.5 text-rose-700 font-normal">{serverError}</p>
          </div>
          <button
            type="button"
            onClick={() => setServerError(null)}
            className="p-1 text-rose-400 hover:text-rose-700 rounded-lg hover:bg-rose-100/50"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* SINGLE MAIN PARENT FORM CONTAINER                    */}
      {/* ---------------------------------------------------- */}
      <form onSubmit={handleSaveJournalEntry} className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-6">
        
        {/* SECTION 1: ENTRY DETAILS */}
        <div className="space-y-3.5">
          <h2 className="text-[13.5px] font-bold text-slate-900 tracking-tight">
            Entry Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
            
            {/* Entry Date */}
            <div className="lg:col-span-3 space-y-1">
              <label className="block text-[11.5px] font-semibold text-slate-700">
                Entry Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={entryDate}
                onChange={(e) => {
                  setEntryDate(e.target.value);
                  setErrors((prev) => ({ ...prev, entryDate: "" }));
                }}
                required
                className={cn(
                  "w-full bg-white border px-3 py-2 rounded-xl text-[12.5px] text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer",
                  errors.entryDate ? "border-rose-300 focus:ring-rose-500" : "border-slate-200"
                )}
              />
              {errors.entryDate && (
                <p className="text-[10.5px] text-rose-500 font-semibold flex items-center gap-1 mt-0.5">
                  <AlertCircle className="w-3 h-3" /> {errors.entryDate}
                </p>
              )}
            </div>

            {/* Reference */}
            <div className="lg:col-span-3 space-y-1">
              <label className="block text-[11.5px] font-semibold text-slate-700">
                Reference / Voucher No.
              </label>
              <input
                type="text"
                placeholder="e.g., ADJ/2025/007"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-[12.5px] text-slate-800 placeholder:text-slate-400 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {/* Description */}
            <div className="lg:col-span-4 space-y-1">
              <label className="block text-[11.5px] font-semibold text-slate-700">
                Description / Narration <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter transaction purpose or narration"
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setErrors((prev) => ({ ...prev, description: "" }));
                }}
                required
                className={cn(
                  "w-full bg-white border px-3 py-2 rounded-xl text-[12.5px] text-slate-800 placeholder:text-slate-400 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500",
                  errors.description ? "border-rose-300 focus:ring-rose-500" : "border-slate-200"
                )}
              />
              {errors.description && (
                <p className="text-[10.5px] text-rose-500 font-semibold flex items-center gap-1 mt-0.5">
                  <AlertCircle className="w-3 h-3" /> {errors.description}
                </p>
              )}
            </div>

            {/* Currency */}
            <div className="lg:col-span-2 space-y-1">
              <label className="block text-[11.5px] font-semibold text-slate-700">
                Currency
              </label>
              <div className="relative">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-[12.5px] text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 appearance-none cursor-pointer pr-8"
                >
                  <option value="INR - Indian Rupee (₹)">INR (₹)</option>
                  <option value="USD - US Dollar ($)">USD ($)</option>
                  <option value="EUR - Euro (€)">EUR (€)</option>
                  <option value="GBP - British Pound (£)">GBP (£)</option>
                  <option value="AED - UAE Dirham (AED)">AED</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-3 pointer-events-none" />
              </div>
            </div>

          </div>
        </div>

        {/* SECTION SEPARATOR */}
        <div className="border-t border-slate-100" />

        {/* SECTION 2: JOURNAL ENTRY LINES */}
        <div className="space-y-3.5">
          
          {/* Header & Add Line button */}
          <div className="flex items-center justify-between pb-1">
            <div>
              <h2 className="text-[13.5px] font-bold text-slate-900 tracking-tight">
                Journal Entry Lines
              </h2>
              <p className="text-[11.5px] text-slate-400 font-normal mt-0.5">
                At least 2 active line items with valid accounts required
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddLine}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Line</span>
            </button>
          </div>

          {/* Table Grid Container */}
          <div className="overflow-x-auto">
            <div className="min-w-[720px]">
              
              {/* Column Headers */}
              <div className="grid grid-cols-12 gap-2.5 text-[11.5px] font-bold text-slate-500 px-1 py-1.5 border-b border-slate-200/60 bg-slate-50/50 rounded-lg">
                <div className="col-span-1 text-center text-slate-400">#</div>
                <div className="col-span-4">Account <span className="text-rose-500">*</span></div>
                <div className="col-span-3">Line Memo / Description</div>
                <div className="col-span-2 text-right pr-2">Debit (₹)</div>
                <div className="col-span-2 text-right pr-7">Credit (₹)</div>
              </div>

              {/* Line Item Rows */}
              <div className="divide-y divide-slate-100">
                {lines.map((line, index) => {
                  const lineNo = index + 1;
                  const accountErr = errors[`account_line_${line.id}`] || errors[`account_${lineNo}`];
                  const amountErr = errors[`amount_line_${line.id}`] || errors[`amount_${lineNo}`];
                  const exclErr = errors[`exclusive_line_${line.id}`] || errors[`exclusive_${lineNo}`];

                  return (
                    <div key={line.id} className="py-2 space-y-1">
                      <div className="grid grid-cols-12 gap-2.5 items-center">
                        
                        {/* Row Index */}
                        <div className="col-span-1 text-center font-bold text-[11.5px] text-slate-400">
                          {lineNo}
                        </div>

                        {/* Account Selection */}
                        <div className="col-span-4 relative">
                          <select
                            value={line.account}
                            onChange={(e) =>
                              handleUpdateLine(line.id, "account", e.target.value)
                            }
                            className={cn(
                              "w-full bg-white border px-3 py-2 rounded-xl text-[12.5px] text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 appearance-none cursor-pointer pr-8",
                              accountErr ? "border-rose-300 bg-rose-50/30" : "border-slate-200"
                            )}
                          >
                            <option value="">Select account</option>
                            {CHART_OF_ACCOUNTS.map((grp) => (
                              <optgroup key={grp.group} label={grp.group}>
                                {grp.accounts.map((acc) => (
                                  <option key={acc} value={acc}>
                                    {acc}
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-3 pointer-events-none" />
                        </div>

                        {/* Description */}
                        <div className="col-span-3">
                          <input
                            type="text"
                            placeholder="Line Memo (optional)"
                            value={line.description}
                            onChange={(e) =>
                              handleUpdateLine(line.id, "description", e.target.value)
                            }
                            className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-[12.5px] text-slate-800 placeholder:text-slate-400 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                        </div>

                        {/* Debit */}
                        <div className="col-span-2">
                          <input
                            type="text"
                            inputMode="decimal"
                            placeholder="0.00"
                            value={line.debit}
                            onChange={(e) =>
                              handleUpdateLine(line.id, "debit", e.target.value)
                            }
                            onWheel={(e) => e.currentTarget.blur()}
                            className={cn(
                              "w-full bg-white border px-3 py-2 rounded-xl text-[12.5px] text-slate-800 text-right font-mono font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500",
                              amountErr || exclErr ? "border-rose-300 bg-rose-50/30 text-rose-700" : "border-slate-200"
                            )}
                          />
                        </div>

                        {/* Credit + Trash */}
                        <div className="col-span-2 flex items-center gap-1.5">
                          <input
                            type="text"
                            inputMode="decimal"
                            placeholder="0.00"
                            value={line.credit}
                            onChange={(e) =>
                              handleUpdateLine(line.id, "credit", e.target.value)
                            }
                            onWheel={(e) => e.currentTarget.blur()}
                            className={cn(
                              "w-full bg-white border px-3 py-2 rounded-xl text-[12.5px] text-slate-800 text-right font-mono font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500",
                              amountErr || exclErr ? "border-rose-300 bg-rose-50/30 text-rose-700" : "border-slate-200"
                            )}
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveLine(line.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                            title="Remove Line"
                            aria-label={`Remove Line ${lineNo}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Error messaging for specific lines */}
                      {(accountErr || amountErr || exclErr) && (
                        <div className="pl-9 text-[11px] text-rose-600 font-semibold flex items-center gap-1 pt-0.5">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          <span>{accountErr || amountErr || exclErr}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* TOTAL SUMMARY BLOCK */}
              <div className="bg-slate-50/90 border border-slate-200/80 rounded-xl p-4 mt-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4 text-[12.5px]">
                  
                  {/* Left Label */}
                  <div className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                    Journal Summary
                  </div>

                  {/* Right Amounts */}
                  <div className="flex items-center gap-6 font-semibold">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 text-[11.5px]">Total Debit:</span>
                      <span className="font-mono font-extrabold text-emerald-600 text-[13.5px]">
                        {formatCurrency(totalDebit)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 text-[11.5px]">Total Credit:</span>
                      <span className="font-mono font-extrabold text-rose-600 text-[13.5px]">
                        {formatCurrency(totalCredit)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                      <span className="text-slate-500 text-[11.5px]">Difference:</span>
                      <span className={cn("font-mono font-extrabold text-[13.5px]", differencePaise > 0 ? "text-amber-600" : "text-slate-800")}>
                        {formatCurrency(difference)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status Alert Banner inside Summary */}
                {!isBalanced ? (
                  <div className="bg-amber-50/90 border border-amber-200/80 rounded-lg p-2.5 flex items-center gap-2 text-[12px] text-amber-900 font-medium">
                    <Info className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>{statusMessage}</span>
                  </div>
                ) : (
                  <div className="bg-emerald-50/90 border border-emerald-200/80 rounded-lg p-2.5 flex items-center gap-2 text-[12px] text-emerald-900 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{statusMessage}</span>
                  </div>
                )}
              </div>

            </div>
          </div>

          {errors.lines && (
            <p className="text-[11px] text-rose-500 font-semibold flex items-center gap-1 mt-1">
              <AlertCircle className="w-3 h-3" /> {errors.lines}
            </p>
          )}

        </div>

        {/* SECTION SEPARATOR */}
        <div className="border-t border-slate-100" />

        {/* SECTION 3: ADDITIONAL INFORMATION */}
        <div className="space-y-3.5">
          <h2 className="text-[13.5px] font-bold text-slate-900 tracking-tight">
            Additional Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Notes */}
            <div className="space-y-1.5">
              <label className="block text-[11.5px] font-semibold text-slate-700">
                Internal Notes / Remarks (Optional)
              </label>
              <textarea
                placeholder="Add internal accounting remarks or audit details..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-[12.5px] text-slate-800 placeholder:text-slate-400 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
              />
            </div>

            {/* Supporting Attachment */}
            <div className="space-y-1.5 flex flex-col justify-between">
              <div>
                <label className="block text-[11.5px] font-semibold text-slate-700 mb-1.5">
                  Supporting Attachment (Optional)
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {!selectedFile ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 text-slate-500" />
                    <span>Upload Document</span>
                  </button>
                ) : (
                  <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[12px] font-bold text-slate-800 truncate">
                          {selectedFile.name}
                        </p>
                        <p className="text-[10px] text-slate-400 font-medium">
                          {selectedFile.size}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                      title="Remove Attachment"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-slate-400 font-normal">
                Supported document formats: PDF, JPG, PNG (Max 5MB)
              </p>
            </div>

          </div>
        </div>

        {/* SECTION SEPARATOR */}
        <div className="border-t border-slate-100" />

        {/* SECTION 4: ACTION FOOTER */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
          <Link
            href="/accountant/journal-entries"
            className="w-full sm:w-auto text-center px-5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold text-xs hover:bg-slate-50 transition cursor-pointer"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={!isFormValid || saving}
            className={cn(
              "w-full sm:w-auto text-center px-5 py-2 rounded-xl font-bold text-xs text-white transition shadow-2xs flex items-center justify-center gap-2",
              isFormValid && !saving
                ? "bg-indigo-600 hover:bg-indigo-700 cursor-pointer shadow-indigo-200"
                : "bg-indigo-300 opacity-60 cursor-not-allowed"
            )}
          >
            {saving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Saving Journal Entry...</span>
              </>
            ) : (
              <span>Save Journal Entry</span>
            )}
          </button>
        </div>

      </form>

    </div>
  );
}

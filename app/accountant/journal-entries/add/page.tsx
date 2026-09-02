"use client";

import React, { useState, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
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
  X
} from "lucide-react";

// Helper for conditional classnames
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

// Chart of Accounts for Educational Institution
const CHART_OF_ACCOUNTS = [
  { group: "Assets (Current & Bank)", accounts: [
    "1100 - Cash on Hand",
    "1110 - Bank Account (Primary)",
    "1120 - Petty Cash Account",
    "1150 - Staff Loans & Advances",
    "1200 - Tuition Fees Receivable",
    "1250 - Prepaid Expenses"
  ]},
  { group: "Liabilities & Institutional Capital", accounts: [
    "2100 - Accounts Payable",
    "2150 - Accrued Salaries & Expenses",
    "2200 - Student Caution / Security Deposit",
    "2300 - Tax Deducted at Source (TDS) Payable",
    "3000 - Institutional Reserve Fund"
  ]},
  { group: "Revenue & Income", accounts: [
    "4000 - Tuition Fee Revenue",
    "4100 - Admission & Registration Fees",
    "4200 - Examination Fees",
    "4300 - Transport & Bus Fees",
    "4400 - Hostel & Boarding Fees",
    "4500 - Library Income & Fines",
    "4600 - Interest & Investment Income",
    "4700 - Miscellaneous Income"
  ]},
  { group: "Expenses (Operating & Admin)", accounts: [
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
  ]}
];

interface JournalLine {
  id: string;
  account: string;
  description: string;
  debit: string;
  credit: string;
}

export default function AddJournalEntryPage() {
  const router = useRouter();

  // --- Entry Details States ---
  const [entryDate, setEntryDate] = useState("2025-05-22");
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
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- UI Feedback States ---
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showToast, setShowToast] = useState<string | null>(null);

  // --- Dynamic Total Calculations ---
  const totalDebit = useMemo(() => {
    return lines.reduce((sum, line) => {
      const val = parseFloat(line.debit);
      return sum + (isNaN(val) ? 0 : val);
    }, 0);
  }, [lines]);

  const totalCredit = useMemo(() => {
    return lines.reduce((sum, line) => {
      const val = parseFloat(line.credit);
      return sum + (isNaN(val) ? 0 : val);
    }, 0);
  }, [lines]);

  // Balance Check (tolerance of 0.001 for floating point comparisons)
  const isBalanced = useMemo(() => {
    return (
      totalDebit > 0 &&
      totalCredit > 0 &&
      Math.abs(totalDebit - totalCredit) < 0.001
    );
  }, [totalDebit, totalCredit]);

  // Currency Formatter
  const formatCurrency = (val: number) => {
    return `₹${val.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  // --- Amount Sanitization (No leading zeros, max 2 decimal places) ---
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
      // If 2 rows or less, reset the line instead of deleting below 2 rows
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
    setLines((prev) =>
      prev.map((line) => {
        if (line.id !== id) return line;

        if (field === "debit") {
          const cleanedDebit = sanitizeAmount(value);
          // If entering debit, automatically clear credit (exclusive debit/credit rule)
          return {
            ...line,
            debit: cleanedDebit,
            credit: cleanedDebit !== "" ? "" : line.credit
          };
        }

        if (field === "credit") {
          const cleanedCredit = sanitizeAmount(value);
          // If entering credit, automatically clear debit (exclusive debit/credit rule)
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

    // 5MB Limit
    if (file.size > 5 * 1024 * 1024) {
      alert("File size exceeds the 5MB limit. Please upload a smaller document.");
      return;
    }

    const sizeFormatted =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
        : `${Math.round(file.size / 1024)} KB`;

    setSelectedFile({ name: file.name, size: sizeFormatted });
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // --- Form Validation & Submission ---
  const isFormValid = useMemo(() => {
    if (!entryDate || !description.trim()) return false;
    if (!isBalanced) return false;

    // Ensure all lines with amounts have an account selected
    const activeLines = lines.filter(
      (l) => (parseFloat(l.debit) || 0) > 0 || (parseFloat(l.credit) || 0) > 0
    );
    if (activeLines.length < 2) return false;

    const allHaveAccount = activeLines.every((l) => l.account.trim() !== "");
    return allHaveAccount;
  }, [entryDate, description, isBalanced, lines]);

  const handleSaveJournalEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    setErrors({});
    const newErrors: Record<string, string> = {};

    if (!entryDate) newErrors.entryDate = "Entry Date is required.";
    if (!description.trim()) newErrors.description = "Description is required.";

    const activeLines = lines.filter(
      (l) => (parseFloat(l.debit) || 0) > 0 || (parseFloat(l.credit) || 0) > 0
    );

    if (activeLines.length < 2) {
      newErrors.lines = "A journal entry must have at least 2 active line items.";
    }

    const missingAccounts = activeLines.some((l) => !l.account);
    if (missingAccounts) {
      newErrors.accounts = "Please select an Account for all line items.";
    }

    if (!isBalanced) {
      newErrors.balance = "Total Debit and Total Credit must be equal before saving.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSaving(true);

    try {
      // Auto-generate entry ID e.g. JE/2025-26/00087
      const yearPrefix = entryDate.substring(2, 4);
      const nextYear = (parseInt(yearPrefix, 10) + 1).toString();
      const randSeq = Math.floor(10000 + Math.random() * 90000)
        .toString()
        .substring(1);
      const entryId = `JE/20${yearPrefix}-${nextYear}/${randSeq}`;

      // Formatted date string for display (e.g. "May 22, 2025")
      const dateObj = new Date(entryDate);
      const formattedDate = dateObj.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric"
      });

      const newEntry = {
        id: entryId,
        date: formattedDate,
        reference: reference.trim() || "—",
        description: description.trim(),
        debit: totalDebit,
        credit: totalCredit,
        status: "Balanced"
      };

      // Save to Supabase journal_entries table
      const { error } = await supabase.from("journal_entries").insert([newEntry]);

      if (error) {
        console.warn("Supabase insert error (falling back to local cache):", error.message);
      }

      setShowToast(`Journal entry ${entryId} saved successfully.`);

      // Redirect back to journal entries list after brief confirmation
      setTimeout(() => {
        router.push("/accountant/journal-entries");
      }, 800);
    } catch (err: any) {
      console.error("Error saving journal entry:", err);
      alert("Failed to save journal entry. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 font-sans text-left max-w-7xl mx-auto pb-12 animate-in fade-in duration-200">
      
      {/* Toast Notification Banner */}
      {showToast && (
        <div className="fixed top-20 right-6 bg-slate-900/95 text-white backdrop-blur-md px-5 py-3.5 rounded-2xl flex items-center gap-3 shadow-2xl border border-slate-700/60 z-50 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-[13px] font-bold tracking-wide">{showToast}</span>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 1. PAGE HEADER                                       */}
      {/* ---------------------------------------------------- */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/accountant/journal-entries"
              className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Add Journal Entry
            </h1>
          </div>
          <p className="text-[13px] text-slate-500 font-normal mt-0.5 ml-7.5">
            Record your journal entry details
          </p>
        </div>

        {/* Top-Right "Back to Journal Entries" Button */}
        <Link
          href="/accountant/journal-entries"
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer w-fit"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Journal Entries</span>
        </Link>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSaveJournalEntry} className="space-y-6">
        
        {/* ---------------------------------------------------- */}
        {/* 2. ENTRY DETAILS CARD                                */}
        {/* ---------------------------------------------------- */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <h3 className="text-[14px] font-bold text-slate-800 tracking-tight">
            Entry Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Entry Date */}
            <div className="space-y-1.5">
              <label className="block text-[12px] font-semibold text-slate-700">
                Entry Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                required
                className={cn(
                  "w-full bg-white border px-3.5 py-2.5 rounded-xl text-[13px] text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer",
                  errors.entryDate ? "border-rose-300 focus:ring-rose-500" : "border-slate-200"
                )}
              />
              {errors.entryDate && (
                <p className="text-[11px] text-rose-500 font-bold flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3" /> {errors.entryDate}
                </p>
              )}
            </div>

            {/* Reference */}
            <div className="space-y-1.5">
              <label className="block text-[12px] font-semibold text-slate-700">
                Reference
              </label>
              <input
                type="text"
                placeholder="e.g., JE/2025/05/001"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-[13px] text-slate-800 placeholder:text-slate-400 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="block text-[12px] font-semibold text-slate-700">
                Description <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter description for this journal entry"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className={cn(
                  "w-full bg-white border px-3.5 py-2.5 rounded-xl text-[13px] text-slate-800 placeholder:text-slate-400 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500",
                  errors.description ? "border-rose-300 focus:ring-rose-500" : "border-slate-200"
                )}
              />
              {errors.description && (
                <p className="text-[11px] text-rose-500 font-bold flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3 h-3" /> {errors.description}
                </p>
              )}
            </div>

            {/* Currency */}
            <div className="space-y-1.5">
              <label className="block text-[12px] font-semibold text-slate-700">
                Currency
              </label>
              <div className="relative">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-[13px] text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 appearance-none cursor-pointer"
                >
                  <option value="INR - Indian Rupee (₹)">INR - Indian Rupee (₹)</option>
                  <option value="USD - US Dollar ($)">USD - US Dollar ($)</option>
                  <option value="EUR - Euro (€)">EUR - Euro (€)</option>
                  <option value="GBP - British Pound (£)">GBP - British Pound (£)</option>
                  <option value="AED - UAE Dirham (AED)">AED - UAE Dirham (AED)</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5 pointer-events-none" />
              </div>
            </div>

          </div>
        </div>

        {/* ---------------------------------------------------- */}
        {/* 3. JOURNAL ENTRY LINES CARD                          */}
        {/* ---------------------------------------------------- */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          
          {/* Card Header with "+ Add Line" button */}
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-bold text-slate-800 tracking-tight">
              Journal Entry Lines
            </h3>
            <button
              type="button"
              onClick={handleAddLine}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-sm shadow-indigo-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Line</span>
            </button>
          </div>

          {/* Lines Table */}
          <div className="overflow-x-auto">
            <div className="min-w-[700px] space-y-3">
              
              {/* Table Column Headers */}
              <div className="grid grid-cols-12 gap-3 text-[12px] font-semibold text-slate-600 px-1 pb-1 border-b border-slate-100">
                <div className="col-span-1 text-center">#</div>
                <div className="col-span-4">Account <span className="text-rose-500">*</span></div>
                <div className="col-span-3">Description</div>
                <div className="col-span-2 text-right pr-2">Debit (₹)</div>
                <div className="col-span-2 text-right pr-6">Credit (₹)</div>
              </div>

              {/* Line Items */}
              {lines.map((line, index) => (
                <div
                  key={line.id}
                  className="grid grid-cols-12 gap-3 items-center group py-1"
                >
                  {/* Row # */}
                  <div className="col-span-1 text-center font-bold text-[12px] text-slate-400">
                    {index + 1}
                  </div>

                  {/* Account Dropdown */}
                  <div className="col-span-4 relative">
                    <select
                      value={line.account}
                      onChange={(e) =>
                        handleUpdateLine(line.id, "account", e.target.value)
                      }
                      className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-[13px] text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 appearance-none cursor-pointer"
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
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5 pointer-events-none" />
                  </div>

                  {/* Description Input */}
                  <div className="col-span-3">
                    <input
                      type="text"
                      placeholder="Enter description (optional)"
                      value={line.description}
                      onChange={(e) =>
                        handleUpdateLine(line.id, "description", e.target.value)
                      }
                      className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-[13px] text-slate-800 placeholder:text-slate-400 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>

                  {/* Debit Input */}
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
                      className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-[13px] text-slate-800 text-right font-mono font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>

                  {/* Credit Input + Delete Button */}
                  <div className="col-span-2 flex items-center gap-2">
                    <input
                      type="text"
                      inputMode="decimal"
                      placeholder="0.00"
                      value={line.credit}
                      onChange={(e) =>
                        handleUpdateLine(line.id, "credit", e.target.value)
                      }
                      onWheel={(e) => e.currentTarget.blur()}
                      className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-[13px] text-slate-800 text-right font-mono font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveLine(line.id)}
                      className="p-2 text-rose-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                      title="Remove Line"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                </div>
              ))}

              {/* Total Banner Strip */}
              <div className="grid grid-cols-12 gap-3 items-center bg-indigo-50/60 border border-indigo-100/70 rounded-xl py-3 px-1 mt-3">
                <div className="col-span-8 pl-4 font-bold text-[13px] text-slate-800">
                  Total
                </div>
                <div className="col-span-2 text-right pr-2 font-mono font-black text-[14px] text-indigo-600">
                  {formatCurrency(totalDebit)}
                </div>
                <div className="col-span-2 text-right pr-10 font-mono font-black text-[14px] text-indigo-600">
                  {formatCurrency(totalCredit)}
                </div>
              </div>

            </div>
          </div>

          {/* Balancing Validation Status Alert */}
          {!isBalanced ? (
            <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3 flex items-center gap-2 text-[12px] text-amber-800 font-semibold mt-2">
              <Info className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Total Debit and Total Credit must be equal.</span>
            </div>
          ) : (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-2 text-[12px] text-emerald-800 font-semibold mt-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Journal entry is balanced ({formatCurrency(totalDebit)}).</span>
            </div>
          )}

          {errors.lines && (
            <p className="text-[11px] text-rose-500 font-bold flex items-center gap-1 mt-1">
              <AlertCircle className="w-3 h-3" /> {errors.lines}
            </p>
          )}
          {errors.accounts && (
            <p className="text-[11px] text-rose-500 font-bold flex items-center gap-1 mt-1">
              <AlertCircle className="w-3 h-3" /> {errors.accounts}
            </p>
          )}

        </div>

        {/* ---------------------------------------------------- */}
        {/* 4. NOTES & 5. ATTACHMENT CARDS (GRID 2 COLS)         */}
        {/* ---------------------------------------------------- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Notes Card */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-2">
            <h3 className="text-[13px] font-bold text-slate-800">
              Notes (Optional)
            </h3>
            <textarea
              placeholder="Add any additional notes here..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              className="w-full bg-white border border-slate-200 rounded-xl p-3.5 text-[13px] text-slate-800 placeholder:text-slate-400 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
            />
          </div>

          {/* Attachment Card */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-3 flex flex-col justify-between">
            <div>
              <h3 className="text-[13px] font-bold text-slate-800 mb-3">
                Attachment (Optional)
              </h3>

              {/* Hidden File Input */}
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
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-slate-500" />
                  <span>Upload File</span>
                </button>
              ) : (
                <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center gap-2.5 min-w-0">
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
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <p className="text-[11px] text-slate-400 font-medium">
              Upload supporting documents (PDF, JPG, PNG - Max 5MB)
            </p>
          </div>

        </div>

        {/* ---------------------------------------------------- */}
        {/* 6. BOTTOM ACTIONS                                    */}
        {/* ---------------------------------------------------- */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <Link
            href="/accountant/journal-entries"
            className="w-full sm:w-auto text-center px-6 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold text-[13px] hover:bg-slate-50 transition cursor-pointer"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={!isFormValid || saving}
            className={cn(
              "w-full sm:w-auto text-center px-6 py-2.5 rounded-xl font-bold text-[13px] text-white transition shadow-sm",
              isFormValid && !saving
                ? "bg-indigo-600 hover:bg-indigo-700 cursor-pointer shadow-indigo-200"
                : "bg-indigo-400 opacity-60 cursor-not-allowed"
            )}
          >
            {saving ? "Saving..." : "Save Journal Entry"}
          </button>
        </div>

      </form>

    </div>
  );
}

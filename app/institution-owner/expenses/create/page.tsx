"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Calendar,
  Save,
  Info,
  CheckCircle,
  HelpCircle,
  FileCheck,
  Upload,
  ArrowRight,
  Wallet,
  Building,
  Zap,
  Wrench,
  Megaphone,
  Folder,
  Car,
  GraduationCap
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

export default function AddExpensePage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [formStep, setFormStep] = useState(1);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Form Fields State
  const [expenseDate, setExpenseDate] = useState("2025-05-31");
  const [expenseName, setExpenseName] = useState("");
  const [category, setCategory] = useState("");
  const [department, setDepartment] = useState("");
  const [paidTo, setPaidTo] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState("");
  const [referenceNo, setReferenceNo] = useState("");
  const [paymentDate, setPaymentDate] = useState("2025-05-31");
  const [description, setDescription] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFileName(file.name);
    }
  };

  const updateField = (fieldName: string, value: string, setter: (v: string) => void) => {
    setter(value);
    if (formErrors[fieldName]) {
      setFormErrors(prev => {
        const copy = { ...prev };
        delete copy[fieldName];
        return copy;
      });
    }
  };

  const validateStep1 = () => {
    const errors: Record<string, string> = {};
    if (!expenseDate) {
      errors.expenseDate = "Please select an Expense Date.";
    }
    if (!expenseName.trim()) {
      errors.expenseName = "Please enter an Expense Name.";
    }
    if (!category) {
      errors.category = "Please select a Category.";
    }
    if (!department) {
      errors.department = "Please select a Department.";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = () => {
    const errors: Record<string, string> = {};
    if (!paidTo.trim()) {
      errors.paidTo = "Please specify whom this was Paid To.";
    }
    if (!amount || parseFloat(amount) <= 0) {
      errors.amount = "Please enter a valid Amount.";
    }
    if (!paymentMode) {
      errors.paymentMode = "Please select a Payment Mode.";
    }
    if (!paymentDate) {
      errors.paymentDate = "Please select a Payment Date.";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateStep1() || !validateStep2()) {
      return;
    }

    try {
      const { error } = await supabase.from("expenses").insert([
        {
          title: expenseName,
          category: category,
          department: department,
          paid_to: paidTo,
          amount: parseFloat(amount),
          payment_mode: paymentMode || "Bank Transfer",
          status: "Approved",
          date: expenseDate,
          notes: description
        }
      ]);

      if (error) {
        console.error("Error inserting expense:", error);
        alert("Failed to save expense: " + error.message);
        return;
      }

      router.push("/institution-owner/expenses");
    } catch (err) {
      console.error(err);
      alert("Unexpected error occurred while creating expense.");
    }
  };

  const popularCategories = [
    { name: "Salaries", icon: <Wallet className="w-4 h-4 shrink-0" /> },
    { name: "Rent", icon: <Building className="w-4 h-4 shrink-0" /> },
    { name: "Utilities", icon: <Zap className="w-4 h-4 shrink-0" /> },
    { name: "Maintenance", icon: <Wrench className="w-4 h-4 shrink-0" /> },
    { name: "Marketing", icon: <Megaphone className="w-4 h-4 shrink-0" /> },
    { name: "Office Supplies", icon: <Folder className="w-4 h-4 shrink-0" /> },
    { name: "Travel", icon: <Car className="w-4 h-4 shrink-0" /> },
    { name: "Training", icon: <GraduationCap className="w-4 h-4 shrink-0" /> }
  ];

  if (!mounted) return null;

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      <div className="flex-grow p-4 flex flex-col space-y-4 w-full text-slate-800 antialiased select-none">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 mb-2 text-left w-full shrink-0">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/institution-owner/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/institution-owner/expenses" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Expenses</Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Add Expense</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Add Expense
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Add a new expense to track institute spending.
            </p>
          </div>

          <Link
            href="/institution-owner/expenses"
            className="flex items-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-650 hover:bg-slate-50 transition-colors shadow-xs"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500" />
            <span>Back to Expenses</span>
          </Link>
        </div>

        {/* Step Indicator Header (Admissions Style) */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-4 flex items-center justify-between w-full max-w-4xl mx-auto select-none mb-4 shadow-sm">
          {[
            { num: 1, label: "Expense Details" },
            { num: 2, label: "Payment Details" },
            { num: 3, label: "Additional Info" },
            { num: 4, label: "Preview" }
          ].map((s, idx, arr) => {
            const isActive = formStep === s.num;
            const isPast = formStep > s.num;
            return (
              <React.Fragment key={s.num}>
                <div 
                  onClick={() => {
                    if (s.num < formStep) {
                      setFormStep(s.num);
                      setFormErrors({});
                    }
                  }}
                  className={cn(
                    "flex items-center gap-2 text-left",
                    s.num < formStep ? "cursor-pointer hover:opacity-80" : ""
                  )}
                >
                  <div className={cn(
                    "w-7 h-7 rounded-lg flex items-center justify-center text-[12px] font-bold border transition-colors",
                    isActive
                      ? "bg-[#613AF5] text-white border-[#613AF5]"
                      : isPast
                      ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                      : "bg-slate-50 text-slate-400 border-slate-200"
                  )}>
                    {isPast ? "✓" : s.num}
                  </div>
                  <span className={cn(
                    "text-[13px] font-semibold hidden sm:inline",
                    isActive
                      ? "text-slate-800 font-extrabold"
                      : isPast
                      ? "text-emerald-600 font-extrabold"
                      : "text-slate-400"
                  )}>
                    {s.label}
                  </span>
                </div>
                {idx < arr.length - 1 && (
                  <div className={cn(
                    "flex-1 h-0.5 mx-2 md:mx-4",
                    isPast ? "bg-emerald-250 bg-emerald-200" : "bg-slate-100"
                  )} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Main Form Content Card */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm w-full max-w-4xl mx-auto text-[12.5px] font-bold text-slate-500">
          
          {/* STEP 1: EXPENSE DETAILS */}
          {formStep === 1 && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">1. Expense Details</h3>
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Enter general details regarding the expense title, date, department, and category.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Expense Date */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Expense Date <span className="text-rose-500">*</span></label>
                  <input
                    type="date"
                    required
                    value={expenseDate}
                    onChange={(e) => updateField("expenseDate", e.target.value, setExpenseDate)}
                    className={cn(
                      "w-full h-10 bg-white border rounded-xl px-3.5 text-[13px] text-slate-800 focus:outline-none focus:ring-2 transition-colors cursor-pointer",
                      formErrors.expenseDate
                        ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                        : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    )}
                  />
                  {formErrors.expenseDate && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.expenseDate}</span>
                  )}
                </div>

                {/* Expense Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Expense Name <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="Enter expense name"
                    value={expenseName}
                    onChange={(e) => updateField("expenseName", e.target.value, setExpenseName)}
                    className={cn(
                      "w-full h-10 bg-white border rounded-xl px-3.5 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors",
                      formErrors.expenseName
                        ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                        : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    )}
                  />
                  {formErrors.expenseName && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.expenseName}</span>
                  )}
                </div>

                {/* Category Selection */}
                <div className="flex flex-col gap-1.5 relative">
                  <label className="text-[13px] font-semibold text-slate-700">Category <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <select
                      required
                      value={category}
                      onChange={(e) => updateField("category", e.target.value, setCategory)}
                      className={cn(
                        "w-full h-10 bg-white border rounded-xl px-3.5 pr-10 text-[13px] text-slate-800 focus:outline-none focus:ring-2 transition-colors appearance-none cursor-pointer font-semibold",
                        formErrors.category
                          ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                          : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                      )}
                    >
                      <option value="">Select category</option>
                      <option value="Rent">Rent</option>
                      <option value="Salaries">Salaries</option>
                      <option value="Utilities">Utilities</option>
                      <option value="Maintenance">Maintenance</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Office Supplies">Office Supplies</option>
                      <option value="Travel">Travel</option>
                      <option value="Training">Training</option>
                      <option value="Others">Others</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                  {formErrors.category && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.category}</span>
                  )}
                </div>

                {/* Department Selection */}
                <div className="flex flex-col gap-1.5 relative">
                  <label className="text-[13px] font-semibold text-slate-700">Department <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <select
                      required
                      value={department}
                      onChange={(e) => updateField("department", e.target.value, setDepartment)}
                      className={cn(
                        "w-full h-10 bg-white border rounded-xl px-3.5 pr-10 text-[13px] text-slate-800 focus:outline-none focus:ring-2 transition-colors appearance-none cursor-pointer font-semibold",
                        formErrors.department
                          ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                          : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                      )}
                    >
                      <option value="">Select department</option>
                      <option value="Administration">Administration</option>
                      <option value="Human Resources">Human Resources</option>
                      <option value="IT Department">IT Department</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Academics">Academics</option>
                      <option value="Admissions">Admissions</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                  {formErrors.department && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.department}</span>
                  )}
                </div>
              </div>

              {/* Popular Categories Widgets */}
              <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-150 space-y-3">
                <span className="text-[11.5px] font-bold text-slate-400 uppercase tracking-wider block">Popular Categories Quick Pick</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {popularCategories.map((popCat) => (
                    <button
                      key={popCat.name}
                      type="button"
                      onClick={() => updateField("category", popCat.name, setCategory)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded-xl border transition-all text-[11px] font-bold text-left cursor-pointer",
                        category === popCat.name
                          ? "bg-indigo-50 border-indigo-300 text-indigo-700 font-extrabold"
                          : "bg-white border-slate-200 hover:bg-slate-55 text-slate-600"
                      )}
                    >
                      <span className={cn(
                        "transition-colors",
                        category === popCat.name ? "text-indigo-650" : "text-slate-400"
                      )}>{popCat.icon}</span>
                      <span className="truncate">{popCat.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex justify-end pt-4 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    if (validateStep1()) {
                      setFormStep(2);
                    }
                  }}
                  className="h-10 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-[#613AF5]/10 transition-colors"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: PAYMENT DETAILS */}
          {formStep === 2 && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">2. Payment Details</h3>
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Enter transaction amount, payment mode, payment date, and reference codes.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Paid To */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Paid To <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="Enter vendor / person name"
                    value={paidTo}
                    onChange={(e) => updateField("paidTo", e.target.value, setPaidTo)}
                    className={cn(
                      "w-full h-10 bg-white border rounded-xl px-3.5 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors",
                      formErrors.paidTo
                        ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                        : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    )}
                  />
                  {formErrors.paidTo && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.paidTo}</span>
                  )}
                </div>

                {/* Amount */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Amount (₹) <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400">₹</span>
                    <input
                      type="number"
                      required
                      placeholder="Enter amount"
                      value={amount}
                      onChange={(e) => updateField("amount", e.target.value, setAmount)}
                      className={cn(
                        "w-full h-10 pl-7 pr-3 border rounded-xl text-[13px] text-slate-800 font-bold focus:outline-none focus:ring-2 transition-colors font-mono",
                        formErrors.amount
                          ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                          : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                      )}
                    />
                  </div>
                  {formErrors.amount && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.amount}</span>
                  )}
                </div>

                {/* Payment Mode Selection */}
                <div className="flex flex-col gap-1.5 relative">
                  <label className="text-[13px] font-semibold text-slate-700">Payment Mode <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <select
                      required
                      value={paymentMode}
                      onChange={(e) => updateField("paymentMode", e.target.value, setPaymentMode)}
                      className={cn(
                        "w-full h-10 bg-white border rounded-xl px-3.5 pr-10 text-[13px] text-slate-800 focus:outline-none focus:ring-2 transition-colors appearance-none cursor-pointer font-semibold",
                        formErrors.paymentMode
                          ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                          : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                      )}
                    >
                      <option value="">Select payment mode</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="UPI">UPI</option>
                      <option value="Credit Card">Credit Card</option>
                      <option value="Cash">Cash</option>
                      <option value="Net Banking">Net Banking</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                  {formErrors.paymentMode && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.paymentMode}</span>
                  )}
                </div>

                {/* Reference No */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Reference / Invoice Number</label>
                  <input
                    type="text"
                    placeholder="Enter reference or invoice no."
                    value={referenceNo}
                    onChange={(e) => setReferenceNo(e.target.value)}
                    className="w-full h-10 bg-white border border-slate-200 rounded-xl px-3.5 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                  />
                </div>

                {/* Payment Date */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Payment Date <span className="text-rose-500">*</span></label>
                  <input
                    type="date"
                    required
                    value={paymentDate}
                    onChange={(e) => updateField("paymentDate", e.target.value, setPaymentDate)}
                    className={cn(
                      "w-full h-10 bg-white border rounded-xl px-3.5 text-[13px] text-slate-800 focus:outline-none focus:ring-2 transition-colors cursor-pointer",
                      formErrors.paymentDate
                        ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                        : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    )}
                  />
                  {formErrors.paymentDate && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.paymentDate}</span>
                  )}
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex justify-between pt-4 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => { setFormStep(1); setFormErrors({}); }}
                  className="h-10 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-650 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-4 h-4 text-slate-500" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (validateStep2()) {
                      setFormStep(3);
                    }
                  }}
                  className="h-10 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-[#613AF5]/10 transition-colors"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: ADDITIONAL INFORMATION */}
          {formStep === 3 && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">3. Additional Information</h3>
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Provide optional descriptions and upload any invoice or receipt files.</p>
              </div>

              <div className="space-y-4">
                {/* Description */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[13px] font-semibold text-slate-700">Description (Optional)</label>
                    <span className="text-[10px] text-slate-400 font-bold">{description.length}/300</span>
                  </div>
                  <textarea
                    maxLength={300}
                    placeholder="Enter description or remarks"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full h-24 bg-white border border-slate-200 rounded-xl p-3.5 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors resize-none font-semibold"
                  />
                </div>

                {/* Upload File */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-700">Attachment (Optional)</label>
                  <label className="border-2 border-dashed border-slate-200 hover:border-[#613AF5] bg-slate-50/20 hover:bg-violet-50/10 rounded-2xl p-4 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all h-[120px]">
                    <input type="file" className="hidden" accept="image/*,.pdf" onChange={handleFileUpload} />
                    <Upload className="w-6 h-6 text-slate-400" />
                    <span className="font-bold text-slate-700 text-[12px] mt-1 text-center">
                      {uploadedFileName ? uploadedFileName : "Click to upload or drag and drop"}
                    </span>
                    <span className="text-[10px] text-slate-400 font-semibold">JPG, PNG, PDF (Max 5MB)</span>
                  </label>
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex justify-between pt-4 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => { setFormStep(2); setFormErrors({}); }}
                  className="h-10 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-4 h-4 text-slate-500" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormStep(4)}
                  className="h-10 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-[#613AF5]/10 transition-colors"
                >
                  <span>Go to Preview</span>
                  <ArrowRight className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: PREVIEW PAGE */}
          {formStep === 4 && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">4. Preview & Submit</h3>
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Verify all entered information carefully before submitting the expense details.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Section 1: Expense details */}
                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-150 flex flex-col gap-2">
                  <span className="text-[11.5px] font-bold text-indigo-600 uppercase tracking-wider border-b border-slate-200/60 pb-1 mb-1">Expense Details</span>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Expense Date:</span>
                    <span className="text-[13px] text-slate-700 font-bold mt-1">{expenseDate}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Expense Name:</span>
                    <span className="text-[13px] text-slate-700 font-bold mt-1">{expenseName}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Category:</span>
                    <span className="text-[13px] text-slate-700 font-bold mt-1">{category}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Department:</span>
                    <span className="text-[13px] text-slate-700 font-bold mt-1">{department}</span>
                  </div>
                </div>

                {/* Section 2: Payment details */}
                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-150 flex flex-col gap-2">
                  <span className="text-[11.5px] font-bold text-indigo-600 uppercase tracking-wider border-b border-slate-200/60 pb-1 mb-1">Payment Details</span>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Paid To:</span>
                    <span className="text-[13px] text-slate-700 font-bold mt-1">{paidTo}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Amount:</span>
                    <span className="text-[13.5px] text-slate-800 font-extrabold mt-1 font-mono">₹{parseFloat(amount).toLocaleString()}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Payment Mode:</span>
                    <span className="text-[13px] text-slate-700 font-bold mt-1">{paymentMode}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Reference No:</span>
                    <span className="text-[13px] text-slate-700 font-bold mt-1">{referenceNo ? referenceNo : "—"}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Payment Date:</span>
                    <span className="text-[13px] text-slate-700 font-bold mt-1">{paymentDate}</span>
                  </div>
                </div>

                {/* Section 3: Additional details */}
                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-150 flex flex-col gap-2">
                  <span className="text-[11.5px] font-bold text-indigo-600 uppercase tracking-wider border-b border-slate-200/60 pb-1 mb-1">Additional Info</span>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Description:</span>
                    <span className="text-[12.5px] text-slate-655 font-semibold mt-1 leading-tight">{description ? description : "No description provided."}</span>
                  </div>
                  <div className="flex flex-col mt-2">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Attachment:</span>
                    <span className="text-[12.5px] text-slate-655 font-bold mt-1">{uploadedFileName ? uploadedFileName : "No document attached."}</span>
                  </div>
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex justify-between pt-4 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => { setFormStep(3); setFormErrors({}); }}
                  className="h-10 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-650 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-4 h-4 text-slate-500" />
                  <span>Back / Edit</span>
                </button>
                
                <button
                  type="button"
                  onClick={handleFormSubmit}
                  className="h-10 px-4.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                >
                  <Save className="w-4 h-4 text-white" />
                  <span>Save Expense</span>
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer rights copy */}
        <div className="text-center py-2 text-[11px] text-slate-400 font-semibold border-t border-slate-100/60 shrink-0 select-none">
          © 2025 EduCRM AI. All rights reserved. Version 2.5.1
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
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
  UploadCloud,
  Users
} from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import TopNav from "@/components/navigation/TopNav";
import { cn } from "@/lib/utils/cn";
import { ExpenseItem } from "../page";
import { supabase } from "@/lib/supabase";

export default function AddExpensePage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);

  // Scaling viewport logic
  const [scale, setScale] = useState(1);
  const [containerWidth, setContainerWidth] = useState(1536);

  // Form Fields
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

    const handleResize = () => {
      const targetHeight = 1024;
      const newScale = window.innerHeight > 0 ? window.innerHeight / targetHeight : 1;
      setScale(newScale);
      setContainerWidth(newScale > 0 ? window.innerWidth / newScale : 1536);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    // Load existing expenses
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("educrm_expenses");
      if (saved) {
        setExpenses(JSON.parse(saved));
      }
    }

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFileName(file.name);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseName.trim()) {
      alert("Please enter an Expense Name.");
      return;
    }
    if (!category) {
      alert("Please select a Category.");
      return;
    }
    if (!department) {
      alert("Please select a Department.");
      return;
    }
    if (!paidTo.trim()) {
      alert("Please specify whom this was Paid To.");
      return;
    }
    if (!amount || parseFloat(amount) <= 0) {
      alert("Please enter a valid Amount.");
      return;
    }
    if (!paymentMode) {
      alert("Please select a Payment Mode.");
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
    { name: "Salaries", icon: "💼" },
    { name: "Rent", icon: "🏢" },
    { name: "Utilities", icon: "⚡" },
    { name: "Maintenance", icon: "🛠️" },
    { name: "Marketing", icon: "📢" },
    { name: "Office Supplies", icon: "📁" },
    { name: "Travel", icon: "🚗" },
    { name: "Training", icon: "🎓" }
  ];

  if (!mounted) return null;

  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-100 flex items-center justify-center">
      <div
        style={{
          width: `${containerWidth}px`,
          height: "1024px",
          transform: `scale(${scale})`,
          transformOrigin: "center center",
          flexShrink: 0,
        }}
        className="flex bg-[#FAFBFF] font-sans antialiased text-slate-800 select-none box-border overflow-hidden"
      >
        {/* Sidebar */}
        <Sidebar />

        {/* Workspace Container */}
        <div className="flex-grow flex flex-col min-w-0 overflow-hidden h-full">
          {/* Header Panel */}
          <TopNav />

          {/* Form Page Main Area */}
          <main className="flex-grow overflow-hidden p-4 flex flex-col min-w-0 bg-[#FAFBFF] gap-3">
            {/* Header / Breadcrumb Row */}
            <div className="flex items-center justify-between shrink-0 bg-white p-3 rounded-2xl border border-slate-100 shadow-2xs select-none">
              <div className="text-left flex flex-col gap-1">
                {/* Breadcrumbs */}
                <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400">
                  <Link href="/institution-owner/expenses" className="hover:text-indigo-600 transition-colors">Expenses</Link>
                  <ChevronRight className="w-3 h-3" />
                  <span className="text-slate-500">Add Expense</span>
                </div>
                <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight">Add Expense</h2>
                <p className="text-[12px] text-slate-500 font-medium">
                  Add a new expense to track institute spending.
                </p>
              </div>

              <Link
                href="/institution-owner/expenses"
                className="flex items-center gap-1.5 px-3 h-8.5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-650 hover:bg-slate-50 transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-slate-500" />
                <span>Back to Expenses</span>
              </Link>
            </div>

            {/* Content Area */}
            <div className="flex-grow flex flex-col lg:flex-row gap-3 min-h-0 w-full overflow-hidden select-text">
              
              {/* Left Column: Form Panel */}
              <form onSubmit={handleFormSubmit} className="flex-grow bg-white border border-slate-100 rounded-2xl shadow-3xs flex flex-col overflow-hidden">
                <div className="flex-grow overflow-y-auto p-4 space-y-5 scrollbar-thin text-left text-[12.5px]">
                  
                  {/* Panel 1: Expense Details */}
                  <div className="space-y-4">
                    <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                      <span className="w-1.5 h-3 bg-[#4F46E5] rounded-full" />
                      <span>Expense Details</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {/* Expense Date */}
                      <div className="flex flex-col">
                        <label className="text-slate-500 font-bold mb-1">Expense Date *</label>
                        <div className="relative">
                          <input
                            type="date"
                            required
                            value={expenseDate}
                            onChange={(e) => setExpenseDate(e.target.value)}
                            className="w-full h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] font-bold cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* Expense Name */}
                      <div className="flex flex-col">
                        <label className="text-slate-500 font-bold mb-1">Expense Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="Enter expense name"
                          value={expenseName}
                          onChange={(e) => setExpenseName(e.target.value)}
                          className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] font-bold placeholder:font-semibold placeholder:text-slate-400"
                        />
                      </div>

                      {/* Category */}
                      <div className="flex flex-col relative">
                        <label className="text-slate-500 font-bold mb-1">Category *</label>
                        <div className="relative">
                          <select
                            required
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] font-bold appearance-none cursor-pointer"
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
                          <ChevronDown className="w-3.5 h-3.5 text-slate-450 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>

                      {/* Department */}
                      <div className="flex flex-col relative">
                        <label className="text-slate-500 font-bold mb-1">Department *</label>
                        <div className="relative">
                          <select
                            required
                            value={department}
                            onChange={(e) => setDepartment(e.target.value)}
                            className="w-full h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] font-bold appearance-none cursor-pointer"
                          >
                            <option value="">Select department</option>
                            <option value="Administration">Administration</option>
                            <option value="Human Resources">Human Resources</option>
                            <option value="IT Department">IT Department</option>
                            <option value="Marketing">Marketing</option>
                            <option value="Academics">Academics</option>
                            <option value="Admissions">Admissions</option>
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-455 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>

                      {/* Paid To */}
                      <div className="flex flex-col">
                        <label className="text-slate-500 font-bold mb-1">Paid To *</label>
                        <input
                          type="text"
                          required
                          placeholder="Enter vendor / person name"
                          value={paidTo}
                          onChange={(e) => setPaidTo(e.target.value)}
                          className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] font-bold placeholder:font-semibold placeholder:text-slate-400"
                        />
                      </div>

                      {/* Amount */}
                      <div className="flex flex-col">
                        <label className="text-slate-500 font-bold mb-1">Amount (₹) *</label>
                        <div className="relative">
                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400">₹</span>
                          <input
                            type="number"
                            required
                            placeholder="Enter amount"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="w-full h-9 pl-7 pr-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] font-black font-mono placeholder:font-sans placeholder:font-semibold placeholder:text-slate-400"
                          />
                        </div>
                      </div>

                      {/* Payment Mode */}
                      <div className="flex flex-col relative">
                        <label className="text-slate-500 font-bold mb-1">Payment Mode *</label>
                        <div className="relative">
                          <select
                            required
                            value={paymentMode}
                            onChange={(e) => setPaymentMode(e.target.value)}
                            className="w-full h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] font-bold appearance-none cursor-pointer"
                          >
                            <option value="">Select payment mode</option>
                            <option value="Bank Transfer">Bank Transfer</option>
                            <option value="UPI">UPI</option>
                            <option value="Credit Card">Credit Card</option>
                            <option value="Cash">Cash</option>
                            <option value="Net Banking">Net Banking</option>
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-455 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>

                      {/* Reference No */}
                      <div className="flex flex-col">
                        <label className="text-slate-500 font-bold mb-1">Reference No.</label>
                        <input
                          type="text"
                          placeholder="Enter reference / invoice no."
                          value={referenceNo}
                          onChange={(e) => setReferenceNo(e.target.value)}
                          className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] font-bold placeholder:font-semibold placeholder:text-slate-400"
                        />
                      </div>

                      {/* Payment Date */}
                      <div className="flex flex-col">
                        <label className="text-slate-500 font-bold mb-1">Payment Date</label>
                        <div className="relative">
                          <input
                            type="date"
                            value={paymentDate}
                            onChange={(e) => setPaymentDate(e.target.value)}
                            className="w-full h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] font-bold cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <div className="flex flex-col">
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-slate-500 font-bold">Description (Optional)</label>
                        <span className="text-[10px] text-slate-400 font-bold">{description.length}/300</span>
                      </div>
                      <textarea
                        maxLength={300}
                        placeholder="Enter description (optional)"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full h-20 p-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] font-bold placeholder:font-semibold placeholder:text-slate-400 resize-none"
                      />
                    </div>
                  </div>

                  {/* Panel 2: Attachment */}
                  <div className="space-y-4 pt-1">
                    <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                      <span className="w-1.5 h-3 bg-[#4F46E5] rounded-full" />
                      <span>Attachment (Optional)</span>
                    </h3>

                    <div className="text-[12px]">
                      <span className="text-slate-500 font-bold mb-1.5 block">Upload invoice, receipt or any supporting document.</span>
                      <label className="border-2 border-dashed border-slate-200 hover:border-indigo-400 bg-slate-50/50 hover:bg-indigo-50/10 rounded-xl p-3 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all h-[110px]">
                        <input type="file" className="hidden" accept="image/*,.pdf" onChange={handleFileUpload} />
                        <UploadCloud className="w-6 h-6 text-slate-400" />
                        <span className="font-bold text-slate-700 text-[11.5px] mt-1">
                          {uploadedFileName ? uploadedFileName : "Click to upload or drag and drop"}
                        </span>
                        <span className="text-[9.5px] text-slate-400 font-semibold">JPG, PNG, PDF (Max 5MB)</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Footer Action Bar */}
                <div className="p-3 border-t border-slate-100 bg-slate-50/50 flex justify-start gap-2.5 shrink-0 select-none">
                  <Link
                    href="/institution-owner/expenses"
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-[12.5px] font-bold text-slate-650 rounded-xl transition-all"
                  >
                    Cancel
                  </Link>

                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-2 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[12.5px] font-bold rounded-xl shadow-sm transition-all cursor-pointer"
                  >
                    <Save className="w-4 h-4 text-white" />
                    <span>Save Expense</span>
                  </button>
                </div>
              </form>

              {/* Right Column: Widgets */}
              <div className="w-full lg:w-[320px] lg:shrink-0 flex flex-col gap-3 overflow-hidden select-none font-sans text-left text-[12.5px]">
                {/* Widget 1: Expense Summary Preview */}
                <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-3xs flex flex-col gap-3 shrink-0">
                  <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5">Expense Summary</h3>

                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-indigo-50 border border-indigo-100/60 text-[#4F46E5] flex items-center justify-center shadow-3xs shrink-0">
                      <FileCheck className="w-6 h-6" />
                    </div>

                    <div className="w-full space-y-2 text-[11.5px] font-bold text-slate-655 select-text leading-tight mt-1">
                      <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-1.5">
                        <span className="text-slate-400 font-extrabold uppercase tracking-wide text-[9px] shrink-0">Category:</span>
                        <span className="truncate text-slate-800 text-right">{category ? category : "—"}</span>
                      </div>
                      <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-1.5">
                        <span className="text-slate-400 font-extrabold uppercase tracking-wide text-[9px] shrink-0">Department:</span>
                        <span className="truncate text-slate-800 text-right">{department ? department : "—"}</span>
                      </div>
                      <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-1.5">
                        <span className="text-slate-400 font-extrabold uppercase tracking-wide text-[9px] shrink-0">Amount:</span>
                        <span className="truncate text-slate-800 text-right font-mono">{amount ? `₹${parseFloat(amount).toLocaleString()}` : "—"}</span>
                      </div>
                      <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-1.5">
                        <span className="text-slate-400 font-extrabold uppercase tracking-wide text-[9px] shrink-0">Payment Mode:</span>
                        <span className="truncate text-slate-850 text-right">{paymentMode ? paymentMode : "—"}</span>
                      </div>
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-slate-400 font-extrabold uppercase tracking-wide text-[9px] shrink-0">Status:</span>
                        <span className="px-2 py-0.5 rounded-full text-[9.5px] font-extrabold bg-amber-50 text-amber-700 border border-amber-100">
                          Pending
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Widget 2: Popular Categories */}
                <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-3xs flex flex-col gap-2.5 shrink-0">
                  <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5">Popular Categories</h3>
                  <div className="grid grid-cols-2 gap-1.5">
                    {popularCategories.map((popCat) => (
                      <button
                        key={popCat.name}
                        type="button"
                        onClick={() => setCategory(popCat.name)}
                        className={cn(
                          "flex items-center gap-2 px-2.5 py-1.5 rounded-xl border transition-all text-[11px] font-bold text-left",
                          category === popCat.name
                            ? "bg-indigo-50 border-indigo-300 text-indigo-700 font-extrabold"
                            : "bg-slate-50/50 border-slate-100 hover:bg-slate-100 text-slate-600"
                        )}
                      >
                        <span className="text-[13px]">{popCat.icon}</span>
                        <span className="truncate">{popCat.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Widget 3: Important Notes */}
                <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-3xs flex flex-col gap-2 shrink-0">
                  <h3 className="text-[13.5px] font-bold text-slate-850 flex items-center gap-1.5 border-b border-slate-50 pb-1.5">
                    <span className="w-5 h-5 rounded-lg bg-indigo-50 text-indigo-650 flex items-center justify-center font-bold text-[11px]">💡</span>
                    <span>Important Notes</span>
                  </h3>
                  <ul className="space-y-2 text-[11px] text-slate-500 font-semibold pl-0.5 leading-relaxed">
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 shrink-0" />
                      <span>All fields marked with * are required.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 shrink-0" />
                      <span>Attach valid invoice or receipt for better tracking.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 shrink-0" />
                      <span>Expenses will be reviewed before final approval.</span>
                    </li>
                  </ul>
                </div>
              </div>

            </div>

            {/* Footer rights copy */}
            <div className="text-center py-1 text-[11px] text-slate-400 font-semibold border-t border-slate-100/60 shrink-0 select-none">
              © 2025 EduCRM AI. All rights reserved. Version 2.5.1
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

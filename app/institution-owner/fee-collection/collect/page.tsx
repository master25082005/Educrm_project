"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Search,
  Wallet,
  Calendar,
  Save,
  Info,
  CheckCircle,
  HelpCircle,
  FileCheck,
  UploadCloud,
  Users,
  ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { TransactionItem } from "../page";
import { supabase } from "@/lib/supabase";

interface MockStudent {
  id: string;
  name: string;
  admissionNo: string;
  course: string;
  batch: string;
  phone: string;
  email: string;
  invoiceNo: string;
  invoiceDate: string;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  feePlan: string;
}

const mockStudentsList: MockStudent[] = [
  {
    id: "1",
    name: "Rohan Mehta",
    admissionNo: "STU-2025-0001",
    course: "B.Tech (CSE)",
    batch: "Batch 2025",
    phone: "+91 98765 43210",
    email: "rohan.mehta@example.com",
    invoiceNo: "INV-2025-0512",
    invoiceDate: "15 May 2025",
    totalAmount: 150000,
    paidAmount: 125000,
    dueAmount: 25000,
    feePlan: "Tuition Fee (Sem 1) - ₹25,000 Due"
  },
  {
    id: "2",
    name: "Ananya Gupta",
    admissionNo: "STU-2025-0002",
    course: "MBA",
    batch: "Batch 2025",
    phone: "+91 98765 43211",
    email: "ananya.gupta@example.com",
    invoiceNo: "INV-2025-0511",
    invoiceDate: "10 May 2025",
    totalAmount: 220000,
    paidAmount: 175000,
    dueAmount: 45000,
    feePlan: "Admission & Registration Fee - ₹45,000 Due"
  },
  {
    id: "3",
    name: "Vivek Kumar",
    admissionNo: "STU-2025-0003",
    course: "B.Tech (ECE)",
    batch: "Batch 2025",
    phone: "+91 98765 43212",
    email: "vivek.kumar@example.com",
    invoiceNo: "INV-2025-0610",
    invoiceDate: "12 May 2025",
    totalAmount: 150000,
    paidAmount: 120000,
    dueAmount: 30000,
    feePlan: "Semester Fee (Sem 2) - ₹30,000 Due"
  },
  {
    id: "4",
    name: "Priya Patel",
    admissionNo: "STU-2025-0004",
    course: "BBA",
    batch: "Batch 2025",
    phone: "+91 98765 43213",
    email: "priya.patel@example.com",
    invoiceNo: "INV-2025-0509",
    invoiceDate: "05 May 2025",
    totalAmount: 100000,
    paidAmount: 85000,
    dueAmount: 15000,
    feePlan: "Exam & Other Fees - ₹15,000 Due"
  },
  {
    id: "5",
    name: "Karan Malhotra",
    admissionNo: "STU-2025-0005",
    course: "B.Com (Hons.)",
    batch: "Batch 2025",
    phone: "+91 98765 43214",
    email: "karan.malhotra@example.com",
    invoiceNo: "INV-2025-0508",
    invoiceDate: "08 May 2025",
    totalAmount: 120000,
    paidAmount: 98000,
    dueAmount: 22000,
    feePlan: "Tuition Fee (Sem 1) - ₹22,000 Due"
  }
];

export default function CollectFeePage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [formStep, setFormStep] = useState(1);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Search list dropdown state
  const [studentSearchInput, setStudentSearchInput] = useState("");
  const [showStudentDropdown, setShowStudentDropdown] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<MockStudent | null>(null);

  // Form Fields
  const [paymentMode, setPaymentMode] = useState("");
  const [paymentDate, setPaymentDate] = useState("2025-05-31");
  const [amountReceived, setAmountReceived] = useState("");
  const [referenceNo, setReferenceNo] = useState("");
  const [selectedBank, setSelectedBank] = useState("");
  const [remarks, setRemarks] = useState("");
  const [applyTo, setApplyTo] = useState("Oldest Due First");
  const [uploadedFileName, setUploadedFileName] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredStudents = mockStudentsList.filter(s =>
    s.name.toLowerCase().includes(studentSearchInput.toLowerCase()) ||
    s.admissionNo.toLowerCase().includes(studentSearchInput.toLowerCase())
  );

  const handleSelectStudent = (student: MockStudent) => {
    setSelectedStudent(student);
    setStudentSearchInput(student.name);
    setShowStudentDropdown(false);
    // Set default collect amount to match due amount
    setAmountReceived(student.dueAmount.toString());

    // Clear dynamic validation error if present
    if (formErrors.student) {
      setFormErrors(prev => {
        const copy = { ...prev };
        delete copy.student;
        return copy;
      });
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
    if (!selectedStudent) {
      errors.student = "Please select a student.";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = () => {
    const errors: Record<string, string> = {};
    if (!paymentMode) {
      errors.paymentMode = "Please select a Payment Mode.";
    }
    if (!paymentDate) {
      errors.paymentDate = "Please select a Payment Date.";
    }
    if (!amountReceived || parseFloat(amountReceived) <= 0) {
      errors.amountReceived = "Please enter a valid Amount Received.";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFileName(file.name);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !paymentMode || !amountReceived || parseFloat(amountReceived) <= 0) {
      return;
    }

    try {
      const { error } = await supabase.from("fee_collections").insert([
        {
          student_name: selectedStudent.name,
          student_code: selectedStudent.admissionNo,
          course: selectedStudent.course,
          batch: selectedStudent.batch,
          amount: parseFloat(amountReceived),
          payment_mode: paymentMode,
          status: "Received",
          payment_date: paymentDate,
          remarks: remarks
        }
      ]);

      if (error) {
        console.error("Error inserting fee collection:", error);
        alert("Failed to collect fee: " + error.message);
        return;
      }

      router.push("/institution-owner/fee-collection");
    } catch (err) {
      console.error(err);
      alert("Unexpected error occurred while collecting fee.");
    }
  };

  // Summary Metrics calculations
  const totalAmount = selectedStudent ? selectedStudent.totalAmount : 0;
  const paidAmount = selectedStudent ? selectedStudent.paidAmount : 0;
  const dueAmount = selectedStudent ? selectedStudent.dueAmount : 0;
  const thisPaymentVal = amountReceived ? parseFloat(amountReceived) || 0 : 0;
  const remainingDue = dueAmount - thisPaymentVal;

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
                <Link href="/institution-owner/fee-collection" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Fee Collection</Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Collect Fee</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Collect Fee
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Collect a fee payment from a student.
            </p>
          </div>

          <Link
            href="/institution-owner/fee-collection"
            className="flex items-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-650 hover:bg-slate-50 transition-colors shadow-xs"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500" />
            <span>Back to Fee Collection</span>
          </Link>
        </div>

        {/* Step Indicator Header (Admissions Style) */}
        <div className="bg-white border border-slate-200/60 rounded-2xl p-4 flex items-center justify-between w-full max-w-4xl mx-auto select-none mb-4 shadow-sm">
          {[
            { num: 1, label: "Student & Invoice" },
            { num: 2, label: "Payment Details" },
            { num: 3, label: "Additional Options" },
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
          
          {/* STEP 1: STUDENT & INVOICE DETAILS */}
          {formStep === 1 && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">1. Student & Invoice Details</h3>
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Select the student and choose the specific invoice or fee plan for this payment.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 relative">
                {/* Student Search Select Box */}
                <div className="flex flex-col relative">
                  <label className="text-[13px] font-semibold text-slate-700">Student <span className="text-rose-500">*</span></label>
                  <div className="relative z-30">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 z-30" />
                    <input
                      type="text"
                      placeholder="Search by student name, admission no., or phone..."
                      value={studentSearchInput}
                      onChange={(e) => {
                        setStudentSearchInput(e.target.value);
                        setShowStudentDropdown(true);
                        if (selectedStudent && e.target.value !== selectedStudent.name) {
                          setSelectedStudent(null);
                        }
                      }}
                      onFocus={() => setShowStudentDropdown(true)}
                      className={cn(
                        "relative z-20 w-full h-10 pl-9 pr-3 border rounded-xl focus:outline-none focus:ring-2 transition-colors font-bold placeholder:font-semibold placeholder:text-slate-400 bg-white text-[13px] text-slate-850",
                        formErrors.student
                          ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                          : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                      )}
                    />
                    {showStudentDropdown && filteredStudents.length > 0 && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setShowStudentDropdown(false)} />
                        <div className="absolute left-0 right-0 top-11 bg-white border border-slate-200 rounded-xl shadow-lg z-20 py-1 text-left max-h-48 overflow-y-auto">
                          {filteredStudents.map(student => (
                            <button
                              key={student.id}
                              type="button"
                              onClick={() => handleSelectStudent(student)}
                              className="w-full px-3.5 py-2 hover:bg-slate-50 text-[12px] text-slate-700 font-bold flex flex-col items-start leading-none gap-1 border-b border-slate-50 last:border-none cursor-pointer text-left"
                            >
                              <span>{student.name} ({student.admissionNo})</span>
                              <span className="text-[10px] text-slate-450 font-medium">{student.course} • {student.batch}</span>
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                  {formErrors.student && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.student}</span>
                  )}
                </div>

                {/* Admission Number */}
                <div className="flex flex-col relative">
                  <label className="text-[13px] font-semibold text-slate-700">Admission / Registration No.</label>
                  <div className="relative">
                    <select
                      disabled
                      value={selectedStudent ? selectedStudent.admissionNo : ""}
                      onChange={() => {}}
                      className="w-full h-10 px-3 border border-slate-100 bg-slate-50/50 text-slate-500 rounded-xl font-bold appearance-none cursor-not-allowed text-[13px]"
                    >
                      <option value="">{selectedStudent ? selectedStudent.admissionNo : "Select admission / registration no."}</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Course / Batch */}
                <div className="flex flex-col relative">
                  <label className="text-[13px] font-semibold text-slate-700">Course / Batch</label>
                  <div className="relative">
                    <select
                      disabled
                      value={selectedStudent ? `${selectedStudent.course} / ${selectedStudent.batch}` : ""}
                      onChange={() => {}}
                      className="w-full h-10 px-3 border border-slate-100 bg-slate-50/50 text-slate-500 rounded-xl font-bold appearance-none cursor-not-allowed text-[13px]"
                    >
                      <option value="">{selectedStudent ? `${selectedStudent.course} / ${selectedStudent.batch}` : "Select course / batch"}</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Invoice / Fee Plan select */}
                <div className="flex flex-col relative">
                  <label className="text-[13px] font-semibold text-slate-700">Invoice / Fee Plan <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <select
                      required
                      disabled={!selectedStudent}
                      value={selectedStudent ? selectedStudent.invoiceNo : ""}
                      onChange={() => {}}
                      className={cn(
                        "w-full h-10 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] font-bold appearance-none cursor-pointer text-[13px]",
                        !selectedStudent && "bg-slate-55/20 text-slate-400 cursor-not-allowed border-slate-150"
                      )}
                    >
                      {selectedStudent ? (
                        <option value={selectedStudent.invoiceNo}>{selectedStudent.feePlan}</option>
                      ) : (
                        <option value="">Select invoice / fee plan</option>
                      )}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-450 absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              </div>

              {/* Horizontal Box displaying Invoice summary details */}
              <div className="bg-slate-55/20 rounded-xl border border-slate-200/60 p-4 mt-4 grid grid-cols-2 sm:grid-cols-5 gap-4 select-none text-[12px] leading-tight font-sans">
                <div className="flex flex-col items-start">
                  <span className="text-slate-400 font-bold uppercase text-[9.5px] tracking-wide mb-1">Invoice No.</span>
                  <span className="font-extrabold text-slate-800">{selectedStudent ? selectedStudent.invoiceNo : "—"}</span>
                </div>
                <div className="flex flex-col items-start">
                  <span className="text-slate-400 font-bold uppercase text-[9.5px] tracking-wide mb-1">Invoice Date</span>
                  <span className="font-extrabold text-slate-800">{selectedStudent ? selectedStudent.invoiceDate : "—"}</span>
                </div>
                <div className="flex flex-col items-start">
                  <span className="text-slate-400 font-bold uppercase text-[9.5px] tracking-wide mb-1">Total Amount</span>
                  <span className="font-extrabold text-slate-800 font-mono">{selectedStudent ? `₹${selectedStudent.totalAmount.toLocaleString()}` : "—"}</span>
                </div>
                <div className="flex flex-col items-start">
                  <span className="text-slate-400 font-bold uppercase text-[9.5px] tracking-wide mb-1">Paid Amount</span>
                  <span className="font-extrabold text-slate-800 font-mono">{selectedStudent ? `₹${selectedStudent.paidAmount.toLocaleString()}` : "—"}</span>
                </div>
                <div className="flex flex-col items-start">
                  <span className="text-slate-400 font-bold uppercase text-[9.5px] tracking-wide mb-1">Due Amount</span>
                  <span className="font-black text-rose-600 font-mono">{selectedStudent ? `₹${selectedStudent.dueAmount.toLocaleString()}` : "—"}</span>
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
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Enter transaction details, payment modes, amounts, bank reference, and remarks.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Payment Mode */}
                <div className="flex flex-col relative">
                  <label className="text-[13px] font-semibold text-slate-700">Payment Mode <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <select
                      required
                      value={paymentMode}
                      onChange={(e) => updateField("paymentMode", e.target.value, setPaymentMode)}
                      className={cn(
                        "w-full h-10 px-3 border rounded-xl focus:outline-none focus:ring-2 transition-colors appearance-none cursor-pointer font-bold text-[13px]",
                        formErrors.paymentMode
                          ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                          : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                      )}
                    >
                      <option value="">Select payment mode</option>
                      <option value="UPI">UPI</option>
                      <option value="Credit Card">Credit Card</option>
                      <option value="Net Banking">Net Banking</option>
                      <option value="Cash">Cash</option>
                      <option value="Debit Card">Debit Card</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-450 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                  {formErrors.paymentMode && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.paymentMode}</span>
                  )}
                </div>

                {/* Payment Date */}
                <div className="flex flex-col">
                  <label className="text-[13px] font-semibold text-slate-700">Payment Date <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <input
                      type="date"
                      required
                      value={paymentDate}
                      onChange={(e) => updateField("paymentDate", e.target.value, setPaymentDate)}
                      className={cn(
                        "w-full h-10 px-3 border rounded-xl focus:outline-none focus:ring-2 transition-colors font-bold cursor-pointer text-[13px]",
                        formErrors.paymentDate
                          ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                          : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                      )}
                    />
                  </div>
                  {formErrors.paymentDate && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.paymentDate}</span>
                  )}
                </div>

                {/* Amount Received */}
                <div className="flex flex-col">
                  <label className="text-[13px] font-semibold text-slate-700">Amount Received <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-450">₹</span>
                    <input
                      type="number"
                      required
                      placeholder="Enter amount"
                      value={amountReceived}
                      onChange={(e) => updateField("amountReceived", e.target.value, setAmountReceived)}
                      className={cn(
                        "w-full h-10 pl-7 pr-3 border rounded-xl focus:outline-none focus:ring-2 transition-colors font-black font-mono placeholder:font-sans placeholder:font-semibold placeholder:text-slate-400 text-[13px]",
                        formErrors.amountReceived
                          ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                          : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                      )}
                    />
                  </div>
                  {formErrors.amountReceived && (
                    <span className="text-rose-500 text-[10px] block mt-1 font-bold">{formErrors.amountReceived}</span>
                  )}
                </div>

                {/* Reference No */}
                <div className="flex flex-col">
                  <label className="text-[13px] font-semibold text-slate-700">Reference No.</label>
                  <input
                    type="text"
                    placeholder="Enter reference / transaction no."
                    value={referenceNo}
                    onChange={(e) => setReferenceNo(e.target.value)}
                    className="h-10 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] font-bold placeholder:font-semibold placeholder:text-slate-400 text-[13px]"
                  />
                </div>

                {/* Bank / Account */}
                <div className="flex flex-col relative">
                  <label className="text-[13px] font-semibold text-slate-700">Bank / Account (if applicable)</label>
                  <div className="relative">
                    <select
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="w-full h-10 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] font-bold appearance-none cursor-pointer text-[13px]"
                    >
                      <option value="">Select bank / account</option>
                      <option value="SBI Main Account">SBI Main Account</option>
                      <option value="HDFC Collection Account">HDFC Collection Account</option>
                      <option value="ICICI Tuition Account">ICICI Tuition Account</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-450 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Remarks */}
                <div className="flex flex-col">
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[13px] font-semibold text-slate-700">Remarks</label>
                    <span className="text-[10px] text-slate-400 font-bold">{remarks.length}/200</span>
                  </div>
                  <input
                    type="text"
                    maxLength={200}
                    placeholder="Enter remarks (optional)"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="h-10 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] font-bold placeholder:font-semibold placeholder:text-slate-400 text-[13px]"
                  />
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

          {/* STEP 3: ADDITIONAL OPTIONS */}
          {formStep === 3 && (
            <div className="space-y-6 text-left">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">3. Additional Options</h3>
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Select how to allocate the collection amount and upload references.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-[13px]">
                {/* Apply to */}
                <div className="flex flex-col gap-3">
                  <span className="text-[13px] font-semibold text-slate-700">Apply to</span>
                  <div className="flex flex-col gap-3">
                    {/* Radio 1 */}
                    <div className="flex items-start gap-2 select-none cursor-pointer" onClick={() => setApplyTo("Oldest Due First")}>
                      <input
                        type="radio"
                        id="oldestDue"
                        name="applyTo"
                        checked={applyTo === "Oldest Due First"}
                        onChange={() => setApplyTo("Oldest Due First")}
                        className="w-4 h-4 text-[#613AF5] focus:ring-[#613AF5] border-slate-350 cursor-pointer mt-0.5"
                      />
                      <div className="flex flex-col text-left leading-none cursor-pointer">
                        <label htmlFor="oldestDue" className="font-bold text-slate-700 cursor-pointer text-[12.5px]">Oldest Due First</label>
                        <span className="text-[10px] text-slate-450 font-semibold mt-1">Automatically adjust to oldest pending invoices</span>
                      </div>
                    </div>

                    {/* Radio 2 */}
                    <div className="flex items-start gap-2 select-none cursor-pointer" onClick={() => setApplyTo("Select Invoices Manually")}>
                      <input
                        type="radio"
                        id="manualInvoices"
                        name="applyTo"
                        checked={applyTo === "Select Invoices Manually"}
                        onChange={() => setApplyTo("Select Invoices Manually")}
                        className="w-4 h-4 text-[#613AF5] focus:ring-[#613AF5] border-slate-350 cursor-pointer mt-0.5"
                      />
                      <div className="flex flex-col text-left leading-none cursor-pointer">
                        <label htmlFor="manualInvoices" className="font-bold text-slate-700 cursor-pointer text-[12.5px]">Select Invoices Manually</label>
                        <span className="text-[10px] text-slate-450 font-semibold mt-1">Choose specific invoices to settle</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Upload Receipt */}
                <div className="flex flex-col">
                  <span className="text-[13px] font-semibold text-slate-700 mb-1.5">Upload Receipt (optional)</span>
                  <label className="border-2 border-dashed border-slate-200 hover:border-[#613AF5] bg-slate-50/20 hover:bg-[#613AF5]/5 rounded-xl p-4 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all h-[110px]">
                    <input type="file" className="hidden" accept="image/*,.pdf" onChange={handleFileUpload} />
                    <UploadCloud className="w-5 h-5 text-slate-400" />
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
                  className="h-10 px-4 border border-slate-200 bg-white hover:bg-slate-55 text-slate-655 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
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
                <p className="text-[12px] text-slate-500 mt-1 font-semibold">Verify all entered payment details carefully before recording the collection entry.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Section 1: Student Details */}
                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-150 flex flex-col gap-2">
                  <span className="text-[11.5px] font-bold text-indigo-600 uppercase tracking-wider border-b border-slate-200/60 pb-1 mb-1">Student & Invoice</span>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Student Name:</span>
                    <span className="text-[13px] text-slate-700 font-bold mt-1">{selectedStudent ? selectedStudent.name : "—"}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Admission No:</span>
                    <span className="text-[13px] text-slate-700 font-bold mt-1">{selectedStudent ? selectedStudent.admissionNo : "—"}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Course / Batch:</span>
                    <span className="text-[13px] text-slate-700 font-bold mt-1">{selectedStudent ? `${selectedStudent.course} / ${selectedStudent.batch}` : "—"}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Invoice & Plan:</span>
                    <span className="text-[12.5px] text-slate-700 font-bold mt-1 leading-tight">{selectedStudent ? selectedStudent.feePlan : "—"}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Total Amount:</span>
                    <span className="text-[13px] text-slate-700 font-bold mt-1 font-mono">₹{totalAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Paid Amount:</span>
                    <span className="text-[13px] text-slate-700 font-bold mt-1 font-mono">₹{paidAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Due Amount:</span>
                    <span className="text-[13px] text-rose-600 font-black mt-1 font-mono">₹{dueAmount.toLocaleString()}</span>
                  </div>
                </div>

                {/* Section 2: Payment Details */}
                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-150 flex flex-col gap-2">
                  <span className="text-[11.5px] font-bold text-indigo-600 uppercase tracking-wider border-b border-slate-200/60 pb-1 mb-1">Payment Details</span>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Payment Mode:</span>
                    <span className="text-[13px] text-slate-700 font-bold mt-1">{paymentMode}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Payment Date:</span>
                    <span className="text-[13px] text-slate-700 font-bold mt-1">{paymentDate}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Amount Received:</span>
                    <span className="text-[13.5px] text-slate-800 font-extrabold mt-1 font-mono">₹{thisPaymentVal.toLocaleString()}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Reference No:</span>
                    <span className="text-[13px] text-slate-700 font-bold mt-1">{referenceNo ? referenceNo : "—"}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Bank Account:</span>
                    <span className="text-[13px] text-slate-700 font-bold mt-1">{selectedBank ? selectedBank : "—"}</span>
                  </div>
                  <div className="flex flex-col mt-1">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Remarks:</span>
                    <span className="text-[12.5px] text-slate-705 font-semibold mt-1 leading-tight">{remarks ? remarks : "—"}</span>
                  </div>
                </div>

                {/* Section 3: Allocations & Files */}
                <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-150 flex flex-col gap-2">
                  <span className="text-[11.5px] font-bold text-indigo-600 uppercase tracking-wider border-b border-slate-200/60 pb-1 mb-1">Additional Options</span>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Payment Allocation:</span>
                    <span className="text-[12.5px] text-slate-700 font-bold mt-1">{applyTo}</span>
                  </div>
                  <div className="flex flex-col mt-2">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Uploaded Receipt:</span>
                    <span className="text-[12.5px] text-slate-700 font-bold mt-1">{uploadedFileName ? uploadedFileName : "No receipt attached."}</span>
                  </div>
                  <div className="flex flex-col mt-2 border-t border-slate-200 pt-2">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase leading-none">Remaining Due after Payment:</span>
                    <span className={cn(
                      "font-mono font-black text-[13.5px] mt-1",
                      remainingDue > 0 ? "text-indigo-650" : "text-emerald-600"
                    )}>₹{remainingDue.toLocaleString()}</span>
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
                  className="h-10 px-4.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-colors border-0"
                >
                  <Save className="w-4 h-4 text-white" />
                  <span>Collect Fee</span>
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

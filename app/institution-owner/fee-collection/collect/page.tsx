"use client";

import { useState, useEffect } from "react";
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
  Users
} from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import TopNav from "@/components/navigation/TopNav";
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
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);

  // Scaling viewport logic
  const [scale, setScale] = useState(1);
  const [containerWidth, setContainerWidth] = useState(1536);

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

    const handleResize = () => {
      const targetHeight = 1024;
      const newScale = window.innerHeight > 0 ? window.innerHeight / targetHeight : 1;
      setScale(newScale);
      setContainerWidth(newScale > 0 ? window.innerWidth / newScale : 1536);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    // Load existing transactions
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("educrm_transactions");
      if (saved) {
        setTransactions(JSON.parse(saved));
      }
    }

    return () => window.removeEventListener("resize", handleResize);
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
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFileName(file.name);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) {
      alert("Please select a student first.");
      return;
    }
    if (!paymentMode) {
      alert("Please select a Payment Mode.");
      return;
    }
    if (!amountReceived || parseFloat(amountReceived) <= 0) {
      alert("Please enter a valid Amount Received.");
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
                  <Link href="/institution-owner/fee-collection" className="hover:text-indigo-600 transition-colors">Fee Collection</Link>
                  <ChevronRight className="w-3 h-3" />
                  <span className="text-slate-500">Collect Fee</span>
                </div>
                <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight">Collect Fee</h2>
                <p className="text-[12px] text-slate-500 font-medium">
                  Collect a fee payment from a student.
                </p>
              </div>

              <Link
                href="/institution-owner/fee-collection"
                className="flex items-center gap-1.5 px-3 h-8.5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-650 hover:bg-slate-50 transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-slate-500" />
                <span>Back to Fee Collection</span>
              </Link>
            </div>

            {/* Content Area */}
            <div className="flex-grow flex flex-col lg:flex-row gap-3 min-h-0 w-full overflow-hidden select-text">
              
              {/* Left Column: Form Panel */}
              <form onSubmit={handleFormSubmit} className="flex-grow bg-white border border-slate-100 rounded-2xl shadow-3xs flex flex-col overflow-hidden">
                <div className="flex-grow overflow-y-auto p-4 space-y-5 scrollbar-thin text-left text-[12.5px]">
                  
                  {/* Panel 1: Student & Invoice Details */}
                  <div className="space-y-4">
                    <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                      <span className="w-1.5 h-3 bg-[#4F46E5] rounded-full" />
                      <span>Student & Invoice Details</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 relative">
                      {/* Student Search Select Box */}
                      <div className="flex flex-col relative">
                        <label className="text-slate-500 font-bold mb-1">Student *</label>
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
                            className="relative z-20 w-full h-9 pl-9 pr-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] font-bold placeholder:font-semibold placeholder:text-slate-400 bg-white"
                          />
                          {showStudentDropdown && filteredStudents.length > 0 && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setShowStudentDropdown(false)} />
                              <div className="absolute left-0 right-0 top-10 bg-white border border-slate-100 rounded-xl shadow-lg z-20 py-1 text-left max-h-48 overflow-y-auto">
                                {filteredStudents.map(student => (
                                  <button
                                    key={student.id}
                                    type="button"
                                    onClick={() => handleSelectStudent(student)}
                                    className="w-full px-3.5 py-2 hover:bg-slate-50 text-[12px] text-slate-700 font-bold flex flex-col items-start leading-none gap-1 border-b border-slate-50 last:border-none"
                                  >
                                    <span>{student.name} ({student.admissionNo})</span>
                                    <span className="text-[10px] text-slate-400 font-medium">{student.course} • {student.batch}</span>
                                  </button>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Admission Number */}
                      <div className="flex flex-col relative">
                        <label className="text-slate-500 font-bold mb-1">Admission / Registration No.</label>
                        <div className="relative">
                          <select
                            disabled
                            value={selectedStudent ? selectedStudent.admissionNo : ""}
                            className="w-full h-9 px-3 border border-slate-100 bg-slate-50 text-slate-500 rounded-xl font-bold appearance-none cursor-not-allowed"
                          >
                            <option value="">{selectedStudent ? selectedStudent.admissionNo : "Select admission / registration no."}</option>
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>

                      {/* Course / Batch */}
                      <div className="flex flex-col relative">
                        <label className="text-slate-500 font-bold mb-1">Course / Batch</label>
                        <div className="relative">
                          <select
                            disabled
                            value={selectedStudent ? `${selectedStudent.course} / ${selectedStudent.batch}` : ""}
                            className="w-full h-9 px-3 border border-slate-100 bg-slate-50 text-slate-500 rounded-xl font-bold appearance-none cursor-not-allowed"
                          >
                            <option value="">{selectedStudent ? `${selectedStudent.course} / ${selectedStudent.batch}` : "Select course / batch"}</option>
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>

                      {/* Invoice / Fee Plan select */}
                      <div className="flex flex-col relative">
                        <label className="text-slate-500 font-bold mb-1">Invoice / Fee Plan *</label>
                        <div className="relative">
                          <select
                            required
                            disabled={!selectedStudent}
                            value={selectedStudent ? selectedStudent.invoiceNo : ""}
                            className={cn(
                              "w-full h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] font-bold appearance-none cursor-pointer",
                              !selectedStudent && "bg-slate-50 text-slate-400 cursor-not-allowed border-slate-100"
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
                    <div className="bg-slate-50/50 rounded-xl border border-slate-100/70 p-3 mt-3 grid grid-cols-5 gap-2 select-none text-[11.5px] leading-tight font-sans">
                      <div className="flex flex-col items-start">
                        <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wide mb-1">Invoice No.</span>
                        <span className="font-extrabold text-slate-800">{selectedStudent ? selectedStudent.invoiceNo : "—"}</span>
                      </div>
                      <div className="flex flex-col items-start">
                        <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wide mb-1">Invoice Date</span>
                        <span className="font-extrabold text-slate-850">{selectedStudent ? selectedStudent.invoiceDate : "—"}</span>
                      </div>
                      <div className="flex flex-col items-start">
                        <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wide mb-1">Total Amount</span>
                        <span className="font-extrabold text-slate-800 font-mono">{selectedStudent ? `₹${selectedStudent.totalAmount.toLocaleString()}` : "—"}</span>
                      </div>
                      <div className="flex flex-col items-start">
                        <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wide mb-1">Paid Amount</span>
                        <span className="font-extrabold text-slate-800 font-mono">{selectedStudent ? `₹${selectedStudent.paidAmount.toLocaleString()}` : "—"}</span>
                      </div>
                      <div className="flex flex-col items-start">
                        <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wide mb-1">Due Amount</span>
                        <span className="font-black text-rose-600 font-mono">{selectedStudent ? `₹${selectedStudent.dueAmount.toLocaleString()}` : "—"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Panel 2: Payment Details */}
                  <div className="space-y-4 pt-1">
                    <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                      <span className="w-1.5 h-3 bg-[#4F46E5] rounded-full" />
                      <span>Payment Details</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
                            <option value="UPI">UPI</option>
                            <option value="Credit Card">Credit Card</option>
                            <option value="Net Banking">Net Banking</option>
                            <option value="Cash">Cash</option>
                            <option value="Debit Card">Debit Card</option>
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-450 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>

                      {/* Payment Date */}
                      <div className="flex flex-col">
                        <label className="text-slate-500 font-bold mb-1">Payment Date *</label>
                        <div className="relative">
                          <input
                            type="date"
                            required
                            value={paymentDate}
                            onChange={(e) => setPaymentDate(e.target.value)}
                            className="w-full h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] font-bold cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* Amount Received */}
                      <div className="flex flex-col">
                        <label className="text-slate-500 font-bold mb-1">Amount Received *</label>
                        <div className="relative">
                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400">₹</span>
                          <input
                            type="number"
                            required
                            placeholder="Enter amount"
                            value={amountReceived}
                            onChange={(e) => setAmountReceived(e.target.value)}
                            className="w-full h-9 pl-7 pr-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] font-black font-mono placeholder:font-sans placeholder:font-semibold placeholder:text-slate-400"
                          />
                        </div>
                      </div>

                      {/* Reference No */}
                      <div className="flex flex-col">
                        <label className="text-slate-500 font-bold mb-1">Reference No.</label>
                        <input
                          type="text"
                          placeholder="Enter reference / transaction no."
                          value={referenceNo}
                          onChange={(e) => setReferenceNo(e.target.value)}
                          className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] font-bold placeholder:font-semibold placeholder:text-slate-400"
                        />
                      </div>

                      {/* Bank / Account */}
                      <div className="flex flex-col relative">
                        <label className="text-slate-500 font-bold mb-1">Bank / Account (if applicable)</label>
                        <div className="relative">
                          <select
                            value={selectedBank}
                            onChange={(e) => setSelectedBank(e.target.value)}
                            className="w-full h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] font-bold appearance-none cursor-pointer"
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
                          <label className="text-slate-500 font-bold">Remarks</label>
                          <span className="text-[10px] text-slate-400 font-bold">{remarks.length}/200</span>
                        </div>
                        <input
                          type="text"
                          maxLength={200}
                          placeholder="Enter remarks (optional)"
                          value={remarks}
                          onChange={(e) => setRemarks(e.target.value)}
                          className="h-9 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] font-bold placeholder:font-semibold placeholder:text-slate-400"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Panel 3: Additional Options */}
                  <div className="space-y-4 pt-1">
                    <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                      <span className="w-1.5 h-3 bg-[#4F46E5] rounded-full" />
                      <span>Additional Options</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[12px]">
                      {/* Apply to */}
                      <div className="flex flex-col gap-3">
                        <span className="text-slate-500 font-bold">Apply to</span>
                        <div className="flex flex-col gap-2.5">
                          {/* Radio 1 */}
                          <div className="flex items-start gap-2 select-none cursor-pointer" onClick={() => setApplyTo("Oldest Due First")}>
                            <input
                              type="radio"
                              id="oldestDue"
                              name="applyTo"
                              checked={applyTo === "Oldest Due First"}
                              onChange={() => setApplyTo("Oldest Due First")}
                              className="w-4 h-4 text-[#4F46E5] focus:ring-[#4F46E5] border-slate-350 cursor-pointer mt-0.5"
                            />
                            <div className="flex flex-col text-left leading-none cursor-pointer">
                              <label htmlFor="oldestDue" className="font-bold text-slate-700 cursor-pointer">Oldest Due First</label>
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
                              className="w-4 h-4 text-[#4F46E5] focus:ring-[#4F46E5] border-slate-350 cursor-pointer mt-0.5"
                            />
                            <div className="flex flex-col text-left leading-none cursor-pointer">
                              <label htmlFor="manualInvoices" className="font-bold text-slate-700 cursor-pointer">Select Invoices Manually</label>
                              <span className="text-[10px] text-slate-450 font-semibold mt-1">Choose specific invoices to settle</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Upload Receipt */}
                      <div className="flex flex-col text-[12px]">
                        <span className="text-slate-500 font-bold mb-1.5">Upload Receipt (optional)</span>
                        <label className="border-2 border-dashed border-slate-200 hover:border-indigo-400 bg-slate-50/50 hover:bg-indigo-50/10 rounded-xl p-3 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all h-[95px]">
                          <input type="file" className="hidden" accept="image/*,.pdf" onChange={handleFileUpload} />
                          <UploadCloud className="w-5 h-5 text-slate-400" />
                          <span className="font-bold text-slate-700 text-[11.5px] mt-1">
                            {uploadedFileName ? uploadedFileName : "Click to upload or drag and drop"}
                          </span>
                          <span className="text-[9.5px] text-slate-400 font-semibold">JPG, PNG, PDF (Max 5MB)</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Action Bar */}
                <div className="p-3 border-t border-slate-100 bg-slate-50/50 flex justify-start gap-2.5 shrink-0 select-none">
                  <Link
                    href="/institution-owner/fee-collection"
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-55 hover:bg-slate-50 text-[12.5px] font-bold text-slate-650 rounded-xl transition-all"
                  >
                    Cancel
                  </Link>

                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-2 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[12.5px] font-bold rounded-xl shadow-sm transition-all cursor-pointer"
                  >
                    <Wallet className="w-4 h-4 text-white" />
                    <span>Collect Fee</span>
                  </button>
                </div>
              </form>

              {/* Right Column: Widgets */}
              <div className="w-full lg:w-[320px] lg:shrink-0 flex flex-col gap-3 overflow-hidden select-none font-sans text-left text-[12.5px]">
                {/* Widget 1: Student Summary */}
                <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-3xs flex flex-col gap-3 shrink-0">
                  <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5">Student Summary</h3>

                  <div className="flex flex-col items-center gap-3">
                    {/* User Profile Avatar */}
                    <div className="w-12 h-12 rounded-full bg-indigo-50 border border-indigo-100/60 text-[#4F46E5] flex items-center justify-center shadow-3xs shrink-0">
                      <Users className="w-6 h-6" />
                    </div>

                    <div className="w-full space-y-2 text-[11.5px] font-bold text-slate-650 select-text leading-tight mt-1">
                      <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-1.5">
                        <span className="text-slate-400 font-extrabold uppercase tracking-wide text-[9px] shrink-0">Student Name:</span>
                        <span className="truncate text-slate-800 text-right">{selectedStudent ? selectedStudent.name : "—"}</span>
                      </div>
                      <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-1.5">
                        <span className="text-slate-400 font-extrabold uppercase tracking-wide text-[9px] shrink-0">Admission No.:</span>
                        <span className="truncate text-slate-800 text-right">{selectedStudent ? selectedStudent.admissionNo : "—"}</span>
                      </div>
                      <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-1.5">
                        <span className="text-slate-400 font-extrabold uppercase tracking-wide text-[9px] shrink-0">Course / Batch:</span>
                        <span className="truncate text-slate-800 text-right">{selectedStudent ? `${selectedStudent.course} / ${selectedStudent.batch}` : "—"}</span>
                      </div>
                      <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-1.5">
                        <span className="text-slate-400 font-extrabold uppercase tracking-wide text-[9px] shrink-0">Phone:</span>
                        <span className="truncate text-slate-700 text-right font-semibold">{selectedStudent ? selectedStudent.phone : "—"}</span>
                      </div>
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-slate-400 font-extrabold uppercase tracking-wide text-[9px] shrink-0">Email:</span>
                        <span className="truncate text-slate-700 text-right font-semibold">{selectedStudent ? selectedStudent.email : "—"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Widget 2: Fee Summary */}
                <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-3xs flex flex-col gap-2.5 shrink-0">
                  <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5">Fee Summary</h3>

                  <div className="space-y-2 text-[11.5px] font-bold text-slate-650 leading-tight">
                    <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-1.5">
                      <span className="text-slate-400 font-extrabold uppercase tracking-wide text-[9px]">Total Amount</span>
                      <span className="font-mono text-slate-800">{selectedStudent ? `₹${totalAmount.toLocaleString()}` : "—"}</span>
                    </div>
                    <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-1.5">
                      <span className="text-slate-400 font-extrabold uppercase tracking-wide text-[9px]">Paid Amount</span>
                      <span className="font-mono text-slate-800">{selectedStudent ? `₹${paidAmount.toLocaleString()}` : "—"}</span>
                    </div>
                    <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-1.5">
                      <span className="text-rose-500 font-extrabold uppercase tracking-wide text-[9px]">Due Amount</span>
                      <span className="font-mono text-rose-600">{selectedStudent ? `₹${dueAmount.toLocaleString()}` : "—"}</span>
                    </div>
                    <div className="flex justify-between items-center gap-2 border-b border-slate-50 pb-1.5">
                      <span className="text-emerald-500 font-extrabold uppercase tracking-wide text-[9px]">This Payment</span>
                      <span className="font-mono text-emerald-600">{selectedStudent ? `₹${thisPaymentVal.toLocaleString()}` : "—"}</span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-indigo-650 font-extrabold uppercase tracking-wide text-[9px]">Remaining Due</span>
                      <span className={cn(
                        "font-mono font-black",
                        remainingDue > 0 ? "text-indigo-650" : "text-emerald-600"
                      )}>{selectedStudent ? `₹${remainingDue.toLocaleString()}` : "—"}</span>
                    </div>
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
                      <span>Payments will be recorded against the selected invoice(s).</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 shrink-0" />
                      <span>You can view the receipt after collecting the fee.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 shrink-0" />
                      <span>Make sure to upload the payment receipt for reference.</span>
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

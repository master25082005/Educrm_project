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
  ArrowRight,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

export interface StudentFeeOption {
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

export default function CollectFeePage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [studentsList, setStudentsList] = useState<StudentFeeOption[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [formStep, setFormStep] = useState(1);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Search list dropdown state
  const [studentSearchInput, setStudentSearchInput] = useState("");
  const [showStudentDropdown, setShowStudentDropdown] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentFeeOption | null>(null);

  // Form Fields
  const [paymentMode, setPaymentMode] = useState("");
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split("T")[0]);
  const [amountReceived, setAmountReceived] = useState("");
  const [referenceNo, setReferenceNo] = useState("");
  const [selectedBank, setSelectedBank] = useState("");
  const [remarks, setRemarks] = useState("");
  const [applyTo, setApplyTo] = useState("Oldest Due First");
  const [uploadedFileName, setUploadedFileName] = useState("");

  const fetchStudents = async () => {
    try {
      setLoadingStudents(true);
      const { data, error } = await supabase.from("students").select("*");
      if (error) {
        console.error("Supabase error fetching students:", error);
        setStudentsList([]);
        return;
      }
      if (data && data.length > 0) {
        const mapped = data.map((s: any, idx: number) => {
          const totalAmt = Number(s.total_amount || s.fee_amount || 0);
          const paidAmt = Number(s.paid_amount || s.amount_paid || 0);
          const dueAmt = Math.max(0, totalAmt - paidAmt);
          return {
            id: String(s.id || idx + 1),
            name: s.name || s.full_name || s.student_name || "Student",
            admissionNo: s.admission_no || s.admissionNo || s.student_code || `STU-${s.id}`,
            course: s.course || s.course_name || "-",
            batch: s.batch || s.batch_name || "-",
            phone: s.phone || s.mobile || "-",
            email: s.email || "-",
            invoiceNo: s.invoice_no || (s.id ? `INV-${s.id}` : "-"),
            invoiceDate: s.created_at ? new Date(s.created_at).toLocaleDateString() : "-",
            totalAmount: totalAmt,
            paidAmount: paidAmt,
            dueAmount: dueAmt,
            feePlan: `Fee Plan - ₹${dueAmt.toLocaleString()} Due`
          };
        });
        setStudentsList(mapped);
      } else {
        setStudentsList([]);
      }
    } catch (err) {
      console.error("Error fetching students:", err);
      setStudentsList([]);
    } finally {
      setLoadingStudents(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchStudents();
  }, []);

  const filteredStudents = studentsList.filter(s =>
    s.name.toLowerCase().includes(studentSearchInput.toLowerCase()) ||
    s.admissionNo.toLowerCase().includes(studentSearchInput.toLowerCase())
  );

  const handleSelectStudent = (student: StudentFeeOption) => {
    setSelectedStudent(student);
    setStudentSearchInput(student.name);
    setShowStudentDropdown(false);
    setAmountReceived(student.dueAmount.toString());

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
      // 1. Fetch authenticated user profile to include institute_id if set
      const { data: { user } } = await supabase.auth.getUser();

      console.log('[Fee Collection] auth user:', {
        id: user?.id,
        email: user?.email
      });

      let userProfile: any = null;
      let userInstituteId: number | null = null;

      if (user) {
        const { data: profile } = await supabase
          .from("users")
          .select("id, email, role, status, institute_id")
          .eq("id", user.id)
          .maybeSingle();

        userProfile = profile;

        console.log('[Fee Collection] profile:', {
          id: userProfile?.id,
          email: userProfile?.email,
          role: userProfile?.role,
          status: userProfile?.status,
          institute_id: userProfile?.institute_id
        });

        if (profile?.institute_id) {
          userInstituteId = Number(profile.institute_id);
        } else if (profile?.email) {
          const { data: inst } = await supabase
            .from("institutes")
            .select("id")
            .eq("email", profile.email)
            .maybeSingle();
          if (inst?.id) {
            userInstituteId = Number(inst.id);
          }
        }
      }

      // 2. Format receipt, date, time and invoice
      const receiptId = referenceNo.trim() ? referenceNo.trim() : `RCPT-${Math.floor(100000 + Math.random() * 900000)}`;
      const invoiceId = selectedStudent.invoiceNo && selectedStudent.invoiceNo !== "-" ? selectedStudent.invoiceNo : `INV-${Math.floor(100000 + Math.random() * 900000)}`;
      const currentTime = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

      // 3. Construct payload using EXACT public.fee_collections database columns
      const insertPayload: Record<string, any> = {
        receipt: receiptId,
        name: selectedStudent.name,
        student_id: selectedStudent.admissionNo || selectedStudent.id,
        course: selectedStudent.course || "General",
        batch: selectedStudent.batch || "2024-2026",
        invoice: invoiceId,
        mode: paymentMode,
        amount: parseFloat(amountReceived),
        date: paymentDate,
        time: currentTime,
        status: "Received"
      };

      if (userInstituteId !== null) {
        insertPayload.institute_id = userInstituteId;
      }

      console.log('[Fee Collection] insert context:', {
        receipt: insertPayload.receipt,
        institute_id: insertPayload.institute_id,
        role: userProfile?.role,
        status: userProfile?.status
      });

      const { error } = await supabase.from("fee_collections").insert([insertPayload]);

      if (error) {
        console.error("Error inserting fee collection:", {
          message: error?.message,
          code: error?.code,
          details: error?.details,
          hint: error?.hint,
        });
        alert("Failed to collect fee: " + (error?.message || "Unknown error"));
        return;
      }

      router.push("/institution-owner/fee-collection");
    } catch (err: any) {
      console.error("Collect fee exception:", err);
      alert("Unexpected error occurred while collecting fee: " + (err?.message || err));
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
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none flex items-center gap-2">
              <button onClick={() => router.back()} className="p-1 rounded-lg hover:bg-slate-200/60 text-slate-600 transition-colors cursor-pointer">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <span>Collect Fee</span>
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5 pl-8">
              Record a new student fee collection payment transaction.
            </p>
          </div>
        </div>

        {/* Wizard Form Wrapper */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm w-full max-w-4xl mx-auto text-left">
          
          {/* Step Indicator Bar */}
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className={cn("w-8 h-8 rounded-full flex items-center justify-center font-black text-xs transition-colors", formStep >= 1 ? "bg-[#613AF5] text-white" : "bg-slate-100 text-slate-400")}>
                1
              </div>
              <span className={cn("text-xs font-bold", formStep >= 1 ? "text-slate-800" : "text-slate-400")}>
                Select Student & Fee Details
              </span>
            </div>

            <div className="w-12 h-0.5 bg-slate-200" />

            <div className="flex items-center gap-3">
              <div className={cn("w-8 h-8 rounded-full flex items-center justify-center font-black text-xs transition-colors", formStep >= 2 ? "bg-[#613AF5] text-white" : "bg-slate-100 text-slate-400")}>
                2
              </div>
              <span className={cn("text-xs font-bold", formStep >= 2 ? "text-slate-800" : "text-slate-400")}>
                Payment & Amount Information
              </span>
            </div>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-6">
            
            {/* STEP 1: Student Selection */}
            {formStep === 1 && (
              <div className="space-y-5 animate-in fade-in duration-150">
                <h3 className="text-sm font-bold text-slate-800">Step 1: Select Student</h3>
                
                {/* Search Student Input */}
                <div className="relative">
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Search Student Name or Admission No *
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Type student name or ID..."
                      value={studentSearchInput}
                      onChange={(e) => {
                        setStudentSearchInput(e.target.value);
                        setShowStudentDropdown(true);
                      }}
                      onFocus={() => setShowStudentDropdown(true)}
                      className={cn(
                        "w-full h-10 bg-white border rounded-xl pl-10 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5]",
                        formErrors.student ? "border-rose-400" : "border-slate-200"
                      )}
                    />
                  </div>

                  {/* Student Search Results Dropdown */}
                  {showStudentDropdown && (
                    <>
                      <div className="fixed inset-0 z-20 cursor-default" onClick={() => setShowStudentDropdown(false)} />
                      <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg z-30 max-h-56 overflow-y-auto py-1 text-left">
                        {filteredStudents.length > 0 ? (
                          filteredStudents.map((s) => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => handleSelectStudent(s)}
                              className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-center justify-between border-b border-slate-50 last:border-none cursor-pointer transition-colors"
                            >
                              <div className="flex flex-col">
                                <span className="text-xs font-bold text-slate-800">{s.name}</span>
                                <span className="text-[10.5px] text-slate-400 font-semibold">{s.admissionNo} • {s.course}</span>
                              </div>
                              <div className="text-right font-mono text-xs">
                                <span className="text-rose-600 font-bold">Due: ₹{s.dueAmount.toLocaleString()}</span>
                              </div>
                            </button>
                          ))
                        ) : loadingStudents ? (
                          <div className="p-4 text-center text-xs text-slate-400 font-semibold flex items-center justify-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin text-[#613AF5]" />
                            <span>Loading students...</span>
                          </div>
                        ) : (
                          <div className="p-4 text-center text-xs text-slate-400 font-semibold">
                            No students found matching "{studentSearchInput}".
                          </div>
                        )}
                      </div>
                    </>
                  )}
                  {formErrors.student && (
                    <p className="text-[11px] font-bold text-rose-500 mt-1">{formErrors.student}</p>
                  )}
                </div>

                {/* Selected Student Details Panel */}
                {selectedStudent && (
                  <div className="bg-violet-50/50 border border-violet-100 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-violet-100 pb-2">
                      <span className="text-xs font-bold text-[#613AF5]">Student Details Summary</span>
                      <span className="text-[11px] font-bold text-slate-500">{selectedStudent.admissionNo}</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                      <div>
                        <span className="text-slate-400 font-bold block text-[10px] uppercase">Name</span>
                        <span className="font-bold text-slate-800">{selectedStudent.name}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block text-[10px] uppercase">Course / Batch</span>
                        <span className="font-bold text-slate-800">{selectedStudent.course} ({selectedStudent.batch})</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block text-[10px] uppercase">Total Fee</span>
                        <span className="font-mono font-bold text-slate-800">₹{selectedStudent.totalAmount.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold block text-[10px] uppercase">Pending Due</span>
                        <span className="font-mono font-bold text-rose-600">₹{selectedStudent.dueAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (validateStep1()) setFormStep(2);
                    }}
                    className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white text-xs font-bold rounded-xl flex items-center gap-2 cursor-pointer shadow-sm transition-colors"
                  >
                    <span>Next: Payment Details</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Payment Details */}
            {formStep === 2 && (
              <div className="space-y-5 animate-in fade-in duration-150">
                <h3 className="text-sm font-bold text-slate-800">Step 2: Enter Payment Details</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Payment Mode */}
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Payment Mode *
                    </label>
                    <select
                      value={paymentMode}
                      onChange={(e) => updateField("paymentMode", e.target.value, setPaymentMode)}
                      className={cn(
                        "w-full h-10 bg-white border rounded-xl px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5]",
                        formErrors.paymentMode ? "border-rose-400" : "border-slate-200"
                      )}
                    >
                      <option value="">Select Mode...</option>
                      <option value="UPI">UPI</option>
                      <option value="Net Banking">Net Banking</option>
                      <option value="Credit Card">Credit Card</option>
                      <option value="Debit Card">Debit Card</option>
                      <option value="Cash">Cash</option>
                      <option value="Cheque">Cheque</option>
                      <option value="DD">Demand Draft</option>
                    </select>
                    {formErrors.paymentMode && (
                      <p className="text-[11px] font-bold text-rose-500 mt-1">{formErrors.paymentMode}</p>
                    )}
                  </div>

                  {/* Payment Date */}
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Payment Date *
                    </label>
                    <input
                      type="date"
                      value={paymentDate}
                      onChange={(e) => updateField("paymentDate", e.target.value, setPaymentDate)}
                      className={cn(
                        "w-full h-10 bg-white border rounded-xl px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5]",
                        formErrors.paymentDate ? "border-rose-400" : "border-slate-200"
                      )}
                    />
                    {formErrors.paymentDate && (
                      <p className="text-[11px] font-bold text-rose-500 mt-1">{formErrors.paymentDate}</p>
                    )}
                  </div>

                  {/* Amount Received */}
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Amount Received (₹) *
                    </label>
                    <input
                      type="number"
                      placeholder="0.00"
                      value={amountReceived}
                      onChange={(e) => updateField("amountReceived", e.target.value, setAmountReceived)}
                      className={cn(
                        "w-full h-10 bg-white border rounded-xl px-3 text-xs text-slate-800 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5]",
                        formErrors.amountReceived ? "border-rose-400" : "border-slate-200"
                      )}
                    />
                    {formErrors.amountReceived && (
                      <p className="text-[11px] font-bold text-rose-500 mt-1">{formErrors.amountReceived}</p>
                    )}
                  </div>

                  {/* Reference No */}
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Reference / Transaction No. (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. UTR12345678"
                      value={referenceNo}
                      onChange={(e) => setReferenceNo(e.target.value)}
                      className="w-full h-10 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    />
                  </div>
                </div>

                {/* Remarks */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Remarks / Notes
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Enter any additional payment comments..."
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                  />
                </div>

                {/* Navigation Action Buttons */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setFormStep(1)}
                    className="h-10 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl cursor-pointer transition-colors"
                  >
                    Back
                  </button>

                  <button
                    type="submit"
                    className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white text-xs font-bold rounded-xl flex items-center gap-2 cursor-pointer shadow-sm transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Submit & Collect Fee</span>
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

      </div>
    </div>
  );
}

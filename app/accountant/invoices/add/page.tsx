"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  FileText,
  Printer,
  Download,
  Share2,
  Check,
  Building2,
  CreditCard,
  UserCheck,
  Clock,
  Sparkles,
  ChevronRight,
  Eye
} from "lucide-react";
import { jsPDF } from "jspdf";
import {
  getInvoiceFormDataAction,
  saveInvoiceAction,
  generateNextInvoiceNumberAction,
  type SaveInvoiceInput
} from "../actions";

// --- Number to Words Converter (Indian Currency Format) ---
function numberToWords(num: number): string {
  if (!num || num <= 0 || isNaN(num)) return "Zero Rupees Only";

  const a = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen"
  ];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  const format999 = (n: number): string => {
    let str = "";
    if (n >= 100) {
      str += a[Math.floor(n / 100)] + " Hundred ";
      n %= 100;
    }
    if (n >= 20) {
      str += b[Math.floor(n / 10)] + (n % 10 !== 0 ? " " + a[n % 10] : "") + " ";
    } else if (n > 0) {
      str += a[n] + " ";
    }
    return str;
  };

  const integerPart = Math.floor(num);
  let words = "";

  const crore = Math.floor(integerPart / 10000000);
  const lakh = Math.floor((integerPart % 10000000) / 100000);
  const thousand = Math.floor((integerPart % 100000) / 1000);
  const remainder = integerPart % 1000;

  if (crore > 0) words += format999(crore) + "Crore ";
  if (lakh > 0) words += format999(lakh) + "Lakh ";
  if (thousand > 0) words += format999(thousand) + "Thousand ";
  if (remainder > 0) words += format999(remainder);

  return (words.trim() + " Rupees Only").replace(/\s+/g, " ");
}

interface InvoiceItemState {
  id: string;
  particulars: string;
  description: string;
  quantity: number;
  rate: number;
  discount: number;
}

const PREDEFINED_FEE_TYPES = [
  "Tuition Fee",
  "Registration Fee",
  "Lab Fee",
  "Exam Fee",
  "Library Fee",
  "Course Fee",
  "Hostel Fee",
  "Transport Fee",
  "Other Fee"
];

export default function AddInvoicePage() {
  const router = useRouter();

  // Loading & Data states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Institution profile
  const [institution, setInstitution] = useState({
    id: 2,
    name: "Marvelee Institute of Technology",
    email: "info@marvelee.edu.in",
    phone: "+91 98765 43210",
    address: "123, Knowledge Park, Chennai - 600025, Tamil Nadu",
    logoPath: "",
    gstin: "33ABCDE1234F1Z5"
  });

  // Master Data
  const [students, setStudents] = useState<
    Array<{
      id: string | number;
      name: string;
      admissionNo: string;
      course: string;
      batch: string;
    }>
  >([]);
  const [courses, setCourses] = useState<string[]>([]);
  const [batches, setBatches] = useState<Array<{ id: string | number; title: string; course: string }>>([]);

  // Form Fields: 1. Student Details
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [admissionNo, setAdmissionNo] = useState("");
  const [course, setCourse] = useState("");
  const [batch, setBatch] = useState("");
  const [academicYear, setAcademicYear] = useState("2025 - 2026");

  // Form Fields: 2. Invoice Details
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split("T")[0];
  });
  const [referenceNo, setReferenceNo] = useState("");
  const [invoiceType, setInvoiceType] = useState("Fee Invoice");
  const [paymentTerms, setPaymentTerms] = useState("Due on Receipt");

  // Form Fields: 3. Invoice Items
  const [items, setItems] = useState<InvoiceItemState[]>([
    {
      id: "item-1",
      particulars: "Tuition Fee",
      description: "Tuition Fee for 1st Semester",
      quantity: 1,
      rate: 15000,
      discount: 0
    },
    {
      id: "item-2",
      particulars: "Lab Fee",
      description: "Lab Fee",
      quantity: 1,
      rate: 2000,
      discount: 0
    },
    {
      id: "item-3",
      particulars: "Exam Fee",
      description: "Exam Fee",
      quantity: 1,
      rate: 1500,
      discount: 0
    }
  ]);

  // Form Fields: 4. Additional Information
  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState("Payment is due on or before the due date.\nThank you!");

  // Preview Modal State (opened on Save & Preview)
  const [savedInvoiceModal, setSavedInvoiceModal] = useState<any | null>(null);

  // --- Load Initial Master Data ---
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const res = await getInvoiceFormDataAction();
      if (res.success) {
        if (res.institution) {
          setInstitution({
            id: Number(res.institution.id) || 2,
            name: res.institution.name || "Marvelee Institute of Technology",
            email: res.institution.email || "info@marvelee.edu.in",
            phone: res.institution.phone || "+91 98765 43210",
            address: res.institution.address || "123, Knowledge Park, Chennai - 600025, Tamil Nadu",
            logoPath: res.institution.logoPath || "",
            gstin: res.institution.gstin || "33ABCDE1234F1Z5"
          });
        }
        if (res.students && res.students.length > 0) {
          setStudents(res.students);
          // Set first student as initial selection
          const first = res.students[0];
          setSelectedStudentId(String(first.id));
          setStudentName(first.name || "Student");
          setAdmissionNo(first.admissionNo || `STU-${first.id}`);
          setCourse(first.course || "General");
          setBatch(first.batch || "Morning A1");
        }
        if (res.courses && res.courses.length > 0) {
          setCourses(res.courses);
        }
        if (res.batches && res.batches.length > 0) {
          setBatches(res.batches);
        }
        if (res.nextInvoiceNo) {
          setInvoiceNumber(res.nextInvoiceNo);
        }
      } else {
        setErrorMessage(res.error || "Failed to load master data.");
      }
      setLoading(false);
    }

    loadData();
  }, []);

  // Handle Student Selection
  const handleStudentSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const sId = e.target.value;
    setSelectedStudentId(sId);
    const stud = students.find((s) => String(s.id) === String(sId));
    if (stud) {
      setStudentName(stud.name || "Student");
      setAdmissionNo(stud.admissionNo || `STU-${stud.id}`);
      setCourse(stud.course || "General");
      setBatch(stud.batch || "Morning A1");
    }
  };

  // Available batches for selected course
  const availableBatches = useMemo(() => {
    if (!course) return batches;
    const filtered = batches.filter((b) => b.course.toLowerCase() === course.toLowerCase());
    return filtered.length > 0 ? filtered : batches;
  }, [course, batches]);

  // --- Real-time Calculations ---
  const calculations = useMemo(() => {
    let sub = 0;
    let disc = 0;

    const rowCalculations = items.map((item) => {
      const q = Math.max(1, item.quantity || 1);
      const r = Math.max(0, item.rate || 0);
      const d = Math.max(0, item.discount || 0);
      const gross = q * r;
      const effectiveDisc = Math.min(gross, d);
      const amt = Math.max(0, gross - effectiveDisc);

      sub += gross;
      disc += effectiveDisc;

      return {
        ...item,
        quantity: q,
        rate: r,
        discount: effectiveDisc,
        amount: amt
      };
    });

    const taxRate = 0; // 0% educational tax
    const taxAmt = 0;
    const total = Math.max(0, sub - disc + taxAmt);

    return {
      rows: rowCalculations,
      subtotal: sub,
      discount: disc,
      tax: taxAmt,
      total: total,
      words: numberToWords(total)
    };
  }, [items]);

  // --- Item Rows Manipulation ---
  const handleAddItem = () => {
    const newItemId = `item-${Date.now()}`;
    setItems((prev) => [
      ...prev,
      {
        id: newItemId,
        particulars: "Tuition Fee",
        description: "Tuition Fee",
        quantity: 1,
        rate: 5000,
        discount: 0
      }
    ]);
  };

  const handleRemoveItem = (idToRemove: string) => {
    if (items.length <= 1) {
      alert("At least one invoice item is required.");
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== idToRemove));
  };

  const handleItemChange = (
    id: string,
    field: keyof InvoiceItemState,
    value: string | number
  ) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const updated = { ...item, [field]: value };
          // If particulars changed and description is generic, update description
          if (field === "particulars" && typeof value === "string") {
            if (!item.description || PREDEFINED_FEE_TYPES.includes(item.description)) {
              updated.description = value;
            }
          }
          return updated;
        }
        return item;
      })
    );
  };

  // --- Save Handler ---
  const handleSave = async (statusToSet: "Draft" | "Unpaid") => {
    setErrorMessage("");

    let resolvedStudentName = studentName.trim();
    let resolvedAdmissionNo = admissionNo.trim();
    let resolvedCourse = course.trim();
    let resolvedBatch = batch.trim();

    if (!resolvedStudentName || !resolvedAdmissionNo) {
      const activeStudent = students.find((s) => String(s.id) === String(selectedStudentId)) || students[0];
      if (activeStudent) {
        resolvedStudentName = activeStudent.name || "Student";
        resolvedAdmissionNo = activeStudent.admissionNo || `STU-${activeStudent.id}`;
        if (!resolvedCourse) resolvedCourse = activeStudent.course || "General";
        if (!resolvedBatch) resolvedBatch = activeStudent.batch || "Morning A1";
      }
    }

    // Form Validations
    if (!resolvedStudentName || !resolvedAdmissionNo) {
      setErrorMessage("Please select a valid student.");
      return;
    }
    if (!resolvedCourse) {
      resolvedCourse = "General";
    }
    if (!resolvedBatch) {
      resolvedBatch = "Morning A1";
    }
    if (!invoiceDate) {
      setErrorMessage("Invoice date is required.");
      return;
    }
    if (items.length === 0) {
      setErrorMessage("Please add at least one line item.");
      return;
    }
    if (calculations.total <= 0 && statusToSet !== "Draft") {
      setErrorMessage("Total invoice amount must be greater than zero.");
      return;
    }

    setSaving(true);

    const payload: SaveInvoiceInput = {
      invoiceNumber: invoiceNumber.trim() || undefined,
      studentId: selectedStudentId || undefined,
      studentName: resolvedStudentName,
      admissionNo: resolvedAdmissionNo,
      course: resolvedCourse,
      batch: resolvedBatch,
      academicYear: academicYear,
      invoiceDate: invoiceDate,
      dueDate: dueDate || invoiceDate,
      referenceNo: referenceNo.trim() || undefined,
      invoiceType: invoiceType,
      paymentTerms: paymentTerms,
      items: calculations.rows.map((r) => ({
        particulars: r.particulars,
        description: r.description,
        quantity: r.quantity,
        rate: r.rate,
        discount: r.discount
      })),
      notes: notes.trim() || undefined,
      terms: terms.trim() || undefined,
      status: statusToSet
    };

    const res = await saveInvoiceAction(payload);
    setSaving(false);

    if (res.success && res.invoice) {
      if (statusToSet === "Draft") {
        setSuccessMessage(`Invoice ${res.invoice.id} saved as Draft successfully!`);
        setTimeout(() => {
          router.push("/accountant/invoices");
        }, 1200);
      } else {
        // Save & Preview -> Open Live Generated Invoice Modal
        setSuccessMessage(`Invoice ${res.invoice.id} created successfully!`);
        setSavedInvoiceModal(res.invoice);
      }
    } else {
      setErrorMessage(res.error || "Failed to save invoice.");
    }
  };

  // Download Generated PDF
  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const inv = savedInvoiceModal || {
      id: invoiceNumber,
      name: studentName,
      roll: admissionNo,
      course: course,
      batch: batch,
      date: invoiceDate,
      due_date: dueDate,
      amount: calculations.total,
      academic_year: academicYear,
      status: "UNPAID",
      items: calculations.rows
    };

    // Header Block
    doc.setFillColor(79, 70, 229);
    doc.rect(0, 0, 210, 38, "F");

    doc.setFont("helvetica", "bold");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text(institution.name.toUpperCase(), 15, 22);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`${institution.address} | Phone: ${institution.phone}`, 15, 30);

    // Title & Invoice Meta
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("INVOICE", 15, 52);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`Invoice No:   ${inv.id}`, 15, 60);
    doc.text(`Invoice Date: ${inv.date}`, 15, 66);
    doc.text(`Due Date:     ${inv.due_date}`, 15, 72);

    doc.text(`Bill To: ${inv.name} (${inv.roll})`, 120, 60);
    doc.text(`Course:  ${inv.course}`, 120, 66);
    doc.text(`Batch:   ${inv.batch}`, 120, 72);

    // Table Header
    let y = 85;
    doc.setFillColor(248, 250, 252);
    doc.rect(15, y, 180, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text("#", 18, y + 5.5);
    doc.text("Particulars / Description", 30, y + 5.5);
    doc.text("Qty", 120, y + 5.5, { align: "right" });
    doc.text("Rate (INR)", 155, y + 5.5, { align: "right" });
    doc.text("Amount (INR)", 190, y + 5.5, { align: "right" });

    doc.setDrawColor(226, 232, 240);
    doc.line(15, y + 8, 195, y + 8);

    // Items
    y += 8;
    const itemsList = inv.items || calculations.rows;
    itemsList.forEach((it: any, idx: number) => {
      doc.setFont("helvetica", "normal");
      doc.setTextColor(15, 23, 42);
      doc.text(`${idx + 1}`, 18, y + 6);
      doc.text(`${it.particulars || it.description}`, 30, y + 6);
      doc.text(`${it.quantity}`, 120, y + 6, { align: "right" });
      doc.text(`${Number(it.rate).toLocaleString("en-IN")}.00`, 155, y + 6, { align: "right" });
      doc.setFont("helvetica", "bold");
      doc.text(`${Number(it.amount).toLocaleString("en-IN")}.00`, 190, y + 6, { align: "right" });

      doc.setDrawColor(241, 245, 249);
      doc.line(15, y + 9, 195, y + 9);
      y += 9;
    });

    // Totals
    y += 6;
    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text("Total Amount:", 145, y + 6, { align: "right" });
    doc.text(`INR ${Number(inv.amount).toLocaleString("en-IN")}.00`, 190, y + 6, { align: "right" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(`Amount in Words: ${numberToWords(Number(inv.amount))}`, 15, y + 16);

    doc.text("Thank you for your business!", 105, 275, { align: "center" });

    doc.save(`Invoice_${inv.id}.pdf`);
  };

  return (
    <div className="space-y-6 font-sans text-left pb-16">
      {/* --- Breadcrumbs & Header Section --- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          {/* Breadcrumbs */}
          <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-semibold">
            <Link href="/accountant/invoices" className="hover:text-slate-600 transition-colors">
              Invoices
            </Link>
            <span>&gt;</span>
            <span className="text-slate-600">Add Invoice</span>
          </div>

          <h1 className="text-2xl font-black text-slate-800 tracking-tight font-sora mt-2">
            Add New Invoice
          </h1>
          <p className="text-[12px] text-slate-400 font-semibold mt-1">
            Create a new invoice for student fees and other charges.
          </p>
        </div>

        <div>
          <Link
            href="/accountant/invoices"
            className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-[12px] font-bold px-4 py-2 rounded-xl cursor-pointer transition-colors shadow-sm shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Invoices</span>
          </Link>
        </div>
      </div>

      {/* --- Notifications --- */}
      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3.5 text-xs font-semibold flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            className="text-emerald-500 hover:text-emerald-700 font-extrabold cursor-pointer ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3.5 text-xs font-semibold flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage("")}
            className="text-rose-500 hover:text-rose-700 font-extrabold cursor-pointer ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* --- Main 2-Column Responsive Layout --- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Form Cards (7 Cols on LG) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Student Details */}
          <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-4">
            <h2 className="text-[13px] font-extrabold text-slate-800 font-sora">
              1. Student Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Student Select */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                  Student <span className="text-rose-500">*</span>
                </label>
                <select
                  value={selectedStudentId}
                  onChange={handleStudentSelect}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500 transition-all cursor-pointer"
                >
                  {students.length === 0 ? (
                    <option value="">No students available</option>
                  ) : (
                    students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.admissionNo})
                      </option>
                    ))
                  )}
                </select>
              </div>

              {/* Admission No */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600">Admission No.</label>
                <input
                  type="text"
                  readOnly
                  value={admissionNo || "Admission No. will appear here"}
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-600 cursor-not-allowed"
                />
              </div>

              {/* Course / Batch */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                  Course / Batch <span className="text-rose-500">*</span>
                </label>
                <select
                  value={batch}
                  onChange={(e) => setBatch(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500 transition-all cursor-pointer"
                >
                  {availableBatches.length === 0 ? (
                    <option value={batch || "General"}>{batch || "General"}</option>
                  ) : (
                    availableBatches.map((b) => (
                      <option key={b.id} value={b.title}>
                        {b.course ? `${b.course} - ${b.title}` : b.title}
                      </option>
                    ))
                  )}
                </select>
              </div>

              {/* Academic Year */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                  Academic Year <span className="text-rose-500">*</span>
                </label>
                <select
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500 transition-all cursor-pointer"
                >
                  <option value="2025 - 2026">2025 - 2026</option>
                  <option value="2024 - 2025">2024 - 2025</option>
                  <option value="2026 - 2027">2026 - 2027</option>
                  <option value="2027 - 2028">2027 - 2028</option>
                </select>
              </div>
            </div>
          </div>

          {/* Card 2: Invoice Details */}
          <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-4">
            <h2 className="text-[13px] font-extrabold text-slate-800 font-sora">
              2. Invoice Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Invoice Number */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                  Invoice Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  placeholder="INV-2026-0001"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500 transition-all"
                />
              </div>

              {/* Invoice Date */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                  Invoice Date <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={invoiceDate}
                    onChange={(e) => setInvoiceDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              {/* Due Date */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600">Due Date</label>
                <div className="relative">
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              {/* Reference */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600">Reference (Optional)</label>
                <input
                  type="text"
                  value={referenceNo}
                  onChange={(e) => setReferenceNo(e.target.value)}
                  placeholder="Enter reference"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500 transition-all"
                />
              </div>

              {/* Invoice Type */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
                  Invoice Type <span className="text-rose-500">*</span>
                </label>
                <select
                  value={invoiceType}
                  onChange={(e) => setInvoiceType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500 transition-all cursor-pointer"
                >
                  <option value="Fee Invoice">Fee Invoice</option>
                  <option value="Course Material Fee">Course Material Fee</option>
                  <option value="Exam / Certification Fee">Exam / Certification Fee</option>
                  <option value="Hostel & Mess Fee">Hostel & Mess Fee</option>
                  <option value="Transport Fee">Transport Fee</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Payment Terms */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600">Payment Terms</label>
                <select
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500 transition-all cursor-pointer"
                >
                  <option value="Due on Receipt">Due on Receipt</option>
                  <option value="Net 7">Net 7</option>
                  <option value="Net 14">Net 14</option>
                  <option value="Net 15">Net 15</option>
                  <option value="Net 30">Net 30</option>
                </select>
              </div>
            </div>
          </div>

          {/* Card 3: Invoice Items */}
          <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-4">
            <h2 className="text-[13px] font-extrabold text-slate-800 font-sora">
              3. Invoice Items
            </h2>

            {/* Desktop Table View */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[580px]">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                    <th className="py-2.5 pr-2 w-8">#</th>
                    <th className="py-2.5 px-2 w-36">Item / Particulars</th>
                    <th className="py-2.5 px-2">Description</th>
                    <th className="py-2.5 px-2 w-20">Quantity</th>
                    <th className="py-2.5 px-2 w-28">Rate (₹)</th>
                    <th className="py-2.5 px-2 w-24">Discount (₹)</th>
                    <th className="py-2.5 px-2 w-28 text-right">Amount (₹)</th>
                    <th className="py-2.5 pl-2 w-10 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item, idx) => {
                    const rowCalc = calculations.rows[idx] || item;
                    return (
                      <tr key={item.id} className="text-xs">
                        <td className="py-2.5 pr-2 font-bold text-slate-400">{idx + 1}</td>

                        {/* Particulars */}
                        <td className="py-2.5 px-2">
                          <select
                            value={item.particulars}
                            onChange={(e) => handleItemChange(item.id, "particulars", e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                          >
                            {PREDEFINED_FEE_TYPES.map((type) => (
                              <option key={type} value={type}>
                                {type}
                              </option>
                            ))}
                          </select>
                        </td>

                        {/* Description */}
                        <td className="py-2.5 px-2">
                          <input
                            type="text"
                            value={item.description}
                            onChange={(e) => handleItemChange(item.id, "description", e.target.value)}
                            placeholder="Enter fee description"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-500"
                          />
                        </td>

                        {/* Quantity */}
                        <td className="py-2.5 px-2">
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) =>
                              handleItemChange(item.id, "quantity", Math.max(1, parseInt(e.target.value) || 1))
                            }
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                          />
                        </td>

                        {/* Rate */}
                        <td className="py-2.5 px-2">
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={item.rate}
                            onChange={(e) =>
                              handleItemChange(item.id, "rate", Math.max(0, parseFloat(e.target.value) || 0))
                            }
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                          />
                        </td>

                        {/* Discount */}
                        <td className="py-2.5 px-2">
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={item.discount}
                            onChange={(e) =>
                              handleItemChange(item.id, "discount", Math.max(0, parseFloat(e.target.value) || 0))
                            }
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
                          />
                        </td>

                        {/* Amount */}
                        <td className="py-2.5 px-2 text-right font-extrabold text-slate-800">
                          {rowCalc.amount.toFixed(2)}
                        </td>

                        {/* Delete Action */}
                        <td className="py-2.5 pl-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            className="text-rose-400 hover:text-rose-600 transition-colors p-1 rounded-lg hover:bg-rose-50 cursor-pointer"
                            title="Delete Item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Add Item Button */}
            <button
              type="button"
              onClick={handleAddItem}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-dashed border-indigo-300 text-indigo-600 hover:bg-indigo-50/50 rounded-xl text-xs font-bold cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Item</span>
            </button>
          </div>

          {/* Card 4: Additional Information */}
          <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-4">
            <h2 className="text-[13px] font-extrabold text-slate-800 font-sora">
              4. Additional Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Notes */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600">Notes (Optional)</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Enter any notes or terms for this invoice..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500 transition-all resize-none"
                />
              </div>

              {/* Terms & Conditions */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600">
                  Terms & Conditions (Optional)
                </label>
                <textarea
                  rows={3}
                  value={terms}
                  onChange={(e) => setTerms(e.target.value)}
                  placeholder="Payment is due on or before the due date. Thank you!"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500 transition-all resize-none"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <Link
              href="/accountant/invoices"
              className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </Link>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave("Draft")}
              className="px-5 py-2.5 border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save as Draft"}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave("Unpaid")}
              className="flex items-center gap-1.5 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shadow-md shadow-indigo-600/20 cursor-pointer disabled:opacity-60"
            >
              <span>{saving ? "Creating Invoice..." : "Save & Preview"}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Column: Live Invoice Preview (5 Cols on LG, Stacked on Mobile) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="sticky top-6 bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span>Invoice Preview</span>
              </h3>
              <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">
                UNPAID
              </span>
            </div>

            {/* Institution Brand Header in Preview */}
            <div className="flex items-start gap-3 border-b border-slate-50 pb-3.5">
              {/* Institution Monogram Shield / Logo */}
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center font-black text-sm shrink-0 shadow-sm shadow-indigo-500/20">
                {institution.name.slice(0, 2).toUpperCase()}
              </div>

              <div className="min-w-0">
                <h4 className="text-xs font-black text-slate-900 leading-tight">
                  {institution.name}
                </h4>
                <p className="text-[10px] text-slate-400 font-medium leading-tight mt-0.5">
                  {institution.address}
                </p>
                <p className="text-[9px] text-slate-400 font-medium leading-tight mt-0.5">
                  Phone: {institution.phone} | Email: {institution.email}
                </p>
                {institution.gstin && (
                  <p className="text-[9px] text-slate-500 font-bold mt-0.5">
                    GSTIN: {institution.gstin}
                  </p>
                )}
              </div>
            </div>

            {/* Title */}
            <div className="text-center py-1">
              <h5 className="text-sm font-black text-slate-800 tracking-wider">INVOICE</h5>
            </div>

            {/* Invoice Meta Grid */}
            <div className="grid grid-cols-2 gap-3 text-[11px] bg-slate-50/50 p-3 rounded-xl border border-slate-100">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Invoice No.</span>
                  <span className="font-bold text-slate-800">: {invoiceNumber || "INV-XXXX"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Invoice Date</span>
                  <span className="font-bold text-slate-800">: {invoiceDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Due Date</span>
                  <span className="font-bold text-slate-800">: {dueDate}</span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[10px] font-black text-indigo-650 uppercase tracking-wide">
                  Bill To
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Student</span>
                  <span className="font-bold text-slate-800 truncate">: {studentName || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Admission</span>
                  <span className="font-bold text-slate-800">: {admissionNo || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold">Course</span>
                  <span className="font-bold text-slate-800 truncate">: {course || "-"}</span>
                </div>
              </div>
            </div>

            {/* Items Summary Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px]">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400">
                    <th className="py-1.5 w-6">#</th>
                    <th className="py-1.5">Particulars</th>
                    <th className="py-1.5 text-center w-10">Qty</th>
                    <th className="py-1.5 text-right w-16">Rate (₹)</th>
                    <th className="py-1.5 text-right w-16">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 font-semibold">
                  {calculations.rows.map((row, idx) => (
                    <tr key={row.id}>
                      <td className="py-1.5 text-slate-400">{idx + 1}</td>
                      <td className="py-1.5 font-bold text-slate-800 truncate max-w-[120px]">
                        {row.particulars}
                      </td>
                      <td className="py-1.5 text-center text-slate-600">{row.quantity}</td>
                      <td className="py-1.5 text-right text-slate-600">{row.rate.toFixed(2)}</td>
                      <td className="py-1.5 text-right font-bold text-slate-800">
                        {row.amount.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals Breakdown */}
            <div className="border-t border-slate-100 pt-3 space-y-1.5 text-[11px] font-bold">
              <div className="flex justify-between text-slate-500">
                <span>Sub Total</span>
                <span>₹ {calculations.subtotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Discount</span>
                <span>₹ {calculations.discount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Tax (0%)</span>
                <span>₹ 0.00</span>
              </div>
              <div className="flex justify-between items-center text-xs font-black text-slate-900 pt-1.5 border-t border-slate-100">
                <span>Total Amount</span>
                <span className="text-indigo-600 text-sm">
                  ₹ {calculations.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Amount in Words */}
            <div className="bg-slate-50 p-2.5 rounded-xl text-[10px] text-slate-600 space-y-0.5">
              <span className="font-bold text-slate-400 uppercase tracking-wider block text-[9px]">
                Amount in Words
              </span>
              <p className="font-bold text-slate-700 italic">{calculations.words}</p>
            </div>

            {/* Footer Note */}
            <div className="text-center pt-2">
              <p className="text-[10px] text-slate-400 font-semibold">Thank you for your business!</p>
            </div>
          </div>
        </div>
      </div>

      {/* --- Save & Preview Modal Dialog --- */}
      {savedInvoiceModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95">
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <h3 className="text-sm font-black text-slate-800 font-sora">
                  Invoice {savedInvoiceModal.id} Generated
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSavedInvoiceModal(null);
                  router.push("/accountant/invoices");
                }}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/30 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-xs font-black text-slate-900">{institution.name}</h4>
                    <p className="text-[10px] text-slate-400">{institution.address}</p>
                  </div>
                  <span className="bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase">
                    {savedInvoiceModal.status || "UNPAID"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-slate-400">Student: </span>
                    <span className="font-bold text-slate-800">{savedInvoiceModal.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Admission No: </span>
                    <span className="font-bold text-slate-800">{savedInvoiceModal.roll}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Course / Batch: </span>
                    <span className="font-bold text-slate-800">
                      {savedInvoiceModal.course} - {savedInvoiceModal.batch}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Total Amount: </span>
                    <span className="font-black text-indigo-600">
                      ₹ {Number(savedInvoiceModal.amount).toLocaleString("en-IN")}.00
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 font-semibold text-center">
                The invoice has been persisted to the database. You can download the PDF receipt or return to the invoices listing.
              </p>
            </div>

            {/* Modal Footer Actions */}
            <div className="flex items-center justify-end gap-2.5 px-6 py-4 bg-slate-50 border-t border-slate-100">
              <button
                type="button"
                onClick={handleDownloadPDF}
                className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 hover:bg-white text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSavedInvoiceModal(null);
                  router.push("/accountant/invoices");
                }}
                className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shadow-md shadow-indigo-600/20 cursor-pointer"
              >
                <span>Done & Back to Invoices</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeft,
  Download,
  Plus,
  Search,
  Sliders,
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
  XCircle,
  FileText,
  Upload,
  PlusCircle,
  HelpCircle,
  Calendar,
  RefreshCw,
  FileSpreadsheet,
  Check,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Clock,
  Settings
} from "lucide-react";

// --- Types ---
interface Adjustment {
  id: string;
  studentName: string;
  rollNo: string;
  department: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM AM/PM
  type: "Credit" | "Debit";
  reasonCategory: "Fee concession / Scholarship" | "Late Fee" | "Refund" | "Extra Payment" | "Others";
  reasonDetails: string;
  amount: number;
  affects: "Invoice" | "Receipt" | "Payment" | "None";
  affectsNo: string;
  status: "Approved" | "Pending" | "Rejected";
  referenceNo?: string;
  tags?: string[];
  notes?: string;
  supportingDocuments?: string[];
}

interface Invoice {
  invoiceNo: string;
  studentName: string;
  rollNo: string;
  department: string;
  amount: number;
  payments: number;
  previousAdjustments: number;
}

// --- Mock Invoices ---
const MOCK_INVOICES: Invoice[] = [
  {
    invoiceNo: "INV25005145",
    studentName: "Rohit Verma",
    rollNo: "IT2024001",
    department: "B.Tech CSE",
    amount: 32000.0,
    payments: 6400.0,
    previousAdjustments: 0.0
  },
  {
    invoiceNo: "INV25005144",
    studentName: "Neha Singh",
    rollNo: "IT2024005",
    department: "B.Tech ECE",
    amount: 15000.0,
    payments: 5000.0,
    previousAdjustments: 1500.0
  },
  {
    invoiceNo: "INV25005143",
    studentName: "Ayan Mehta",
    rollNo: "CS2024002",
    department: "B.Tech CSE",
    amount: 22000.0,
    payments: 10000.0,
    previousAdjustments: 2000.0
  },
  {
    invoiceNo: "INV25005140",
    studentName: "Sneha Kapoor",
    rollNo: "BA2024006",
    department: "BBA",
    amount: 18000.0,
    payments: 9000.0,
    previousAdjustments: 500.0
  },
  {
    invoiceNo: "INV25005138",
    studentName: "Riya Gupta",
    rollNo: "IT2024008",
    department: "B.Tech IT",
    amount: 25000.0,
    payments: 12000.0,
    previousAdjustments: 1200.0
  },
  {
    invoiceNo: "INV25005137",
    studentName: "Karan Mehta",
    rollNo: "CS2024001",
    department: "B.Tech CSE",
    amount: 35000.0,
    payments: 15000.0,
    previousAdjustments: 7000.0
  },
  {
    invoiceNo: "INV25005136",
    studentName: "Pooja Verma",
    rollNo: "BA2024001",
    department: "BBA",
    amount: 12000.0,
    payments: 6000.0,
    previousAdjustments: 800.0
  },
  {
    invoiceNo: "INV25005135",
    studentName: "Vikram Yadav",
    rollNo: "ME2024003",
    department: "B.Tech ME",
    amount: 28000.0,
    payments: 10000.0,
    previousAdjustments: 4500.0
  },
  {
    invoiceNo: "INV25005130",
    studentName: "Priya Sharma",
    rollNo: "CS2024007",
    department: "B.Tech CSE",
    amount: 30000.0,
    payments: 15000.0,
    previousAdjustments: 3200.0
  },
  {
    invoiceNo: "INV25005120",
    studentName: "Arjun Patel",
    rollNo: "BA2024002",
    department: "BBA",
    amount: 24000.0,
    payments: 8000.0,
    previousAdjustments: 6000.0
  }
];

// --- Seed Adjustments ---
// Combining visible items (rows 1-10 of the image) with background items
// to exactly match the KPI summary values:
// Total Volume: 6,45,700
// Positive (Credit): 4,05,200
// Negative (Debit): 2,40,500
// Pending: 85,300 (8 adjustments)
// Rejected: 25,300
// Approved: 5,35,100
const INITIAL_ADJUSTMENTS: Adjustment[] = [
  // --- Visible Row 1 ---
  {
    id: "ADJ2500512",
    studentName: "Rohit Verma",
    rollNo: "IT2024001",
    department: "B.Tech CSE",
    date: "2025-05-22",
    time: "11:30 AM",
    type: "Credit",
    reasonCategory: "Fee concession / Scholarship",
    reasonDetails: "Scholarship 20% granted as per academic performance.",
    amount: 5600,
    affects: "Invoice",
    affectsNo: "INV25005145",
    status: "Approved",
    referenceNo: "REF-250012",
    tags: ["Scholarship", "Academic"],
    notes: "Approved by Principal Office."
  },
  // --- Visible Row 2 ---
  {
    id: "ADJ2500511",
    studentName: "Neha Singh",
    rollNo: "IT2024005",
    department: "B.Tech ECE",
    date: "2025-05-22",
    time: "10:45 AM",
    type: "Debit",
    reasonCategory: "Late Fee",
    reasonDetails: "Late fee charge April installment.",
    amount: 1500,
    affects: "Invoice",
    affectsNo: "INV25005144",
    status: "Approved",
    referenceNo: "REF-250011",
    tags: ["Fine", "LateFee"]
  },
  // --- Visible Row 3 ---
  {
    id: "ADJ2500510",
    studentName: "Priya Sharma",
    rollNo: "CS2024007",
    department: "B.Tech CSE",
    date: "2025-05-21",
    time: "04:20 PM",
    type: "Credit",
    reasonCategory: "Refund",
    reasonDetails: "Course material return Partial refund.",
    amount: 3200,
    affects: "Receipt",
    affectsNo: "RCP2500512",
    status: "Approved",
    referenceNo: "REF-250010",
    tags: ["Refund", "Material"]
  },
  // --- Visible Row 4 ---
  {
    id: "ADJ2500509",
    studentName: "Ayan Mehta",
    rollNo: "CS2024002",
    department: "B.Tech CSE",
    date: "2025-05-21",
    time: "03:15 PM",
    type: "Debit",
    reasonCategory: "Others",
    reasonDetails: "Exam reappear fee Backlog paper.",
    amount: 2000,
    affects: "Invoice",
    affectsNo: "INV25005143",
    status: "Pending",
    referenceNo: "REF-250009",
    tags: ["Exam", "Backlog"]
  },
  // --- Visible Row 5 ---
  {
    id: "ADJ2500508",
    studentName: "Vikram Yadav",
    rollNo: "ME2024003",
    department: "B.Tech ME",
    date: "2025-05-20",
    time: "02:40 PM",
    type: "Credit",
    reasonCategory: "Extra Payment",
    reasonDetails: "Extra payment adjusted Next installment.",
    amount: 4500,
    affects: "Payment",
    affectsNo: "PAY2500508",
    status: "Approved",
    referenceNo: "REF-250008",
    tags: ["Advance", "Adjustment"]
  },
  // --- Visible Row 6 ---
  {
    id: "ADJ2500507",
    studentName: "Sneha Kapoor",
    rollNo: "BA2024006",
    department: "BBA",
    date: "2025-05-20",
    time: "01:10 PM",
    type: "Debit",
    reasonCategory: "Others",
    reasonDetails: "Document reissue charge ID card.",
    amount: 500,
    affects: "Invoice",
    affectsNo: "INV25005140",
    status: "Approved",
    referenceNo: "REF-250007",
    tags: ["IDCard", "Reissue"]
  },
  // --- Visible Row 7 ---
  {
    id: "ADJ2500506",
    studentName: "Arjun Patel",
    rollNo: "BA2024002",
    department: "BBA",
    date: "2025-05-19",
    time: "12:05 PM",
    type: "Credit",
    reasonCategory: "Refund",
    reasonDetails: "Hostel vacate refund Unused days.",
    amount: 6000,
    affects: "Receipt",
    affectsNo: "RCP2500510",
    status: "Pending",
    referenceNo: "REF-250006",
    tags: ["Hostel", "Refund"]
  },
  // --- Visible Row 8 ---
  {
    id: "ADJ2500505",
    studentName: "Riya Gupta",
    rollNo: "IT2024008",
    department: "B.Tech IT",
    date: "2025-05-19",
    time: "11:20 AM",
    type: "Debit",
    reasonCategory: "Late Fee",
    reasonDetails: "Transport late fee May route.",
    amount: 1200,
    affects: "Invoice",
    affectsNo: "INV25005138",
    status: "Approved",
    referenceNo: "REF-250005",
    tags: ["Transport", "LateFee"]
  },
  // --- Visible Row 9 ---
  {
    id: "ADJ2500504",
    studentName: "Karan Mehta",
    rollNo: "CS2024001",
    department: "B.Tech CSE",
    date: "2025-05-18",
    time: "04:55 PM",
    type: "Credit",
    reasonCategory: "Fee concession / Scholarship",
    reasonDetails: "Referral discount Sibling enrollment.",
    amount: 7000,
    affects: "Invoice",
    affectsNo: "INV25005137",
    status: "Approved",
    referenceNo: "REF-250004",
    tags: ["Referral", "Sibling"]
  },
  // --- Visible Row 10 ---
  {
    id: "ADJ2500503",
    studentName: "Pooja Verma",
    rollNo: "BA2024001",
    department: "BBA",
    date: "2025-05-18",
    time: "03:15 PM",
    type: "Debit",
    reasonCategory: "Others",
    reasonDetails: "Uniform fine Policy violation.",
    amount: 800,
    affects: "Invoice",
    affectsNo: "INV25005136",
    status: "Rejected",
    referenceNo: "REF-250003",
    tags: ["Fine", "Uniform"]
  },

  // --- Background Historical Data for KPI Alignment ---
  // Background credits: Approved (3,78,900)
  {
    id: "ADJ2500502",
    studentName: "Sanjay Kumar",
    rollNo: "IT2023012",
    department: "B.Tech CSE",
    date: "2025-05-15",
    time: "10:00 AM",
    type: "Credit",
    reasonCategory: "Fee concession / Scholarship",
    reasonDetails: "Bulk institutional scholarship allocation.",
    amount: 350000,
    affects: "Invoice",
    affectsNo: "INV25005130",
    status: "Approved"
  },
  {
    id: "ADJ2500501",
    studentName: "Ananya Sen",
    rollNo: "CS2023024",
    department: "B.Tech IT",
    date: "2025-05-12",
    time: "02:15 PM",
    type: "Credit",
    reasonCategory: "Fee concession / Scholarship",
    reasonDetails: "Corporate partner scholarship discount.",
    amount: 28900,
    affects: "Invoice",
    affectsNo: "INV25005120",
    status: "Approved"
  },

  // Background debits: Approved (1,50,000 + 8,000 = 1,58,000)
  {
    id: "ADJ2500500",
    studentName: "Rajesh Rawat",
    rollNo: "ME2023055",
    department: "B.Tech ME",
    date: "2025-05-10",
    time: "11:00 AM",
    type: "Debit",
    reasonCategory: "Others",
    reasonDetails: "Special tuition adjustment due to semester extension.",
    amount: 150000,
    affects: "Invoice",
    affectsNo: "INV25005135",
    status: "Approved"
  },
  {
    id: "ADJ2500499",
    studentName: "Deepak Joshi",
    rollNo: "EE2023091",
    department: "B.Tech EE",
    date: "2025-05-09",
    time: "09:30 AM",
    type: "Debit",
    reasonCategory: "Late Fee",
    reasonDetails: "Cumulative laboratory late fee fine.",
    amount: 8000,
    affects: "Invoice",
    affectsNo: "INV25005130",
    status: "Approved"
  },

  // Background debits: Rejected (24,500) -> Makes total rejected = 24,500 + 800 = 25,300
  {
    id: "ADJ2500498",
    studentName: "Rohan Das",
    rollNo: "BA2023041",
    department: "BBA",
    date: "2025-05-08",
    time: "04:00 PM",
    type: "Debit",
    reasonCategory: "Others",
    reasonDetails: "Appealed hostel facility damage penalty.",
    amount: 24500,
    affects: "Invoice",
    affectsNo: "INV25005120",
    status: "Rejected"
  },

  // Background pending: (Needs 6 items summing to 77,300 -> Total pending = 77,300 + 8,000 = 85,300)
  {
    id: "ADJ2500497",
    studentName: "Tanvi Rao",
    rollNo: "CS2024099",
    department: "B.Tech CSE",
    date: "2025-05-07",
    time: "02:00 PM",
    type: "Credit",
    reasonCategory: "Fee concession / Scholarship",
    reasonDetails: "Merit-based tuition waiver approval.",
    amount: 12000,
    affects: "Invoice",
    affectsNo: "INV25005143",
    status: "Pending"
  },
  {
    id: "ADJ2500496",
    studentName: "Harish Pillai",
    rollNo: "ME2024018",
    department: "B.Tech ME",
    date: "2025-05-07",
    time: "10:15 AM",
    type: "Debit",
    reasonCategory: "Late Fee",
    reasonDetails: "Hostel mess late fee charge.",
    amount: 4500,
    affects: "Invoice",
    affectsNo: "INV25005140",
    status: "Pending"
  },
  {
    id: "ADJ2500495",
    studentName: "Swati Mishra",
    rollNo: "IT2024045",
    department: "B.Tech IT",
    date: "2025-05-06",
    time: "03:40 PM",
    type: "Credit",
    reasonCategory: "Refund",
    reasonDetails: "Refund for overpaid security deposit.",
    amount: 15000,
    affects: "Receipt",
    affectsNo: "RCP2500512",
    status: "Pending"
  },
  {
    id: "ADJ2500494",
    studentName: "Aditya Nair",
    rollNo: "CS2024102",
    department: "B.Tech CSE",
    date: "2025-05-05",
    time: "11:30 AM",
    type: "Credit",
    reasonCategory: "Extra Payment",
    reasonDetails: "Double payment refund voucher.",
    amount: 25000,
    affects: "Payment",
    affectsNo: "PAY2500508",
    status: "Pending"
  },
  {
    id: "ADJ2500493",
    studentName: "Kunal Shah",
    rollNo: "BA2024032",
    department: "BBA",
    date: "2025-05-04",
    time: "01:50 PM",
    type: "Debit",
    reasonCategory: "Late Fee",
    reasonDetails: "Library book return delay fee.",
    amount: 800,
    affects: "Invoice",
    affectsNo: "INV25005138",
    status: "Pending"
  },
  {
    id: "ADJ2500492",
    studentName: "Simran Kour",
    rollNo: "CS2024075",
    department: "B.Tech CSE",
    date: "2025-05-03",
    time: "09:45 AM",
    type: "Credit",
    reasonCategory: "Fee concession / Scholarship",
    reasonDetails: "Sport quota concession credit.",
    amount: 25000,
    affects: "Invoice",
    affectsNo: "INV25005137",
    status: "Pending"
  },

  // Final Background credit to hit the 2,40,500 Debit target:
  // Visible Debit: 6000
  // Background Debit Approved: 158000
  // Background Debit Rejected: 24500
  // Background Debit Pending: 4500 + 800 = 5300
  // Current Debit Sum: 6000 + 158000 + 24500 + 5300 = 193800.
  // Debit target = 240500. Short by = 46700.
  // Let's create one more background Debit Approved item to fill this gap:
  {
    id: "ADJ2500491",
    studentName: "Nikhil Gupta",
    rollNo: "IT2023055",
    department: "B.Tech IT",
    date: "2025-05-02",
    time: "03:10 PM",
    type: "Debit",
    reasonCategory: "Others",
    reasonDetails: "Special course adjustment fee.",
    amount: 46700,
    affects: "Invoice",
    affectsNo: "INV25005135",
    status: "Approved"
  }
];

export default function AdjustmentsPage() {
  // --- View States ---
  // 'dashboard' = main list view
  // 'new-adjustment' = create form view
  // 'edit-adjustment' = edit form view
  // 'view-details' = view detail overlay modal
  const [view, setView] = useState<"dashboard" | "new-adjustment" | "edit-adjustment">("dashboard");
  const [selectedAdjustment, setSelectedAdjustment] = useState<Adjustment | null>(null);

  // --- Core State ---
  const [adjustments, setAdjustments] = useState<Adjustment[]>([]);

  const fetchAdjustments = async () => {
    try {
      const { data, error } = await supabase
        .from("adjustments")
        .select("*");
      if (error) {
        console.warn("Could not fetch adjustments from Supabase:", error.message);
        setAdjustments([]);
        return;
      }
      if (data) {
        const mapped: Adjustment[] = data.map((row: any) => ({
          id: row.id,
          studentName: row.student_name,
          rollNo: row.roll_no,
          department: row.department,
          date: row.date,
          time: row.time,
          type: row.type as "Credit" | "Debit",
          reasonCategory: row.reason_category as any,
          reasonDetails: row.reason_details,
          amount: Number(row.amount),
          affects: row.affects as any,
          affectsNo: row.affects_no,
          status: row.status as "Approved" | "Pending" | "Rejected",
          referenceNo: row.reference_no,
          tags: row.tags ? row.tags.split(",") : [],
          notes: row.notes,
          supportingDocuments: row.supporting_documents ? row.supporting_documents.split(",") : []
        }));
        setAdjustments(mapped);
      } else {
        setAdjustments([]);
      }
    } catch (err) {
      console.warn("Exception during fetchAdjustments:", err);
    }
  };

  useEffect(() => {
    fetchAdjustments();
  }, []);

  // --- Filtering States ---
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("All");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [dateRange, setDateRange] = useState({ start: "2025-05-01", end: "2025-05-25" });
  const [showFiltersModal, setShowFiltersModal] = useState(false);

  // --- Pagination States ---
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // --- Form States for New/Edit ---
  const [formDate, setFormDate] = useState("");
  const [formType, setFormType] = useState<"Credit" | "Debit">("Credit");
  const [formAmount, setFormAmount] = useState("");
  const [formAffects, setFormAffects] = useState<"Invoice" | "Receipt" | "Payment" | "None">("Invoice");
  const [formInvoiceNo, setFormInvoiceNo] = useState("");
  const [formReasonCategory, setFormReasonCategory] = useState<
    "Fee concession / Scholarship" | "Late Fee" | "Refund" | "Extra Payment" | "Others"
  >("Fee concession / Scholarship");
  const [formDescription, setFormDescription] = useState("");
  const [formRefNo, setFormRefNo] = useState("");
  const [formTagsString, setFormTagsString] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [supportingDocs, setSupportingDocs] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Dynamic Stats Calculations ---
  const stats = useMemo(() => {
    let totalVal = 0;
    let positiveVal = 0;
    let negativeVal = 0;
    let pendingVal = 0;
    let pendingCount = 0;
    let approvedVal = 0;
    let rejectedVal = 0;

    adjustments.forEach((adj) => {
      // Sum up absolute amounts for total adjustments volume
      totalVal += adj.amount;
      if (adj.type === "Credit") {
        positiveVal += adj.amount;
      } else {
        negativeVal += adj.amount;
      }

      if (adj.status === "Pending") {
        pendingVal += adj.amount;
        pendingCount++;
      } else if (adj.status === "Approved") {
        approvedVal += adj.amount;
      } else if (adj.status === "Rejected") {
        rejectedVal += adj.amount;
      }
    });

    return {
      totalVolume: totalVal,
      positiveVolume: positiveVal,
      negativeVolume: negativeVal,
      pendingVolume: pendingVal,
      pendingCount: pendingCount,
      approvedVolume: approvedVal,
      rejectedVolume: rejectedVal
    };
  }, [adjustments]);

  // --- Dynamic Donut Chart Breakdown & Percentages ---
  // Using active month data to calculate the breakdown
  const donutBreakdown = useMemo(() => {
    // Fee concession, Late Fee, Refund, Extra Payment, Others
    const categories: Record<string, number> = {
      "Fee concession / Scholarship": 0,
      "Late Fee": 0,
      "Refund": 0,
      "Extra Payment": 0,
      "Others": 0
    };

    // Filter to this month's adjustments (May 2025)
    const thisMonthAdjustments = adjustments.filter((a) => a.date.startsWith("2025-05"));
    let totalThisMonthAmount = 0;

    thisMonthAdjustments.forEach((a) => {
      categories[a.reasonCategory] += a.amount;
      totalThisMonthAmount += a.amount;
    });

    // In case sum is 0, provide defaults
    const activeTotal = totalThisMonthAmount || 1;

    return {
      total: totalThisMonthAmount,
      breakdown: Object.keys(categories).map((key) => {
        const amount = categories[key];
        const percent = ((amount / activeTotal) * 100).toFixed(1);
        return {
          name: key,
          amount: amount,
          percentage: percent
        };
      })
    };
  }, [adjustments]);

  // --- Active Invoices Lookup ---
  const activeInvoiceDetails = useMemo(() => {
    if (formAffects !== "Invoice") return null;
    return MOCK_INVOICES.find((i) => i.invoiceNo === formInvoiceNo) || null;
  }, [formAffects, formInvoiceNo]);

  // Calculations for impact strip
  const allocationCalc = useMemo(() => {
    if (!activeInvoiceDetails) return null;
    const invAmount = activeInvoiceDetails.amount;
    const payments = activeInvoiceDetails.payments;
    const prevAdjs = activeInvoiceDetails.previousAdjustments;
    const currentBalance = invAmount - payments - prevAdjs;

    const currentAdjustmentVal = parseFloat(formAmount) || 0;
    let newBalance = currentBalance;

    if (formType === "Credit") {
      newBalance = currentBalance - currentAdjustmentVal;
    } else {
      newBalance = currentBalance + currentAdjustmentVal;
    }

    return {
      invoiceAmount: invAmount,
      payments: payments,
      previousAdjustments: prevAdjs,
      balanceBeforeAdjustment: currentBalance,
      newAdjustmentAmount: currentAdjustmentVal,
      newBalanceDue: newBalance < 0 ? 0 : newBalance
    };
  }, [activeInvoiceDetails, formAmount, formType]);

  // --- Filtering & Searching Grid logic ---
  const filteredAdjustments = useMemo(() => {
    return adjustments.filter((adj) => {
      // 1. Search Query
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        adj.id.toLowerCase().includes(query) ||
        adj.studentName.toLowerCase().includes(query) ||
        adj.rollNo.toLowerCase().includes(query) ||
        adj.affectsNo.toLowerCase().includes(query) ||
        adj.reasonCategory.toLowerCase().includes(query) ||
        adj.reasonDetails.toLowerCase().includes(query);

      // 2. Type Filter
      const matchesType = selectedType === "All" || adj.type === selectedType;

      // 3. Status Filter
      const matchesStatus = selectedStatus === "All" || adj.status === selectedStatus;

      // 4. Date Range Filter
      const matchesDate =
        (!dateRange.start || adj.date >= dateRange.start) &&
        (!dateRange.end || adj.date <= dateRange.end);

      return matchesSearch && matchesType && matchesStatus && matchesDate;
    });
  }, [adjustments, searchQuery, selectedType, selectedStatus, dateRange]);

  // --- Pagination Logic ---
  const paginatedAdjustments = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredAdjustments.slice(startIndex, startIndex + pageSize);
  }, [filteredAdjustments, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredAdjustments.length / pageSize) || 1;

  // --- Helpers for Formatting ---
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  const formatDateString = (dateStr: string) => {
    const [year, month, day] = dateStr.split("-");
    const d = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  // --- Form Action Operations ---
  const handleOpenNew = () => {
    // Reset form states
    const todayStr = new Date().toISOString().split("T")[0];
    setFormDate(todayStr);
    setFormType("Credit");
    setFormAmount("");
    setFormAffects("Invoice");
    setFormInvoiceNo(MOCK_INVOICES[0].invoiceNo);
    setFormReasonCategory("Fee concession / Scholarship");
    setFormDescription("");
    setFormRefNo("");
    setFormTagsString("");
    setFormNotes("");
    setSupportingDocs([]);
    setView("new-adjustment");
  };

  const handleOpenEdit = (adj: Adjustment) => {
    setSelectedAdjustment(adj);
    setFormDate(adj.date);
    setFormType(adj.type);
    setFormAmount(adj.amount.toString());
    setFormAffects(adj.affects);
    setFormInvoiceNo(adj.affectsNo.startsWith("INV") ? adj.affectsNo : MOCK_INVOICES[0].invoiceNo);
    setFormReasonCategory(adj.reasonCategory);
    setFormDescription(adj.reasonDetails);
    setFormRefNo(adj.referenceNo || "");
    setFormTagsString(adj.tags?.join(", ") || "");
    setFormNotes(adj.notes || "");
    setSupportingDocs(adj.supportingDocuments || []);
    setView("edit-adjustment");
  };

  const handleDelete = (id: string) => {
    if (confirm(`Are you sure you want to delete adjustment ${id}?`)) {
      supabase.from("adjustments").delete().eq("id", id).then(({ error }) => {
        if (error) {
          console.warn("Failed to delete from Supabase adjustments:", error.message);
        }
      });
      setAdjustments((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const handleStatusChangeDirect = (id: string, newStatus: "Approved" | "Pending" | "Rejected") => {
    setAdjustments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
    );
  };

  const handleSave = (statusToSet: "Approved" | "Pending" | "Rejected") => {
    if (!formAmount || parseFloat(formAmount) <= 0) {
      alert("Please enter a valid positive adjustment amount.");
      return;
    }

    const studentInfo =
      formAffects === "Invoice" && activeInvoiceDetails
        ? activeInvoiceDetails
        : {
            studentName: "Walk-in Student",
            rollNo: "GEN2025001",
            department: "General Administration"
          };

    const tagsArray = formTagsString
      ? formTagsString
          .split(",")
          .map((t) => t.trim())
          .filter((t) => t.length > 0)
      : [];

    const now = new Date();
    const timeString = now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit"
    });

    if (view === "new-adjustment") {
      // Auto generate ID
      const newId = `ADJ2500${adjustments.length + 513}`;
      const newAdj: Adjustment = {
        id: newId,
        studentName: studentInfo.studentName,
        rollNo: studentInfo.rollNo,
        department: studentInfo.department,
        date: formDate || new Date().toISOString().split("T")[0],
        time: timeString,
        type: formType,
        reasonCategory: formReasonCategory,
        reasonDetails: formDescription || `${formReasonCategory} adjusted.`,
        amount: parseFloat(formAmount),
        affects: formAffects,
        affectsNo: formAffects === "Invoice" ? formInvoiceNo : formAffects === "None" ? "-" : "RCP-GEN",
        status: statusToSet,
        referenceNo: formRefNo,
        tags: tagsArray,
        notes: formNotes,
        supportingDocuments: supportingDocs
      };

      supabase.from("adjustments").insert([{
        id: newAdj.id,
        student_name: newAdj.studentName,
        roll_no: newAdj.rollNo,
        department: newAdj.department,
        date: newAdj.date,
        time: newAdj.time,
        type: newAdj.type,
        reason_category: newAdj.reasonCategory,
        reason_details: newAdj.reasonDetails,
        amount: newAdj.amount,
        affects: newAdj.affects,
        affects_no: newAdj.affectsNo,
        status: newAdj.status,
        reference_no: newAdj.referenceNo,
        tags: newAdj.tags ? newAdj.tags.join(",") : null,
        notes: newAdj.notes,
        supporting_documents: newAdj.supportingDocuments ? newAdj.supportingDocuments.join(",") : null
      }]).then(({ error }) => {
        if (error) {
          console.warn("Failed to insert into Supabase adjustments:", error.message);
        }
      });

      setAdjustments((prev) => [newAdj, ...prev]);
      alert(`Adjustment ${newId} created successfully!`);
    } else if (view === "edit-adjustment" && selectedAdjustment) {
      const updatedAdj = {
        date: formDate,
        type: formType,
        amount: parseFloat(formAmount),
        affects: formAffects,
        affects_no: formAffects === "Invoice" ? formInvoiceNo : selectedAdjustment.affectsNo,
        reason_category: formReasonCategory,
        reason_details: formDescription,
        reference_no: formRefNo,
        tags: tagsArray.join(","),
        notes: formNotes,
        status: statusToSet,
        supporting_documents: supportingDocs.join(",")
      };

      supabase.from("adjustments").update(updatedAdj).eq("id", selectedAdjustment.id).then(({ error }) => {
        if (error) {
          console.warn("Failed to update in Supabase adjustments:", error.message);
        }
      });

      setAdjustments((prev) =>
        prev.map((a) =>
          a.id === selectedAdjustment.id
            ? {
                ...a,
                date: formDate,
                type: formType,
                amount: parseFloat(formAmount),
                affects: formAffects,
                affectsNo: formAffects === "Invoice" ? formInvoiceNo : a.affectsNo,
                reasonCategory: formReasonCategory,
                reasonDetails: formDescription,
                referenceNo: formRefNo,
                tags: tagsArray,
                notes: formNotes,
                status: statusToSet,
                supportingDocuments: supportingDocs
              }
            : a
        )
      );
      alert(`Adjustment ${selectedAdjustment.id} updated successfully!`);
    }

    setView("dashboard");
  };

  // --- Export to CSV ---
  const handleExportCSV = () => {
    if (filteredAdjustments.length === 0) {
      alert("No data available to export.");
      return;
    }

    const headers = [
      "Adjustment No",
      "Student Name",
      "Roll No",
      "Date",
      "Type",
      "Reason",
      "Amount (INR)",
      "Affects",
      "Status"
    ];

    const rows = filteredAdjustments.map((a) => [
      a.id,
      a.studentName,
      a.rollNo,
      a.date,
      a.type,
      a.reasonCategory,
      a.amount,
      a.affectsNo,
      a.status
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.map((cell) => `"${cell}"`).join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Manual_Adjustments_Export_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- File Upload Handler ---
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newDocs: string[] = [];
      for (let i = 0; i < files.length; i++) {
        newDocs.push(files[i].name);
      }
      setSupportingDocs((prev) => [...prev, ...newDocs]);
    }
  };

  const removeDoc = (index: number) => {
    setSupportingDocs((prev) => prev.filter((_, i) => i !== index));
  };

  // --- Donut Chart Custom SVG rendering ---
  // Color palette for segments matching the legends in the image
  const categoryColors: Record<string, string> = {
    "Fee concession / Scholarship": "#581c87", // purple
    "Late Fee": "#2563eb", // blue
    "Refund": "#10b981", // green
    "Extra Payment": "#f97316", // orange
    "Others": "#ef4444" // red
  };

  const renderDonutChart = () => {
    const breakdown = donutBreakdown.breakdown;
    let accumulatedPercent = 0;

    return (
      <svg viewBox="0 0 100 100" className="w-40 h-40">
        <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f1f5f9" strokeWidth="12" />
        {breakdown.map((item, idx) => {
          const percentage = parseFloat(item.percentage) || 0;
          if (percentage <= 0) return null;

          const strokeDash = `${percentage} ${100 - percentage}`;
          const strokeOffset = 100 - accumulatedPercent + 25; // 25 to start at 12 o'clock
          accumulatedPercent += percentage;

          return (
            <circle
              key={idx}
              cx="50"
              cy="50"
              r="40"
              fill="transparent"
              stroke={categoryColors[item.name] || "#cbd5e1"}
              strokeWidth="12"
              strokeDasharray={strokeDash}
              strokeDashoffset={strokeOffset}
              className="transition-all duration-500 hover:stroke-[14]"
            />
          );
        })}
        {/* Center label */}
        <text x="50" y="47" textAnchor="middle" className="text-[7.5px] font-bold fill-slate-800 font-sans">
          {formatCurrency(donutBreakdown.total)}
        </text>
        <text x="50" y="55" textAnchor="middle" className="text-[5.5px] font-semibold fill-slate-400 font-sans tracking-wide uppercase">
          Total
        </text>
      </svg>
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* ---------------------------------------------------- */}
      {/* 1. DASHBOARD VIEW                                    */}
      {/* ---------------------------------------------------- */}
      {view === "dashboard" && (
        <>
          {/* Breadcrumb & Title Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-semibold">
                <Link href="/accountant/dashboard" className="hover:text-slate-600">Dashboard</Link>
                <span>&gt;</span>
                <span className="text-slate-400">Finance</span>
                <span>&gt;</span>
                <span className="text-slate-600">Adjustments</span>
              </div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight font-sora mt-2">Adjustments</h1>
              <p className="text-[12px] text-slate-400 font-semibold mt-1">
                View, manage and track all manual adjustments.
              </p>
            </div>

            
          </div>

          {/* 5 KPI Summary Cards */}
          {(() => {
            const isTotalActive = selectedType === "All" && selectedStatus === "All";
            const isPositiveActive = selectedType === "Credit";
            const isNegativeActive = selectedType === "Debit";
            const isPendingActive = selectedStatus === "Pending";

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {/* KPI 1: Total Adjustments */}
                <div
                  onClick={() => {
                    setSelectedType("All");
                    setSelectedStatus("All");
                    setCurrentPage(1);
                  }}
                  className={"bg-white border p-4.5 rounded-2xl flex items-start justify-between transition-all duration-200 cursor-pointer group border-slate-200/80 hover:border-violet-500 hover:shadow-md hover:shadow-violet-100/50"}
                >
                    <div className="w-9 h-9 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-600 group-hover:bg-violet-100 transition-colors">
                    <FileSpreadsheet className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                      Total Adjustments
                    </span>
                    <h3 className="text-[14px] font-medium text-slate-800 mt-1.5 font-sans">
                      {formatCurrency(stats.totalVolume)}
                    </h3>
                    <div className="flex items-center gap-1 mt-2 text-emerald-600 text-[10.5px] font-bold">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                      <span>12.8% vs last month</span>
                    </div>
                  </div>
                  
                </div>

                {/* KPI 2: This Month */}
                <div
                  className="bg-white border border-slate-200/80 hover:border-violet-500 hover:shadow-md hover:shadow-violet-100/50 p-4.5 rounded-2xl flex items-start justify-between transition-all duration-200 cursor-pointer group"
                >
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-100 transition-colors">
                    <Calendar className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                      This Month
                    </span>
                    <h3 className="text-[14px] font-medium text-slate-800 mt-1.5 font-sans">
                      {formatCurrency(donutBreakdown.total)}
                    </h3>
                    <div className="flex items-center gap-1 mt-2 text-emerald-600 text-[10.5px] font-bold">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                      <span>15.4% vs last month</span>
                    </div>
                  </div>
                  
                </div>

                {/* KPI 3: Positive Adjustments */}
                <div
                  onClick={() => {
                    setSelectedType("Credit");
                    setSelectedStatus("All");
                    setCurrentPage(1);
                  }}
                  className={"bg-white border p-4.5 rounded-2xl flex items-start justify-between transition-all duration-200 cursor-pointer group border-slate-200/80 hover:border-violet-500 hover:shadow-md hover:shadow-violet-100/50 "}
                >
                    <div className="w-9 h-9 rounded-xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-600 group-hover:bg-cyan-100 transition-colors">
                    <ArrowUpRight className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                      Positive Adjustments
                    </span>
                    <h3 className="text-[14px] font-medium text-slate-800 mt-1.5 font-sans">
                      {formatCurrency(stats.positiveVolume)}
                    </h3>
                    <span className="text-[10.5px] text-slate-400 font-bold block mt-2">
                      {((stats.positiveVolume / (stats.totalVolume || 1)) * 100).toFixed(1)}% of total
                    </span>
                  </div>
                  
                </div>

                {/* KPI 4: Negative Adjustments */}
                <div
                  onClick={() => {
                    setSelectedType("Debit");
                    setSelectedStatus("All");
                    setCurrentPage(1);
                  }}
                  className={"bg-white border p-4.5 rounded-2xl flex items-start justify-between transition-all duration-200 cursor-pointer group border-slate-200/80 hover:border-violet-500 hover:shadow-md hover:shadow-violet-100/50 "}
                >
                    <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500 group-hover:bg-rose-100 transition-colors">
                    <ArrowDownRight className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                      Negative Adjustments
                    </span>
                    <h3 className="text-[14px] font-medium text-slate-800 mt-1.5 font-sans">
                      {formatCurrency(stats.negativeVolume)}
                    </h3>
                    <span className="text-[10.5px] text-slate-400 font-bold block mt-2">
                      {((stats.negativeVolume / (stats.totalVolume || 1)) * 100).toFixed(1)}% of total
                    </span>
                  </div>
                  
                </div>

                {/* KPI 5: Pending Approval */}
                <div
                  onClick={() => {
                    setSelectedStatus("Pending");
                    setSelectedType("All");
                    setCurrentPage(1);
                  }}
                  className={"bg-white border p-4.5 rounded-2xl flex items-start justify-between transition-all duration-200 cursor-pointer group border-slate-200/80 hover:border-violet-500 hover:shadow-md hover:shadow-violet-100/50"}
                >
                    <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 group-hover:bg-amber-100 transition-colors">
                    <Clock className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                      Pending Approval
                    </span>
                    <h3 className="text-[14px] font-medium text-slate-800 mt-1.5 font-sans">
                      {formatCurrency(stats.pendingVolume)}
                    </h3>
                    <span className="text-[10.5px] text-amber-600 font-bold block mt-2">
                      {stats.pendingCount} adjustments
                    </span>
                  </div>
                  
                </div>
              </div>
            );
          })()}

          {/* Main search and filter panel */}
          <div className="bg-white border border-slate-100 p-3.5 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2.5 flex-1">
              {/* Table search query */}
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by student, adjustment no., reason..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl pl-9 pr-4 py-2 text-[12px] text-slate-700 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-violet-500 transition-all"
                />
              </div>
              {/* Header Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-[12px] font-bold px-4 py-2 rounded-xl cursor-pointer shadow-sm transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export</span>
              </button>
              <button
                onClick={handleOpenNew}
                className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-[12px] font-bold px-4 py-2 rounded-xl cursor-pointer shadow-md shadow-violet-200 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Adjustment</span>
              </button>
            </div>

              {/* Type Select */}
              {/* <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 text-[12px] text-slate-600 font-semibold focus:outline-none focus:bg-white focus:border-violet-500"
              >
                <option value="All">All Types</option>
                <option value="Credit">Credit</option>
                <option value="Debit">Debit</option>
              </select> */}

              {/* Status Select */}
              {/* <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 text-[12px] text-slate-600 font-semibold focus:outline-none focus:bg-white focus:border-violet-500"
              >
                <option value="All">All Status</option>
                <option value="Approved">Approved</option>
                <option value="Pending">Pending</option>
                <option value="Rejected">Rejected</option>
              </select> */}

              {/* Datepicker display */}
              {/* <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-1.5 text-[11.5px] text-slate-600 font-semibold">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>May 16, 2025 - May 22, 2025</span>
              </div> */}
            </div>

            <div>
              {/* <button
                onClick={() => setShowFiltersModal(true)}
                className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 rounded-xl px-4 py-2 text-[12px] text-slate-600 font-bold transition-colors cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Filters</span>
              </button> */}
            </div>
          </div>

          {/* Grid Layout: Left Table (72% Width) | Right Panel (28% Width) */}
          <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
            {/* Adjustments Table Container */}
            <div className="lg:col-span-8 bg-white border h-308 border-slate-100 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between">
              <div className="w-full h-full overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/50">
                      <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">ADJUSTMENT NO.</th>
                      <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">STUDENT NAME</th>
                      <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">DATE</th>
                      <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">TYPE</th>
                      <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">REASON</th>
                      <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">AMOUNT</th>
                      <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">AFFECTS</th>
                      <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider">STATUS</th>
                      <th className="px-5 py-4.5 text-[10.5px] font-extrabold uppercase text-slate-400 tracking-wider text-center">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedAdjustments.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50/30 transition-colors group">
                        {/* ID */}
                        <td className="px-5 py-4">
                          <span className="text-[12px] font-bold text-violet-600 block">{a.id}</span>
                          <button
                            onClick={() => {
                              setSelectedAdjustment(a);
                            }}
                            className="text-[10px] text-slate-400 font-extrabold uppercase hover:text-violet-600 mt-1 cursor-pointer block leading-none"
                          >
                            VIEW
                          </button>
                        </td>

                        {/* Student Name */}
                        <td className="px-5 py-4">
                          <span className="text-[12px] font-bold text-slate-800 block">{a.studentName}</span>
                          <span className="text-[10px] text-slate-400 font-bold block mt-1">{a.rollNo}</span>
                        </td>

                        {/* Date */}
                        <td className="px-5 py-4">
                          <span className="text-[12px] font-semibold text-slate-700 block">{formatDateString(a.date)}</span>
                          <span className="text-[10px] text-slate-400 font-bold block mt-1">{a.time}</span>
                        </td>

                        {/* Type */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide ${
                              a.type === "Credit"
                                ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                : "bg-rose-50 text-rose-600 border border-rose-100"
                            }`}
                          >
                            {a.type.toUpperCase()}
                          </span>
                        </td>

                        {/* Reason */}
                        <td className="px-5 py-4 max-w-[100px]">
                          <span className="text-[10px] font-semibold text-slate-700 block truncate">{a.reasonCategory}</span>
                          {/* <span className="text-[10.5px] text-slate-400 font-bold block truncate mt-1">{a.reasonDetails}</span> */}
                        </td>

                        {/* Amount */}
                        <td className="px-5 py-4">
                          <span
                            className={`text-[12px] font-extrabold ${
                              a.type === "Credit" ? "text-emerald-600" : "text-rose-500"
                            }`}
                          >
                            {formatCurrency(a.amount)}
                          </span>
                        </td>

                        {/* Affects */}
                        <td className="px-5 py-4">
                          <span className="text-[12px] font-semibold text-slate-700 block">{a.affects}</span>
                          <span className="text-[10px] text-slate-400 font-bold block mt-1">{a.affectsNo}</span>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold ${
                              a.status === "Approved"
                                ? "bg-emerald-50 text-emerald-600"
                                : a.status === "Pending"
                                ? "bg-amber-50 text-amber-600"
                                : "bg-rose-50 text-rose-500"
                            }`}
                          >
                            {a.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* Context Action Menu Dropdown */}
                            <div className="relative group/menu">
                              <button
                                className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </button>
                              <div className="absolute right-0 bottom-full mb-1 bg-white border border-slate-100 rounded-xl shadow-xl w-36 py-1.5 hidden group-hover/menu:block hover:block z-40">
                                {a.status === "Pending" && (
                                  <>
                                    <button
                                      onClick={() => handleStatusChangeDirect(a.id, "Approved")}
                                      className="w-full text-left px-3 py-1.5 text-[11px] text-emerald-600 font-bold hover:bg-emerald-50 transition-colors"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      onClick={() => handleStatusChangeDirect(a.id, "Rejected")}
                                      className="w-full text-left px-3 py-1.5 text-[11px] text-rose-500 font-bold hover:bg-rose-50 transition-colors"
                                    >
                                      Reject
                                    </button>
                                  </>
                                )}
                                 {/* View Detail button */}
                            <button
                              onClick={() => {
                                setSelectedAdjustment(a);
                              }}
                                  className="w-full text-left px-3 py-1.5 text-[11px] text-slate-600 hover:bg-rose-50 transition-colors flex items-center gap-1.5"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                              <span>View Details</span>
                            </button>

                            {/* Edit button */}
                            <button
                              onClick={() => handleOpenEdit(a)}
                                  className="w-full text-left px-3 py-1.5 text-[11px] text-slate-600 hover:bg-rose-50 transition-colors flex items-center gap-1.5"
                              title="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                              <span>Edit</span>
                            </button>

                                <button
                                  onClick={() => handleDelete(a.id)}
                                  className="w-full text-left px-3 py-1.5 text-[11px] text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-1.5"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete</span>
                                </button>

                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Section */}
              <div className="p-4 border-t border-slate-100 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-[11.5px] text-slate-500 font-semibold">
                  Showing {(currentPage - 1) * pageSize + 1} to{" "}
                  {Math.min(currentPage * pageSize, filteredAdjustments.length)} of{" "}
                  {filteredAdjustments.length} adjustments
                </span>

                <div className="flex items-center gap-4">
                  {/* Page selectors */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                      disabled={currentPage === 1}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    {Array.from({ length: totalPages }).map((_, i) => {
                      const pageNum = i + 1;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`w-7.5 h-7.5 text-[11.5px] font-bold rounded-lg border transition-all ${
                            currentPage === pageNum
                              ? "bg-violet-600 text-white border-violet-600 shadow-sm shadow-violet-100"
                              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Page size dropdown */}
                  <div className="flex items-center gap-1">
                    <select
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(parseInt(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="bg-white border border-slate-200 rounded-lg py-1 px-2 text-[11.5px] text-slate-600 font-semibold focus:outline-none focus:border-violet-500"
                    >
                    <option value={5}>5 / page</option>
                      <option value={10}>10 / page</option>
                      <option value={20}>20 / page</option>
                      <option value={50}>50 / page</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side Widgets (28% Width) */}
            <div className="lg:col-span-2 space-y-6">
              {/* Widget 1: Adjustment Summary */}
              <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-extrabold text-slate-800 tracking-tight font-sora">
                    Adjustment Summary
                  </h3>
                  {/* <button
                    onClick={() => alert("Detailed report screen coming soon.")}
                    className="text-[10px] text-violet-600 font-extrabold uppercase hover:underline cursor-pointer"
                  >
                    View Report
                  </button> */}
                </div>
                <div className="space-y-3.5 pt-1">
                  {[
                    { label: "Total Adjustments", val: stats.totalVolume, dot: "bg-violet-600" },
                    { label: "Positive Amount", val: stats.positiveVolume, dot: "bg-emerald-500" },
                    { label: "Negative Amount", val: stats.negativeVolume, dot: "bg-rose-500" },
                    { label: "Pending Amount", val: stats.pendingVolume, dot: "bg-amber-400" },
                    { label: "Approved Amount", val: stats.approvedVolume, dot: "bg-emerald-600" },
                    { label: "Rejected Amount", val: stats.rejectedVolume, dot: "bg-rose-600" }
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-[11.5px]">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${item.dot}`}></span>
                        <span className="text-slate-600 font-semibold">{item.label}</span>
                      </div>
                      <span className="text-slate-800 font-extrabold">{formatCurrency(item.val)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Widget 2: Adjustments by Type (Donut Chart) */}
              <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-extrabold text-slate-800 tracking-tight font-sora">
                    Adjustments by Type
                  </h3>
                  {/* <select
                    className="bg-slate-50 border border-slate-200/80 rounded-lg py-0.5 px-2 text-[10px] text-slate-500 font-semibold focus:outline-none"
                    defaultValue="This Month"
                  >
                    <option>This Month</option>
                    <option>Previous Month</option>
                  </select> */}
                </div>

                <div className="flex flex-col items-center justify-center py-2 relative">
                  {renderDonutChart()}
                </div>

                {/* Donut Legends with percentages */}
                <div className="space-y-2.5">
                  {donutBreakdown.breakdown.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-[11.5px]">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full`} style={{ backgroundColor: categoryColors[item.name] }}></span>
                        <span className="text-slate-500 font-bold leading-none">{item.name}</span>
                      </div>
                      <span className="text-slate-800 font-extrabold">{item.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Widget 3: Recent Adjustments */}
              <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-extrabold text-slate-800 tracking-tight font-sora">
                    Recent Adjustments
                  </h3>
                  {/* <button
                    onClick={() => setSearchQuery("")}
                    className="text-[10px] text-violet-600 font-extrabold uppercase hover:underline cursor-pointer"
                  >
                    View All
                  </button> */}
                </div>

                <div className="space-y-3.5">
                  {adjustments.slice(0, 5).map((adj, idx) => (
                    <div key={adj.id} className="flex items-start justify-between gap-2.5">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="w-6 h-6 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center flex-shrink-0 text-[11px] font-black text-slate-600">
                          {idx + 1}
                        </div>
                        <div className="min-w-0">
                          <span className="text-[11.5px] font-extrabold text-slate-800 block truncate leading-none">
                            {adj.studentName}
                          </span>
                          <span className="text-[9.5px] text-slate-400 font-semibold block mt-1">
                            {adj.id} • {formatDateString(adj.date)}
                          </span>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <span className={`text-[11px] font-extrabold block ${adj.type === "Credit" ? "text-emerald-600" : "text-rose-500"}`}>
                          {adj.type === "Credit" ? "+" : "-"}{formatCurrency(adj.amount)}
                        </span>
                        <span
                          className={`inline-block text-[8px] font-extrabold px-1.5 py-[0.5px] rounded mt-1.5 ${
                            adj.status === "Approved"
                              ? "bg-emerald-50 text-emerald-600"
                              : adj.status === "Pending"
                              ? "bg-amber-50 text-amber-600"
                              : "bg-rose-50 text-rose-500"
                          }`}
                        >
                          {adj.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Widget 4: Quick Actions */}
              <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-4">
                <h3 className="text-[13px] font-extrabold text-slate-800 tracking-tight font-sora">
                  Quick Actions
                </h3>
                <div className="grid grid-cols-4 gap-2.5">
                  <button
                    onClick={handleOpenNew}
                    className="flex flex-col items-center justify-center p-2 rounded-xl bg-violet-50 hover:bg-violet-100/80 border border-violet-100/50 cursor-pointer text-violet-600 transition-colors"
                  >
                    <PlusCircle className="w-5 h-5" />
                    <span className="text-[8px] font-bold mt-1.5 text-center leading-tight">New Adj.</span>
                  </button>
                  <button
                    onClick={handleExportCSV}
                    className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/50 cursor-pointer text-slate-600 transition-colors"
                  >
                    <FileSpreadsheet className="w-5 h-5" />
                    <span className="text-[8px] font-bold mt-1.5 text-center leading-tight">Report</span>
                  </button>
                  <button
                    onClick={() => alert("Adjustment Types Management coming soon.")}
                    className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/50 cursor-pointer text-slate-600 transition-colors"
                  >
                    <Sliders className="w-5 h-5" />
                    <span className="text-[8px] font-bold mt-1.5 text-center leading-tight">Types</span>
                  </button>
                  <button
                    onClick={() => alert("Redirecting to Settings...")}
                    className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/50 cursor-pointer text-slate-600 transition-colors"
                  >
                    <Settings className="w-5 h-5" />
                    <span className="text-[8px] font-bold mt-1.5 text-center leading-tight">Settings</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ---------------------------------------------------- */}
      {/* 2. CREATE / EDIT VIEW (Matches the New Adjustment Form) */}
      {/* ---------------------------------------------------- */}
      {(view === "new-adjustment" || view === "edit-adjustment") && (
        <div className="space-y-6">
          {/* Breadcrumbs & Form Title */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-semibold">
                <Link href="/accountant/dashboard" className="hover:text-slate-600">Dashboard</Link>
                <span>&gt;</span>
                <span className="text-slate-400">Finance</span>
                <span>&gt;</span>
                <button onClick={() => setView("dashboard")} className="hover:text-slate-600 text-slate-400 cursor-pointer">
                  Adjustments
                </button>
                <span>&gt;</span>
                <span className="text-slate-600">
                  {view === "new-adjustment" ? "New Adjustment" : "Edit Adjustment"}
                </span>
              </div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight font-sora mt-2">
                {view === "new-adjustment" ? "New Adjustment" : "Edit Adjustment"}
              </h1>
              <p className="text-[12px] text-slate-400 font-semibold mt-1">
                {view === "new-adjustment" ? "Create a new manual adjustment." : "Update details for this manual adjustment."}
              </p>
            </div>

            <div>
              <button
                onClick={() => setView("dashboard")}
                className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-[12px] font-bold px-4 py-2 rounded-xl cursor-pointer transition-colors shadow-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Adjustments</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
            {/* Form Column (72% Width) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Section 1: Adjustment Information */}
              <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-5">
                <h3 className="text-[13.5px] font-extrabold text-violet-700 font-sora">
                  1. Adjustment Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Adjustment Date */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Adjustment Date <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="date"
                        value={formDate}
                        onChange={(e) => setFormDate(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500 transition-all font-semibold"
                      />
                    </div>
                  </div>

                  {/* Adjustment Type */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Adjustment Type <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formType}
                      onChange={(e) => setFormType(e.target.value as "Credit" | "Debit")}
                      className={`w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] focus:outline-none focus:bg-white focus:border-violet-500 transition-all font-bold ${
                        formType === "Credit" ? "text-emerald-600" : "text-rose-500"
                      }`}
                    >
                      <option value="Credit">Credit</option>
                      <option value="Debit">Debit</option>
                    </select>
                  </div>

                  {/* Adjustment Amount */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Adjustment Amount (₹) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[12px] font-extrabold text-slate-500">₹</span>
                      <input
                        type="number"
                        placeholder="5,600.00"
                        value={formAmount}
                        onChange={(e) => setFormAmount(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-4 py-2 text-[12px] text-slate-700 font-extrabold focus:outline-none focus:bg-white focus:border-violet-500 transition-all"
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 font-semibold block mt-1.5">
                      Use negative amount for debit adjustment
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Affects Select */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Affects <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formAffects}
                      onChange={(e) => setFormAffects(e.target.value as "Invoice" | "Receipt" | "Payment" | "None")}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500 transition-all font-semibold"
                    >
                      <option value="Invoice">Invoice</option>
                      <option value="Receipt">Receipt</option>
                      <option value="Payment">Payment</option>
                      <option value="None">None</option>
                    </select>
                  </div>

                  {/* Invoice selector (conditional) */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Invoice <span className="text-rose-500">*</span>
                    </label>
                    {formAffects === "Invoice" ? (
                      <>
                        <select
                          value={formInvoiceNo}
                          onChange={(e) => setFormInvoiceNo(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500 transition-all font-bold"
                        >
                          {MOCK_INVOICES.map((i) => (
                            <option key={i.invoiceNo} value={i.invoiceNo}>
                              {i.invoiceNo} - {i.studentName}
                            </option>
                          ))}
                        </select>
                        {activeInvoiceDetails && (
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-[10px] text-slate-500 font-bold">
                              Balance Due: {formatCurrency(activeInvoiceDetails.amount - activeInvoiceDetails.payments - activeInvoiceDetails.previousAdjustments)}
                            </span>
                            <button
                              onClick={() => alert(`Showing Invoice Details for ${formInvoiceNo}`)}
                              className="text-[10px] text-violet-600 font-extrabold hover:underline"
                            >
                              View Invoice
                            </button>
                          </div>
                        )}
                      </>
                    ) : (
                      <input
                        type="text"
                        disabled
                        value="N/A"
                        className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] text-slate-400 font-semibold cursor-not-allowed"
                      />
                    )}
                  </div>

                  {/* Student read-only card */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Student
                    </label>
                    {activeInvoiceDetails ? (
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-700 border border-violet-200 flex items-center justify-center font-bold text-[11px] flex-shrink-0">
                          {activeInvoiceDetails.studentName.split(" ").map((n) => n[0]).join("")}
                        </div>
                        <div className="min-w-0 leading-tight">
                          <p className="text-[11.5px] font-extrabold text-slate-800 truncate">{activeInvoiceDetails.studentName}</p>
                          <p className="text-[9px] text-slate-400 font-bold truncate mt-0.5">{activeInvoiceDetails.rollNo} | {activeInvoiceDetails.department}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 text-[11.5px] text-slate-400 font-semibold flex items-center justify-center h-12">
                        No student selected
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Adjustment Reason category */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Adjustment Reason <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formReasonCategory}
                      onChange={(e) => setFormReasonCategory(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500 transition-all font-semibold"
                    >
                      <option value="Fee concession / Scholarship">Fee concession / Scholarship</option>
                      <option value="Late Fee">Late Fee</option>
                      <option value="Refund">Refund</option>
                      <option value="Extra Payment">Extra Payment</option>
                      <option value="Others">Others</option>
                    </select>
                  </div>

                  {/* Description textarea */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Description <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      placeholder="Scholarship 20% granted as per academic performance."
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      maxLength={500}
                      rows={2}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500 transition-all"
                    ></textarea>
                    <div className="text-right text-[10px] text-slate-400 font-semibold mt-1">
                      {formDescription.length} / 500
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Impact & Allocation */}
              {formAffects === "Invoice" && allocationCalc && (
                <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-4">
                  <h3 className="text-[13.5px] font-extrabold text-violet-700 font-sora">
                    2. Impact & Allocation
                  </h3>

                  <div className="p-3.5 bg-violet-50/50 border border-violet-100/50 rounded-xl text-violet-700 text-[11.5px] font-semibold flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 flex-shrink-0" />
                    <span>This adjustment will be automatically allocated to the selected invoice.</span>
                  </div>

                  {/* Impact Calculation Boxes */}
                  <div className="grid grid-cols-7 items-center text-center py-2">
                    {/* Invoice Amount */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100/80">
                      <span className="text-[9.5px] text-slate-400 font-extrabold uppercase block tracking-wider leading-none">Invoice Amount</span>
                      <span className="text-[12.5px] font-black text-slate-700 block mt-2">{formatCurrency(allocationCalc.invoiceAmount)}</span>
                    </div>

                    {/* Operator - */}
                    <div className="text-slate-400 font-bold text-lg">-</div>

                    {/* Total Payments */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100/80">
                      <span className="text-[9.5px] text-slate-400 font-extrabold uppercase block tracking-wider leading-none">Total Payments</span>
                      <span className="text-[12.5px] font-black text-slate-700 block mt-2">{formatCurrency(allocationCalc.payments)}</span>
                    </div>

                    {/* Operator - */}
                    <div className="text-slate-400 font-bold text-lg">-</div>

                    {/* Previous Adjustments */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100/80">
                      <span className="text-[9.5px] text-slate-400 font-extrabold uppercase block tracking-wider leading-none">Prev. Adjustments</span>
                      <span className="text-[12.5px] font-black text-slate-700 block mt-2">{formatCurrency(allocationCalc.previousAdjustments)}</span>
                    </div>

                    {/* Operator = */}
                    <div className="text-slate-400 font-bold text-lg">=</div>

                    {/* New Balance Due */}
                    <div className="p-3.5 rounded-xl bg-violet-600 text-white shadow-md shadow-violet-100">
                      <span className="text-[9.5px] text-violet-200 font-extrabold uppercase block tracking-wider leading-none">New Balance Due</span>
                      <span className="text-[13px] font-black block mt-2">{formatCurrency(allocationCalc.newBalanceDue)}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Section 3: Additional Details (Optional) */}
              <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-4">
                <h3 className="text-[13.5px] font-extrabold text-violet-700 font-sora">
                  3. Additional Details (Optional)
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Reference No */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Reference No.
                    </label>
                    <input
                      type="text"
                      placeholder="Enter reference no."
                      value={formRefNo}
                      onChange={(e) => setFormRefNo(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500 transition-all font-semibold"
                    />
                    <span className="text-[10px] text-slate-400 font-semibold block mt-1">External reference if any</span>
                  </div>

                  {/* Tags */}
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                      Tags
                    </label>
                    <input
                      type="text"
                      placeholder="Add tags (comma separated)"
                      value={formTagsString}
                      onChange={(e) => setFormTagsString(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500 transition-all font-semibold"
                    />
                    <span className="text-[10px] text-slate-400 font-semibold block mt-1">E.g. Scholarship, Concession, Promotion</span>
                  </div>
                </div>

                {/* Additional Notes */}
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                    Notes
                  </label>
                  <textarea
                    placeholder="Add any additional notes..."
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    maxLength={300}
                    rows={2}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-[12px] text-slate-700 focus:outline-none focus:bg-white focus:border-violet-500 transition-all"
                  ></textarea>
                  <div className="text-right text-[10px] text-slate-400 font-semibold mt-1">
                    {formNotes.length} / 300
                  </div>
                </div>
              </div>

              {/* Section 4: Attach Supporting Documents (Optional) */}
              <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-4">
                <h3 className="text-[13.5px] font-extrabold text-violet-700 font-sora">
                  4. Attach Supporting Documents (Optional)
                </h3>

                <input
                  type="file"
                  multiple
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <div className="border-2 border-dashed border-slate-200/80 rounded-2xl p-6 hover:border-violet-500 hover:bg-violet-50/10 transition-all cursor-pointer flex flex-col md:flex-row items-center justify-between gap-4"
                     onClick={() => fileInputRef.current?.click()}>
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-full bg-violet-50 flex items-center justify-center text-violet-600">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <p className="text-[12px] font-bold text-slate-700">Drag & drop files here or click to <span className="text-violet-600 underline">browse</span></p>
                      <p className="text-[10px] text-slate-400 font-semibold mt-1">Supports: JPG, PNG, PDF (Max. 10MB each)</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="px-4 py-2 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-[12px] font-bold rounded-xl flex items-center gap-2 pointer-events-none"
                  >
                    <span>Browse Files</span>
                  </button>
                </div>

                {/* List of uploaded files */}
                {supportingDocs.length > 0 && (
                  <div className="space-y-2 mt-4">
                    {supportingDocs.map((doc, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="w-4 h-4 text-violet-600 flex-shrink-0" />
                          <span className="text-[12px] font-bold text-slate-700 truncate">{doc}</span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeDoc(idx);
                          }}
                          className="text-[11.5px] text-rose-500 font-bold hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar Summary & Notes (28% Width) */}
            <div className="lg:col-span-3 space-y-6">
              {/* Card 1: Live Adjustment Summary */}
              <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-4">
                <h3 className="text-[13px] font-extrabold text-slate-800 tracking-tight font-sora">
                  Adjustment Summary
                </h3>

                <div className="space-y-3 pt-1 border-b border-slate-100 pb-3">
                  {/* ID */}
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-slate-500 font-semibold">Adjustment No.</span>
                    <span className="text-slate-800 font-bold">
                      {view === "new-adjustment" ? "(Auto Generate)" : selectedAdjustment?.id}
                    </span>
                  </div>

                  {/* Date */}
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-slate-500 font-semibold">Date</span>
                    <span className="text-slate-800 font-bold">
                      {formDate ? formatDateString(formDate) : "Not Selected"}
                    </span>
                  </div>

                  {/* Type */}
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-slate-500 font-semibold">Type</span>
                    <span
                      className={`inline-flex px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        formType === "Credit" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"
                      }`}
                    >
                      {formType}
                    </span>
                  </div>

                  {/* Affects */}
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-slate-500 font-semibold">Affects</span>
                    <span className="text-slate-800 font-bold">{formAffects}</span>
                  </div>

                  {/* Invoice/Reference No */}
                  {formAffects === "Invoice" && (
                    <div className="flex items-center justify-between text-[11.5px]">
                      <span className="text-slate-500 font-semibold">Invoice No.</span>
                      <span className="text-slate-800 font-extrabold">{formInvoiceNo}</span>
                    </div>
                  )}

                  {/* Student */}
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-slate-500 font-semibold">Student</span>
                    <span className="text-slate-800 font-bold truncate max-w-[120px]">
                      {activeInvoiceDetails ? activeInvoiceDetails.studentName : "-"}
                    </span>
                  </div>

                  {/* Amount */}
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-slate-500 font-semibold">Amount</span>
                    <span className="text-slate-800 font-extrabold">
                      {formAmount ? formatCurrency(parseFloat(formAmount)) : "₹ 0.00"}
                    </span>
                  </div>

                  {/* Reason */}
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-slate-500 font-semibold">Reason</span>
                    <span className="text-slate-800 font-bold truncate max-w-[140px]">{formReasonCategory}</span>
                  </div>

                  {/* Description */}
                  <div className="flex flex-col text-[11.5px] gap-1">
                    <span className="text-slate-500 font-semibold">Description</span>
                    <span className="text-slate-600 text-[10.5px] font-semibold italic bg-slate-50 p-2 rounded-lg leading-relaxed">
                      {formDescription || "No description provided."}
                    </span>
                  </div>
                </div>

                {/* Financial Allocations */}
                {formAffects === "Invoice" && allocationCalc && (
                  <div className="space-y-2.5 text-[11.5px]">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-semibold">Affects Invoice Amount</span>
                      <span className="text-slate-800 font-bold">{formatCurrency(allocationCalc.invoiceAmount)}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-500">
                      <span>Previous Payments</span>
                      <span>(-) {formatCurrency(allocationCalc.payments)}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-500">
                      <span>Previous Adjustments</span>
                      <span>(-) {formatCurrency(allocationCalc.previousAdjustments)}</span>
                    </div>
                    <div className="h-px bg-slate-100 my-2"></div>
                    <div className="flex items-center justify-between text-emerald-600 font-bold">
                      <span>New Adjustment Amount</span>
                      <span>
                        {formType === "Credit" ? "(-)" : "(+)"} {formatCurrency(allocationCalc.newAdjustmentAmount)}
                      </span>
                    </div>
                    <div className="h-px bg-slate-100 my-2"></div>
                    <div className="flex items-center justify-between text-violet-700 font-extrabold text-[12.5px]">
                      <span>New Balance Due</span>
                      <span>{formatCurrency(allocationCalc.newBalanceDue)}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Card 2: Important Notes */}
              <div className="bg-violet-50/40 border border-violet-100/50 p-5 rounded-2xl shadow-sm space-y-3.5">
                <h4 className="text-[12px] font-extrabold text-violet-800 flex items-center gap-1.5 uppercase tracking-wider font-sora">
                  <AlertCircle className="w-4 h-4 text-violet-600" />
                  <span>Important Notes</span>
                </h4>
                <ul className="space-y-2.5 text-[11.5px] text-slate-500 font-semibold leading-relaxed list-disc pl-4">
                  <li>Please verify all details before submitting the adjustment.</li>
                  <li>Adjustments will impact the invoice balance immediately.</li>
                  <li>You can edit or reverse the adjustment after approval.</li>
                </ul>
              </div>

              {/* Card 3: Actions Box */}
              <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-3">
                <h4 className="text-[12px] font-extrabold text-slate-800 uppercase tracking-wider font-sora">
                  Actions
                </h4>

                <div className="flex flex-col gap-2 pt-1">
                  <button
                    onClick={() => handleSave("Approved")}
                    className="w-full py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl text-[12px] flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-violet-100 transition-all"
                  >
                    <span>Submit for Approval</span>
                  </button>
                  <button
                    onClick={() => handleSave("Pending")}
                    className="w-full py-2.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold rounded-xl text-[12px] flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
                  >
                    <span>Save as Draft</span>
                  </button>
                  <button
                    onClick={() => setView("dashboard")}
                    className="w-full py-2.5 bg-white text-slate-500 hover:bg-slate-50 font-bold rounded-xl text-[12px] flex items-center justify-center gap-2 cursor-pointer transition-colors border border-transparent"
                  >
                    Cancel
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 font-semibold text-center mt-2 leading-none">
                  You can save as draft and submit for approval later.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 3. MODAL: DETAILED ADJUSTMENT AUDIT VIEW              */}
      {/* ---------------------------------------------------- */}
      {selectedAdjustment && view === "dashboard" && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-xl w-full overflow-hidden transform transition-all duration-300">
            {/* Modal Header */}
            <div className="px-6 py-4.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-800 tracking-tight font-sora">
                  Adjustment Details - {selectedAdjustment.id}
                </h3>
                <p className="text-[10.5px] text-slate-400 font-semibold mt-1">Audit log and allocation details</p>
              </div>
              <button
                onClick={() => setSelectedAdjustment(null)}
                className="p-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Student Name</span>
                  <span className="text-[12px] font-extrabold text-slate-800 block mt-1.5">{selectedAdjustment.studentName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Roll Number</span>
                  <span className="text-[12px] font-extrabold text-slate-800 block mt-1.5">{selectedAdjustment.rollNo}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Adjustment Date</span>
                  <span className="text-[12px] font-semibold text-slate-700 block mt-1.5">{formatDateString(selectedAdjustment.date)} • {selectedAdjustment.time}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Department</span>
                  <span className="text-[12px] font-semibold text-slate-700 block mt-1.5">{selectedAdjustment.department}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Type</span>
                  <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-extrabold uppercase mt-1.5 ${
                    selectedAdjustment.type === "Credit" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"
                  }`}>
                    {selectedAdjustment.type}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Amount</span>
                  <span className={`text-[12.5px] font-black block mt-1.5 ${
                    selectedAdjustment.type === "Credit" ? "text-emerald-600" : "text-rose-500"
                  }`}>
                    {formatCurrency(selectedAdjustment.amount)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Affects Target</span>
                  <span className="text-[12px] font-semibold text-slate-700 block mt-1.5">{selectedAdjustment.affects} ({selectedAdjustment.affectsNo})</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Status</span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-extrabold mt-1.5 ${
                    selectedAdjustment.status === "Approved"
                      ? "bg-emerald-50 text-emerald-600"
                      : selectedAdjustment.status === "Pending"
                      ? "bg-amber-50 text-amber-600"
                      : "bg-rose-50 text-rose-500"
                  }`}>
                    {selectedAdjustment.status}
                  </span>
                </div>
              </div>

              <div className="h-px bg-slate-100 my-4"></div>

              <div>
                <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Reason Category</span>
                <span className="text-[12.5px] font-bold text-slate-800 block mt-1.5">{selectedAdjustment.reasonCategory}</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Details</span>
                <span className="text-[12px] text-slate-600 block leading-relaxed mt-1.5 bg-slate-50 p-3 rounded-xl italic border border-slate-100">
                  {selectedAdjustment.reasonDetails}
                </span>
              </div>

              {selectedAdjustment.referenceNo && (
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Reference Code</span>
                  <span className="text-[12px] font-bold text-slate-800 block mt-1.5">{selectedAdjustment.referenceNo}</span>
                </div>
              )}

              {selectedAdjustment.tags && selectedAdjustment.tags.length > 0 && (
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Tags</span>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {selectedAdjustment.tags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedAdjustment.notes && (
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Internal Notes</span>
                  <span className="text-[11.5px] text-slate-500 block leading-relaxed mt-1.5">{selectedAdjustment.notes}</span>
                </div>
              )}

              {selectedAdjustment.supportingDocuments && selectedAdjustment.supportingDocuments.length > 0 && (
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase block leading-none">Supporting Files</span>
                  <div className="space-y-1.5 mt-2">
                    {selectedAdjustment.supportingDocuments.map((doc, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-[11.5px] text-violet-600 hover:underline cursor-pointer">
                        <FileText className="w-3.5 h-3.5" />
                        <span>{doc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => setSelectedAdjustment(null)}
                className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-800 text-[12px] font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
              {selectedAdjustment.status === "Pending" && (
                <>
                  <button
                    onClick={() => {
                      handleStatusChangeDirect(selectedAdjustment.id, "Rejected");
                      setSelectedAdjustment(null);
                    }}
                    className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 text-[12px] font-bold rounded-xl cursor-pointer"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => {
                      handleStatusChangeDirect(selectedAdjustment.id, "Approved");
                      setSelectedAdjustment(null);
                    }}
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-[12px] font-bold rounded-xl cursor-pointer shadow-md shadow-violet-100"
                  >
                    Approve
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 4. MODAL: DETAILED SEARCH FILTER POPUP                */}
      {/* ---------------------------------------------------- */}
      {showFiltersModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-md w-full overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-800 tracking-tight font-sora">
                Advanced Filter Settings
              </h3>
              <button
                onClick={() => setShowFiltersModal(false)}
                className="p-1 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-400 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4.5">
              {/* Type Selection */}
              <div>
                <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                  Adjustment Type
                </label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[12px] text-slate-700 focus:outline-none"
                >
                  <option value="All">All Types</option>
                  <option value="Credit">Credit Only</option>
                  <option value="Debit">Debit Only</option>
                </select>
              </div>

              {/* Status Selection */}
              <div>
                <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                  Approval Status
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[12px] text-slate-700 focus:outline-none"
                >
                  <option value="All">All Statuses</option>
                  <option value="Approved">Approved</option>
                  <option value="Pending">Pending</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              {/* Date Filters */}
              <div>
                <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wide mb-1.5">
                  Date Range
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block mb-1">Start Date</span>
                    <input
                      type="date"
                      value={dateRange.start}
                      onChange={(e) => setDateRange((r) => ({ ...r, start: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[12px] text-slate-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block mb-1">End Date</span>
                    <input
                      type="date"
                      value={dateRange.end}
                      onChange={(e) => setDateRange((r) => ({ ...r, end: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[12px] text-slate-700 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => {
                  setSelectedType("All");
                  setSelectedStatus("All");
                  setDateRange({ start: "2025-05-01", end: "2025-05-25" });
                }}
                className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-[12px] font-bold rounded-xl cursor-pointer"
              >
                Reset Filters
              </button>
              <button
                onClick={() => setShowFiltersModal(false)}
                className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-[12px] font-bold rounded-xl cursor-pointer"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

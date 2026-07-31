"use client";

import { jsPDF } from "jspdf";
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

import React, { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import {
  ArrowLeft,
  Download,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Book,
  FileText,
  X,
  PlusCircle,
  MinusCircle,
  ArrowUpRight,
  ArrowDownRight,
  Upload,
  RefreshCw,
  EyeOff,
  MoreHorizontal
} from "lucide-react";

// --- Types ---
interface CashTransaction {
  id: string; // Voucher No
  date: string; // YYYY-MM-DD
  particulars: string;
  receiptAmount: number | null;
  paymentAmount: number | null;
  type: "Receipt" | "Payment";
  referenceType: string;
  referenceNo: string;
  category: string;
  chartOfAccount: string;
  remarks?: string;
  attachments?: string[];
}

// --- Initial Mock Data ---
// Seeding 5 visible receipts + 5 visible payments = 10 transactions.
// Plus 10 additional receipts + 16 additional payments = 26 older transactions.
// Total 36 transactions to match "Showing 1 to 10 of 36 transactions"
// Receipts sum = 42,800 (visible) + 2,82,880 (historical) = 3,25,680.00
// Payments sum = 12,950 (visible) + 2,65,980 (historical) = 2,78,930.00
// Opening Balance = 18,450.00
// Closing Balance = 18,450 + 3,25,680 - 2,78,930 = 65,200.00
const INITIAL_TRANSACTIONS: CashTransaction[] = [
  // --- Visible Transactions (Page 1) ---
  {
    id: "CR/2505/001",
    date: "2025-05-01",
    particulars: "Cash receipt from fee collection",
    receiptAmount: 12450,
    paymentAmount: null,
    type: "Receipt",
    referenceType: "Receipt",
    referenceNo: "RCPT/FC/001",
    category: "Fee Collection",
    chartOfAccount: "1200 - Tuition Fees"
  },
  {
    id: "CP/2505/001",
    date: "2025-05-01",
    particulars: "Paid to supplier for stationery",
    receiptAmount: null,
    paymentAmount: 3250,
    type: "Payment",
    referenceType: "Bill",
    referenceNo: "BILL/ST/041",
    category: "Printing & Stationery",
    chartOfAccount: "5200 - Office Expenses"
  },
  {
    id: "CR/2505/002",
    date: "2025-05-02",
    particulars: "Cash receipt from admission fee",
    receiptAmount: 8500,
    paymentAmount: null,
    type: "Receipt",
    referenceType: "Receipt",
    referenceNo: "RCPT/ADM/015",
    category: "Admission Revenue",
    chartOfAccount: "1210 - Admission Fees"
  },
  {
    id: "CP/2505/002",
    date: "2025-05-03",
    particulars: "Paid for office maintenance",
    receiptAmount: null,
    paymentAmount: 2400,
    type: "Payment",
    referenceType: "Bill",
    referenceNo: "BILL/MNT/008",
    category: "Repairs & Maintenance",
    chartOfAccount: "5300 - Building Maintenance"
  },
  {
    id: "CR/2505/003",
    date: "2025-05-04",
    particulars: "Cash receipt from library fine",
    receiptAmount: 950,
    paymentAmount: null,
    type: "Receipt",
    referenceType: "Receipt",
    referenceNo: "RCPT/LIB/004",
    category: "Fine & Penalty",
    chartOfAccount: "1400 - Library Income"
  },
  {
    id: "CP/2505/003",
    date: "2025-05-05",
    particulars: "Paid to staff advance",
    receiptAmount: null,
    paymentAmount: 5000,
    type: "Payment",
    referenceType: "Voucher",
    referenceNo: "ADV/STAFF/07",
    category: "Salary & Wages",
    chartOfAccount: "1150 - Staff Loans & Advances"
  },
  {
    id: "CR/2505/004",
    date: "2025-05-06",
    particulars: "Cash receipt from exam fee",
    receiptAmount: 6300,
    paymentAmount: null,
    type: "Receipt",
    referenceType: "Receipt",
    referenceNo: "RCPT/EXM/010",
    category: "Exam Fees",
    chartOfAccount: "1220 - Examination Fees"
  },
  {
    id: "CP/2505/004",
    date: "2025-05-07",
    particulars: "Paid for courier charges",
    receiptAmount: null,
    paymentAmount: 850,
    type: "Payment",
    referenceType: "Bill",
    referenceNo: "BILL/CR/012",
    category: "Postage & Courier",
    chartOfAccount: "5400 - Courier Expenses"
  },
  {
    id: "CR/2505/005",
    date: "2025-05-08",
    particulars: "Cash receipt from transport fee",
    receiptAmount: 14600,
    paymentAmount: null,
    type: "Receipt",
    referenceType: "Receipt",
    referenceNo: "RCPT/TRF/006",
    category: "Transport Income",
    chartOfAccount: "1300 - Transportation Fees"
  },
  {
    id: "CP/2505/005",
    date: "2025-05-09",
    particulars: "Paid for refreshment",
    receiptAmount: null,
    paymentAmount: 1450,
    type: "Payment",
    referenceType: "Bill",
    referenceNo: "BILL/RFR/005",
    category: "Office Refreshment",
    chartOfAccount: "5250 - Pantry Expenses"
  },

  // --- Historical Receipts (10 items, summing to 282,880) ---
  { id: "CR/2505/006", date: "2025-05-10", particulars: "Cash receipt for B.Tech admission fee", receiptAmount: 45000, paymentAmount: null, type: "Receipt", referenceType: "Receipt", referenceNo: "RCPT/ADM/016", category: "Admission Revenue", chartOfAccount: "1210 - Admission Fees" },
  { id: "CR/2505/007", date: "2025-05-11", particulars: "Fee collection hostel charges", receiptAmount: 35000, paymentAmount: null, type: "Receipt", referenceType: "Receipt", referenceNo: "RCPT/HST/099", category: "Hostel Fee", chartOfAccount: "1350 - Hostel Income" },
  { id: "CR/2505/008", date: "2025-05-12", particulars: "Semester fee receipt", receiptAmount: 65000, paymentAmount: null, type: "Receipt", referenceType: "Receipt", referenceNo: "RCPT/SEM/022", category: "Fee Collection", chartOfAccount: "1200 - Tuition Fees" },
  { id: "CR/2505/009", date: "2025-05-13", particulars: "Cash receipt from sports registration", receiptAmount: 8200, paymentAmount: null, type: "Receipt", referenceType: "Receipt", referenceNo: "RCPT/SPT/004", category: "Extracurricular Revenue", chartOfAccount: "1450 - Sports Income" },
  { id: "CR/2505/010", date: "2025-05-15", particulars: "Fine collection late fee", receiptAmount: 1280, paymentAmount: null, type: "Receipt", referenceType: "Receipt", referenceNo: "RCPT/LF/012", category: "Fine & Penalty", chartOfAccount: "1200 - Late Fee Charges" },
  { id: "CR/2505/011", date: "2025-05-16", particulars: "Admission fee BBA", receiptAmount: 55000, paymentAmount: null, type: "Receipt", referenceType: "Receipt", referenceNo: "RCPT/ADM/017", category: "Admission Revenue", chartOfAccount: "1210 - Admission Fees" },
  { id: "CR/2505/012", date: "2025-05-18", particulars: "Certificate verification charge", receiptAmount: 4800, paymentAmount: null, type: "Receipt", referenceType: "Receipt", referenceNo: "RCPT/CERT/08", category: "Misc Income", chartOfAccount: "1500 - Verification Income" },
  { id: "CR/2505/013", date: "2025-05-19", particulars: "Library book replacement fee", receiptAmount: 2500, paymentAmount: null, type: "Receipt", referenceType: "Receipt", referenceNo: "RCPT/LIB/009", category: "Fine & Penalty", chartOfAccount: "1400 - Library Income" },
  { id: "CR/2505/014", date: "2025-05-21", particulars: "Refund returned by vendor", receiptAmount: 6100, paymentAmount: null, type: "Receipt", referenceType: "Receipt", referenceNo: "RCPT/RET/041", category: "Misc Income", chartOfAccount: "5200 - Office Expenses" },
  { id: "CR/2505/015", date: "2025-05-22", particulars: "Balance fee collection (CSE student)", receiptAmount: 60000, paymentAmount: null, type: "Receipt", referenceType: "Receipt", referenceNo: "RCPT/FC/022", category: "Fee Collection", chartOfAccount: "1200 - Tuition Fees" },

  // --- Historical Payments (16 items, summing to 265,980) ---
  { id: "CP/2505/006", date: "2025-05-10", particulars: "Paid for library journal subscription", receiptAmount: null, paymentAmount: 18500, type: "Payment", referenceType: "Bill", referenceNo: "BILL/LIB/001", category: "Library Books", chartOfAccount: "1400 - Library Purchase" },
  { id: "CP/2505/007", date: "2025-05-10", particulars: "Paid utility bill (Water charges)", receiptAmount: null, paymentAmount: 3450, type: "Payment", referenceType: "Bill", referenceNo: "BILL/UT/014", category: "Utility Expenses", chartOfAccount: "5500 - Water & Power" },
  { id: "CP/2505/008", date: "2025-05-12", particulars: "Office supply purchases", receiptAmount: null, paymentAmount: 4200, type: "Payment", referenceType: "Bill", referenceNo: "BILL/OFF/003", category: "Printing & Stationery", chartOfAccount: "5200 - Office Expenses" },
  { id: "CP/2505/009", date: "2025-05-13", particulars: "Electrical repairs and maintenance", receiptAmount: null, paymentAmount: 8500, type: "Payment", referenceType: "Bill", referenceNo: "BILL/MNT/019", category: "Repairs & Maintenance", chartOfAccount: "5300 - Building Maintenance" },
  { id: "CP/2505/010", date: "2025-05-14", particulars: "Advance paid to security team", receiptAmount: null, paymentAmount: 15000, type: "Payment", referenceType: "Voucher", referenceNo: "ADV/SEC/01", category: "Security Payout", chartOfAccount: "5600 - Security Outsource" },
  { id: "CP/2505/011", date: "2025-05-15", particulars: "Printing of identity cards", receiptAmount: null, paymentAmount: 12000, type: "Payment", referenceType: "Bill", referenceNo: "BILL/PRN/009", category: "Printing & Stationery", chartOfAccount: "5200 - Office Expenses" },
  { id: "CP/2505/012", date: "2025-05-16", particulars: "Payout for lab equipment calibration", receiptAmount: null, paymentAmount: 24500, type: "Payment", referenceType: "Bill", referenceNo: "BILL/LAB/014", category: "Laboratory Expenses", chartOfAccount: "5700 - Equipment Maintenance" },
  { id: "CP/2505/013", date: "2025-05-17", particulars: "Minor plumbing charges", receiptAmount: null, paymentAmount: 1850, type: "Payment", referenceType: "Bill", referenceNo: "BILL/PLM/002", category: "Repairs & Maintenance", chartOfAccount: "5300 - Building Maintenance" },
  { id: "CP/2505/014", date: "2025-05-18", particulars: "Staff training workshop refreshment", receiptAmount: null, paymentAmount: 5600, type: "Payment", referenceType: "Bill", referenceNo: "BILL/SEM/024", category: "Office Refreshment", chartOfAccount: "5250 - Pantry Expenses" },
  { id: "CP/2505/015", date: "2025-05-19", particulars: "Purchase of classroom markers and boards", receiptAmount: null, paymentAmount: 2880, type: "Payment", referenceType: "Bill", referenceNo: "BILL/ST/049", category: "Printing & Stationery", chartOfAccount: "5200 - Office Expenses" },
  { id: "CP/2505/016", date: "2025-05-20", particulars: "Internet lease line monthly charges", receiptAmount: null, paymentAmount: 14000, type: "Payment", referenceType: "Bill", referenceNo: "BILL/NET/022", category: "Utility Expenses", chartOfAccount: "5550 - Internet Lease Payout" },
  { id: "CP/2505/017", date: "2025-05-20", particulars: "Fuel charges for college bus", receiptAmount: null, paymentAmount: 16500, type: "Payment", referenceType: "Bill", referenceNo: "BILL/BUS/108", category: "Transportation Payout", chartOfAccount: "5800 - Bus Fuel & Services" },
  { id: "CP/2505/018", date: "2025-05-21", particulars: "Gardening and lawn maintenance", receiptAmount: null, paymentAmount: 3500, type: "Payment", referenceType: "Bill", referenceNo: "BILL/GDN/004", category: "Repairs & Maintenance", chartOfAccount: "5300 - Building Maintenance" },
  { id: "CP/2505/019", date: "2025-05-21", particulars: "Website hosting service renewal", receiptAmount: null, paymentAmount: 28000, type: "Payment", referenceType: "Bill", referenceNo: "BILL/HST/012", category: "Utility Expenses", chartOfAccount: "5580 - Hosting & Domain" },
  { id: "CP/2505/020", date: "2025-05-22", particulars: "Petty cash expenses for exams", receiptAmount: null, paymentAmount: 7500, type: "Payment", referenceType: "Bill", referenceNo: "BILL/EXM/003", category: "Exam Payout", chartOfAccount: "5900 - Examination Materials" },
  { id: "CP/2505/021", date: "2025-05-22", particulars: "Payout for guest lecture honorarium", receiptAmount: null, paymentAmount: 100000, type: "Payment", referenceType: "Voucher", referenceNo: "BILL/GST/055", category: "Guest Lectures", chartOfAccount: "5100 - Teaching Outsource" }
];

export default function CashBookPage() {
  // --- View States ---
  const [view, setView] = useState<"dashboard" | "add-transaction" | "edit-transaction">("dashboard");
  const [transactions, setTransactions] = useState<CashTransaction[]>([]);
  const [selectedTransaction, setSelectedTransaction] = useState<CashTransaction | null>(null);

  const fetchTransactions = async () => {
    try {
      const { data, error } = await supabase
        .from("cash_transactions")
        .select("*");
      if (error) {
        console.warn("Could not fetch cash transactions from Supabase:", error.message);
        setTransactions([]);
        return;
      }
      if (data) {
        const mapped: CashTransaction[] = data.map((row: any) => ({
          id: row.id,
          date: row.date,
          particulars: row.particulars,
          receiptAmount: row.receipt_amount === null ? null : Number(row.receipt_amount),
          paymentAmount: row.payment_amount === null ? null : Number(row.payment_amount),
          type: row.type as "Receipt" | "Payment",
          referenceType: row.reference_type,
          referenceNo: row.reference_no,
          category: row.category,
          chartOfAccount: row.chart_of_account,
          remarks: row.remarks
        }));
        setTransactions(mapped);
      }
    } catch (err) {
      console.warn("Exception during fetchTransactions:", err);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);
    const [activeTab, setActiveTab] = useState("All Ledger");
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);

  // Opening Balance Constant
  const openingBalanceVal = 18450;

  // --- Filtering States ---
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [dateRange, setDateRange] = useState({ start: "2025-05-01", end: "2025-05-22" });
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);

  // --- Pagination States ---
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // --- Toast state ---
  const [showToast, setShowToast] = useState<string | null>(null);

  // --- Dropdown actions state ---
  const [activeRowMenuId, setActiveRowMenuId] = useState<string | null>(null);

  // Autoclose row actions on click outside
  useEffect(() => {
    const handleOutsideClick = () => {
      setActiveRowMenuId(null);
    };
    if (activeRowMenuId) {
      window.addEventListener("click", handleOutsideClick);
    }
    return () => window.removeEventListener("click", handleOutsideClick);
  }, [activeRowMenuId]);

  // --- Form States for Add/Edit Transaction ---
  const [formType, setFormType] = useState<"Receipt" | "Payment">("Receipt");
  const [formDate, setFormDate] = useState("2025-05-22");
  const [formVoucherNo, setFormVoucherNo] = useState("");
  const [formRefType, setFormRefType] = useState("");
  const [formRefNo, setFormRefNo] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formAmount, setFormAmount] = useState("");
  const [formMethod, setFormMethod] = useState("Cash");
  const [formCategory, setFormCategory] = useState("");
  const [formChartAccount, setFormChartAccount] = useState("");
  const [formRemarks, setFormRemarks] = useState("");
  const [formSaveAnother, setFormSaveAnother] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Toast helper
  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 4000);
  };

  // --- Re-calculating Ledger Balances Chronologically ---
  // In a ledger, balance flows chronologically:
  // Running Balance = OpeningBalance + Sum(Receipts) - Sum(Payments)
  const transactionsWithBalances = useMemo(() => {
    // Sort transactions by date (and voucher ID as tie-breaker)
    const sorted = [...transactions].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.id.localeCompare(b.id);
    });

    let currentBalance = openingBalanceVal;
    return sorted.map((tx) => {
      if (tx.type === "Receipt") {
        currentBalance += tx.receiptAmount || 0;
      } else {
        currentBalance -= tx.paymentAmount || 0;
      }
      return {
        ...tx,
        runningBalance: currentBalance
      };
    });
  }, [transactions]);

  // --- Dynamic KPI Statistics ---
  const stats = useMemo(() => {
    let totalReceipts = 0;
    let totalPayments = 0;
    let receiptsCount = 0;
    let paymentsCount = 0;

    transactions.forEach((tx) => {
      if (tx.type === "Receipt") {
        totalReceipts += tx.receiptAmount || 0;
        receiptsCount++;
      } else {
        totalPayments += tx.paymentAmount || 0;
        paymentsCount++;
      }
    });

    const closingBalance = openingBalanceVal + totalReceipts - totalPayments;

    return {
      openingBalance: openingBalanceVal,
      totalReceipts,
      receiptsCount,
      totalPayments,
      paymentsCount,
      closingBalance,
      netInflow: totalReceipts - totalPayments
    };
  }, [transactions]);

  // --- Filter and Search logic ---
  const filteredTransactions = useMemo(() => {
    return transactionsWithBalances.filter((tx) => {
      // 1. Search Query
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        tx.id.toLowerCase().includes(query) ||
        tx.particulars.toLowerCase().includes(query) ||
        tx.referenceNo.toLowerCase().includes(query) ||
        tx.category.toLowerCase().includes(query);

      // 2. Type Filter
      const matchesType =
        typeFilter === "All" ||
        (typeFilter === "Receipt" && tx.type === "Receipt") ||
        (typeFilter === "Payment" && tx.type === "Payment");

      // 3. Date Range Filter
      const matchesDate =
        (!dateRange.start || tx.date >= dateRange.start) &&
        (!dateRange.end || tx.date <= dateRange.end);

      return matchesSearch && matchesType && matchesDate;
    });
  }, [transactionsWithBalances, searchQuery, typeFilter, dateRange]);

  // --- Pagination Logic ---
  const paginatedTransactions = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredTransactions.slice(startIndex, startIndex + pageSize);
  }, [filteredTransactions, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredTransactions.length / pageSize) || 1;

  // Currency Formatter
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(val);
  };

  const dynamicKpiData = [
    { label: "Opening Balance", value: formatCurrency(stats.openingBalance), change: "", isUp: true, icon: Book, color: "bg-indigo-50 text-indigo-600 border-indigo-100" },
    { label: "Total Receipts", value: formatCurrency(stats.totalReceipts), change: "", isUp: true, icon: PlusCircle, color: "bg-emerald-50 text-emerald-600 border-emerald-100" },
    { label: "Total Payments", value: formatCurrency(stats.totalPayments), change: "", isUp: false, icon: MinusCircle, color: "bg-rose-50 text-rose-600 border-rose-100" },
    { label: "Closing Balance", value: formatCurrency(stats.closingBalance), change: "", isUp: true, icon: FileText, color: "bg-indigo-50 text-indigo-650 border-indigo-100" },
    { label: "Transactions", value: transactions.length.toString(), change: "", isUp: true, icon: ArrowUpRight, color: "bg-purple-50 text-purple-600 border-purple-100" },
    { label: "Cash Utilization", value: (stats.totalReceipts > 0 ? (stats.totalPayments / stats.totalReceipts) * 100 : 0).toFixed(1) + "%", change: "", isUp: true, icon: ArrowDownRight, color: "bg-blue-50 text-blue-600 border-blue-100" },
  ];

  const formatDateString = (dateStr: string) => {
    if (!dateStr) return "-";
    const [year, month, day] = dateStr.split("-");
    const d = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  // --- Action Handlers ---
  const handleOpenAdd = (type: "Receipt" | "Payment" = "Receipt") => {
    setFormType(type);
    setFormDate("2025-05-22");
    setFormVoucherNo("");
    setFormRefType("");
    setFormRefNo("");
    setFormDescription("");
    setFormAmount("");
    setFormMethod("Cash");
    setFormCategory("");
    setFormChartAccount("");
    setFormRemarks("");
    setFormSaveAnother(false);
    setView("add-transaction");
  };

  const handleOpenEdit = (tx: CashTransaction) => {
    setSelectedTransaction(tx);
    setFormType(tx.type);
    setFormDate(tx.date);
    setFormVoucherNo(tx.id);
    setFormRefType(tx.referenceType);
    setFormRefNo(tx.referenceNo);
    setFormDescription(tx.particulars);
    setFormAmount((tx.type === "Receipt" ? tx.receiptAmount : tx.paymentAmount)?.toString() || "");
    setFormMethod("Cash");
    setFormCategory(tx.category);
    setFormChartAccount(tx.chartOfAccount);
    setFormRemarks(tx.remarks || "");
    setFormSaveAnother(false);
    setView("edit-transaction");
  };

  const handleDeleteTransaction = (id: string) => {
    if (confirm(`Are you sure you want to delete this transaction voucher?`)) {
      supabase.from("cash_transactions").delete().eq("id", id).then(({ error }) => {
        if (error) {
          console.warn("Failed to delete from Supabase cash_transactions:", error.message);
        }
      });
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
      triggerToast("Transaction deleted successfully.");
    }
  };

  const handleSaveTransaction = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formDate || !formDescription || !formAmount) {
      alert("Please enter required fields (Date, Particulars/Description, and Amount).");
      return;
    }

    const amt = parseFloat(formAmount) || 0;
    if (amt <= 0) {
      alert("Amount must be a positive number.");
      return;
    }

    // Auto-generate voucher number if left blank
    let voucherId = formVoucherNo;
    if (!voucherId) {
      const yearPrefix = formDate.substring(2, 4) + formDate.substring(5, 7);
      const randNum = Math.floor(100 + Math.random() * 900);
      voucherId = formType === "Receipt" ? `CR/${yearPrefix}/${randNum}` : `CP/${yearPrefix}/${randNum}`;
    }

    const newTx: CashTransaction = {
      id: voucherId,
      date: formDate,
      particulars: formDescription,
      receiptAmount: formType === "Receipt" ? amt : null,
      paymentAmount: formType === "Payment" ? amt : null,
      type: formType,
      referenceType: formRefType || "None",
      referenceNo: formRefNo || "-",
      category: formCategory || (formType === "Receipt" ? "Misc Income" : "Office Expenses"),
      chartOfAccount: formChartAccount || (formType === "Receipt" ? "1500 - General Receipts" : "5200 - Office Expenses"),
      remarks: formRemarks
    };

    if (view === "add-transaction") {
      supabase.from("cash_transactions").insert([{
        id: newTx.id,
        date: newTx.date,
        particulars: newTx.particulars,
        receipt_amount: newTx.receiptAmount,
        payment_amount: newTx.paymentAmount,
        type: newTx.type,
        reference_type: newTx.referenceType,
        reference_no: newTx.referenceNo,
        category: newTx.category,
        chart_of_account: newTx.chartOfAccount,
        remarks: newTx.remarks
      }]).then(({ error }) => {
        if (error) console.warn("Failed to insert into Supabase cash_transactions:", error.message);
      });

      setTransactions((prev) => [newTx, ...prev]);
      triggerToast(`Cash transaction ${voucherId} saved successfully.`);
    } else {
      if (selectedTransaction?.id) {
        supabase.from("cash_transactions").update({
          date: newTx.date,
          particulars: newTx.particulars,
          receipt_amount: newTx.receiptAmount,
          payment_amount: newTx.paymentAmount,
          type: newTx.type,
          reference_type: newTx.referenceType,
          reference_no: newTx.referenceNo,
          category: newTx.category,
          chart_of_account: newTx.chartOfAccount,
          remarks: newTx.remarks
        }).eq("id", selectedTransaction.id).then(({ error }) => {
          if (error) console.warn("Failed to update in Supabase cash_transactions:", error.message);
        });
      }

      setTransactions((prev) =>
        prev.map((tx) => (tx.id === selectedTransaction?.id ? newTx : tx))
      );
      triggerToast(`Cash transaction ${voucherId} details updated.`);
    }

    if (formSaveAnother && view === "add-transaction") {
      // Reset form fields but keep Save Another checked and update Opening Balance view
      setFormVoucherNo("");
      setFormRefNo("");
      setFormDescription("");
      setFormAmount("");
      setFormRemarks("");
    } else {
      setView("dashboard");
      setSelectedTransaction(null);
    }
  };

  // Export cash book
    const handleDownloadLead = (rec: CashTransaction) => {
    const doc = new jsPDF();
    
    // --- Header Section ---
    doc.setFillColor(79, 70, 229); // Indigo brand header block
    doc.rect(0, 0, 210, 40, "F");
    
    doc.setFont("helvetica", "bold");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text("VIP ACADEMY", 20, 26);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Premium Training Institution", 20, 32);
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.text("CASH VOUCHER", 125, 27);
    
    // --- Metadata Details ---
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(9);
    
    // Left: Company Info
    doc.setFont("helvetica", "bold");
    doc.text("VIP Academy Accounts Department", 20, 55);
    doc.setFont("helvetica", "normal");
    doc.text("123 Education Boulevard", 20, 60);
    doc.text("Chennai, Tamil Nadu - 600001", 20, 65);
    doc.text("Email: accounts@vipacademy.com", 20, 70);
    
    // Right: Voucher Details
    doc.setFont("helvetica", "bold");
    doc.text("Voucher details:", 140, 55);
    doc.setFont("helvetica", "normal");
    doc.text(`Voucher No:   ${rec.id}`, 140, 60);
    doc.text(`Voucher Date: ${rec.date}`, 140, 65);
    doc.text(`Type:         ${rec.type}`, 140, 70);
    
    doc.setDrawColor(226, 232, 240);
    doc.line(20, 80, 190, 80);
    
    // --- Voucher Particulars Section ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("TRANSACTION PARTICULARS:", 20, 92);
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(rec.particulars, 20, 98);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(`Category:         ${rec.category}`, 20, 104);
    doc.text(`Chart of Account: ${rec.chartOfAccount}`, 20, 109);
    doc.text(`Reference Details: ${rec.referenceType} (${rec.referenceNo})`, 20, 114);
    
    // --- Status Badge ---
    let badgeColor = rec.type === "Receipt" ? [16, 185, 129] : [239, 68, 68];
    doc.setFillColor(badgeColor[0], badgeColor[1], badgeColor[2]);
    doc.rect(140, 94, 50, 18, "F");
    doc.setFont("helvetica", "bold");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.text(rec.type.toUpperCase(), 165, 105, { align: "center" });
    
    // --- Items Table ---
    let tableY = 130;
    doc.setFillColor(248, 250, 252);
    doc.rect(20, tableY, 170, 8, "F");
    
    doc.setFont("helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(9);
    doc.text("Particulars / Voucher details", 24, tableY + 5.5);
    doc.text("Date", 125, tableY + 5.5);
    doc.text("Amount (INR)", 185, tableY + 5.5, { align: "right" });
    
    doc.setDrawColor(226, 232, 240);
    doc.line(20, tableY + 8, 190, tableY + 8);
    
    // Row 1
    let rowY = tableY + 8;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(rec.particulars, 24, rowY + 6.5);
    doc.setTextColor(71, 85, 105);
    doc.text(rec.date, 125, rowY + 6.5);
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    const amount = rec.type === "Receipt" ? (rec.receiptAmount || 0) : (rec.paymentAmount || 0);
    doc.text(`₹${amount.toLocaleString("en-IN")}.00`, 185, rowY + 6.5, { align: "right" });
    
    doc.setDrawColor(241, 245, 249);
    doc.line(20, rowY + 15, 190, rowY + 15);
    
    // --- Summary ---
    let summaryY = rowY + 25;
    doc.setTextColor(71, 85, 105);
    doc.text("Total Voucher Amount:", 120, summaryY);
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.text(`₹${amount.toLocaleString("en-IN")}.00`, 185, summaryY, { align: "right" });
    doc.line(115, summaryY + 3, 190, summaryY + 3);
    
    // --- Terms ---
    doc.setTextColor(148, 163, 184);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("Verification & Authorization:", 20, summaryY + 32);
    doc.text("1. This is a computer generated ledger voucher. No physical signature is required.", 20, summaryY + 37);
    doc.text("2. Please cross check physical cash registers with cash book entries regularly.", 20, summaryY + 41);
    
    doc.setDrawColor(241, 245, 249);
    doc.line(20, 275, 190, 275);
    doc.text("VIP Academy Accounts Team • accounts@vipacademy.com", 105, 281, { align: "center" });
    
    doc.save(`Cash_Voucher_${rec.id.replace(/\//g, "_")}.pdf`);
  };

  const handleExport = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      ["Date,Voucher No,Particulars,Receipts (₹),Payments (₹),Type,Reference"]
        .concat(
          transactionsWithBalances.map(
            (tx) =>
              `"${tx.date}","${tx.id}","${tx.particulars}",${tx.receiptAmount || 0},${tx.paymentAmount || 0},"${tx.type}","${tx.referenceNo}"`
          )
        )
        .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Cash_Book_Ledger_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast("Cash Book exported successfully.");
  };

  // Recent transactions list helper
  const recentTransactionsList = useMemo(() => {
    // Return last 4 transactions by date order
    return [...transactions]
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
      .slice(0, 4);
  }, [transactions]);

  // Custom SVG donut chart for Receipts vs Payments
  const renderReceiptDonut = () => {
    const r = 35;
    const circ = 2 * Math.PI * r;

    const receiptVal = Math.max(0, stats.totalReceipts);
    const paymentVal = Math.max(0, stats.totalPayments);
    const totalVal = receiptVal + paymentVal || 1;

    const receiptPct = receiptVal / totalVal;
    const paymentPct = paymentVal / totalVal;

    const receiptStroke = circ * receiptPct;
    const paymentStroke = circ * paymentPct;

    const receiptOffset = circ;
    const paymentOffset = circ - receiptStroke;

    return (
      <svg viewBox="0 0 100 100" className="w-40 h-40 transform -rotate-90">
        <circle cx="50" cy="50" r={r} fill="transparent" stroke="#f1f5f9" strokeWidth="11" />
        {receiptVal > 0 && (
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="transparent"
            stroke="#10b981"
            strokeWidth="11"
            strokeDasharray={`${receiptStroke} ${circ}`}
            strokeDashoffset={receiptOffset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        )}
        {paymentVal > 0 && (
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="transparent"
            stroke="#ef4444"
            strokeWidth="11"
            strokeDasharray={`${paymentStroke} ${circ}`}
            strokeDashoffset={paymentOffset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        )}
        <g className="transform rotate-90 origin-center text-center">
          <text x="50" y="47" textAnchor="middle" className="text-[7.5px] font-extrabold fill-slate-800 font-sans">
            {formatCurrency(stats.netInflow)}
          </text>
          <text x="50" y="55" textAnchor="middle" className="text-[4.5px] font-extrabold fill-slate-400 font-sans tracking-wide uppercase">
            Net Cash Inflow
          </text>
        </g>
      </svg>
    );
  };

  // --- Dynamic Cash Balance Calculations for Add Transaction Screen ---
  const openingBalanceForAddScreen = useMemo(() => {
    // If saving another, calculate what the balance will be *after* current mock list,
    // which is equal to stats.closingBalance
    return stats.closingBalance;
  }, [stats]);

  const liveClosingBalance = useMemo(() => {
    const inputAmt = parseFloat(formAmount) || 0;
    if (formType === "Receipt") {
      return openingBalanceForAddScreen + inputAmt;
    } else {
      return openingBalanceForAddScreen - inputAmt;
    }
  }, [openingBalanceForAddScreen, formAmount, formType]);

  return (
    <div className="p-6 space-y-6">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-20 right-6 bg-slate-900/90 text-white backdrop-blur-md px-4 py-3 rounded-2xl flex items-center gap-2.5 shadow-2xl border border-slate-700/50 z-50 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="text-[12px] font-bold tracking-wide">{showToast}</span>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 1. DASHBOARD VIEW                                    */}
      {/* ---------------------------------------------------- */}
      {view === "dashboard" && (
        <>
          {/* Breadcrumbs & Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-semibold">
                <Link href="/accountant/dashboard" className="hover:text-slate-600">Dashboard</Link>
                <span>&gt;</span>
                <span className="text-slate-400">Finance</span>
                <span>&gt;</span>
                <span className="text-slate-600 font-bold">Cash Book</span>
              </div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight font-sora mt-2">Cash Book</h1>
              <p className="text-[12px] text-slate-400 font-semibold mt-1">
                Track all cash receipts and payments in chronological order.
              </p>
            </div>

            
          </div>

          {/* --- KPI SUMMARY METRICS ROW --- */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {dynamicKpiData.map((kpi, idx) => {
              const IconComponent = kpi.icon;
              let hoverBorderClass = "";
              if (idx === 0) hoverBorderClass = "hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5";
              else if (idx === 1) hoverBorderClass = "hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/5";
              else if (idx === 2) hoverBorderClass = "hover:border-rose-300 hover:shadow-md hover:shadow-rose-500/5";
              else if (idx === 3) hoverBorderClass = "hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5";
              else if (idx === 4) hoverBorderClass = "hover:border-purple-300 hover:shadow-md hover:shadow-purple-500/5";
              else if (idx === 5) hoverBorderClass = "hover:border-blue-300 hover:shadow-md hover:shadow-blue-500/5";
              
              return (
                <div
                  key={idx}
                  className={cn(
                    "bg-white rounded-2xl border border-slate-100 p-4 shadow-sm transition-all duration-200 flex items-center gap-3 group cursor-pointer hover:-translate-y-0.5 h-[96px]",
                    hoverBorderClass
                  )}
                >
                  <div className={cn("p-2 rounded-xl border flex-shrink-0 transition-transform group-hover:scale-110", kpi.color)}>
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-center text-left">
                    <span className="text-[13px] font-bold text-slate-500 block leading-tight">
                      {kpi.label}
                    </span>
                    <h3 className="text-[12px] font-bold text-slate-800 tracking-tight leading-none mt-1">
                      {kpi.value}
                    </h3>
                    {kpi.change && (
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className={cn(
                          "flex items-center gap-0.5 text-[11px] font-medium",
                          kpi.isUp ? "text-emerald-600" : "text-rose-600"
                        )}>
                          <span>{kpi.change}</span>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* --- CONTENT LAYOUT CONTAINER SPLIT --- */}
          <div className="flex flex-col lg:flex-row gap-6 items-start mt-6">
            
            {/* Primary View Table Container */}
            <div className={cn(
              "bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden transition-all duration-300 flex flex-col",
              isSidePanelOpen && selectedTransaction ? "w-full lg:w-2/3" : "w-full"
            )}>
              
              {/* Ribbon Header tabs and Search bar */}
              <div className="border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between px-4 gap-4 py-1.5 bg-slate-50/10">
                <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pt-1">
                  {["All Ledger", "Receipts Only", "Payments Only"].map((tab) => {
                    const isSelected = activeTab === (tab === "Receipts Only" ? "Receipt" : tab === "Payments Only" ? "Payment" : "All Ledger");
                    return (
                      <button
                        key={tab}
                        onClick={() => {
                          setActiveTab(tab === "Receipts Only" ? "Receipt" : tab === "Payments Only" ? "Payment" : "All Ledger");
                          setCurrentPage(1);
                        }}
                        className={`pb-2 px-3 text-[12px] font-semibold border-b-2 whitespace-nowrap transition-colors ${
                          isSelected ? "border-indigo-600 text-indigo-600 font-bold" : "border-transparent text-slate-400 hover:text-slate-600"
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 mb-1 sm:mb-0 shrink-0">
                  <div className="relative w-44 sm:w-60">
                    <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search transactions..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-full pl-9 pr-4 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                    />
                  </div>
                  
                  <button
                    onClick={() => handleOpenAdd()}
                    className="flex items-center gap-1 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[12px] font-semibold transition shrink-0 cursor-pointer shadow-sm shadow-indigo-600/10"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Voucher</span>
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/60 border-b border-slate-100 text-[12px] font-semibold text-slate-500">
                      <th className="p-3 pl-4">Voucher No.</th>
                      <th className="p-3">Date</th>
                      <th className="p-3">Particulars</th>
                      <th className="p-3 text-right">Receipt (₹)</th>
                      <th className="p-3 text-right">Payment (₹)</th>
                      <th className="p-3">Reference</th>
                      <th className="p-3 text-center">Download Report</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[12px] font-semibold">
                    {paginatedTransactions.length > 0 ? (
                      paginatedTransactions.map((tx) => (
                        <tr
                          key={tx.id}
                          onClick={() => {
                            setSelectedTransaction(tx);
                            setIsSidePanelOpen(true);
                          }}
                          className={cn(
                            "hover:bg-slate-50/40 transition-colors cursor-pointer",
                            selectedTransaction?.id === tx.id && isSidePanelOpen ? "bg-indigo-50/30" : ""
                          )}
                        >
                          <td className="p-3 pl-4">
                            <span className="font-extrabold text-[#4f46e5] block">{tx.id}</span>
                          </td>
                          <td className="p-3 text-slate-700 font-normal">{tx.date}</td>
                          <td className="p-3">
                            <div>
                              <span className="text-slate-900 block leading-tight">{tx.particulars}</span>
                              <span className="text-[10px] text-slate-400 block mt-0.5">{tx.category}</span>
                            </div>
                          </td>
                          <td className="p-3 text-right text-emerald-650 font-bold">
                            {tx.receiptAmount ? `₹ ${tx.receiptAmount.toLocaleString("en-IN")}` : "—"}
                          </td>
                          <td className="p-3 text-right text-rose-655 font-bold">
                            {tx.paymentAmount ? `₹ ${tx.paymentAmount.toLocaleString("en-IN")}` : "—"}
                          </td>
                          <td className="p-3 text-slate-400 font-mono text-[11px]">{tx.referenceNo}</td>
                          <td className="p-3" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center">
                              <button
                                onClick={() => handleDownloadLead(tx)}
                                className="p-1.5 hover:text-emerald-600 hover:bg-slate-100 rounded transition-colors text-slate-400 cursor-pointer"
                                title="Download Voucher"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-slate-400 font-semibold">
                          No transactions found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Footer Pagination */}
              <div className="p-4 border-t border-slate-100 flex items-center justify-between flex-wrap gap-3 mt-auto">
                <div className="text-[12px] font-medium text-slate-500">
                  Showing <span className="font-semibold text-slate-800">1 to {filteredTransactions.length}</span> of {filteredTransactions.length} transactions
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-[12px] font-semibold">
                    {currentPage}
                  </button>
                  <button
                    disabled={currentPage * pageSize >= filteredTransactions.length}
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                    className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Side Details Panel */}
            {isSidePanelOpen && selectedTransaction && (
              <div className="w-full lg:w-1/3 bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden animate-in slide-in-from-right duration-300 sticky top-6 text-left">
                {/* Header */}
                <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-[13px] font-bold text-slate-800 flex items-center gap-2">
                    <Book className="w-4 h-4 text-indigo-600" />
                    <span>Voucher Details</span>
                  </h3>
                  <button
                    onClick={() => setIsSidePanelOpen(false)}
                    className="p-1 hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-5 space-y-5 text-[12px] font-semibold text-slate-700">
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center font-bold text-indigo-700 text-sm shrink-0">
                      {selectedTransaction.type.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900 text-sm truncate">{selectedTransaction.particulars}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">{selectedTransaction.id}</p>
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Date</span>
                      <span className="text-slate-800">{selectedTransaction.date}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Transaction Type</span>
                      <span className={`font-bold ${selectedTransaction.type === "Receipt" ? "text-emerald-600" : "text-rose-650"}`}>{selectedTransaction.type}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Category</span>
                      <span className="text-slate-800">{selectedTransaction.category}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Chart of Account</span>
                      <span className="text-slate-800 font-mono">{selectedTransaction.chartOfAccount}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Reference</span>
                      <span className="text-slate-855">{selectedTransaction.referenceType} ({selectedTransaction.referenceNo})</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Amount</span>
                      <span className="text-slate-900 font-bold">
                        ₹ {(selectedTransaction.receiptAmount || selectedTransaction.paymentAmount || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  {/* Action buttons inside detail view */}
                  <div className="pt-4 flex gap-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleDownloadLead(selectedTransaction)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Voucher</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(selectedTransaction)}
                      className="px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg transition cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

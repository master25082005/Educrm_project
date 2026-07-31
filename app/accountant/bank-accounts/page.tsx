"use client";

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
import { jsPDF } from "jspdf";

import React, { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import {
  Shield,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Download,
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Send,
  RefreshCw,
  FileText,
  MoreHorizontal,
  X,
  TrendingUp,
  AlertTriangle,
  UserCheck,
  Upload,
  Globe,
  Tag,
  Building,
  User,
  Lock
} from "lucide-react";

// --- Types ---
interface BankAccount {
  id: string;
  bankName: string;
  ifsc: string;
  accountNo: string;
  accountType: "Savings" | "Current" | "Overdraft";
  branch: string;
  city: string;
  address?: string;
  state?: string;
  pincode?: string;
  country?: string;
  accountHolderName?: string;
  currency?: string;
  nickname?: string;
  purpose?: string;
  isDefault?: boolean;
  notes?: string;
  balance: number;
  clearedBalance: number;
  inTransitBalance: number;
  status: "Active" | "Inactive" | "Overdrawn";
  lastReconciledDate: string; // YYYY-MM-DD
  lastReconciledBy: string;
}

interface BankTransaction {
  id: string;
  date: string;
  description: string;
  referenceNo: string;
  amount: number;
  type: "Credit" | "Debit";
  status: "Cleared" | "Pending";
}

// --- Initial Mock Data ---
const INITIAL_ACCOUNTS: BankAccount[] = [
  {
    id: "ACC-01",
    bankName: "State Bank of India",
    ifsc: "SBIN0001234",
    accountNo: "12345678901",
    accountType: "Savings",
    branch: "Connaught Place",
    city: "New Delhi",
    address: "12, Parliament Street",
    state: "Delhi",
    pincode: "110001",
    country: "India",
    accountHolderName: "EduCRM Tuition A/c",
    currency: "Indian Rupee (INR)",
    nickname: "SBI Tuition",
    purpose: "Fee Collection",
    isDefault: true,
    balance: 4520300,
    clearedBalance: 4380000,
    inTransitBalance: 140300,
    status: "Active",
    lastReconciledDate: "2025-05-20",
    lastReconciledBy: "Amit Kumar"
  },
  {
    id: "ACC-02",
    bankName: "HDFC Bank",
    ifsc: "HDFC0004567",
    accountNo: "50200012345678",
    accountType: "Current",
    branch: "Saket",
    city: "New Delhi",
    address: "A-10, Saket District Center",
    state: "Delhi",
    pincode: "110017",
    country: "India",
    accountHolderName: "Smart Education CRM Pvt Ltd",
    currency: "Indian Rupee (INR)",
    nickname: "HDFC Main Ops",
    purpose: "Vendor Payments",
    isDefault: false,
    balance: 3210500,
    clearedBalance: 3210500,
    inTransitBalance: 0,
    status: "Active",
    lastReconciledDate: "2025-05-21",
    lastReconciledBy: "Neha Singh"
  },
  {
    id: "ACC-03",
    bankName: "ICICI Bank",
    ifsc: "ICIC0007890",
    accountNo: "678901234567",
    accountType: "Savings",
    branch: "Rajouri Garden",
    city: "New Delhi",
    address: "J-12, Rajouri Garden",
    state: "Delhi",
    pincode: "110027",
    country: "India",
    accountHolderName: "EduCRM Hostel Fund",
    currency: "Indian Rupee (INR)",
    nickname: "ICICI Hostel",
    purpose: "Hostel Fees",
    isDefault: false,
    balance: 1865000,
    clearedBalance: 1850000,
    inTransitBalance: 15000,
    status: "Active",
    lastReconciledDate: "2025-05-19",
    lastReconciledBy: "Amit Kumar"
  },
  {
    id: "ACC-04",
    bankName: "Axis Bank",
    ifsc: "UTIB0001234",
    accountNo: "9176543210987",
    accountType: "Current",
    branch: "Dwarka",
    city: "New Delhi",
    address: "Sector 5, Dwarka",
    state: "Delhi",
    pincode: "110075",
    country: "India",
    accountHolderName: "EduCRM Sports A/c",
    currency: "Indian Rupee (INR)",
    nickname: "Axis Sports",
    purpose: "Extracurriculars",
    isDefault: false,
    balance: 1200000,
    clearedBalance: 1200000,
    inTransitBalance: 0,
    status: "Active",
    lastReconciledDate: "2025-05-18",
    lastReconciledBy: "Priya Sharma"
  },
  {
    id: "ACC-05",
    bankName: "Punjab National Bank",
    ifsc: "PUNB0123456",
    accountNo: "112233445566",
    accountType: "Savings",
    branch: "Janakpuri",
    city: "New Delhi",
    address: "B-Block, Janakpuri",
    state: "Delhi",
    pincode: "110058",
    country: "India",
    accountHolderName: "EduCRM Reserve Fund",
    currency: "Indian Rupee (INR)",
    nickname: "PNB Reserves",
    purpose: "Savings Reserves",
    isDefault: false,
    balance: 875300,
    clearedBalance: 860000,
    inTransitBalance: 15300,
    status: "Inactive",
    lastReconciledDate: "2025-05-10",
    lastReconciledBy: "Rohit Verma"
  },
  {
    id: "ACC-06",
    bankName: "Bank of Baroda",
    ifsc: "BARB0VJDELX",
    accountNo: "889900112233",
    accountType: "Current",
    branch: "Vikaspuri",
    city: "New Delhi",
    address: "G-Block, Vikaspuri",
    state: "Delhi",
    pincode: "110018",
    country: "India",
    accountHolderName: "EduCRM Overdraft Pool",
    currency: "Indian Rupee (INR)",
    nickname: "BOB Overdraft",
    purpose: "Liquidity Pool",
    isDefault: false,
    balance: -185500,
    clearedBalance: -185500,
    inTransitBalance: 0,
    status: "Overdrawn",
    lastReconciledDate: "2025-05-15",
    lastReconciledBy: "Vikram Yadav"
  }
];

// Mock Transactions for Detail Modal
const MOCK_TRANSACTIONS: Record<string, BankTransaction[]> = {
  "ACC-01": [
    { id: "TX-101", date: "2025-05-22", description: "Fee collection from B.Tech CSE students", referenceNo: "RCPT/FC/021", amount: 140300, type: "Credit", status: "Pending" },
    { id: "TX-102", date: "2025-05-20", description: "Interest credit Q1", referenceNo: "SBI/INT/901", amount: 15000, type: "Credit", status: "Cleared" },
    { id: "TX-103", date: "2025-05-18", description: "Transfer to cash book register", referenceNo: "TRF/CSH/002", amount: 250000, type: "Debit", status: "Cleared" },
    { id: "TX-104", date: "2025-05-15", description: "Refund paid to student Vikram Sen", referenceNo: "RFND/ST/044", amount: 12000, type: "Debit", status: "Cleared" },
    { id: "TX-105", date: "2025-05-12", description: "Vendor payout - Stationery supplier", referenceNo: "BILL/ST/041", amount: 45000, type: "Debit", status: "Cleared" }
  ],
  "ACC-02": [
    { id: "TX-201", date: "2025-05-21", description: "Bulk fee collection gateway settlement", referenceNo: "SETTL/HDFC/09", amount: 1250000, type: "Credit", status: "Cleared" },
    { id: "TX-202", date: "2025-05-19", description: "Electricity bill payment", referenceNo: "BILL/UT/099", amount: 68000, type: "Debit", status: "Cleared" },
    { id: "TX-203", date: "2025-05-14", description: "Office lease deposit refund", referenceNo: "DEP/REF/02", amount: 50000, type: "Credit", status: "Cleared" }
  ],
  "ACC-03": [
    { id: "TX-301", date: "2025-05-19", description: "Fee collection online gateway", referenceNo: "RCPT/FC/020", amount: 15000, type: "Credit", status: "Pending" },
    { id: "TX-302", date: "2025-05-15", description: "Salary disbursement teaching staff", referenceNo: "SAL/MAY/01", amount: 850000, type: "Debit", status: "Cleared" },
    { id: "TX-303", date: "2025-05-10", description: "Interest income Savings", referenceNo: "ICICI/INT/01", amount: 8300, type: "Credit", status: "Cleared" }
  ]
};

// Known banks and details for autofill simulation
const KNOWN_BANKS = [
  { name: "State Bank of India", code: "SBIN", logo: "S", color: "bg-sky-600" },
  { name: "HDFC Bank", code: "HDFC", logo: "H", color: "bg-blue-900" },
  { name: "ICICI Bank", code: "ICIC", logo: "I", color: "bg-orange-500" },
  { name: "Axis Bank", code: "UTIB", logo: "A", color: "bg-red-700" },
  { name: "Punjab National Bank", code: "PUNB", logo: "P", color: "bg-yellow-600" },
  { name: "Bank of Baroda", code: "BARB", logo: "B", color: "bg-orange-600" }
];

export default function BankAccountsPage() {
  // --- View States ---
  const [view, setView] = useState<"dashboard" | "new-account" | "edit-account">("dashboard");
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<BankAccount | null>(null);
  const [activeTab, setActiveTab] = useState("All Accounts");

  const fetchAccounts = async () => {
    try {
      const { data, error } = await supabase
        .from("bank_accounts")
        .select("*");
      if (error) {
        console.warn("Could not fetch bank accounts from Supabase:", error.message);
        setAccounts([]);
        return;
      }
      if (data) {
        const mapped: BankAccount[] = data.map((row: any) => ({
          id: row.id,
          bankName: row.bank_name,
          accountNo: row.account_no,
          accountType: row.account_type as "Savings" | "Current" | "Overdraft",
          ifsc: row.ifsc,
          branch: row.branch,
          city: row.city,
          address: row.address,
          state: row.state,
          pincode: row.pincode,
          country: row.country,
          accountHolderName: row.account_holder_name,
          currency: row.currency,
          nickname: row.nickname,
          purpose: row.purpose,
          isDefault: row.is_default,
          balance: Number(row.balance),
          clearedBalance: Number(row.cleared_balance),
          inTransitBalance: Number(row.in_transit_balance),
          status: row.status as "Active" | "Inactive" | "Overdrawn",
          lastReconciledDate: row.last_reconciled_date,
          lastReconciledBy: row.last_reconciled_by
        }));
        setAccounts(mapped);
      }
    } catch (err) {
      console.warn("Exception during fetchAccounts:", err);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);

  // Dynamic KPI calculations for 6 cards
  const totalAccounts = accounts.length;
  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);
  const clearedBalance = accounts.reduce((sum, a) => sum + a.clearedBalance, 0);
  const inTransitBalance = accounts.reduce((sum, a) => sum + a.inTransitBalance, 0);
  const overdrawnCount = accounts.filter(a => a.status === "Overdrawn").length;
  const defaultAccount = accounts.find(a => a.isDefault);
  const defaultBalance = defaultAccount ? defaultAccount.balance : 0;

  const dynamicKpiData = [
    { label: "Total Accounts", value: totalAccounts.toString(), change: "", isUp: true, icon: Shield, color: "bg-indigo-50 text-indigo-600 border-indigo-100" },
    { label: "Total Balance", value: formatCurrency(totalBalance), change: "", isUp: true, icon: CreditCard, color: "bg-emerald-50 text-emerald-600 border-emerald-100" },
    { label: "Cleared Balance", value: formatCurrency(clearedBalance), change: "", isUp: true, icon: CheckCircle2, color: "bg-indigo-50 text-indigo-650 border-indigo-100" },
    { label: "In Transit Balance", value: formatCurrency(inTransitBalance), change: "", isUp: false, icon: RefreshCw, color: "bg-amber-50 text-amber-600 border-amber-100" },
    { label: "Overdrawn Accounts", value: overdrawnCount.toString(), change: "", isUp: false, icon: AlertCircle, color: "bg-rose-50 text-rose-600 border-rose-100" },
    { label: "Default Account", value: formatCurrency(defaultBalance), change: "", isUp: true, icon: Lock, color: "bg-blue-50 text-blue-600 border-blue-100" },
  ];

  // --- Actions Dropdown State ---
  const [activeRowMenuId, setActiveRowMenuId] = useState<string | null>(null);

  // --- Modal Toggle States ---
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showReconcileModal, setShowReconcileModal] = useState(false);
  const [showToast, setShowToast] = useState<string | null>(null);

  // --- Filtering States ---
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // --- Pagination States ---
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // --- Form States (Image 1 Layout) ---
  const [formBankName, setFormBankName] = useState("");
  const [formIFSC, setFormIFSC] = useState("");
  const [formAccountType, setFormAccountType] = useState<"Savings" | "Current" | "Overdraft">("Savings");
  const [formBranch, setFormBranch] = useState("");
  const [formBranchAddress, setFormBranchAddress] = useState("");
  const [formCity, setFormCity] = useState("");
  const [formState, setFormState] = useState("");
  const [formPincode, setFormPincode] = useState("");
  const [formCountry, setFormCountry] = useState("India");

  const [formAccountHolderName, setFormAccountHolderName] = useState("");
  const [formAccountNo, setFormAccountNo] = useState("");
  const [formAccountNoConfirm, setFormAccountNoConfirm] = useState("");
  const [formOpeningBalance, setFormOpeningBalance] = useState("0.00");
  const [formCurrency, setFormCurrency] = useState("Indian Rupee (INR)");
  const [formNickname, setFormNickname] = useState("");

  const [formPurpose, setFormPurpose] = useState("");
  const [formIsDefault, setFormIsDefault] = useState(false);
  const [formStatus, setFormStatus] = useState<"Active" | "Inactive">("Active");
  const [formNotes, setFormNotes] = useState("");

  // Verification state for IFSC
  const [isIfscVerified, setIsIfscVerified] = useState(false);

  // --- Form States for Bank Transfer ---
  const [transferFrom, setTransferFrom] = useState("");
  const [transferTo, setTransferTo] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [transferRemarks, setTransferRemarks] = useState("");

  // --- Form States for Reconciliation ---
  const [reconcileAccount, setReconcileAccount] = useState("");
  const [reconcileDate, setReconcileDate] = useState("2025-05-22");
  const [statementBalance, setStatementBalance] = useState("");
  const [reconcileRemarks, setReconcileRemarks] = useState("");

  // --- Autoclose Dropdown on click outside ---
  useEffect(() => {
    const handleOutsideClick = () => {
      setActiveRowMenuId(null);
    };
    if (activeRowMenuId) {
      window.addEventListener("click", handleOutsideClick);
    }
    return () => window.removeEventListener("click", handleOutsideClick);
  }, [activeRowMenuId]);

  // Trigger Toast Notification
  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 4000);
  };

  // IFSC verification simulation
  const handleVerifyIFSC = () => {
    if (!formIFSC || formIFSC.length < 4) {
      alert("Please enter a valid IFSC code (minimum 4 characters).");
      return;
    }
    const prefix = formIFSC.substring(0, 4).toUpperCase();
    const foundBank = KNOWN_BANKS.find((b) => b.code === prefix);

    if (foundBank) {
      setFormBankName(foundBank.name);
      setFormBranch("Main branch office");
      setFormBranchAddress(`Zone-${prefix}, Central commercial complex`);
      setFormCity("New Delhi");
      setFormState("Delhi");
      setFormPincode("110001");
      setIsIfscVerified(true);
      triggerToast(`IFSC Verified successfully for ${foundBank.name}.`);
    } else {
      alert("IFSC prefix not recognized, but you can manually fill the details.");
      setIsIfscVerified(true);
    }
  };

  // --- Dynamic Stats calculations ---
  const stats = useMemo(() => {
    let totalAcc = accounts.length;
    let totalBal = 0;
    let inBank = 0;
    let inTransit = 0;
    let overdrawnCount = 0;
    let activeCount = 0;
    let inactiveCount = 0;

    accounts.forEach((acc) => {
      totalBal += acc.balance;
      inBank += acc.clearedBalance;
      inTransit += acc.inTransitBalance;

      if (acc.balance < 0 || acc.status === "Overdrawn") {
        overdrawnCount++;
      }
      if (acc.status === "Active") {
        activeCount++;
      } else if (acc.status === "Inactive") {
        inactiveCount++;
      }
    });

    return {
      totalAccounts: totalAcc,
      totalBalance: totalBal,
      inBank: inBank,
      inTransitBalance: inTransit,
      overdrawnCount: overdrawnCount,
      activeAccounts: activeCount,
      inactiveAccounts: inactiveCount
    };
  }, [accounts]);

  // Donut chart calculations: Balance by Account Type
  const donutData = useMemo(() => {
    let savingsBal = 0;
    let savingsCount = 0;
    let currentBal = 0;
    let currentCount = 0;
    let overdrawnBal = 0;
    let overdrawnCount = 0;

    accounts.forEach((acc) => {
      if (acc.status === "Overdrawn") {
        overdrawnBal += acc.balance;
        overdrawnCount++;
      }
      if (acc.accountType === "Savings") {
        savingsBal += acc.balance > 0 ? acc.balance : 0;
        savingsCount++;
      } else {
        currentBal += acc.balance > 0 ? acc.balance : 0;
        currentCount++;
      }
    });

    const grandTotal = (savingsBal + currentBal + Math.abs(overdrawnBal)) || 1;

    return {
      savingsBalance: savingsBal,
      savingsCount,
      currentBalance: currentBal,
      currentCount,
      overdrawnBalance: overdrawnBal,
      overdrawnCount,
      grandTotal,
      savingsPercent: ((savingsBal / grandTotal) * 100).toFixed(1),
      currentPercent: ((currentBal / grandTotal) * 100).toFixed(1),
      overdrawnPercent: ((Math.abs(overdrawnBal) / grandTotal) * 100).toFixed(1)
    };
  }, [accounts]);

  // --- Filters ---
  const filteredAccounts = useMemo(() => {
    return accounts.filter((acc) => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        acc.bankName.toLowerCase().includes(query) ||
        acc.accountNo.includes(query) ||
        acc.ifsc.toLowerCase().includes(query) ||
        acc.branch.toLowerCase().includes(query) ||
        acc.city.toLowerCase().includes(query);

      const matchesType = typeFilter === "All" || acc.accountType === typeFilter;
      const matchesStatus = statusFilter === "All" || acc.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [accounts, searchQuery, typeFilter, statusFilter]);

  // --- Pagination ---
  const paginatedAccounts = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredAccounts.slice(startIndex, startIndex + pageSize);
  }, [filteredAccounts, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredAccounts.length / pageSize) || 1;

  // Currency Formatter
  function formatCurrency(val: number) {
    const isNegative = val < 0;
    const absVal = Math.abs(val);
    const formatted = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(absVal);
    return isNegative ? `-${formatted}` : formatted;
  };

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
  const handleOpenAdd = () => {
    setFormBankName("");
    setFormIFSC("");
    setFormAccountType("Savings");
    setFormBranch("");
    setFormBranchAddress("");
    setFormCity("");
    setFormState("");
    setFormPincode("");
    setFormCountry("India");
    setFormAccountHolderName("");
    setFormAccountNo("");
    setFormAccountNoConfirm("");
    setFormOpeningBalance("0.00");
    setFormCurrency("Indian Rupee (INR)");
    setFormNickname("");
    setFormPurpose("");
    setFormIsDefault(false);
    setFormStatus("Active");
    setFormNotes("");
    setIsIfscVerified(false);
    setView("new-account");
  };

  const handleOpenEdit = (acc: BankAccount) => {
    setSelectedAccount(acc);
    setFormBankName(acc.bankName);
    setFormIFSC(acc.ifsc);
    setFormAccountType(acc.accountType);
    setFormBranch(acc.branch);
    setFormBranchAddress(acc.address || "");
    setFormCity(acc.city);
    setFormState(acc.state || "");
    setFormPincode(acc.pincode || "");
    setFormCountry(acc.country || "India");
    setFormAccountHolderName(acc.accountHolderName || "");
    setFormAccountNo(acc.accountNo);
    setFormAccountNoConfirm(acc.accountNo);
    setFormOpeningBalance(acc.clearedBalance.toString());
    setFormCurrency(acc.currency || "Indian Rupee (INR)");
    setFormNickname(acc.nickname || "");
    setFormPurpose(acc.purpose || "");
    setFormIsDefault(acc.isDefault || false);
    setFormStatus(acc.status === "Inactive" ? "Inactive" : "Active");
    setFormNotes(acc.notes || "");
    setIsIfscVerified(true);
    setView("edit-account");
  };

  const handleDeleteAccount = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete bank account ${name}?`)) {
      supabase.from("bank_accounts").delete().eq("id", id).then(({ error }) => {
        if (error) {
          console.warn("Failed to delete from Supabase bank_accounts:", error.message);
        }
      });
      setAccounts((prev) => prev.filter((acc) => acc.id !== id));
      triggerToast(`Bank account ${name} deleted successfully.`);
    }
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formBankName || !formAccountNo || !formIFSC || !formBranch || !formCity || !formAccountHolderName) {
      alert("Please fill in all required fields.");
      return;
    }

    if (formAccountNo !== formAccountNoConfirm) {
      alert("Account numbers do not match.");
      return;
    }

    const cleared = parseFloat(formOpeningBalance) || 0;
    const transit = 0; // default for new
    const balance = cleared + transit;

    const computedStatus = balance < 0 ? "Overdrawn" : (formStatus === "Inactive" ? "Inactive" : "Active");

    if (view === "new-account") {
      const newAcc: BankAccount = {
        id: `ACC-0${accounts.length + 1}`,
        bankName: formBankName,
        accountNo: formAccountNo,
        accountType: formAccountType,
        ifsc: formIFSC.toUpperCase(),
        branch: formBranch,
        address: formBranchAddress,
        city: formCity,
        state: formState,
        pincode: formPincode,
        country: formCountry,
        accountHolderName: formAccountHolderName,
        currency: formCurrency,
        nickname: formNickname,
        purpose: formPurpose,
        isDefault: formIsDefault,
        notes: formNotes,
        balance: balance,
        clearedBalance: cleared,
        inTransitBalance: transit,
        status: computedStatus,
        lastReconciledDate: new Date().toISOString().split("T")[0],
        lastReconciledBy: "Amit Kumar"
      };

      supabase.from("bank_accounts").insert([{
        id: newAcc.id,
        bank_name: newAcc.bankName,
        account_no: newAcc.accountNo,
        account_type: newAcc.accountType,
        ifsc: newAcc.ifsc,
        branch: newAcc.branch,
        address: newAcc.address,
        city: newAcc.city,
        state: newAcc.state,
        pincode: newAcc.pincode,
        country: newAcc.country,
        account_holder_name: newAcc.accountHolderName,
        currency: newAcc.currency,
        nickname: newAcc.nickname,
        purpose: newAcc.purpose,
        is_default: newAcc.isDefault,
        notes: newAcc.notes,
        balance: newAcc.balance,
        cleared_balance: newAcc.clearedBalance,
        in_transit_balance: newAcc.inTransitBalance,
        status: newAcc.status,
        last_reconciled_date: newAcc.lastReconciledDate,
        last_reconciled_by: newAcc.lastReconciledBy
      }]).then(({ error }) => {
        if (error) {
          console.warn("Failed to insert into Supabase bank_accounts:", error.message);
        }
      });

      setAccounts((prev) => [...prev, newAcc]);
      triggerToast(`Bank account ${formBankName} added successfully.`);
    } else {
      if (selectedAccount?.id) {
        supabase.from("bank_accounts").update({
          bank_name: formBankName,
          account_no: formAccountNo,
          account_type: formAccountType,
          ifsc: formIFSC.toUpperCase(),
          branch: formBranch,
          address: formBranchAddress,
          city: formCity,
          state: formState,
          pincode: formPincode,
          country: formCountry,
          account_holder_name: formAccountHolderName,
          currency: formCurrency,
          nickname: formNickname,
          purpose: formPurpose,
          is_default: formIsDefault,
          notes: formNotes,
          balance: balance,
          cleared_balance: cleared,
          status: computedStatus
        }).eq("id", selectedAccount.id).then(({ error }) => {
          if (error) {
            console.warn("Failed to update in Supabase bank_accounts:", error.message);
          }
        });
      }

      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === selectedAccount?.id
            ? {
                ...acc,
                bankName: formBankName,
                accountNo: formAccountNo,
                accountType: formAccountType,
                ifsc: formIFSC.toUpperCase(),
                branch: formBranch,
                address: formBranchAddress,
                city: formCity,
                state: formState,
                pincode: formPincode,
                country: formCountry,
                accountHolderName: formAccountHolderName,
                currency: formCurrency,
                nickname: formNickname,
                purpose: formPurpose,
                isDefault: formIsDefault,
                notes: formNotes,
                balance: balance,
                clearedBalance: cleared,
                status: computedStatus
              }
            : acc
        )
      );
      triggerToast(`Bank account details for ${formBankName} updated.`);
    }

    setView("dashboard");
    setSelectedAccount(null);
  };

  // Handle Money Transfer
  const handleBankTransfer = (e: React.FormEvent) => {
    e.preventDefault();

    if (!transferFrom || !transferTo || !transferAmount) {
      alert("Please fill in all required fields.");
      return;
    }

    if (transferFrom === transferTo) {
      alert("Source and Destination bank accounts cannot be the same.");
      return;
    }

    const amount = parseFloat(transferAmount) || 0;
    if (amount <= 0) {
      alert("Please enter a positive transfer amount.");
      return;
    }

    const sourceAcc = accounts.find((a) => a.id === transferFrom);
    if (!sourceAcc || sourceAcc.clearedBalance < amount) {
      alert("Insufficient cleared balance in source bank account.");
      return;
    }

    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === transferFrom) {
          const cleared = acc.clearedBalance - amount;
          const balance = cleared + acc.inTransitBalance;
          return {
            ...acc,
            clearedBalance: cleared,
            balance: balance,
            status: balance < 0 ? "Overdrawn" : acc.status
          };
        }
        if (acc.id === transferTo) {
          const cleared = acc.clearedBalance + amount;
          const balance = cleared + acc.inTransitBalance;
          return {
            ...acc,
            clearedBalance: cleared,
            balance: balance,
            status: balance < 0 ? "Overdrawn" : acc.status
          };
        }
        return acc;
      })
    );

    // Simulate logs in mock transactions
    const fromName = accounts.find((a) => a.id === transferFrom)?.bankName;
    const toName = accounts.find((a) => a.id === transferTo)?.bankName;

    if (MOCK_TRANSACTIONS[transferFrom]) {
      MOCK_TRANSACTIONS[transferFrom].unshift({
        id: `TX-${Math.floor(100 + Math.random() * 900)}`,
        date: new Date().toISOString().split("T")[0],
        description: `Bank transfer to ${toName}`,
        referenceNo: `TRF/${Math.floor(1000 + Math.random() * 9000)}`,
        amount: amount,
        type: "Debit",
        status: "Cleared"
      });
    }
    if (MOCK_TRANSACTIONS[transferTo]) {
      MOCK_TRANSACTIONS[transferTo].unshift({
        id: `TX-${Math.floor(100 + Math.random() * 900)}`,
        date: new Date().toISOString().split("T")[0],
        description: `Bank transfer from ${fromName}`,
        referenceNo: `TRF/${Math.floor(1000 + Math.random() * 9000)}`,
        amount: amount,
        type: "Credit",
        status: "Cleared"
      });
    }

    setShowTransferModal(false);
    setTransferAmount("");
    setTransferRemarks("");
    triggerToast(`Transferred ${formatCurrency(amount)} successfully.`);
  };

  // Handle Reconciliation Payout
  const handleReconcile = (e: React.FormEvent) => {
    e.preventDefault();

    if (!reconcileAccount || !statementBalance) {
      alert("Please fill in statement closing balance.");
      return;
    }

    const stmtVal = parseFloat(statementBalance) || 0;
    const targetAcc = accounts.find((a) => a.id === reconcileAccount);

    if (!targetAcc) return;

    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === reconcileAccount
          ? {
              ...acc,
              clearedBalance: stmtVal,
              balance: stmtVal + acc.inTransitBalance,
              lastReconciledDate: reconcileDate,
              lastReconciledBy: "Amit Kumar",
              status: stmtVal + acc.inTransitBalance < 0 ? "Overdrawn" : "Active"
            }
          : acc
      )
    );

    setShowReconcileModal(false);
    setStatementBalance("");
    setReconcileRemarks("");
    triggerToast(`Reconciliation saved for ${targetAcc.bankName}.`);
  };

    const handleDownloadLead = (rec: BankAccount) => {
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
    doc.text("ACCOUNT STATEMENT", 105, 27);
    
    // --- Metadata Details ---
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(9);
    
    // Left: Bank Info
    doc.setFont("helvetica", "bold");
    doc.text(rec.bankName, 20, 55);
    doc.setFont("helvetica", "normal");
    doc.text(`Branch: ${rec.branch}, ${rec.city}`, 20, 60);
    doc.text(`IFSC: ${rec.ifsc}`, 20, 65);
    doc.text(`Account Holder: ${rec.accountHolderName || "EduCRM Tuition A/c"}`, 20, 70);
    
    // Right: Account Details
    doc.setFont("helvetica", "bold");
    doc.text("Account details:", 140, 55);
    doc.setFont("helvetica", "normal");
    doc.text(`Account No:    ${rec.accountNo}`, 140, 60);
    doc.text(`Account Type:  ${rec.accountType}`, 140, 65);
    doc.text(`Currency:      ${rec.currency || "INR"}`, 140, 70);
    
    doc.setDrawColor(226, 232, 240);
    doc.line(20, 80, 190, 80);
    
    // --- Account Balances ---
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("ACCOUNT BALANCES:", 20, 92);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`Cleared Balance:    ${formatCurrency(rec.clearedBalance)}`, 20, 98);
    doc.text(`In-Transit Balance: ${formatCurrency(rec.inTransitBalance)}`, 20, 103);
    
    doc.setFont("helvetica", "bold");
    doc.text(`Total Balance:      ${formatCurrency(rec.balance)}`, 20, 108);
    
    // --- Status Badge ---
    let badgeColor = [71, 85, 105]; // grey
    if (rec.status === "Active") badgeColor = [16, 185, 129];
    else if (rec.status === "Inactive") badgeColor = [245, 158, 11];
    else if (rec.status === "Overdrawn") badgeColor = [239, 68, 68];
    
    doc.setFillColor(badgeColor[0], badgeColor[1], badgeColor[2]);
    doc.rect(140, 94, 50, 18, "F");
    doc.setFont("helvetica", "bold");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.text(rec.status.toUpperCase(), 165, 105, { align: "center" });
    
    // --- Recent Transactions Table ---
    let tableY = 125;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text("RECENT TRANSACTIONS", 20, tableY - 4);
    
    doc.setFillColor(248, 250, 252);
    doc.rect(20, tableY, 170, 8, "F");
    
    doc.setFont("helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(9);
    doc.text("Date", 24, tableY + 5.5);
    doc.text("Particulars / Ref No.", 55, tableY + 5.5);
    doc.text("Type", 125, tableY + 5.5);
    doc.text("Amount (INR)", 185, tableY + 5.5, { align: "right" });
    
    doc.setDrawColor(226, 232, 240);
    doc.line(20, tableY + 8, 190, tableY + 8);
    
    const txs = MOCK_TRANSACTIONS[rec.id] || [];
    let rowY = tableY + 8;
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    
    if (txs.length > 0) {
      txs.forEach((tx) => {
        doc.setTextColor(15, 23, 42);
        doc.text(tx.date, 24, rowY + 6.5);
        doc.text(`${tx.description} (${tx.referenceNo})`, 55, rowY + 6.5);
        doc.text(tx.type, 125, rowY + 6.5);
        
        if (tx.type === "Credit") {
          doc.setTextColor(16, 185, 129); // green
        } else {
          doc.setTextColor(239, 68, 68); // red
        }
        
        doc.setFont("helvetica", "bold");
        doc.text(`${tx.type === "Credit" ? "+" : "-"}${formatCurrency(tx.amount)}`, 185, rowY + 6.5, { align: "right" });
        doc.setFont("helvetica", "normal");
        
        doc.setDrawColor(241, 245, 249);
        doc.line(20, rowY + 10, 190, rowY + 10);
        rowY += 10;
      });
    } else {
      doc.setTextColor(148, 163, 184);
      doc.text("No transactions recorded for this account.", 105, rowY + 8, { align: "center" });
      rowY += 15;
    }
    
    // --- Terms ---
    let summaryY = rowY + 15;
    doc.setTextColor(148, 163, 184);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("Verification & Authorization:", 20, summaryY);
    doc.text("1. This is a computer generated document. No signature is required.", 20, summaryY + 5);
    doc.text("2. Cleared Balance reflects all reconciled items up to the last reconcile date.", 20, summaryY + 9);
    
    doc.setDrawColor(241, 245, 249);
    doc.line(20, 275, 190, 275);
    doc.text("VIP Academy Accounts Team • accounts@vipacademy.com", 105, 281, { align: "center" });
    
    doc.save(`Bank_Statement_${rec.id}.pdf`);
  };

  const handleExport = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      ["Bank Name,Account No,Account Type,IFSC,Branch,Balance,Cleared Balance,In Transit,Status"]
        .concat(
          accounts.map(
            (acc) =>
              `"${acc.bankName}","${acc.accountNo}","${acc.accountType}","${acc.ifsc}","${acc.branch}",${acc.balance},${acc.clearedBalance},${acc.inTransitBalance},"${acc.status}"`
          )
        )
        .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Bank_Accounts_Report_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast("Bank Accounts report exported successfully.");
  };

  // Custom SVG Donut Chart
  const renderDonutChart = () => {
    const r = 35;
    const circ = 2 * Math.PI * r;

    const savingsVal = Math.max(0, donutData.savingsBalance);
    const currentVal = Math.max(0, donutData.currentBalance);
    const overVal = Math.max(0, Math.abs(donutData.overdrawnBalance));
    const totalVal = savingsVal + currentVal + overVal || 1;

    const savingsPct = savingsVal / totalVal;
    const currentPct = currentVal / totalVal;
    const overPct = overVal / totalVal;

    const savingsStroke = circ * savingsPct;
    const currentStroke = circ * currentPct;
    const overStroke = circ * overPct;

    const savingsOffset = circ;
    const currentOffset = circ - savingsStroke;
    const overOffset = circ - savingsStroke - currentStroke;

    return (
      <svg viewBox="0 0 100 100" className="w-40 h-40 transform -rotate-90">
        <circle cx="50" cy="50" r={r} fill="transparent" stroke="#f1f5f9" strokeWidth="11" />
        {savingsVal > 0 && (
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="transparent"
            stroke="#10b981"
            strokeWidth="11"
            strokeDasharray={`${savingsStroke} ${circ}`}
            strokeDashoffset={savingsOffset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        )}
        {currentVal > 0 && (
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="transparent"
            stroke="#3b82f6"
            strokeWidth="11"
            strokeDasharray={`${currentStroke} ${circ}`}
            strokeDashoffset={currentOffset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        )}
        {overVal > 0 && (
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="transparent"
            stroke="#ef4444"
            strokeWidth="11"
            strokeDasharray={`${overStroke} ${circ}`}
            strokeDashoffset={overOffset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        )}
        <g className="transform rotate-90 origin-center text-center">
          <text x="50" y="47" textAnchor="middle" className="text-[7.5px] font-extrabold fill-slate-800 font-sans">
            1.25 Cr
          </text>
          <text x="50" y="55" textAnchor="middle" className="text-[5px] font-extrabold fill-slate-400 font-sans tracking-wide uppercase">
            Total
          </text>
        </g>
      </svg>
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Toast Banner */}
      {showToast && (
        <div className="fixed top-20 right-6 bg-slate-900/90 text-white backdrop-blur-md px-4 py-3 rounded-2xl flex items-center gap-2.5 shadow-2xl border border-slate-700/50 z-50 animate-bounce animate-duration-1000">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="text-[12px] font-bold tracking-wide">{showToast}</span>
        </div>
      )}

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
                <span className="text-slate-600 font-bold">Bank Accounts</span>
              </div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight font-sora mt-2">Bank Accounts</h1>
              <p className="text-[12px] text-slate-400 font-semibold mt-1">
                Manage all bank accounts used in your organization.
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
              else if (idx === 2) hoverBorderClass = "hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5";
              else if (idx === 3) hoverBorderClass = "hover:border-amber-300 hover:shadow-md hover:shadow-amber-500/5";
              else if (idx === 4) hoverBorderClass = "hover:border-rose-300 hover:shadow-md hover:shadow-rose-500/5";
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
              isSidePanelOpen && selectedAccount ? "w-full lg:w-2/3" : "w-full"
            )}>
              
              {/* Ribbon Header tabs and Search bar */}
              <div className="border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between px-4 gap-4 py-1.5 bg-slate-50/10">
                <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pt-1">
                  {["All Accounts", "Active", "Inactive", "Overdrawn"].map((tab) => {
                    const isSelected = activeTab === (tab === "Active" ? "Active" : tab === "Inactive" ? "Inactive" : tab === "Overdrawn" ? "Overdrawn" : "All Accounts");
                    return (
                      <button
                        key={tab}
                        onClick={() => {
                          setActiveTab(tab === "Active" ? "Active" : tab === "Inactive" ? "Inactive" : tab === "Overdrawn" ? "Overdrawn" : "All Accounts");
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
                      placeholder="Search accounts..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-full pl-9 pr-4 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                    />
                  </div>
                  
                  <button
                    onClick={handleOpenAdd}
                    className="flex items-center gap-1 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[12px] font-semibold transition shrink-0 cursor-pointer shadow-sm shadow-indigo-600/10"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Bank Account</span>
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/60 border-b border-slate-100 text-[12px] font-semibold text-slate-500">
                      <th className="p-3 pl-4">Bank Details</th>
                      <th className="p-3">Account Details</th>
                      <th className="p-3">Branch</th>
                      <th className="p-3">Balance (₹)</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Last Reconciled</th>
                      <th className="p-3 text-center">Download Report</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[12px] font-semibold">
                    {paginatedAccounts.length > 0 ? (
                      paginatedAccounts.map((acc) => (
                        <tr
                          key={acc.id}
                          onClick={() => {
                            setSelectedAccount(acc);
                            setIsSidePanelOpen(true);
                          }}
                          className={cn(
                            "hover:bg-slate-50/40 transition-colors cursor-pointer",
                            selectedAccount?.id === acc.id && isSidePanelOpen ? "bg-indigo-50/30" : ""
                          )}
                        >
                          <td className="p-3 pl-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0">
                                <span className="font-bold text-indigo-600 text-xs">{acc.bankName.charAt(0)}</span>
                              </div>
                              <div>
                                <span className="text-slate-900 block leading-tight">{acc.bankName}</span>
                                <span className="text-[10px] text-slate-400 block tracking-wider font-extrabold uppercase">{acc.ifsc}</span>
                              </div>
                            </div>
                          </td>
                          <td className="p-3">
                            <div>
                              <span className="text-slate-700 block font-mono text-[11px]">{acc.accountNo}</span>
                              <span className="text-[10px] text-slate-400 block">{acc.accountType}</span>
                            </div>
                          </td>
                          <td className="p-3 text-slate-700">
                            <div>
                              <span>{acc.branch}</span>
                              <span className="text-[10px] text-slate-400 block">{acc.city}</span>
                            </div>
                          </td>
                          <td className="p-3 text-slate-900 font-bold">
                            ₹ {acc.balance.toLocaleString("en-IN")}
                          </td>
                          <td className="p-3">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[11px] border ${
                                acc.status === "Active"
                                  ? "bg-green-50 text-green-700 border-green-200"
                                  : acc.status === "Inactive"
                                  ? "bg-slate-100 text-slate-500 border border-slate-200"
                                  : "bg-rose-50 text-rose-700 border-rose-200"
                              }`}
                            >
                              {acc.status}
                            </span>
                          </td>
                          <td className="p-3">
                            <div>
                              <span className="text-slate-700 block">{formatDateString(acc.lastReconciledDate)}</span>
                              <span className="text-[10px] text-slate-400 block">by {acc.lastReconciledBy}</span>
                            </div>
                          </td>
                          <td className="p-3" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center">
                              <button
                                onClick={() => handleDownloadLead(acc)}
                                className="p-1.5 hover:text-emerald-600 hover:bg-slate-100 rounded transition-colors text-slate-400 cursor-pointer"
                                title="Download Report"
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
                          No matching accounts found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Footer Pagination */}
              <div className="p-4 border-t border-slate-100 flex items-center justify-between flex-wrap gap-3 mt-auto">
                <div className="text-[12px] font-medium text-slate-500">
                  Showing <span className="font-semibold text-slate-800">1 to {filteredAccounts.length}</span> of {filteredAccounts.length} accounts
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
                    disabled={currentPage * pageSize >= filteredAccounts.length}
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                    className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Side Details Panel */}
            {isSidePanelOpen && selectedAccount && (
              <div className="w-full lg:w-1/3 bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden animate-in slide-in-from-right duration-300 sticky top-6 text-left">
                {/* Header */}
                <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-[13px] font-bold text-slate-800 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-indigo-600" />
                    <span>Account Details</span>
                  </h3>
                  <button
                    onClick={() => setIsSidePanelOpen(false)}
                    className="p-1 hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-5 space-y-5 text-[12px] font-semibold text-slate-700 max-h-[80vh] overflow-y-auto">
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center font-bold text-indigo-700 text-sm shrink-0">
                      {selectedAccount.bankName.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900 text-sm truncate">{selectedAccount.bankName}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">{selectedAccount.accountNo} ({selectedAccount.accountType})</p>
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">IFSC Code</span>
                      <span className="text-slate-800 font-mono">{selectedAccount.ifsc}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Branch</span>
                      <span className="text-slate-800">{selectedAccount.branch}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">City</span>
                      <span className="text-slate-800">{selectedAccount.city}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Total Balance</span>
                      <span className="text-slate-900 font-bold">₹ {selectedAccount.balance.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">Cleared Balance</span>
                      <span className="text-emerald-600 font-bold">₹ {selectedAccount.clearedBalance.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-50">
                      <span className="text-slate-400 font-normal">In Transit</span>
                      <span className="text-amber-600 font-bold">₹ {selectedAccount.inTransitBalance.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-400 font-normal">Status</span>
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] border ${
                          selectedAccount.status === "Active"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : selectedAccount.status === "Inactive"
                            ? "bg-slate-100 text-slate-500 border-slate-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {selectedAccount.status}
                      </span>
                    </div>
                  </div>

                  {/* Transaction Statement preview */}
                  <div className="pt-4 border-t border-slate-100">
                    <h5 className="font-bold text-slate-800 mb-2">Recent Transactions</h5>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {(MOCK_TRANSACTIONS[selectedAccount.id] || []).map((tx) => (
                        <div key={tx.id} className="p-2 border border-slate-50 rounded-lg text-[11px] flex justify-between items-start bg-slate-50/20">
                          <div>
                            <span className="font-bold text-slate-800 block leading-tight">{tx.description}</span>
                            <span className="text-[10px] text-slate-400">{tx.date} • {tx.referenceNo}</span>
                          </div>
                          <span className={`font-bold ${tx.type === "Credit" ? "text-emerald-650" : "text-rose-650"}`}>
                            {tx.type === "Credit" ? "+" : "-"}{formatCurrency(tx.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action buttons inside detail view */}
                  <div className="pt-4 flex gap-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleDownloadLead(selectedAccount)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Statement</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(selectedAccount)}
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

      {/* ---------------------------------------------------- */}
      {/* 4. BANK TRANSFER QUICK ACTION MODAL                  */}
      {/* ---------------------------------------------------- */}
      {showTransferModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleBankTransfer}
            className="bg-white border border-slate-200 rounded-2xl max-w-md w-full shadow-2xl flex flex-col overflow-hidden animate-scaleUp text-[12px] font-semibold text-slate-700"
          >
            {/* Modal Header */}
            <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Send className="w-5 h-5 text-cyan-600" />
                <h3 className="text-[14px] font-black text-slate-800 font-sora">Bank Transfer</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowTransferModal(false)}
                className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {/* From Account */}
              <div className="space-y-1.5">
                <label className="block text-slate-600 font-bold">Transfer From (Source Bank) <span className="text-rose-500">*</span></label>
                <select
                  value={transferFrom}
                  onChange={(e) => setTransferFrom(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-violet-500"
                >
                  {accounts
                    .filter((a) => a.status === "Active")
                    .map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.bankName} - Bal: {formatCurrency(acc.clearedBalance)} (Cleared)
                      </option>
                    ))}
                </select>
              </div>

              {/* To Account */}
              <div className="space-y-1.5">
                <label className="block text-slate-600 font-bold">Transfer To (Destination Bank) <span className="text-rose-500">*</span></label>
                <select
                  value={transferTo}
                  onChange={(e) => setTransferTo(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-violet-500"
                >
                  {accounts
                    .filter((a) => a.status === "Active")
                    .map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.bankName} - Bal: {formatCurrency(acc.clearedBalance)}
                      </option>
                    ))}
                </select>
              </div>

              {/* Amount */}
              <div className="space-y-1.5">
                <label className="block text-slate-600 font-bold">Amount to Transfer (₹) <span className="text-rose-500">*</span></label>
                <input
                  type="number"
                  placeholder="e.g. 50000"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-violet-500 font-medium"
                />
              </div>

              {/* Remarks */}
              <div className="space-y-1.5">
                <label className="block text-slate-600 font-bold">Remarks</label>
                <textarea
                  placeholder="e.g. Fund relocation for quarterly expenditures"
                  value={transferRemarks}
                  onChange={(e) => setTransferRemarks(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-violet-500 font-medium"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4.5 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50">
              <button
                type="button"
                onClick={() => setShowTransferModal(false)}
                className="px-5 py-2 border border-slate-200 bg-white rounded-xl text-slate-600 hover:bg-slate-50 font-bold transition shadow-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-cyan-600 text-white rounded-xl font-bold hover:bg-cyan-700 transition shadow-md shadow-cyan-200 cursor-pointer"
              >
                Execute Transfer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* 5. RECONCILIATION QUICK ACTION MODAL                 */}
      {/* ---------------------------------------------------- */}
      {showReconcileModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleReconcile}
            className="bg-white border border-slate-200 rounded-2xl max-w-md w-full shadow-2xl flex flex-col overflow-hidden animate-scaleUp text-[12px] font-semibold text-slate-700"
          >
            {/* Modal Header */}
            <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="text-[14px] font-black text-slate-800 font-sora">Bank Account Reconciliation</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowReconcileModal(false)}
                className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {/* Account Selection */}
              <div className="space-y-1.5">
                <label className="block text-slate-600 font-bold">Select Bank Account <span className="text-rose-500">*</span></label>
                <select
                  value={reconcileAccount}
                  onChange={(e) => setReconcileAccount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-violet-500"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.bankName} - Book Balance: {formatCurrency(acc.balance)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div className="space-y-1.5">
                <label className="block text-slate-600 font-bold">Reconciliation Date <span className="text-rose-500">*</span></label>
                <input
                  type="date"
                  value={reconcileDate}
                  onChange={(e) => setReconcileDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-violet-500 font-medium"
                />
              </div>

              {/* Statement balance */}
              <div className="space-y-1.5">
                <label className="block text-slate-600 font-bold">Statement Closing Balance (₹) <span className="text-rose-500">*</span></label>
                <input
                  type="number"
                  placeholder="Enter ending balance as per Bank statement"
                  value={statementBalance}
                  onChange={(e) => setStatementBalance(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-violet-500 font-medium"
                />
              </div>

              {/* Remarks */}
              <div className="space-y-1.5">
                <label className="block text-slate-600 font-bold">Reconciliation Notes / Remarks</label>
                <textarea
                  placeholder="Write ledger adjustments, interest earned, or transit records adjustments here..."
                  value={reconcileRemarks}
                  onChange={(e) => setReconcileRemarks(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-violet-500 font-medium"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4.5 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50">
              <button
                type="button"
                onClick={() => setShowReconcileModal(false)}
                className="px-5 py-2 border border-slate-200 bg-white rounded-xl text-slate-605 hover:bg-slate-50 font-bold transition shadow-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-750 transition shadow-md shadow-emerald-205 cursor-pointer"
              >
                Save Reconciliation
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

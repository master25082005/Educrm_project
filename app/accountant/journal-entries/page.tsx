"use client";

import { jsPDF } from "jspdf";
import { supabase } from "@/lib/supabaseClient";
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

import React, { useState, useEffect } from "react";
import {
    FileText,
    TrendingDown,
    TrendingUp,
    Scale,
    AlertCircle,
    Download,
    Plus,
    Search,
    SlidersHorizontal,
    Calendar,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Eye,
    MoreHorizontal,
    MoreVertical,
    PieChart,
    Zap,
    Info,
    Edit,
    Trash2,
    X
} from "lucide-react";

// Mock Data representing the full table item set from the dashboard image
const initialJournalEntries = [
    { id: "JE/2025-26/00086", date: "May 22, 2025", reference: "—", description: "Closing entry for cash book", debit: 25680, credit: 25680, status: "Balanced" },
    { id: "JE/2025-26/00085", date: "May 21, 2025", reference: "ADJ/2025/007", description: "Accrued salary adjustment", debit: 18500, credit: 18500, status: "Balanced" },
    { id: "JE/2025-26/00084", date: "May 20, 2025", reference: "BNK/2025/052", description: "Bank charges", debit: 850, credit: 850, status: "Balanced" },
    { id: "JE/2025-26/00083", date: "May 19, 2025", reference: "—", description: "Depreciation for May 2025", debit: 12450, credit: 12450, status: "Balanced" },
    { id: "JE/2025-26/00082", date: "May 18, 2025", reference: "REC/2025/118", description: "Fee receipt adjustment", debit: 14600, credit: 14600, status: "Balanced" },
    { id: "JE/2025-26/00081", date: "May 16, 2025", reference: "EXP/2025/211", description: "Office supplies expense", debit: 3250, credit: 3250, status: "Balanced" },
    { id: "JE/2025-26/00080", date: "May 15, 2025", reference: "PAY/2025/187", description: "Salary payment entry", debit: 78930, credit: 78930, status: "Balanced" },
    { id: "JE/2025-26/00079", date: "May 12, 2025", reference: "—", description: "Opening entry for cash book", debit: 18450, credit: 18450, status: "Balanced" },
    { id: "JE/2025-26/00078", date: "May 10, 2025", reference: "BNK/2025/049", description: "Interest income", debit: 2850, credit: 2850, status: "Balanced" },
    { id: "JE/2025-26/00077", date: "May 08, 2025", reference: "REC/2025/110", description: "Student fee receipt", debit: 46750, credit: 46750, status: "Balanced" },
];

export default function JournalEntriesPage() {
    const [activeTab, setActiveTab] = useState("All Entries");
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<any | null>(null);
    const [journalEntries, setJournalEntries] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("All Status");
    const [entriesPerPage, setEntriesPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const [infoModalData, setInfoModalData] = useState<any | null>(null);
    const [editModalData, setEditModalData] = useState<any | null>(null);
    const [editDescription, setEditDescription] = useState("");
    const [editDebit, setEditDebit] = useState(0);
    const [editCredit, setEditCredit] = useState(0);

    const fetchJournalEntries = async () => {
        try {
            const { data, error } = await supabase
                .from("journal_entries")
                .select("*")
                .order("created_at", { ascending: false });
            if (error) {
                console.warn("Could not fetch journal entries from Supabase:", error.message);
                setJournalEntries([]);
                return;
            }
            setJournalEntries(data || []);
        } catch (err) {
            console.warn("Error fetching journal entries:", err);
            setJournalEntries([]);
        }
    };

    useEffect(() => {
        fetchJournalEntries();
    }, []);

    // Formatting currency in Indian Rupees style matching the screenshot
    function formatCurrency(amount: number) {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        }).format(amount);
    }

    // Dynamic calculations based on state
    const totalEntries = journalEntries.length;
    const totalDebit = journalEntries.reduce((sum, entry) => sum + entry.debit, 0);
    const totalCredit = journalEntries.reduce((sum, entry) => sum + entry.credit, 0);
    const outOfBalance = journalEntries.filter(entry => entry.debit !== entry.credit).length;
    const balancedEntries = journalEntries.filter(entry => entry.debit === entry.credit).length;
    const reconRate = journalEntries.length > 0 ? (balancedEntries / journalEntries.length) * 100 : 100;

    const dynamicKpiData = [
        { label: "Total Entries", value: totalEntries.toString(), change: "", isUp: true, icon: FileText, color: "bg-indigo-50 text-indigo-600 border-indigo-100" },
        { label: "Total Debit", value: formatCurrency(totalDebit), change: "", isUp: true, icon: TrendingUp, color: "bg-emerald-50 text-emerald-600 border-emerald-100" },
        { label: "Total Credit", value: formatCurrency(totalCredit), change: "", isUp: true, icon: TrendingDown, color: "bg-rose-50 text-rose-505 border-rose-105" },
        { label: "Balanced Entries", value: balancedEntries.toString(), change: "", isUp: true, icon: Scale, color: "bg-emerald-50 text-emerald-600 border-emerald-100" },
        { label: "Out of Balance", value: outOfBalance.toString(), change: "", isUp: false, icon: AlertCircle, color: "bg-rose-50 text-rose-600 border-rose-100" },
        { label: "Recon Rate", value: reconRate.toFixed(1) + "%", change: "", isUp: true, icon: Zap, color: "bg-blue-50 text-blue-600 border-blue-100" },
    ];



    const startEdit = (entry: typeof initialJournalEntries[0]) => {
        setEditModalData(entry);
        setEditDescription(entry.description);
        setEditDebit(entry.debit);
        setEditCredit(entry.credit);
    };

    const handleDelete = async (id: string) => {
        if (window.confirm(`Are you sure you want to delete journal entry ${id}?`)) {
            try {
                const { error } = await supabase
                    .from("journal_entries")
                    .delete()
                    .eq("id", id);
                if (error) {
                    alert(`Failed to delete journal entry: ${error.message}`);
                } else {
                    fetchJournalEntries();
                    if (selectedEntry?.id === id) {
                        setSelectedEntry(null);
                        setIsSidePanelOpen(false);
                    }
                }
            } catch (err) {
                console.error("Error deleting journal entry:", err);
            }
        }
        setActiveDropdown(null);
    };

        const handleDownloadLead = (entry: any) => {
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
        doc.text("JOURNAL VOUCHER", 115, 27);
        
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
        doc.text(`Entry No:     ${entry.id}`, 140, 60);
        doc.text(`Entry Date:   ${entry.date}`, 140, 65);
        doc.text(`Reference:    ${entry.reference}`, 140, 70);
        
        doc.setDrawColor(226, 232, 240);
        doc.line(20, 80, 190, 80);
        
        // --- Voucher Particulars Section ---
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.text("TRANSACTION PARTICULARS:", 20, 92);
        
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(15, 23, 42);
        doc.text(entry.description, 20, 98);
        
        // --- Status Badge ---
        let badgeColor = entry.status === "Balanced" ? [16, 185, 129] : [239, 68, 68];
        doc.setFillColor(badgeColor[0], badgeColor[1], badgeColor[2]);
        doc.rect(140, 94, 50, 18, "F");
        doc.setFont("helvetica", "bold");
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(11);
        doc.text(entry.status.toUpperCase(), 165, 105, { align: "center" });
        
        // --- Ledger Table ---
        let tableY = 125;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(15, 23, 42);
        doc.text("LEDGER TRANSACTIONS", 20, tableY - 4);
        
        doc.setFillColor(248, 250, 252);
        doc.rect(20, tableY, 170, 8, "F");
        
        doc.setFont("helvetica", "bold");
        doc.setTextColor(71, 85, 105);
        doc.setFontSize(9);
        doc.text("Particulars / Account", 24, tableY + 5.5);
        doc.text("Debit (INR)", 115, tableY + 5.5, { align: "right" });
        doc.text("Credit (INR)", 165, tableY + 5.5, { align: "right" });
        
        doc.setDrawColor(226, 232, 240);
        doc.line(20, tableY + 8, 190, tableY + 8);
        
        // Row 1 - Debit Account
        let rowY = tableY + 8;
        doc.setFont("helvetica", "normal");
        doc.setTextColor(15, 23, 42);
        doc.text(`Debit Account details (Dr.)`, 24, rowY + 6.5);
        doc.text(`₹${entry.debit.toLocaleString("en-IN")}.00`, 125, rowY + 6.5, { align: "right" });
        doc.setTextColor(148, 163, 184);
        doc.text("—", 175, rowY + 6.5, { align: "right" });
        
        doc.setDrawColor(241, 245, 249);
        doc.line(20, rowY + 12, 190, rowY + 12);
        rowY += 12;
        
        // Row 2 - Credit Account
        doc.setTextColor(15, 23, 42);
        doc.text(`  To Credit Account details (Cr.)`, 24, rowY + 6.5);
        doc.setTextColor(148, 163, 184);
        doc.text("—", 125, rowY + 6.5, { align: "right" });
        doc.setTextColor(15, 23, 42);
        doc.text(`₹${entry.credit.toLocaleString("en-IN")}.00`, 175, rowY + 6.5, { align: "right" });
        
        doc.setDrawColor(241, 245, 249);
        doc.line(20, rowY + 12, 190, rowY + 12);
        rowY += 12;
        
        // --- Summary ---
        let summaryY = rowY + 15;
        doc.setFont("helvetica", "bold");
        doc.setTextColor(71, 85, 105);
        doc.text("Total Journal Amount:", 50, summaryY);
        doc.setTextColor(15, 23, 42);
        doc.text(`₹${entry.debit.toLocaleString("en-IN")}.00`, 125, summaryY, { align: "right" });
        doc.text(`₹${entry.credit.toLocaleString("en-IN")}.00`, 175, summaryY, { align: "right" });
        doc.line(20, summaryY + 3, 190, summaryY + 3);
        
        // --- Terms ---
        doc.setTextColor(148, 163, 184);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.text("Verification & Authorization:", 20, summaryY + 20);
        doc.text("1. This is a computer generated journal voucher. No physical signature is required.", 20, summaryY + 25);
        doc.text("2. Please verify ledger postings against source accounts periodically.", 20, summaryY + 29);
        
        doc.setDrawColor(241, 245, 249);
        doc.line(20, 275, 190, 275);
        doc.text("VIP Academy Accounts Team • accounts@vipacademy.com", 105, 281, { align: "center" });
        
        doc.save(`Journal_Voucher_${entry.id.replace(/\//g, "_")}.pdf`);
    };

    const handleDownload = (entry: typeof initialJournalEntries[0]) => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(entry, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", `journal_entry_${entry.id.replace(/\//g, '_')}.json`);
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
        setActiveDropdown(null);
    };

    const handleEditSave = async (updatedEntry: any) => {
        try {
            const { error } = await supabase
                .from("journal_entries")
                .update({
                    description: updatedEntry.description,
                    debit: Number(updatedEntry.debit),
                    credit: Number(updatedEntry.credit),
                    status: updatedEntry.status
                })
                .eq("id", updatedEntry.id);
            if (error) {
                alert(`Failed to save changes: ${error.message}`);
            } else {
                fetchJournalEntries();
                setEditModalData(null);
                if (selectedEntry && selectedEntry.id === updatedEntry.id) {
                    setSelectedEntry(updatedEntry);
                }
            }
        } catch (err) {
            console.error("Error saving journal entry edit:", err);
        }
    };

    const filteredEntries = journalEntries.filter((entry) => {
        const matchesTab = 
            activeTab === "All Entries" || 
            (activeTab === "Balanced" && entry.status === "Balanced") || 
            (activeTab === "Unbalanced" && entry.status !== "Balanced");

        let matchesSearch = true;
        if (searchQuery.trim() !== "") {
            const query = searchQuery.toLowerCase();
            matchesSearch = (
                entry.id.toLowerCase().includes(query) ||
                entry.reference.toLowerCase().includes(query) ||
                entry.description.toLowerCase().includes(query)
            );
        }
        return matchesTab && matchesSearch;
    });

    const paginatedEntries = filteredEntries.slice((currentPage - 1) * entriesPerPage, currentPage * entriesPerPage);

    return (
        <div className="space-y-6 text-[#000000] font-sans">

            {/* Breadcrumb & Header Title Area */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>

                    <h1 className="text-xl font-bold text-slate-800 mt-1">Journal Entries</h1>
                    <p className="text-xs text-slate-500 mt-0.5">Record and manage all accounting journal entries.</p>
                </div>

                {/* Action Buttons */}

            </div>

            {/* --- KPI SUMMARY METRICS ROW --- */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {dynamicKpiData.map((kpi, idx) => {
                    const IconComponent = kpi.icon;
                    let hoverBorderClass = "";
                    if (idx === 0) hoverBorderClass = "hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5";
                    else if (idx === 1) hoverBorderClass = "hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/5";
                    else if (idx === 2) hoverBorderClass = "hover:border-rose-300 hover:shadow-md hover:shadow-rose-500/5";
                    else if (idx === 3) hoverBorderClass = "hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/5";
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
                    isSidePanelOpen && selectedEntry ? "w-full lg:w-2/3" : "w-full"
                )}>
                    
                    {/* Ribbon Header tabs and Search bar */}
                    <div className="border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between px-4 gap-4 py-1.5 bg-slate-50/10">
                        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pt-1">
                            {["All Entries", "Balanced", "Unbalanced"].map((tab) => {
                                const isSelected = activeTab === (tab === "Balanced" ? "Balanced" : tab === "Unbalanced" ? "Unbalanced" : "All Entries");
                                return (
                                    <button
                                        key={tab}
                                        onClick={() => {
                                            setActiveTab(tab === "Balanced" ? "Balanced" : tab === "Unbalanced" ? "Unbalanced" : "All Entries");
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
                                    placeholder="Search entries..."
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full pl-9 pr-4 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                                />
                            </div>
                            
                            <button className="flex items-center gap-1 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[12px] font-semibold transition shrink-0 cursor-pointer shadow-sm shadow-indigo-600/10">
                                <Plus className="w-3.5 h-3.5" />
                                <span>New Journal Entry</span>
                            </button>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/60 border-b border-slate-100 text-[12px] font-semibold text-slate-500">
                                    <th className="p-3 pl-4">Entry No.</th>
                                    <th className="p-3">Date</th>
                                    <th className="p-3">Reference</th>
                                    <th className="p-3">Description</th>
                                    <th className="p-3 text-right">Debit (₹)</th>
                                    <th className="p-3 text-right">Credit (₹)</th>
                                    <th className="p-3 text-center">Status</th>
                                    <th className="p-3 text-center">Download Report</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-[12px] font-semibold">
                                {paginatedEntries.length > 0 ? (
                                    paginatedEntries.map((entry) => (
                                        <tr
                                            key={entry.id}
                                            onClick={() => {
                                                setSelectedEntry(entry);
                                                setIsSidePanelOpen(true);
                                            }}
                                            className={cn(
                                                "hover:bg-slate-50/40 transition-colors cursor-pointer",
                                                selectedEntry?.id === entry.id && isSidePanelOpen ? "bg-indigo-50/30" : ""
                                            )}
                                        >
                                            <td className="p-3 pl-4">
                                                <span className="font-extrabold text-[#4f46e5] block">{entry.id}</span>
                                            </td>
                                            <td className="p-3 text-slate-700 font-normal">{entry.date}</td>
                                            <td className="p-3 text-slate-400 font-mono text-[11px]">{entry.reference}</td>
                                            <td className="p-3 text-slate-900 truncate max-w-[200px]" title={entry.description}>
                                                {entry.description}
                                            </td>
                                            <td className="p-3 text-right text-emerald-650 font-bold">
                                                ₹ {entry.debit.toLocaleString("en-IN")}
                                            </td>
                                            <td className="p-3 text-right text-rose-655 font-bold">
                                                ₹ {entry.credit.toLocaleString("en-IN")}
                                            </td>
                                            <td className="p-3 text-center">
                                                <span
                                                    className={`inline-block px-2 py-0.5 rounded text-[11px] border ${
                                                        entry.status === "Balanced"
                                                            ? "bg-green-50 text-green-700 border-green-200"
                                                            : "bg-rose-50 text-rose-700 border-rose-200"
                                                    }`}
                                                >
                                                    {entry.status}
                                                </span>
                                            </td>
                                            <td className="p-3" onClick={(e) => e.stopPropagation()}>
                                                <div className="flex items-center justify-center">
                                                    <button
                                                        onClick={() => handleDownloadLead(entry)}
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
                                        <td colSpan={8} className="p-8 text-center text-slate-400 font-semibold">
                                            No matching entries found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Table Footer Pagination */}
                    <div className="p-4 border-t border-slate-100 flex items-center justify-between flex-wrap gap-3 mt-auto">
                        <div className="text-[12px] font-medium text-slate-500">
                            Showing <span className="font-semibold text-slate-800">1 to {filteredEntries.length}</span> of {filteredEntries.length} entries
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
                                disabled={currentPage * entriesPerPage >= filteredEntries.length}
                                onClick={() => setCurrentPage((prev) => prev + 1)}
                                className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-400 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Side Details Panel */}
                {isSidePanelOpen && selectedEntry && (
                    <div className="w-full lg:w-1/3 bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden animate-in slide-in-from-right duration-300 sticky top-6 text-left">
                        {/* Header */}
                        <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="text-[13px] font-bold text-slate-800 flex items-center gap-2">
                                <FileText className="w-4 h-4 text-indigo-600" />
                                <span>Journal Entry Details</span>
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
                                    JE
                                </div>
                                <div className="min-w-0">
                                    <h4 className="font-bold text-slate-900 text-sm truncate">{selectedEntry.description}</h4>
                                    <p className="text-[11px] text-slate-400 mt-0.5">{selectedEntry.id}</p>
                                </div>
                            </div>

                            <div className="space-y-3.5">
                                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                                    <span className="text-slate-400 font-normal">Date</span>
                                    <span className="text-slate-800">{selectedEntry.date}</span>
                                </div>
                                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                                    <span className="text-slate-400 font-normal">Reference</span>
                                    <span className="text-slate-800 font-mono">{selectedEntry.reference}</span>
                                </div>
                                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                                    <span className="text-slate-400 font-normal">Debit Amount</span>
                                    <span className="text-emerald-600 font-bold">₹ {selectedEntry.debit.toLocaleString("en-IN")}</span>
                                </div>
                                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                                    <span className="text-slate-400 font-normal">Credit Amount</span>
                                    <span className="text-rose-500 font-bold">₹ {selectedEntry.credit.toLocaleString("en-IN")}</span>
                                </div>
                                <div className="flex justify-between items-center py-1">
                                    <span className="text-slate-400 font-normal">Status</span>
                                    <span
                                        className={`inline-block px-2 py-0.5 rounded text-[11px] border ${
                                            selectedEntry.status === "Balanced"
                                                ? "bg-green-50 text-green-700 border-green-200"
                                                : "bg-rose-50 text-rose-700 border-rose-200"
                                        }`}
                                    >
                                        {selectedEntry.status}
                                    </span>
                                </div>
                            </div>

                            {/* Action buttons inside detail view */}
                            <div className="pt-4 flex gap-2 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => handleDownloadLead(selectedEntry)}
                                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition cursor-pointer"
                                >
                                    <Download className="w-3.5 h-3.5" />
                                    <span>Download Voucher</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => startEdit(selectedEntry)}
                                    className="px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg transition cursor-pointer"
                                >
                                    <Edit className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>


            {/* Edit Entry Modal */}
            {editModalData && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-md w-full p-5 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                                <Edit className="w-4 h-4 text-indigo-600" />
                                <span>Edit Journal Entry</span>
                            </h3>
                            <button
                                onClick={() => setEditModalData(null)}
                                className="text-slate-400 hover:text-slate-650 p-1 rounded-lg hover:bg-slate-50 transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="space-y-3.5 text-xs text-left">
                            <div className="flex flex-col gap-1">
                                <span className="font-bold text-slate-400">Entry ID</span>
                                <span className="font-bold text-slate-800 bg-slate-50 px-2 py-1 rounded-lg font-mono text-[11px]">{editModalData.id}</span>
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="font-bold text-slate-500">Description</label>
                                <textarea
                                    value={editDescription}
                                    onChange={(e) => setEditDescription(e.target.value)}
                                    className="w-full border border-slate-200 px-3 py-1.5 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 text-xs transition-all"
                                    rows={3}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="flex flex-col gap-1">
                                    <label className="font-bold text-slate-500">Debit (₹)</label>
                                    <input
                                        type="number"
                                        value={editDebit}
                                        onChange={(e) => setEditDebit(Number(e.target.value))}
                                        className="w-full border border-slate-200 px-3 py-1.5 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 text-xs font-mono text-emerald-600 transition-all"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="font-bold text-slate-500">Credit (₹)</label>
                                    <input
                                        type="number"
                                        value={editCredit}
                                        onChange={(e) => setEditCredit(Number(e.target.value))}
                                        className="w-full border border-slate-200 px-3 py-1.5 rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 text-xs font-mono text-rose-500 transition-all"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                            <button
                                onClick={() => setEditModalData(null)}
                                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleEditSave({
                                    ...editModalData,
                                    description: editDescription,
                                    debit: editDebit,
                                    credit: editCredit,
                                    status: editDebit === editCredit ? "Balanced" : "Unbalanced"
                                })}
                                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-colors shadow-sm"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

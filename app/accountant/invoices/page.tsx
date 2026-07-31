"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { jsPDF } from "jspdf";
import { supabase } from "@/lib/supabaseClient";
import {
    Download,
    Search,
    SlidersHorizontal,
    Eye,
    Plus,
    FileText,
    CheckCircle2,
    Clock,
    AlertCircle,
    XCircle,
    ChevronLeft,
    ChevronRight,
    ChevronDown,
    Calendar,
    MoreHorizontal,
    Receipt,
    Trash2,
    Pencil,
    X
} from "lucide-react";

// Local class name merger helper
function cn(...classes: (string | boolean | undefined)[]) {
    return classes.filter(Boolean).join(" ");
}

interface Invoice {
    id: string;
    name: string;
    roll: string;
    course: string;
    batch: string;
    date: string;
    dueDate: string;
    amount: string;
    paid: string;
    status: string;
}

export default function InvoicesPage() {
    const [isMounted, setIsMounted] = useState(false);
    const [activeTab, setActiveTab] = useState("All Invoices");
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

    // Edit Modal State
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editData, setEditData] = useState<Invoice | null>(null);

    const fetchInvoices = async () => {
        try {
            const { data, error } = await supabase
                .from("invoices")
                .select("*")
                .order("created_at", { ascending: false });
            if (error) {
                console.warn("Could not fetch invoices from Supabase:", error.message);
                return;
            }
            if (data) {
                const mapped = data.map((item: any) => ({
                    id: item.id,
                    name: item.name,
                    roll: item.roll,
                    course: item.course,
                    batch: item.batch,
                    date: item.date,
                    dueDate: item.due_date,
                    amount: `₹${Number(item.amount).toLocaleString("en-IN")}`,
                    paid: `₹${Number(item.paid || 0).toLocaleString("en-IN")}`,
                    status: item.status
                }));
                setInvoices(mapped);
            }
        } catch (err) {
            console.warn("Error fetching invoices:", err);
        }
    };

    useEffect(() => {
        fetchInvoices();
    }, []);

    // Real-time calculations based on active invoices list
    const parseAmount = (amtStr: string) => {
        return parseFloat(amtStr.replace(/[^0-9.]/g, "")) || 0;
    };

    const totalCount = invoices.length;
    const paidCount = invoices.filter(i => i.status === "Paid").length;
    const pendingCount = invoices.filter(i => i.status === "Pending" || i.status === "Partial").length;
    const overdueCount = invoices.filter(i => i.status === "Overdue").length;
    const cancelledCount = invoices.filter(i => i.status === "Cancelled").length;
    const totalAmountSum = invoices.reduce((sum, i) => sum + parseAmount(i.amount), 0);

    const dynamicKpiData = [
        { label: "Total Invoices", value: totalCount.toString(), change: "", isUp: true, icon: FileText, color: "bg-blue-50 text-blue-600 border-blue-100" },
        { label: "Paid Invoices", value: paidCount.toString(), change: "", isUp: true, icon: CheckCircle2, color: "bg-emerald-50 text-emerald-600 border-emerald-100" },
        { label: "Pending Invoices", value: pendingCount.toString(), change: "", isUp: false, icon: Clock, color: "bg-amber-50 text-amber-600 border-amber-100" },
        { label: "Overdue Invoices", value: overdueCount.toString(), change: "", isUp: false, icon: AlertCircle, color: "bg-rose-50 text-rose-600 border-rose-100" },
        { label: "Cancelled Invoices", value: cancelledCount.toString(), change: "", isUp: false, icon: XCircle, color: "bg-slate-100 text-slate-500 border-slate-200" },
        { label: "Total Amount", value: "₹" + totalAmountSum.toLocaleString("en-IN"), change: "", isUp: true, icon: Receipt, color: "bg-indigo-50 text-indigo-600 border-indigo-100" },
    ];

    const filteredInvoices = invoices.filter((i) => {
        // 1. Tab Filter
        if (activeTab !== "All Invoices") {
            if (activeTab === "Pending") {
                if (i.status !== "Pending" && i.status !== "Partial") return false;
            } else {
                if (i.status !== activeTab) return false;
            }
        }
        
        // 2. Search Query Filter
        if (searchQuery.trim() !== "") {
            const q = searchQuery.toLowerCase();
            const matchName = i.name.toLowerCase().includes(q);
            const matchId = i.id.toLowerCase().includes(q);
            const matchRoll = i.roll.toLowerCase().includes(q);
            const matchCourse = i.course.toLowerCase().includes(q);
            const matchBatch = i.batch.toLowerCase().includes(q);
            return matchName || matchId || matchRoll || matchCourse || matchBatch;
        }
        
        return true;
    });

    // Handlers
    const handleViewLead = (row: Invoice) => {
        setSelectedInvoice(row);
        setIsSidePanelOpen(true);
    };

    const handleEditLead = (row: Invoice) => {
        setEditData({ ...row });
        setIsEditModalOpen(true);
    };

    const handleDeleteLead = async (id: string) => {
        if (window.confirm(`Are you sure you want to delete invoice ${id}?`)) {
            try {
                const { error } = await supabase
                    .from("invoices")
                    .delete()
                    .eq("id", id);
                if (error) {
                    alert(`Failed to delete invoice: ${error.message}`);
                } else {
                    fetchInvoices();
                    if (selectedInvoice?.id === id) {
                        setIsSidePanelOpen(false);
                    }
                }
            } catch (err) {
                console.error("Error deleting invoice:", err);
            }
        }
    };

    const handleDownloadLead = (row: Invoice) => {
        const doc = new jsPDF();
        
        // Clean values
        const parseNum = (str: string) => {
            return parseFloat(str.replace(/[^0-9]/g, "")) || 0;
        };
        const totalVal = parseNum(row.amount);
        const paidVal = parseNum(row.paid);
        const balanceVal = totalVal - paidVal;
        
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
        doc.text("INVOICE", 145, 27);
        
        // --- Invoice Metadata Details ---
        doc.setTextColor(51, 65, 85); // dark slate text
        doc.setFontSize(9);
        
        // Left Column: Company Info
        doc.setFont("helvetica", "bold");
        doc.text("VIP Academy Training Center", 20, 55);
        doc.setFont("helvetica", "normal");
        doc.text("123 Education Boulevard", 20, 60);
        doc.text("Chennai, Tamil Nadu - 600001", 20, 65);
        doc.text("Email: accounts@vipacademy.com", 20, 70);
        
        // Right Column: Invoice Details
        doc.setFont("helvetica", "bold");
        doc.text("Invoice Details:", 140, 55);
        doc.setFont("helvetica", "normal");
        doc.text(`Invoice No:   ${row.id}`, 140, 60);
        doc.text(`Date Issued:  ${row.date}`, 140, 65);
        doc.text(`Due Date:     ${row.dueDate}`, 140, 70);
        
        // Horizontal separator line
        doc.setDrawColor(226, 232, 240);
        doc.line(20, 80, 190, 80);
        
        // --- Bill To Section ---
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.text("BILL TO:", 20, 92);
        
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(15, 23, 42); // slate-900
        doc.text(row.name, 20, 98);
        
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(71, 85, 105); // slate-600
        doc.text(`Roll Number:  ${row.roll}`, 20, 104);
        doc.text(`Course Name:  ${row.course}`, 20, 109);
        doc.text(`Batch Code:   ${row.batch}`, 20, 114);
        
        // --- Status Badge ---
        const status = row.status;
        let badgeColor = [71, 85, 105]; // grey default
        if (status === "Paid") badgeColor = [16, 185, 129];      // emerald green
        else if (status === "Pending" || status === "Partial") badgeColor = [245, 158, 11]; // amber orange
        else if (status === "Overdue") badgeColor = [239, 68, 68]; // red
        
        doc.setFillColor(badgeColor[0], badgeColor[1], badgeColor[2]);
        doc.rect(140, 94, 50, 18, "F");
        doc.setFont("helvetica", "bold");
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(11);
        doc.text(status.toUpperCase(), 165, 105, { align: "center" });
        
        // --- Items Table ---
        let tableY = 130;
        // Table Header
        doc.setFillColor(248, 250, 252); // table header bg
        doc.rect(20, tableY, 170, 8, "F");
        
        doc.setFont("helvetica", "bold");
        doc.setTextColor(71, 85, 105);
        doc.setFontSize(9);
        doc.text("Item / Description", 24, tableY + 5.5);
        doc.text("Due Date", 125, tableY + 5.5);
        doc.text("Amount (INR)", 165, tableY + 5.5, { align: "right" });
        
        // Line under table header
        doc.setDrawColor(226, 232, 240);
        doc.line(20, tableY + 8, 190, tableY + 8);
        
        // Row 1
        let rowY = tableY + 8;
        doc.setFont("helvetica", "normal");
        doc.setTextColor(15, 23, 42);
        doc.text(`Course Admission & Tuition Fee - ${row.course}`, 24, rowY + 6.5);
        doc.setTextColor(71, 85, 105);
        doc.text(row.dueDate, 125, rowY + 6.5);
        doc.setTextColor(15, 23, 42);
        doc.setFont("helvetica", "bold");
        doc.text(`₹${totalVal.toLocaleString("en-IN")}.00`, 185, rowY + 6.5, { align: "right" });
        
        // Row 1 Subtitle
        doc.setFont("helvetica", "normal");
        doc.setTextColor(148, 163, 184);
        doc.setFontSize(8);
        doc.text(`Batch Allocation: ${row.batch}`, 24, rowY + 11.5);
        
        // Table border line
        doc.setFontSize(9);
        doc.setDrawColor(241, 245, 249);
        doc.line(20, rowY + 15, 190, rowY + 15);
        
        // --- Summary & Calculation Section ---
        let summaryY = rowY + 25;
        doc.setTextColor(71, 85, 105);
        doc.text("Subtotal:", 135, summaryY);
        doc.setTextColor(15, 23, 42);
        doc.text(`₹${totalVal.toLocaleString("en-IN")}.00`, 185, summaryY, { align: "right" });
        
        doc.setTextColor(71, 85, 105);
        doc.text("Amount Paid:", 135, summaryY + 6);
        doc.setTextColor(16, 185, 129); // green paid
        doc.setFont("helvetica", "bold");
        doc.text(`₹${paidVal.toLocaleString("en-IN")}.00`, 185, summaryY + 6, { align: "right" });
        
        // Double separator line for final total
        doc.setDrawColor(226, 232, 240);
        doc.line(130, summaryY + 9, 190, summaryY + 9);
        
        doc.setTextColor(15, 23, 42);
        doc.setFont("helvetica", "bold");
        doc.text("Balance Due:", 135, summaryY + 14);
        doc.text(`₹${balanceVal.toLocaleString("en-IN")}.00`, 185, summaryY + 14, { align: "right" });
        
        doc.line(130, summaryY + 17, 190, summaryY + 17);
        
        // --- Terms / Footnote ---
        doc.setTextColor(148, 163, 184);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.text("Terms & Conditions:", 20, summaryY + 32);
        doc.text("1. All fees paid are non-refundable and non-transferable under any circumstances.", 20, summaryY + 37);
        doc.text("2. Please make all future payments on or before the respective due dates.", 20, summaryY + 41);
        doc.text("3. This is an electronically generated document. No physical signature is required.", 20, summaryY + 45);
        
        // Final Footer line
        doc.setDrawColor(241, 245, 249);
        doc.line(20, 275, 190, 275);
        doc.text("VIP Academy • accounts@vipacademy.com • +91 98765 43210", 105, 281, { align: "center" });
        
        doc.save(`Invoice_${row.id}.pdf`);
    };


    const handleSaveEdit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (editData) {
            try {
                const numericAmount = parseFloat(editData.amount.replace(/[^0-9.]/g, "")) || 0;
                const numericPaid = parseFloat(editData.paid.replace(/[^0-9.]/g, "")) || 0;
                const { error } = await supabase
                    .from("invoices")
                    .update({
                        name: editData.name,
                        amount: numericAmount,
                        paid: numericPaid,
                        status: editData.status,
                        due_date: editData.dueDate,
                        course: editData.course,
                        batch: editData.batch
                    })
                    .eq("id", editData.id);
                if (error) {
                    alert(`Failed to save changes: ${error.message}`);
                } else {
                    setIsEditModalOpen(false);
                    fetchInvoices();
                    if (selectedInvoice && selectedInvoice.id === editData.id) {
                        setSelectedInvoice(editData);
                    }
                }
            } catch (err) {
                console.error("Error updating invoice:", err);
            }
        }
    };

    const handleExportPDF = () => {
        const doc = new jsPDF();
        
        // Title
        doc.setFont("helvetica", "bold");
        doc.setFontSize(18);
        doc.text("Invoices Report", 14, 20);
        
        // Metadata
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 28);
        doc.text(`Total Amount: ₹${totalAmountSum.toLocaleString("en-IN")}`, 14, 34);
        doc.text(`Active Filter: ${activeTab} | Search: ${searchQuery || "None"}`, 14, 40);
        
        // Line separator
        doc.setDrawColor(226, 232, 240);
        doc.line(14, 44, 196, 44);
        
        // Table Headers
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.text("Student Details", 14, 52);
        doc.text("Course / Batch", 60, 52);
        doc.text("Invoice No.", 115, 52);
        doc.text("Due Date", 145, 52);
        doc.text("Amount (₹)", 165, 52);
        doc.text("Status", 185, 52);
        
        doc.line(14, 56, 196, 56);
        
        // Table Rows
        doc.setFont("helvetica", "normal");
        let y = 64;
        filteredInvoices.forEach((inv) => {
            if (y > 270) {
                doc.addPage();
                y = 20;
                doc.line(14, y, 196, y);
                y += 8;
            }
            
            // Main values
            doc.setFont("helvetica", "bold");
            doc.setFontSize(9);
            doc.text(inv.name, 14, y);
            
            doc.setFont("helvetica", "normal");
            doc.text(inv.course, 60, y);
            doc.text(inv.id, 115, y);
            doc.text(inv.dueDate, 145, y);
            doc.text(inv.amount, 165, y);
            doc.text(inv.status, 185, y);
            
            // Subtext values (Roll No and Batch)
            doc.setFont("helvetica", "normal");
            doc.setFontSize(8);
            doc.setTextColor(100, 116, 139); // slate-500
            doc.text(inv.roll, 14, y + 4);
            doc.text(inv.batch, 60, y + 4);
            
            // Reset formatting
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(9);
            
            y += 11;
        });
        
        doc.save(`Invoices_Report_${activeTab.replace(" ", "_")}.pdf`);
    };

    const getStatusClass = (status: string) => {
        switch (status) {
            case "Paid": return "bg-emerald-50 text-emerald-700 border-emerald-200";
            case "Pending": return "bg-amber-50 text-amber-700 border-amber-200";
            case "Partial": return "bg-blue-50 text-blue-700 border-blue-200";
            default: return "bg-rose-50 text-rose-700 border-rose-200";
        }
    };

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) return null;

    return (
        <div className="space-y-6 text-[#000000] font-sans">

            {/* --- HEADER --- */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#000000]">Invoices</h1>
                </div>
            </div>

            {/* --- KPI SUMMARY METRICS ROW --- */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {dynamicKpiData.map((kpi, idx) => {
                    const IconComponent = kpi.icon;
                    
                    // Explicit hover borders matching the icon accents
                    let hoverBorderClass = "";
                    if (idx === 0) hoverBorderClass = "hover:border-blue-300 hover:shadow-md hover:shadow-blue-500/5";
                    else if (idx === 1) hoverBorderClass = "hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/5";
                    else if (idx === 2) hoverBorderClass = "hover:border-amber-300 hover:shadow-md hover:shadow-amber-500/5";
                    else if (idx === 3) hoverBorderClass = "hover:border-rose-300 hover:shadow-md hover:shadow-rose-500/5";
                    else if (idx === 4) hoverBorderClass = "hover:border-slate-300 hover:shadow-md hover:shadow-slate-500/5";
                    else if (idx === 5) hoverBorderClass = "hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5";
                    
                    return (
                        <div
                            key={idx}
                            className={cn(
                                "bg-white rounded-2xl border border-slate-100 p-4 shadow-sm transition-all duration-200 flex items-center gap-3 group cursor-pointer hover:-translate-y-0.5 h-[96px]",
                                hoverBorderClass
                            )}
                        >
                            {/* Icon on the left, vertically centered */}
                            <div className={cn("p-2 rounded-xl border flex-shrink-0 transition-transform group-hover:scale-110", kpi.color)}>
                                <IconComponent className="w-4 h-4" />
                            </div>

                            {/* Content on the right, title and value starting at same alignment */}
                            <div className="flex-1 min-w-0 flex flex-col justify-center">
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
            <div className="flex flex-col lg:flex-row gap-6 items-start">

                {/* Primary View Table Container */}
                <div className={cn(
                    "bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden transition-all duration-300",
                    isSidePanelOpen ? "w-full lg:w-2/3" : "w-full"
                )}>
                    {/* Sub-tab Selection Ribbon & Search Bar / Export Row */}
                    <div className="border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between px-4 gap-4 py-1.5 bg-slate-50/10">
                        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pt-1">
                            {["All Invoices", "Paid", "Pending", "Overdue", "Cancelled"].map((tab) => {
                                const isSelected = activeTab === tab;
                                return (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`pb-2 px-3 text-[12px] font-semibold border-b-2 whitespace-nowrap transition-colors ${isSelected ? "border-indigo-600 text-indigo-600 font-bold" : "border-transparent text-slate-400 hover:text-slate-600"
                                            }`}
                                    >
                                        {tab}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Search Bar & Export Button on the Right */}
                        <div className="flex items-center gap-2 mb-1 sm:mb-0 shrink-0">
                            <div className="relative w-44 sm:w-60">
                                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-9 pr-4 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                                />
                            </div>
                            
                            <button
                                onClick={handleExportPDF}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[12px] font-semibold transition shrink-0"
                            >
                                <Download className="w-3.5 h-3.5" />
                                <span>Export</span>
                            </button>
                        </div>
                    </div>

                    {/* Primary View Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/60 border-b border-slate-100 text-[12px] font-semibold text-slate-500">
                                    <th className="p-3 pl-4 w-4">
                                        <input type="checkbox" className="rounded border-slate-300 accent-indigo-600" />
                                    </th>
                                    <th className="p-3">Student Details</th>
                                    <th className="p-3">Course / Batch</th>
                                    <th className="p-3">Invoice Details</th>
                                    <th className="p-3">Payment Status</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3 text-center">Download Report</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-[12px] font-semibold">
                                {filteredInvoices.map((row) => (
                                    <tr 
                                        key={row.id} 
                                        onClick={() => {
                                            setSelectedInvoice(row);
                                            setIsSidePanelOpen(true);
                                        }}
                                        className={cn(
                                            "hover:bg-slate-50/40 transition-colors cursor-pointer",
                                            selectedInvoice?.id === row.id && isSidePanelOpen ? "bg-indigo-50/30" : ""
                                        )}
                                    >
                                        <td className="p-3 pl-4" onClick={(e) => e.stopPropagation()}>
                                            <input type="checkbox" className="rounded border-slate-300 accent-indigo-600" />
                                        </td>
                                        <td className="p-3">
                                            <div className="flex flex-col">
                                                <span className="text-slate-900">{row.name}</span>
                                                <span className="text-slate-400">{row.roll}</span>
                                            </div>
                                        </td>
                                        <td className="p-3 text-slate-700">
                                            <div className="flex flex-col">
                                                <span>{row.course}</span>
                                                <span className="text-slate-400">{row.batch}</span>
                                            </div>
                                        </td>
                                        <td className="p-3 text-slate-700">
                                            <div className="flex flex-col">
                                                <span className="text-indigo-600">{row.id}</span>
                                                <span className="text-slate-400 font-normal">{row.date}</span>
                                            </div>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex flex-col">
                                                <span className="text-slate-900">Total: {row.amount}</span>
                                                <span className="text-emerald-600">Paid: {row.paid}</span>
                                            </div>
                                        </td>
                                        <td className="p-3">
                                            <span className={`px-2 py-0.5 rounded text-[12px] font-semibold border ${getStatusClass(row.status)}`}>
                                                {row.status}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex items-center justify-center">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDownloadLead(row);
                                                    }}
                                                    className="p-1.5 hover:text-emerald-600 hover:bg-slate-100 rounded transition-colors text-slate-400"
                                                    title="Download Invoice Info"
                                                >
                                                    <Download className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Table Footer Pagination */}
                    <div className="p-4 border-t border-slate-100 flex items-center justify-between flex-wrap gap-3">
                        <div className="text-[12px] font-medium text-slate-500">
                            Showing <span className="font-semibold text-slate-800">1 to {filteredInvoices.length}</span> of {filteredInvoices.length} invoices
                        </div>
                        <div className="flex items-center gap-1.5">
                            <button className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-400"><ChevronLeft className="w-4 h-4" /></button>
                            <button className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-[12px] font-semibold">1</button>
                            <button className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-400"><ChevronRight className="w-4 h-4" /></button>
                        </div>
                    </div>
                </div>

                {/* Side Details Panel */}
                {isSidePanelOpen && selectedInvoice && (
                    <div className="w-full lg:w-1/3 bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden animate-in slide-in-from-right duration-300 sticky top-6">
                        {/* Header */}
                        <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="text-[13px] font-bold text-slate-800 flex items-center gap-2">
                                <Receipt className="w-4 h-4 text-indigo-600" />
                                <span>Invoice Details</span>
                            </h3>
                            <button 
                                onClick={() => setIsSidePanelOpen(false)}
                                className="p-1 hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        
                        {/* Content */}
                        <div className="p-5 space-y-5 text-[12px] font-semibold text-slate-700">
                            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                                <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center font-bold text-indigo-700 text-sm shrink-0">
                                    {selectedInvoice.name.charAt(0)}
                                </div>
                                <div className="min-w-0">
                                    <h4 className="font-bold text-slate-900 text-sm truncate">{selectedInvoice.name}</h4>
                                    <p className="text-[11px] text-slate-400 mt-0.5">{selectedInvoice.roll}</p>
                                </div>
                            </div>

                            <div className="space-y-3.5">
                                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                                    <span className="text-slate-400 font-normal">Invoice No.</span>
                                    <span className="text-indigo-600">{selectedInvoice.id}</span>
                                </div>
                                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                                    <span className="text-slate-400 font-normal">Course</span>
                                    <span className="text-slate-800">{selectedInvoice.course}</span>
                                </div>
                                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                                    <span className="text-slate-400 font-normal">Batch</span>
                                    <span className="text-slate-800">{selectedInvoice.batch}</span>
                                </div>
                                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                                    <span className="text-slate-400 font-normal">Invoice Date</span>
                                    <span className="text-slate-700">{selectedInvoice.date}</span>
                                </div>
                                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                                    <span className="text-slate-400 font-normal">Due Date</span>
                                    <span className="text-slate-700">{selectedInvoice.dueDate}</span>
                                </div>
                                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                                    <span className="text-slate-400 font-normal">Total Amount</span>
                                    <span className="text-slate-900 font-bold">{selectedInvoice.amount}</span>
                                </div>
                                <div className="flex justify-between items-center py-1 border-b border-slate-50">
                                    <span className="text-slate-400 font-normal">Paid Amount</span>
                                    <span className="text-emerald-600 font-bold">{selectedInvoice.paid}</span>
                                </div>
                                <div className="flex justify-between items-center py-1">
                                    <span className="text-slate-400 font-normal">Status</span>
                                    <span className={`px-2 py-0.5 rounded text-[11px] border ${getStatusClass(selectedInvoice.status)}`}>
                                        {selectedInvoice.status}
                                    </span>
                                </div>
                            </div>

                            {/* Action buttons inside detail view */}
                            <div className="pt-4 flex gap-2 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => handleDownloadLead(selectedInvoice)}
                                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition"
                                >
                                    <Download className="w-3.5 h-3.5" />
                                    <span>Download receipt</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleEditLead(selectedInvoice)}
                                    className="flex items-center justify-center p-2 border border-slate-200 text-slate-500 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition"
                                >
                                    <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        handleDeleteLead(selectedInvoice.id);
                                    }}
                                    className="flex items-center justify-center p-2 border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-slate-50 rounded-lg transition"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Edit Modal */}
            {isEditModalOpen && editData && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm text-left">
                    <form onSubmit={handleSaveEdit} className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        {/* Header */}
                        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="text-[14px] font-bold text-slate-800 flex items-center gap-2">
                                <Pencil className="w-4 h-4 text-indigo-600" />
                                <span>Edit Invoice Details</span>
                            </h3>
                            <button 
                                type="button"
                                onClick={() => setIsEditModalOpen(false)}
                                className="p-1 hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        
                        {/* Content */}
                        <div className="p-6 space-y-4 text-[12px]">
                            <div>
                                <label className="block text-slate-600 font-semibold mb-1">Student Name</label>
                                <input 
                                    type="text" 
                                    value={editData.name} 
                                    onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                                    className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500" 
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-slate-600 font-semibold mb-1">Total Amount</label>
                                    <input 
                                        type="text" 
                                        value={editData.amount} 
                                        onChange={(e) => setEditData({ ...editData, amount: e.target.value })}
                                        className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-slate-800 font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-slate-600 font-semibold mb-1">Paid Amount</label>
                                    <input 
                                        type="text" 
                                        value={editData.paid} 
                                        onChange={(e) => setEditData({ ...editData, paid: e.target.value })}
                                        className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-slate-800 font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500" 
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-slate-600 font-semibold mb-1">Status</label>
                                    <select 
                                        value={editData.status}
                                        onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                                        className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    >
                                        <option value="Paid">Paid</option>
                                        <option value="Pending">Pending</option>
                                        <option value="Partial">Partial</option>
                                        <option value="Overdue">Overdue</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-slate-600 font-semibold mb-1">Due Date</label>
                                    <input 
                                        type="text" 
                                        value={editData.dueDate} 
                                        onChange={(e) => setEditData({ ...editData, dueDate: e.target.value })}
                                        className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500" 
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-slate-600 font-semibold mb-1">Course</label>
                                    <input 
                                        type="text" 
                                        value={editData.course} 
                                        onChange={(e) => setEditData({ ...editData, course: e.target.value })}
                                        className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-slate-600 font-semibold mb-1">Batch</label>
                                    <input 
                                        type="text" 
                                        value={editData.batch} 
                                        onChange={(e) => setEditData({ ...editData, batch: e.target.value })}
                                        className="w-full bg-white border border-slate-200 px-3 py-2 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500" 
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setIsEditModalOpen(false)}
                                className="px-4 py-2 border border-slate-200 rounded-lg text-[12px] font-semibold text-slate-600 hover:bg-slate-50 transition"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[12px] font-semibold transition"
                            >
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            )}

        </div>
    );
}
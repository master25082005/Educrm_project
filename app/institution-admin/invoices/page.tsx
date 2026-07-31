"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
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

// Mock Data structure matched explicitly to the exact row records in Invoices.png
const invoiceStats = [
    { label: "Total Invoices", value: "1,248", change: "↑ 12.5%", subtext: "vs last month", isPositive: true, icon: FileText, color: "text-blue-600 bg-blue-50", hover: "hover:border-blue-300 hover:shadow-md hover:shadow-blue-500/5 hover:-translate-y-0.5" },
    { label: "Paid Invoices", value: "892", change: "↑ 14.3%", subtext: "vs last month", isPositive: true, icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50", hover: "hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/5 hover:-translate-y-0.5" },
    { label: "Pending Invoices", value: "248", change: "↓ 6.7%", subtext: "vs last month", isPositive: false, icon: Clock, color: "text-amber-600 bg-amber-50", hover: "hover:border-amber-300 hover:shadow-md hover:shadow-amber-500/5 hover:-translate-y-0.5" },
    { label: "Overdue Invoices", value: "108", change: "↓ 9.8%", subtext: "vs last month", isPositive: false, icon: AlertCircle, color: "text-rose-600 bg-rose-50", hover: "hover:border-rose-300 hover:shadow-md hover:shadow-rose-500/5 hover:-translate-y-0.5" },
    { label: "Cancelled Invoices", value: "8", change: "↓ 3.2%", subtext: "vs last month", isPositive: false, icon: XCircle, color: "text-slate-500 bg-slate-100", hover: "hover:border-slate-300 hover:shadow-md hover:shadow-slate-500/5 hover:-translate-y-0.5" },
    { label: "Total Amount", value: "₹ 41,23,800", change: "↑ 15.4%", subtext: "vs last month", isPositive: true, icon: Receipt, color: "text-indigo-600 bg-indigo-50", hover: "hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5 hover:-translate-y-0.5" }
];

const invoiceRows = [
    { id: "INV25050145", name: "Rohit Verma", roll: "IT2024001", course: "B.Tech CSE", batch: "Batch 2024", date: "May 22, 2025", dueDate: "May 22, 2025", amount: "₹ 25,600", paid: "₹ 25,600", status: "Paid" },
    { id: "INV25050144", name: "Neha Singh", roll: "IT2024005", course: "MBA", batch: "Batch 2024", date: "May 22, 2025", dueDate: "May 29, 2025", amount: "₹ 18,000", paid: "₹ 0", status: "Pending" },
    { id: "INV25050143", name: "Ayan Mehta", roll: "CS2024002", course: "BCA", batch: "Batch 2024", date: "May 22, 2025", dueDate: "May 29, 2025", amount: "₹ 32,000", paid: "₹ 10,000", status: "Partial" },
    { id: "INV25050142", name: "Priya Sharma", roll: "CS2024007", course: "B.Tech CSE", batch: "Batch 2024", date: "May 22, 2025", dueDate: "May 22, 2025", amount: "₹ 45,600", paid: "₹ 45,600", status: "Paid" },
    { id: "INV25050141", name: "Vikram Yadav", roll: "ME2024003", course: "B.Tech ME", batch: "Batch 2024", date: "May 21, 2025", dueDate: "May 28, 2025", amount: "₹ 15,000", paid: "₹ 0", status: "Pending" },
    { id: "INV25050140", name: "Sneha Kapoor", roll: "BA2024006", course: "BBA", batch: "Batch 2024", date: "May 21, 2025", dueDate: "May 21, 2025", amount: "₹ 12,500", paid: "₹ 12,500", status: "Paid" },
    { id: "INV25050139", name: "Arjun Patel", roll: "BA2024002", course: "B.Com", batch: "Batch 2024", date: "May 21, 2025", dueDate: "May 28, 2025", amount: "₹ 8,500", paid: "₹ 0", status: "Pending" },
    { id: "INV25050138", name: "Riya Gupta", roll: "IT2024008", course: "B.Tech CSE", batch: "Batch 2024", date: "May 20, 2025", dueDate: "May 27, 2025", amount: "₹ 21,000", paid: "₹ 5,000", status: "Partial" },
    { id: "INV25050137", name: "Karan Mehta", roll: "CS2024001", course: "MCA", batch: "Batch 2024", date: "May 20, 2025", dueDate: "May 20, 2025", amount: "₹ 28,000", paid: "₹ 28,000", status: "Paid" },
    { id: "INV25050136", name: "Pooja Verma", roll: "BA2024001", course: "BA", batch: "Batch 2024", date: "May 20, 2025", dueDate: "May 27, 2025", amount: "₹ 9,400", paid: "₹ 0", status: "Overdue" }
];

const summaryMetrics = [
    { label: "Total Amount", val: "₹ 41,23,800", color: "bg-blue-600" },
    { label: "Paid Amount", val: "₹ 28,76,500", color: "bg-emerald-500" },
    { label: "Pending Amount", val: "₹ 9,87,300", color: "bg-amber-500" },
    { label: "Overdue Amount", val: "₹ 2,45,800", color: "bg-rose-500" },
    { label: "Partial Amount", val: "₹ 4,14,200", color: "bg-indigo-500" }
];

export default function InvoicesPage() {
    const [invoices, setInvoices] = useState(invoiceRows);
    const [activeDropdownIdx, setActiveDropdownIdx] = useState<number | null>(null);

    // View Modal State
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState<typeof invoiceRows[0] | null>(null);

    // Edit Modal State
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editIndex, setEditIndex] = useState<number | null>(null);
    const [editData, setEditData] = useState<typeof invoiceRows[0] | null>(null);

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = () => {
            if (activeDropdownIdx !== null) {
                setActiveDropdownIdx(null);
            }
        };
        document.addEventListener("click", handleClickOutside);
        return () => {
            document.removeEventListener("click", handleClickOutside);
        };
    }, [activeDropdownIdx]);

    const handleViewLead = (row: typeof invoiceRows[0]) => {
        setSelectedInvoice(row);
        setIsViewModalOpen(true);
        setActiveDropdownIdx(null);
    };

    const handleEditLead = (row: typeof invoiceRows[0], idx: number) => {
        setEditIndex(idx);
        setEditData({ ...row });
        setIsEditModalOpen(true);
        setActiveDropdownIdx(null);
    };

    const handleDeleteLead = (idx: number) => {
        const row = invoices[idx];
        if (window.confirm(`Are you sure you want to delete invoice "${row.id}" for student "${row.name}"?`)) {
            setInvoices(invoices.filter((_, i) => i !== idx));
        }
        setActiveDropdownIdx(null);
    };

    const handleDownloadLead = (row: typeof invoiceRows[0]) => {
        const textContent = `
=== INVOICE DETAILS ===
Invoice No.  : ${row.id}
Student Name : ${row.name}
Roll No.     : ${row.roll}
Course       : ${row.course}
Batch        : ${row.batch}
Invoice Date : ${row.date}
Due Date     : ${row.dueDate}
Amount       : ${row.amount}
Paid Amount  : ${row.paid}
Status       : ${row.status}
=======================
`;
        const blob = new Blob([textContent.trim()], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `${row.id}_details.txt`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setActiveDropdownIdx(null);
    };

    const handleSaveEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editIndex !== null && editData) {
            const updated = [...invoices];
            updated[editIndex] = editData;
            setInvoices(updated);
            setIsEditModalOpen(false);
        }
    };

    return (
        <div className="space-y-6 text-black antialiased" style={{ fontFamily: "'Inter', sans-serif" }}>

            {/* Top Breadcrumb & Actions Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>

                    <h1 className="text-2xl font-black tracking-tight text-black" >
                        Invoices
                    </h1>
                    <p className="text-[12px] font-medium text-black/60">
                        View, manage and track all student invoices.
                    </p>
                </div>


            </div>

            {/* KPI Stats Layout Grid — Left-side icon arrangement and matching border/shadow on hover */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {invoiceStats.map((stat, idx) => (
                    <div key={idx} className={`bg-white border border-slate-100 rounded-xl p-4 shadow-sm flex items-center gap-3.5 transition-all duration-300 cursor-pointer ${stat.hover}`}>
                        {stat.icon && (
                            <div className={`p-2.5 rounded-lg shrink-0 ${stat.color}`}>
                                <stat.icon className="w-5 h-5" />
                            </div>
                        )}
                        <div className="flex flex-col min-w-0">
                            <span className="text-[13px] font-semibold text-black/60 tracking-tight leading-none truncate">{stat.label}</span>
                            <span className="text-[15px] font-bold tracking-tight block mt-1 text-black">
                                {stat.value}
                            </span>
                            <div className="flex items-center gap-1 mt-1 text-[11px] font-medium truncate">
                                <span className={stat.isPositive ? "text-emerald-600" : "text-rose-600"}>{stat.change}</span>
                                <span className="text-black/40">{stat.subtext}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Structural Twin Columns Split Layout from Reference Image */}
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">

                {/* Left Section Grid Container: Filters Toolbar + Primary Ledger Table View */}
                <div className="xl:col-span-3 bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">

                    {/* Main List Top Filters Inline Menu */}
                    <div className="p-4 flex flex-wrap gap-3 items-center justify-between border-b border-slate-100 bg-white">
                        <div className="relative flex-1 min-w-[260px] max-w-sm">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/40" />
                            <input
                                type="text"
                                placeholder="Search by invoice no., student name, roll no..."
                                className="w-full pl-9 pr-4 py-1.5 border border-slate-200 rounded-lg text-[12px] font-normal bg-slate-50/50 focus:outline-none focus:border-indigo-500 placeholder:text-black/40 text-black"
                            />
                        </div>
                        {/* Buttons: Inter SemiBold (600) */}
                        <div className="flex items-center gap-3 ml-auto sm:ml-0">
                            <button className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2 text-[12px] font-semibold text-black shadow-sm hover:bg-slate-50 transition-colors">
                                <Download className="w-4 h-4 text-black/60" />
                                <span>Export</span>
                            </button>
                            <Link href="/institution-admin/invoices/add" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-2 text-[12px] font-semibold shadow-sm transition-colors">
                                <Plus className="w-4 h-4" />
                                <span>New Invoice</span>
                            </Link>
                        </div>


                    </div>

                    {/* Core Table Viewport Data Rendering Layer */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/60 border-b border-slate-100 text-[12px] font-medium tracking-wider text-black/60">
                                    <th className="py-3 px-4">Invoice No.</th>
                                    <th className="py-3 px-4">Student Name</th>
                                    <th className="py-3 px-4">Course</th>
                                    <th className="py-3 px-4">Invoice Date</th>
                                    <th className="py-3 px-4">Due Date</th>
                                    <th className="py-3 px-4">Amount (₹)</th>
                                    <th className="py-3 px-4">Paid (₹)</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-[12px] font-normal text-black bg-white">
                                {invoices.map((row, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50/40 transition-colors">
                                        <td className="py-3.5 px-4 font-normal text-black">
                                            <div>{row.id}</div>
                                            <button onClick={() => handleViewLead(row)} className="text-[11px] text-blue-600 hover:underline block text-left font-medium mt-0.5">View</button>
                                        </td>
                                        <td className="py-3.5 px-4">
                                            <div className="font-semibold text-black">{row.name}</div>
                                            <div className="text-[11px] text-black/40 mt-0.5">{row.roll}</div>
                                        </td>
                                        <td className="py-3.5 px-4">
                                            <div className="font-medium text-black">{row.course}</div>
                                            <div className="text-[11px] text-black/40 mt-0.5">{row.batch}</div>
                                        </td>
                                        <td className="py-3.5 px-4 text-black/80">{row.date}</td>
                                        <td className="py-3.5 px-4 text-black/80">{row.dueDate}</td>
                                        <td className="py-3.5 px-4 font-semibold text-black">{row.amount.replace("₹ ", "₹")}</td>
                                        <td className="py-3.5 px-4 font-semibold text-black">{row.paid.replace("₹ ", "₹")}</td>
                                        <td className="py-3.5 px-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold ${row.status === "Paid" ? "bg-emerald-50 text-emerald-700" :
                                                row.status === "Pending" ? "bg-amber-50 text-amber-700" :
                                                    row.status === "Partial" ? "bg-blue-50 text-blue-700" :
                                                        "bg-rose-50 text-rose-700"
                                                }`}>
                                                {row.status}
                                            </span>
                                        </td>
                                        <td className="py-3.5 px-4 relative text-center">
                                            <div className="flex items-center justify-center text-slate-400">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setActiveDropdownIdx(activeDropdownIdx === idx ? null : idx);
                                                    }}
                                                    className="p-1 border border-slate-200 hover:bg-slate-50 text-black/50 hover:text-black rounded-md transition-colors"
                                                >
                                                    <MoreHorizontal className="w-3.5 h-3.5" />
                                                </button>
                                                
                                                {activeDropdownIdx === idx && (
                                                    <div className="absolute right-12 top-10 bg-white border border-slate-200 rounded-lg shadow-lg py-1.5 w-36 z-50 text-[11px] font-medium text-slate-700 text-left">
                                                        <button
                                                            onClick={() => handleViewLead(row)}
                                                            className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-50 text-left transition hover:text-indigo-600"
                                                        >
                                                            <Eye className="w-3.5 h-3.5 text-slate-400" />
                                                            <span>Lead Info</span>
                                                        </button>
                                                        <button
                                                            onClick={() => handleEditLead(row, idx)}
                                                            className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-50 text-left transition hover:text-amber-600"
                                                        >
                                                            <Pencil className="w-3.5 h-3.5 text-slate-400" />
                                                            <span>Edit</span>
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteLead(idx)}
                                                            className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-50 text-left transition hover:text-rose-600"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5 text-slate-400" />
                                                            <span>Delete</span>
                                                        </button>
                                                        <button
                                                            onClick={() => handleDownloadLead(row)}
                                                            className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-50 text-left transition hover:text-emerald-600"
                                                        >
                                                            <Download className="w-3.5 h-3.5 text-slate-400" />
                                                            <span>Download</span>
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Standard Digital Pagination Desk Row Element */}
                    <div className="p-4 flex items-center justify-between border-t border-slate-100 bg-white text-[12px] text-black/60 font-medium">
                        <div>Showing 1 to {invoices.length} of {invoices.length} invoices</div>
                        <div className="flex items-center gap-1.5">
                            <button className="p-1.5 border border-slate-200 rounded bg-white hover:bg-slate-50"><ChevronLeft className="w-3.5 h-3.5 text-black" /></button>
                            <button className="w-7 h-7 bg-indigo-600 text-white rounded font-semibold flex items-center justify-center text-[12px]">1</button>
                            <button className="w-7 h-7 border border-slate-200 bg-white hover:bg-slate-50 text-black rounded flex items-center justify-center">2</button>
                            <button className="w-7 h-7 border border-slate-200 bg-white hover:bg-slate-50 text-black rounded flex items-center justify-center">3</button>
                            <button className="w-7 h-7 border border-slate-200 bg-white hover:bg-slate-50 text-black rounded flex items-center justify-center">4</button>
                            <button className="w-7 h-7 border border-slate-200 bg-white hover:bg-slate-50 text-black rounded flex items-center justify-center">5</button>
                            <span className="px-1 text-black/40">...</span>
                            <button className="w-7 h-7 border border-slate-200 bg-white hover:bg-slate-50 text-black rounded flex items-center justify-center">125</button>
                            <button className="p-1.5 border border-slate-200 rounded bg-white hover:bg-slate-50"><ChevronRight className="w-3.5 h-3.5 text-black" /></button>
                            <select className="ml-2 border border-slate-200 rounded bg-white py-1 px-1.5 text-[12px] text-black font-medium focus:outline-none">
                                <option>10 / page</option>
                            </select>
                        </div>
                    </div>

                </div>

                {/* Right Section Panel Block: Persistent Vertical Sidebar Filters & Segment Summary */}
                <div className="space-y-6">

                    {/* Card Component Header Title Locked directly to 14px, 600 weight */}
                    <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm space-y-4">
                        <div className="flex justify-between items-center w-full">
                            <h3 className="text-[14px] font-semibold text-black">Filters</h3>
                            <button className="text-[12px] font-semibold text-indigo-600 hover:underline">Reset</button>
                        </div>

                        {/* Persistent Filter Dropdown Fields */}
                        <div className="space-y-3.5 text-[12px] font-medium text-black">
                            <div>
                                <label className="block text-black/60 mb-1.5">Status</label>
                                <div className="relative">
                                    <select className="w-full pl-3 pr-8 py-2 border border-slate-200 rounded-lg bg-white appearance-none text-black focus:outline-none">
                                        <option>All Status</option>
                                    </select>
                                    <ChevronDown className="w-4 h-4 text-black/40 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-black/60 mb-1.5">Course</label>
                                <div className="relative">
                                    <select className="w-full pl-3 pr-8 py-2 border border-slate-200 rounded-lg bg-white appearance-none text-black focus:outline-none">
                                        <option>All Courses</option>
                                    </select>
                                    <ChevronDown className="w-4 h-4 text-black/40 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-black/60 mb-1.5">Batch</label>
                                <div className="relative">
                                    <select className="w-full pl-3 pr-8 py-2 border border-slate-200 rounded-lg bg-white appearance-none text-black focus:outline-none">
                                        <option>All Batches</option>
                                    </select>
                                    <ChevronDown className="w-4 h-4 text-black/40 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-black/60 mb-1.5">Due Date</label>
                                <div className="relative">
                                    <select className="w-full pl-3 pr-8 py-2 border border-slate-200 rounded-lg bg-white appearance-none text-black/40 focus:outline-none">
                                        <option>Select due date range</option>
                                    </select>
                                    <ChevronDown className="w-4 h-4 text-black/40 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-black/60 mb-1.5">Payment Mode</label>
                                <div className="relative">
                                    <select className="w-full pl-3 pr-8 py-2 border border-slate-200 rounded-lg bg-white appearance-none text-black focus:outline-none">
                                        <option>All Payment Modes</option>
                                    </select>
                                    <ChevronDown className="w-4 h-4 text-black/40 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                            </div>
                        </div>

                        <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg text-[12px] shadow-sm transition-colors mt-2">
                            Apply Filters
                        </button>
                    </div>

                    {/* Sidebar Area Summary Metrics Row Group Blocks */}
                    <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm space-y-4">
                        <div className="flex justify-between items-center w-full">
                            <h3 className="text-[14px] font-semibold text-black">Invoice Summary</h3>
                            <button className="text-[12px] font-semibold text-indigo-600 hover:underline">View Report</button>
                        </div>

                        <div className="space-y-3 text-[12px] font-medium">
                            {summaryMetrics.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <span className={`w-2 h-2 rounded-full ${item.color}`} />
                                        <span className="text-black/60">{item.label}</span>
                                    </div>
                                    <span className="font-semibold text-black">{item.val}</span>
                                </div>
                            ))}
                    </div>
                </div>
            </div>
        </div>

        {/* View Modal */}
            {isViewModalOpen && selectedInvoice && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm text-left">
                    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        {/* Header */}
                        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="text-[14px] font-bold text-slate-800 flex items-center gap-2">
                                <Eye className="w-4 h-4 text-indigo-600" />
                                <span>Invoice Details</span>
                            </h3>
                            <button 
                                onClick={() => setIsViewModalOpen(false)}
                                className="p-1 hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        
                        {/* Content */}
                        <div className="p-6 space-y-4">
                            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                                <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center font-bold text-indigo-700 text-sm">
                                    {selectedInvoice.name.charAt(0)}
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900 text-sm">{selectedInvoice.name}</h4>
                                    <p className="text-[11px] text-slate-500">{selectedInvoice.roll}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-[12px]">
                                <div>
                                    <span className="text-slate-400 block font-normal">Invoice No.</span>
                                    <span className="font-semibold text-slate-700">{selectedInvoice.id}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block font-normal">Course</span>
                                    <span className="font-semibold text-slate-800">{selectedInvoice.course} ({selectedInvoice.batch})</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block font-normal">Invoice Date</span>
                                    <span className="font-medium text-slate-800">{selectedInvoice.date}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block font-normal">Due Date</span>
                                    <span className="font-medium text-slate-800">{selectedInvoice.dueDate}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block font-normal">Total Amount</span>
                                    <span className="font-bold text-slate-900">{selectedInvoice.amount}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block font-normal">Paid Amount</span>
                                    <span className="font-bold text-emerald-600">{selectedInvoice.paid}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block font-normal">Status</span>
                                    <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border inline-block ${selectedInvoice.status === "Paid" ? "bg-emerald-50 text-emerald-700 border-emerald-250" :
                                        selectedInvoice.status === "Pending" ? "bg-amber-50 text-amber-700 border-amber-250" :
                                            selectedInvoice.status === "Partial" ? "bg-blue-50 text-blue-700 border-blue-250" :
                                                "bg-rose-50 text-rose-700 border-rose-250"
                                        }`}>
                                        {selectedInvoice.status}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                            <button
                                onClick={() => setIsViewModalOpen(false)}
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[12px] font-semibold transition"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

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
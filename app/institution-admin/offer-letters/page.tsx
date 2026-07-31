"use client";

import React from "react";
import {
    Search,
    SlidersHorizontal,
    Plus,
    Calendar,
    Eye,
    Download,
    MoreHorizontal,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    FileText,
    Send,
    Clock,
    CheckCircle,
    XCircle,
    AlertTriangle,
    ListFilter,
    Layers,
    Users2,
    FileSpreadsheet,
    FileCheck2
} from "lucide-react";

// Mock Data representing the visual content of the provided image
const kpiData = [
    { label: "Total Offer Letters", value: "642", subtext: "↑ 18.6% vs last week", icon: FileText, color: "bg-indigo-50 text-indigo-600", trendColor: "text-emerald-600" },
    { label: "Sent This Week", value: "128", subtext: "↑ 21.3% vs last week", icon: Send, color: "bg-emerald-50 text-emerald-600", trendColor: "text-emerald-600" },
    { label: "Pending", value: "54", subtext: "↓ 8.2% vs last week", icon: Clock, color: "bg-amber-50 text-amber-600", trendColor: "text-rose-600" },
    { label: "Accepted", value: "326", subtext: "↑ 16.7% vs last week", icon: CheckCircle, color: "bg-green-50 text-green-600", trendColor: "text-emerald-600" },
    { label: "Declined", value: "78", subtext: "↓ 10.4% vs last week", icon: XCircle, color: "bg-rose-50 text-rose-600", trendColor: "text-rose-600" },
    { label: "Expiry Soon", value: "32", subtext: "— vs last week", icon: AlertTriangle, color: "bg-blue-50 text-blue-600", trendColor: "text-slate-400" },
];

const offerLettersList = [
    { no: "OFF-2025-642", student: "Neha Sharma", id: "STU-00123", course: "B.Tech CSE", batch: "2025 Batch", offeredBy: "Amit Kumar", date: "May 20, 2025", time: "11:25 AM", expiryDate: "Jun 03, 2025", expiryTime: "11:59 PM", status: "Accepted" },
    { no: "OFF-2025-641", student: "Rahul Kumar", id: "STU-00124", course: "BBA", batch: "2025 Batch", offeredBy: "Pooja Patel", date: "May 20, 2025", time: "10:45 AM", expiryDate: "Jun 03, 2025", expiryTime: "11:59 PM", status: "Pending" },
    { no: "OFF-2025-640", student: "Anjali Mehta", id: "STU-00125", course: "B.Tech ECE", batch: "2025 Batch", offeredBy: "Vivek Singh", date: "May 19, 2025", time: "04:30 PM", expiryDate: "Jun 02, 2025", expiryTime: "11:59 PM", status: "Accepted" },
    { no: "OFF-2025-639", student: "Karan Patel", id: "STU-00126", course: "MBA", batch: "2025 Batch", offeredBy: "Neha Sharma", date: "May 19, 2025", time: "03:15 PM", expiryDate: "Jun 02, 2025", expiryTime: "11:59 PM", status: "Declined" },
    { no: "OFF-2025-638", student: "Sneha Kapoor", id: "STU-00127", course: "B.Sc Computer Science", batch: "2025 Batch", offeredBy: "Amit Kumar", date: "May 18, 2025", time: "01:20 PM", expiryDate: "Jun 01, 2025", expiryTime: "11:59 PM", status: "Pending" },
    { no: "OFF-2025-637", student: "Vivek Tiwari", id: "STU-00128", course: "B.Com (Hons.)", batch: "2025 Batch", offeredBy: "Pooja Patel", date: "May 18, 2025", time: "12:05 PM", expiryDate: "Jun 01, 2025", expiryTime: "11:59 PM", status: "Accepted" },
    { no: "OFF-2025-636", student: "Priya Singh", id: "STU-00129", course: "B.Tech ME", batch: "2025 Batch", offeredBy: "Vivek Singh", date: "May 17, 2025", time: "05:50 PM", expiryDate: "May 31, 2025", expiryTime: "11:59 PM", status: "Expired" },
    { no: "OFF-2025-635", student: "Rohit Verma", id: "STU-00130", course: "BCA", batch: "2025 Batch", offeredBy: "Neha Sharma", date: "May 17, 2025", time: "02:40 PM", expiryDate: "May 31, 2025", expiryTime: "11:59 PM", status: "Pending" },
];

const expiryAlerts = [
    { name: "Anjali Mehta", text: "Offer expires in 2 days", date: "May 24, 2025" },
    { name: "Karan Patel", text: "Offer expires in 3 days", date: "May 25, 2025" },
    { name: "Priya Singh", text: "Offer expires in 4 days", date: "May 26, 2025" },
    { name: "Rohit Verma", text: "Offer expires in 5 days", date: "May 27, 2025" },
    { name: "Sneha Kapoor", text: "Offer expires in 6 days", date: "May 28, 2025" },
];

export default function OfferLettersPage() {
    const getStatusClass = (status: string) => {
        switch (status) {
            case "Accepted": return "bg-green-50 text-green-700 border-green-200";
            case "Pending": return "bg-amber-50 text-amber-700 border-amber-200";
            case "Declined": return "bg-rose-50 text-rose-700 border-rose-200";
            default: return "bg-slate-100 text-slate-600 border-slate-200";
        }
    };

    return (
        <div className="space-y-6 text-[#000000] font-sans">

            {/* --- TOP HEADER NAVIGATION PATHWAY --- */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>

                    <h1 className="text-2xl font-bold tracking-tight text-[#000000] mt-1">Offer Letters</h1>
                    <p className="text-[12px] font-medium text-slate-500 mt-0.5">Create, manage and track offer letters sent to students.</p>
                </div>

            </div>

            {/* --- SIX KPI METRICS ROW --- */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {kpiData.map((kpi, idx) => {
                    const IconComponent = kpi.icon;
                    return (
                        <div key={idx} className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm flex items-center gap-4">
                            <div className={`p-2.5 rounded-lg shrink-0 ${kpi.color}`}>
                                <IconComponent className="w-5 h-5" />
                            </div>
                            <div className="flex flex-col min-w-0">
                                <div className="text-[13px] font-medium text-slate-500 truncate">{kpi.label}</div>
                                <div className="text-xl font-semibold tracking-tight text-[#000000] mt-0.5">{kpi.value}</div>
                                <div className={`text-[11px] font-semibold mt-0.5 truncate ${kpi.trendColor}`}>{kpi.subtext}</div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* --- LAYOUT GRID SPLIT VIEW --- */}
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">

                {/* CENTER COLUMN: Filter Bar & Large Data Table */}
                <div className="xl:col-span-3 bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">

                    {/* Table Filters Ribbon */}
                    <div className="p-4 border-b border-slate-100 flex flex-wrap gap-3 items-center justify-between">
                        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
                            <div className="relative flex-1 max-w-xs">
                                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search by student name, course or offer no..."
                                    className="w-full pl-9 pr-4 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                />
                            </div>

                        </div>

                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-2 self-end sm:self-auto">

                                <button className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 rounded-lg text-[12px] font-semibold text-white hover:bg-indigo-700 transition shadow-sm">
                                    <Plus className="w-3.5 h-3.5" />
                                    Create Offer Letter
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Core Table Layout Viewport */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/70 border-b border-slate-100">
                                    <th className="p-3 pl-4 text-[12px] font-semibold text-slate-500 w-4">
                                        <input type="checkbox" className="rounded border-slate-300 accent-indigo-600" />
                                    </th>
                                    <th className="p-3 text-[12px] font-semibold text-slate-500">Offer No.</th>
                                    <th className="p-3 text-[12px] font-semibold text-slate-500">Student</th>
                                    <th className="p-3 text-[12px] font-semibold text-slate-500">Course</th>
                                    <th className="p-3 text-[12px] font-semibold text-slate-500">Offered By</th>
                                    <th className="p-3 text-[12px] font-semibold text-slate-500">Offer Date</th>
                                    <th className="p-3 text-[12px] font-semibold text-slate-500">Expiry Date</th>
                                    <th className="p-3 text-[12px] font-semibold text-slate-500">Status</th>
                                    <th className="p-3 text-[12px] font-semibold text-slate-500 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {offerLettersList.map((row, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50/40 transition-colors">
                                        <td className="p-3 pl-4">
                                            <input type="checkbox" className="rounded border-slate-300 accent-indigo-600" />
                                        </td>
                                        <td className="p-3 text-[12px] font-medium text-indigo-600">{row.no}</td>
                                        <td className="p-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-slate-200 shrink-0 flex items-center justify-center text-[10px] font-bold text-slate-600">
                                                    {row.student[0]}
                                                </div>
                                                <div className="flex flex-col min-w-0">
                                                    <span className="text-[12px] font-medium text-slate-900 truncate">{row.student}</span>
                                                    <span className="text-[11px] text-slate-400 truncate">{row.id}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex flex-col">
                                                <span className="text-[12px] font-medium text-slate-700">{row.course}</span>
                                                <span className="text-[11px] text-slate-400">{row.batch}</span>
                                            </div>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex flex-col">
                                                <span className="text-[12px] font-medium text-slate-800">{row.offeredBy}</span>
                                                <span className="text-[11px] text-slate-400">Counsellor</span>
                                            </div>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex flex-col text-[11px] font-medium text-slate-600">
                                                <span>{row.date}</span>
                                                <span className="text-slate-400">{row.time}</span>
                                            </div>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex flex-col text-[11px] font-medium text-slate-600">
                                                <span>{row.expiryDate}</span>
                                                <span className="text-slate-400">{row.expiryTime}</span>
                                            </div>
                                        </td>
                                        <td className="p-3">
                                            <span className={`px-2 py-0.5 rounded text-[11px] font-medium border ${getStatusClass(row.status)}`}>
                                                {row.status}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex items-center justify-center gap-2 text-slate-400">
                                                <button className="hover:text-indigo-600"><Eye className="w-4 h-4" /></button>
                                                <button className="hover:text-indigo-600"><Download className="w-4 h-4" /></button>
                                                <button className="hover:text-slate-600"><MoreHorizontal className="w-4 h-4" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Table Custom Pagination Footer Panel */}
                    <div className="p-4 border-t border-slate-100 flex items-center justify-between flex-wrap gap-3">
                        <div className="text-[12px] font-medium text-slate-500">
                            Showing <span className="font-semibold text-slate-800">1 to 8</span> of 642 offer letters
                        </div>
                        <div className="flex items-center gap-1">
                            <button className="p-1 border border-slate-200 rounded hover:bg-slate-50 text-slate-400"><ChevronsLeft className="w-3.5 h-3.5" /></button>
                            <button className="p-1 border border-slate-200 rounded hover:bg-slate-50 text-slate-400"><ChevronLeft className="w-3.5 h-3.5" /></button>
                            <button className="px-2.5 py-0.5 bg-indigo-600 text-white rounded text-[12px] font-semibold">1</button>
                            <button className="px-2.5 py-0.5 border border-slate-200 text-slate-600 rounded text-[12px] font-medium hover:bg-slate-50">2</button>
                            <button className="px-2.5 py-0.5 border border-slate-200 text-slate-600 rounded text-[12px] font-medium hover:bg-slate-50">3</button>
                            <button className="px-2.5 py-0.5 border border-slate-200 text-slate-600 rounded text-[12px] font-medium hover:bg-slate-50">4</button>
                            <button className="px-2.5 py-0.5 border border-slate-200 text-slate-600 rounded text-[12px] font-medium hover:bg-slate-50">5</button>
                            <span className="text-[12px] text-slate-400 px-0.5">...</span>
                            <button className="px-2.5 py-0.5 border border-slate-200 text-slate-600 rounded text-[12px] font-medium hover:bg-slate-50">81</button>
                            <button className="p-1 border border-slate-200 rounded hover:bg-slate-50 text-slate-400"><ChevronRight className="w-3.5 h-3.5" /></button>
                            <button className="p-1 border border-slate-200 rounded hover:bg-slate-50 text-slate-400"><ChevronsRight className="w-3.5 h-3.5" /></button>

                            <select className="ml-2 border border-slate-200 rounded px-1.5 py-0.5 text-[12px] font-medium bg-white outline-none">
                                <option>10 / page</option>
                                <option>25 / page</option>
                            </select>
                        </div>
                    </div>

                </div>

                {/* RIGHT SIDEBAR PANEL Stack */}
                <div className="space-y-6">

                    {/* Section widget 1: Offer Letter Summary Pie Analytics Representation */}
                    <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-[14px] font-semibold text-slate-900">Offer Letter Summary</h3>
                            <button className="text-[11px] font-medium text-indigo-600 hover:underline">View Full Report</button>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="relative w-24 h-24 rounded-full border-[10px] border-indigo-600 flex items-center justify-center shrink-0">
                                <div className="text-center">
                                    <div className="text-[15px] font-bold">642</div>
                                    <div className="text-[8px] text-slate-400 uppercase font-semibold">Total</div>
                                </div>
                            </div>
                            <div className="flex-1 min-w-0 space-y-1">
                                <div className="flex items-center justify-between text-[11px] font-medium">
                                    <span className="flex items-center gap-1 text-slate-600 truncate"><span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />Accepted</span>
                                    <span className="text-slate-900 font-semibold shrink-0">326 (50.78%)</span>
                                </div>
                                <div className="flex items-center justify-between text-[11px] font-medium">
                                    <span className="flex items-center gap-1 text-slate-600 truncate"><span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />Pending</span>
                                    <span className="text-slate-900 font-semibold shrink-0">54 (8.41%)</span>
                                </div>
                                <div className="flex items-center justify-between text-[11px] font-medium">
                                    <span className="flex items-center gap-1 text-slate-600 truncate"><span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />Declined</span>
                                    <span className="text-slate-900 font-semibold shrink-0">78 (12.15%)</span>
                                </div>
                                <div className="flex items-center justify-between text-[11px] font-medium">
                                    <span className="flex items-center gap-1 text-slate-600 truncate"><span className="w-2 h-2 rounded-full bg-slate-400 shrink-0" />Expired</span>
                                    <span className="text-slate-900 font-semibold shrink-0">32 (4.98%)</span>
                                </div>
                                <div className="flex items-center justify-between text-[11px] font-medium">
                                    <span className="flex items-center gap-1 text-slate-600 truncate"><span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />Sent</span>
                                    <span className="text-slate-900 font-semibold shrink-0">128 (19.94%)</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section widget 2: Expiry Alert List */}
                    <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-[14px] font-semibold text-slate-900">Expiry Alert</h3>
                            <button className="text-[11px] font-medium text-indigo-600 hover:underline">View All</button>
                        </div>
                        <div className="divide-y divide-slate-50">
                            {expiryAlerts.map((alert, index) => (
                                <div key={index} className="py-2.5 flex items-center justify-between gap-2 first:pt-0 last:pb-0">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <div className="w-6 h-6 rounded-full bg-indigo-50 flex items-center justify-center text-[10px] text-indigo-600 font-bold shrink-0">
                                            {alert.name[0]}
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <span className="text-[12px] font-medium text-slate-800 truncate">{alert.name}</span>
                                            <span className="text-[11px] text-slate-400 truncate">{alert.text}</span>
                                        </div>
                                    </div>
                                    <span className="text-[11px] font-medium text-rose-500 whitespace-nowrap">{alert.date}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Section widget 3: Quick Action Navigation Grid Panel */}
                    <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm">
                        <h3 className="text-[14px] font-semibold text-slate-900 mb-3">Quick Actions</h3>
                        <div className="space-y-2">
                            <button className="w-full flex items-center gap-3 p-2 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition text-left group">
                                <div className="p-1.5 rounded bg-white text-indigo-600 shadow-sm"><Layers className="w-4 h-4" /></div>
                                <div>
                                    <div className="text-[12px] font-semibold text-slate-800">Create Offer Letter</div>
                                    <div className="text-[10px] text-slate-400">Generate and send new offer letter</div>
                                </div>
                            </button>
                            <button className="w-full flex items-center gap-3 p-2 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition text-left group">
                                <div className="p-1.5 rounded bg-white text-indigo-600 shadow-sm"><FileSpreadsheet className="w-4 h-4" /></div>
                                <div>
                                    <div className="text-[12px] font-semibold text-slate-800">Offer Letter Templates</div>
                                    <div className="text-[10px] text-slate-400">Manage offer letter templates</div>
                                </div>
                            </button>
                            <button className="w-full flex items-center gap-3 p-2 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition text-left group">
                                <div className="p-1.5 rounded bg-white text-indigo-600 shadow-sm"><Users2 className="w-4 h-4" /></div>
                                <div>
                                    <div className="text-[12px] font-semibold text-slate-800">Bulk Offer Letters</div>
                                    <div className="text-[10px] text-slate-400">Create and send in bulk</div>
                                </div>
                            </button>
                            <button className="w-full flex items-center gap-3 p-2 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition text-left group">
                                <div className="p-1.5 rounded bg-white text-indigo-600 shadow-sm"><FileText className="w-4 h-4" /></div>
                                <div>
                                    <div className="text-[12px] font-semibold text-slate-800">Offer Letter Report</div>
                                    <div className="text-[10px] text-slate-400">View detailed offer letter report</div>
                                </div>
                            </button>
                            <button className="w-full flex items-center gap-3 p-2 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition text-left group">
                                <div className="p-1.5 rounded bg-white text-indigo-600 shadow-sm"><FileCheck2 className="w-4 h-4" /></div>
                                <div>
                                    <div className="text-[12px] font-semibold text-slate-800">Offer Acceptance Report</div>
                                    <div className="text-[10px] text-slate-400">Track accepted vs declined offers</div>
                                </div>
                            </button>
                        </div>
                    </div>

                </div>

            </div>

        </div>
    );
}
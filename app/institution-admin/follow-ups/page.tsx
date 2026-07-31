"use client";

import React from "react";
import Link from "next/link";
import {
    Phone,
    Mail,
    MessageSquare,
    MessageCircle,
    Clock,
    CheckCircle,
    AlertCircle,
    Calendar,
    Search,
    Plus,
    Eye,
    Edit2,
    MoreHorizontal,
    Trash2,
    Download,
    ChevronLeft,
    ChevronRight,
    TrendingUp,
    FileDown,
    CalendarDays,
    ExternalLink
} from "lucide-react";
import { ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell, Tooltip } from "recharts";

// Mock Data from the "Follow Ups.png" reference image
const metricCards = [
    { id: 1, title: "Total Follow Ups", value: "1,942", sub: "All Time", icon: TrendingUp, color: "text-indigo-600", bg: "bg-indigo-50", hoverClass: "hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5 hover:-translate-y-0.5" },
    { id: 2, title: "Completed", value: "892", sub: "45.9% of total", icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50", hoverClass: "hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/5 hover:-translate-y-0.5" },
    { id: 3, title: "Pending", value: "728", sub: "37.5% of total", icon: Clock, color: "text-amber-600", bg: "bg-amber-50", hoverClass: "hover:border-amber-300 hover:shadow-md hover:shadow-amber-500/5 hover:-translate-y-0.5" },
    { id: 4, title: "Overdue", value: "198", sub: "10.2% of total", icon: AlertCircle, color: "text-rose-600", bg: "bg-rose-50", hoverClass: "hover:border-rose-300 hover:shadow-md hover:shadow-rose-500/5 hover:-translate-y-0.5" },
    { id: 5, title: "Upcoming", value: "124", sub: "6.4% of total", icon: Calendar, color: "text-sky-600", bg: "bg-sky-50", hoverClass: "hover:border-sky-300 hover:shadow-md hover:shadow-sky-500/5 hover:-translate-y-0.5" },
];

const statusData = [
    { name: "Completed", value: 892, color: "#10b981", pct: "45.9%", bgClass: "bg-emerald-500" },
    { name: "Pending", value: 728, color: "#fbbf24", pct: "37.5%", bgClass: "bg-amber-400" },
    { name: "Overdue", value: 198, color: "#f43f5e", pct: "10.2%", bgClass: "bg-rose-500" },
    { name: "Upcoming", value: 124, color: "#38bdf8", pct: "6.4%", bgClass: "bg-sky-400" },
];

const followUpsList = [
    { id: "FU-2025-1942", name: "Ananya Gupta", email: "ananya.gupta@email.com", phone: "+91 98765 43210", type: "Phone Call", typeIcon: Phone, typeColor: "text-blue-600", relatedId: "ADM-2025-1890", course: "B.Tech (CSE)", date: "20 May 2025", time: "11:00 AM", status: "Completed", statusColor: "bg-emerald-50 text-emerald-600 border border-emerald-200", assigned: "Neha Sharma" },
    { id: "FU-2025-1934", name: "Ishita Verma", email: "ishita.verma@email.com", phone: "+91 98765 43218", type: "Email", typeIcon: Mail, typeColor: "text-indigo-500", relatedId: "ADM-2025-1882", course: "B.Sc (Biotech)", date: "22 May 2025", time: "12:00 PM", status: "Upcoming", statusColor: "bg-sky-50 text-sky-600 border border-sky-200", assigned: "Neha Sharma" },
    { id: "FU-2025-1933", name: "Megha Jain", email: "megha.jain@email.com", phone: "+91 98765 43219", type: "Phone Call", typeIcon: Phone, typeColor: "text-blue-600", relatedId: "ADM-2025-1881", course: "BBA", date: "22 May 2025", time: "03:30 PM", status: "Overdue", statusColor: "bg-rose-50 text-rose-600 border border-rose-200", assigned: "Rahul Verma" },
];

const typeDistribution = [
    { name: "Phone Call", count: 782, pct: "40.2%", width: "w-[40.2%]", color: "bg-blue-600", icon: Phone },
    { name: "WhatsApp", count: 624, pct: "32.1%", width: "w-[32.1%]", color: "bg-emerald-500", icon: MessageCircle },
    { name: "Email", count: 416, pct: "21.4%", width: "w-[21.4%]", color: "bg-indigo-500", icon: Mail },
    { name: "SMS", count: 120, pct: "6.2%", width: "w-[6.2%]", color: "bg-purple-500", icon: MessageSquare },
];

const upcomingEvents = [
    { name: "Vivek Kumar", meta: "B.Tech (ECE)", time: "21 May, 11:30 AM" },
    { name: "Aarav Singh", meta: "B.Tech (CSE)", time: "21 May, 01:00 PM" },
    { name: "Sneha Reddy", meta: "B.Com (Hons.)", time: "21 May, 04:00 PM" },
];

export default function FollowUpsPage() {
    const [followUps, setFollowUps] = React.useState(followUpsList);
    const [activeDropdownIdx, setActiveDropdownIdx] = React.useState<number | null>(null);

    // View Modal State
    const [isViewModalOpen, setIsViewModalOpen] = React.useState(false);
    const [selectedFollowUp, setSelectedFollowUp] = React.useState<typeof followUpsList[0] | null>(followUpsList[0]);

    const handleViewFollowUp = (fu: typeof followUpsList[0]) => {
        setSelectedFollowUp(fu);
        setIsViewModalOpen(true);
        setActiveDropdownIdx(null);
    };

    const handleDownloadFollowUp = (fu: typeof followUpsList[0]) => {
        const content = `Follow Up ID: ${fu.id}\nName: ${fu.name}\nEmail: ${fu.email}\nPhone: ${fu.phone}\nType: ${fu.type}\nRelated ID: ${fu.relatedId}\nCourse: ${fu.course}\nDate: ${fu.date}\nTime: ${fu.time}\nStatus: ${fu.status}\nAssigned: ${fu.assigned}`;
        const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `${fu.id}_followup_info.txt`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setActiveDropdownIdx(null);
    };

    return (
        <div className="font-sans text-[#000000] space-y-5 antialiased">

            {/* HEADER SECTION */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold font-sans tracking-tight">Follow Ups</h1>
                    <p className="text-[12px] font-medium text-slate-500 mt-0.5">Track and manage all follow ups to ensure timely communication and better conversions.</p>
                </div>

            </div>

            {/* KPI METRIC MATRIX */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
                {metricCards.map((kpi) => {
                    const Icon = kpi.icon;
                    return (
                        <div key={kpi.id} className={`bg-white border border-slate-100 rounded-xl p-3 flex items-start gap-3 shadow-sm transition-all duration-300 ease-out cursor-pointer ${kpi.hoverClass}`}>
                            <div className={`p-2 rounded-lg ${kpi.bg} ${kpi.color}`}>
                                <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                                <span className="block text-[13px] font-medium text-slate-500 truncate">{kpi.title}</span>
                                <span className="block text-[18px] font-bold mt-0.5">{kpi.value}</span>
                                <span className="block text-[11px] text-slate-400 mt-0.5 font-medium">{kpi.sub}</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* DATA SHEET WORKBENCH */}
            <div className="bg-white border border-slate-100 shadow-sm rounded-xl overflow-hidden flex flex-col">

                {/* Sub Row Actions / Filters */}
                <div className="p-3 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center gap-2 justify-between">
                    <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
                        <div className="relative flex-1 max-w-xs">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
                            <input
                                type="text"
                                placeholder="Search by student name, lead name, phone, or notes..."
                                className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[12px] font-medium placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-[12px] font-semibold">
                    </div>
                </div>

                {/* Central Table Document */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-100 bg-slate-50/20 text-slate-400 font-semibold text-[12px]">
                                <th className="p-3 w-8"><input type="checkbox" className="rounded border-slate-300 accent-indigo-600" /></th>
                                <th className="p-3 font-semibold text-slate-500">Follow Up ID</th>
                                <th className="p-3 font-semibold text-slate-500">Student / Lead</th>
                                <th className="p-3 font-semibold text-slate-500">Type</th>
                                <th className="p-3 font-semibold text-slate-500">Follow Up Date & Time</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-[12px] font-medium">
                            {followUps.map((row, idx) => {
                                const TypeIcon = row.typeIcon;
                                return (
                                    <tr
                                        key={idx}
                                        onClick={() => setSelectedFollowUp(row)}
                                        className={`hover:bg-slate-50/60 transition-colors cursor-pointer ${selectedFollowUp?.id === row.id ? "bg-indigo-50/20 font-semibold animate-none" : ""}`}
                                    >
                                        <td className="p-3" onClick={(e) => e.stopPropagation()}>
                                            <input type="checkbox" className="rounded border-slate-300 accent-indigo-600" />
                                        </td>
                                        <td className="p-3 font-semibold text-indigo-600 whitespace-nowrap">{row.id}</td>
                                        <td className="p-3 min-w-[160px]">
                                            <div className="font-semibold text-slate-900">{row.name}</div>
                                        </td>
                                        <td className="p-3 whitespace-nowrap">
                                            <div className="flex items-center gap-1.5 text-slate-700">
                                                <TypeIcon className={`w-3.5 h-3.5 ${row.typeColor}`} />
                                                <span>{row.type}</span>
                                            </div>
                                        </td>

                                        <td className="p-3 whitespace-nowrap">
                                            <div className="text-slate-800 font-medium">{row.date}</div>
                                            <div className="text-[11px] text-slate-400 font-normal mt-0.5">{row.time}</div>
                                        </td>

                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Navigation Footer */}
                <div className="p-3 border-t border-slate-100 flex items-center justify-between bg-slate-50/30 text-[12px] font-medium text-slate-500">
                    <div>Showing 1 to 10 of 1,942 follow ups</div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1">
                            <button className="p-1 border border-slate-200 rounded bg-white hover:bg-slate-50 text-slate-400 disabled:opacity-50" disabled>
                                <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                            <button className="px-2.5 py-1 rounded bg-indigo-600 text-white font-semibold">1</button>
                            <button className="px-2.5 py-1 rounded bg-white border border-slate-200 hover:bg-slate-50">2</button>
                            <button className="px-2.5 py-1 rounded bg-white border border-slate-200 hover:bg-slate-50">3</button>
                            <span className="px-1 text-slate-300">...</span>
                            <button className="px-2.5 py-1 rounded bg-white border border-slate-200 hover:bg-slate-50">195</button>
                            <button className="p-1 border border-slate-200 rounded bg-white hover:bg-slate-50 text-slate-600">
                                <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                        <select className="bg-white border border-slate-200 rounded px-1.5 py-1 text-slate-600 focus:outline-none">
                            <option>10 / page</option>
                            <option>25 / page</option>
                            <option>50 / page</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* VIEW FOLLOW UP MODAL */}
            {isViewModalOpen && selectedFollowUp && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-200">
                        <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-sm font-bold text-slate-800">Follow Up Information</h2>
                            <button onClick={() => setIsViewModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-lg leading-none">&times;</button>
                        </div>
                        <div className="p-5 space-y-4 text-xs font-medium text-slate-600">
                            <div className="flex justify-between border-b border-slate-50 pb-2">
                                <span className="text-slate-400">Follow Up ID</span>
                                <span className="text-indigo-600 font-bold">{selectedFollowUp.id}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-50 pb-2">
                                <span className="text-slate-400">Student Name</span>
                                <span className="text-slate-900 font-semibold">{selectedFollowUp.name}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-50 pb-2">
                                <span className="text-slate-400">Email Address</span>
                                <span className="text-slate-900 font-semibold">{selectedFollowUp.email}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-50 pb-2">
                                <span className="text-slate-400">Phone Number</span>
                                <span className="text-slate-900 font-semibold">{selectedFollowUp.phone}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-50 pb-2">
                                <span className="text-slate-400">Related ID</span>
                                <span className="text-slate-900 font-semibold">{selectedFollowUp.relatedId}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-50 pb-2">
                                <span className="text-slate-400">Course Interested</span>
                                <span className="text-slate-900 font-semibold">{selectedFollowUp.course}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-50 pb-2">
                                <span className="text-slate-400">Follow Up Mode</span>
                                <span className="text-slate-900 font-semibold">{selectedFollowUp.type}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-50 pb-2">
                                <span className="text-slate-400">Scheduled Date</span>
                                <span className="text-slate-900 font-semibold">{selectedFollowUp.date} at {selectedFollowUp.time}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-50 pb-2">
                                <span className="text-slate-400">Status</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${selectedFollowUp.statusColor}`}>{selectedFollowUp.status}</span>
                            </div>
                            <div className="flex justify-between pb-1">
                                <span className="text-slate-400">Assigned Advisor</span>
                                <span className="text-slate-900 font-semibold">{selectedFollowUp.assigned}</span>
                            </div>
                        </div>
                        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
                            <button
                                onClick={() => setIsViewModalOpen(false)}
                                className="px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}


            {/* Backdrop for closing dropdowns when clicking outside */}
            {activeDropdownIdx !== null && (
                <div className="fixed inset-0 z-40" onClick={() => setActiveDropdownIdx(null)} />
            )}

            {/* METADATA SYSTEM FOOTER */}
            <div className="pt-2 text-[11px] font-medium text-slate-400 flex justify-between items-center border-t border-slate-100">
                <span>© 2025 EduCRM AI. All rights reserved.</span>
                <span>Version 2.5.1</span>
            </div>

        </div>
    );
}
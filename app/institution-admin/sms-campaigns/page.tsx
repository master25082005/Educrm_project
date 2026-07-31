"use client";

import React from "react";
import {
    MessageSquare,
    Send,
    CheckCircle2,
    CornerUpLeft,
    AlertTriangle,
    Plus,
    FileText,
    BarChart3,
    MoreVertical,
    ChevronLeft,
    ChevronRight,
    Search,
    Upload
} from "lucide-react";

const kpiData = [
    { id: 1, title: "Total Campaigns", value: "142", trend: "↑ 16.3% vs last month", color: "text-indigo-600", bg: "bg-indigo-50", hover: "hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-100/50 hover:bg-indigo-50/10" },
    { id: 2, title: "SMS Sent", value: "78,452", trend: "↑ 21.7% vs last month", color: "text-emerald-600", bg: "bg-emerald-50", hover: "hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-100/50 hover:bg-emerald-50/10" },
    { id: 3, title: "Delivered", value: "72,189", trend: "➔ 92.0% delivery rate", color: "text-blue-600", bg: "bg-blue-50", hover: "hover:border-blue-300 hover:shadow-md hover:shadow-blue-100/50 hover:bg-blue-50/10" },
    { id: 4, title: "Replies Received", value: "3,856", trend: "↑ 5.0% reply rate", color: "text-amber-600", bg: "bg-amber-50", hover: "hover:border-amber-300 hover:shadow-md hover:shadow-amber-100/50 hover:bg-amber-50/10" },
    { id: 5, title: "Failed", value: "6,263", trend: "↓ 8.0% failure rate", color: "text-rose-600", bg: "bg-rose-50", hover: "hover:border-rose-300 hover:shadow-md hover:shadow-rose-100/50 hover:bg-rose-50/10" },
];

const campaignRows = [
    { name: "Admission Reminder", sub: "Reminder: Last date to apply is May 31.", type: "Transactional", typeBg: "bg-blue-50 text-blue-600", audience: "1,248 All Leads", date: "May 22, 2025 10:30 AM", delivered: "1,142 (91.5%)", replies: "128 (10.3%)", status: "Sent", statusBg: "bg-emerald-50 text-emerald-600" },
    { name: "Scholarship Opportunity", sub: "Apply now and get up to 100% scholarship.", type: "Promotional", typeBg: "bg-purple-50 text-purple-600", audience: "856 B.Tech Leads", date: "May 21, 2025 04:15 PM", delivered: "796 (93.0%)", replies: "96 (12.1%)", status: "Sent", statusBg: "bg-emerald-50 text-emerald-600" },
    { name: "Webinar Reminder", sub: "Join our webinar on Career in AI.", type: "Informational", typeBg: "bg-green-50 text-green-600", audience: "642 All Leads", date: "May 20, 2025 11:00 AM", delivered: "589 (91.7%)", replies: "42 (7.1%)", status: "Sent", statusBg: "bg-emerald-50 text-emerald-600" },
    { name: "Application Deadline Alert", sub: "Last date to apply is May 31.", type: "Transactional", typeBg: "bg-blue-50 text-blue-600", audience: "1,024 Applied Students", date: "May 19, 2025 10:00 AM", delivered: "953 (93.1%)", replies: "112 (11.7%)", status: "Sent", statusBg: "bg-emerald-50 text-emerald-600" },
    { name: "Course Brochure", sub: "Download our latest brochure.", type: "Informational", typeBg: "bg-green-50 text-green-600", audience: "1,856 Enquired Leads", date: "May 18, 2025 02:30 PM", delivered: "1,712 (92.2%)", replies: "98 (5.7%)", status: "Sent", statusBg: "bg-emerald-50 text-emerald-600" },
    { name: "Hostel Facility Update", sub: "New hostel facilities for 2025 batch.", type: "Promotional", typeBg: "bg-purple-50 text-purple-600", audience: "1,128 All Students", date: "May 17, 2025 01:00 PM", delivered: "1,015 (90.0%)", replies: "56 (5.1%)", status: "Scheduled", statusBg: "bg-indigo-50 text-indigo-600" },
    { name: "Fee Payment Reminder", sub: "Reminder: Pending fee payment.", type: "Transactional", typeBg: "bg-blue-50 text-blue-600", audience: "483 Pending Fee", date: "-", delivered: "-", replies: "-", status: "Draft", statusBg: "bg-amber-50 text-amber-600" },
];

const recentCampaigns = [
    { name: "Admission Reminder", date: "May 22, 2025", status: "Sent", statusBg: "bg-emerald-50 text-emerald-600" },
    { name: "Scholarship Opportunity", date: "May 21, 2025", status: "Sent", statusBg: "bg-emerald-50 text-emerald-600" },
    { name: "Webinar Reminder", date: "May 20, 2025", status: "Sent", statusBg: "bg-emerald-50 text-emerald-600" },
    { name: "Application Deadline Alert", date: "May 19, 2025", status: "Sent", statusBg: "bg-emerald-50 text-emerald-600" },
];

export default function SMSCampaigns() {
    return (
        <div className="space-y-6 text-[#000000] font-sans antialiased">

            {/* HEADER ROW */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-xl font-bold font-sora flex items-center gap-2">
                        SMS Campaigns
                    </h1>
                    <p className="text-[12px] font-[500] text-slate-500 mt-1">
                        Create, manage and track SMS campaigns to reach your contacts instantly.
                    </p>
                </div>
            </div>

            {/* KPI METRIC CARDS (Icon updated to the left side and made larger) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {kpiData.map((kpi) => (
                    <div key={kpi.id} className={`bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4 transition-all duration-300 cursor-pointer ${kpi.hover}`}>
                        <span className={`p-3 rounded-xl ${kpi.bg} ${kpi.color} flex-shrink-0`}>
                            {kpi.id === 1 && <MessageSquare size={22} />}
                            {kpi.id === 2 && <Send size={22} />}
                            {kpi.id === 3 && <CheckCircle2 size={22} />}
                            {kpi.id === 4 && <CornerUpLeft size={22} />}
                            {kpi.id === 5 && <AlertTriangle size={22} />}
                        </span>
                        <div className="min-w-0 flex-1">
                            <span className="text-[13px] font-[500] text-slate-500 font-inter block truncate">{kpi.title}</span>
                            <span className="text-[13px] font-[500] font-inter tracking-tight block mt-0.5">{kpi.value}</span>
                            <span className="text-[11px] font-[500] block text-slate-400 mt-0.5 truncate">{kpi.trend}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* MAIN TWO-COLUMN CONTENT GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">

                {/* LEFT COLUMN: DATA TABLE */}
                <div className="lg:col-span-3 bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">
                    <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
                        <div className="relative max-w-md w-full">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search by campaign name or message..."
                                className="w-full bg-slate-50 pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-[12px] font-[500] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                            />
                        </div>
                        <div className="flex items-center gap-2 self-stretch sm:self-auto shrink-0">
                            <button className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-[12px] font-semibold font-inter shadow-sm hover:bg-slate-50 transition-colors flex-1 sm:flex-none">
                                <FileText size={16} /> SMS Templates
                            </button>
                            <button className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-[12px] font-semibold font-inter shadow-sm hover:bg-indigo-700 transition-colors flex-1 sm:flex-none">
                                <Plus size={16} /> New Campaign
                            </button>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/70 border-b border-slate-100 text-[12px] font-[500] text-slate-500">
                                    <th className="p-4 w-4"><input type="checkbox" className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" /></th>
                                    <th className="p-4 font-inter">Campaign Name</th>
                                    <th className="p-4 font-inter">Type</th>
                                    <th className="p-4 font-inter">Audience</th>
                                    <th className="p-4 font-inter">Sent At</th>
                                    <th className="p-4 font-inter">Delivered</th>
                                    <th className="p-4 font-inter">Replies</th>
                                    <th className="p-4 font-inter">Status</th>
                                    <th className="p-4 text-center font-inter">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 text-[12px] font-[500]">
                                {campaignRows.map((row, index) => (
                                    <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="p-4"><input type="checkbox" className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" /></td>
                                        <td className="p-4 max-w-xs">
                                            <div className="font-semibold text-slate-900">{row.name}</div>
                                            <div className="text-[11px] text-slate-400 truncate mt-0.5">{row.sub}</div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${row.typeBg}`}>
                                                {row.type}
                                            </span>
                                        </td>
                                        <td className="p-4 text-slate-600">{row.audience}</td>
                                        <td className="p-4 text-slate-500 whitespace-nowrap">{row.date}</td>
                                        <td className="p-4 text-slate-700">{row.delivered}</td>
                                        <td className="p-4 text-slate-700">{row.replies}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${row.statusBg}`}>
                                                {row.status}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center justify-center gap-1">
                                                <button className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors">
                                                    <BarChart3 size={14} />
                                                </button>
                                                <button className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors">
                                                    <MoreVertical size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white text-[12px] font-[500] text-slate-500">
                        <span>Showing 1 to 7 of 142 campaigns</span>
                        <div className="flex items-center gap-2">
                            <button className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors" disabled>
                                <ChevronLeft size={14} />
                            </button>
                            <button className="px-2.5 py-1 bg-indigo-600 text-white rounded-lg text-[11px] font-semibold">1</button>
                            <button className="px-2.5 py-1 border border-slate-200 rounded-lg text-[11px] hover:bg-slate-50 transition-colors">2</button>
                            <button className="px-2.5 py-1 border border-slate-200 rounded-lg text-[11px] hover:bg-slate-50 transition-colors">3</button>
                            <span className="text-slate-300 px-1">...</span>
                            <button className="px-2.5 py-1 border border-slate-200 rounded-lg text-[11px] hover:bg-slate-50 transition-colors">15</button>
                            <button className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                                <ChevronRight size={14} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: INSIGHTS & UTILITIES */}
                <div className="space-y-6">

                    {/* CAMPAIGN PERFORMANCE (Chart on left side, Content items on right side) */}
                    <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm">
                        <h3 className="text-[14px] font-[600] mb-4 font-inter">Campaign Performance</h3>

                        <div className="grid grid-cols-5 items-center gap-4">
                            {/* Left Side: Chart representation */}
                            <div className="col-span-2 flex items-center justify-center">
                                <div className="w-24 h-24 rounded-full border-[10px] border-emerald-500 border-t-slate-400 border-r-amber-500 border-b-rose-500 flex flex-col items-center justify-center">
                                    <span className="text-[11px] font-bold">78,452</span>
                                    <span className="text-[8px] text-slate-400">Sent</span>
                                </div>
                            </div>

                            {/* Right Side: All Content metrics restored */}
                            <div className="col-span-3 space-y-2 text-[12px] font-[500]">
                                <div className="flex justify-between items-center">
                                    <span className="flex items-center gap-1.5 text-slate-500 truncate"><span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" /> Delivered</span>
                                    <span className="text-slate-800 font-medium whitespace-nowrap text-[11px]">72.1k</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="flex items-center gap-1.5 text-slate-500 truncate"><span className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" /> Replies</span>
                                    <span className="text-slate-800 font-medium whitespace-nowrap text-[11px]">3.8k</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="flex items-center gap-1.5 text-slate-500 truncate"><span className="w-2 h-2 rounded-full bg-rose-500 flex-shrink-0" /> Failed</span>
                                    <span className="text-slate-800 font-medium whitespace-nowrap text-[11px]">6.2k</span>
                                </div>
                                {/* Restored Scheduled metric */}
                                <div className="flex justify-between items-center">
                                    <span className="flex items-center gap-1.5 text-slate-500 truncate"><span className="w-2 h-2 rounded-full bg-slate-400 flex-shrink-0" /> Scheduled</span>
                                    <span className="text-slate-800 font-medium whitespace-nowrap text-[11px]">2.1k</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RECENT CAMPAIGNS CONTAINER */}
                    <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm">
                        <div className="flex justify-between items-center mb-3">
                            <h3 className="text-[14px] font-[600] font-inter">Recent Campaigns</h3>
                            <button className="text-[11px] font-semibold text-indigo-600 hover:underline">View All</button>
                        </div>
                        <div className="space-y-3">
                            {recentCampaigns.map((camp, idx) => (
                                <div key={idx} className="flex items-center justify-between p-2 rounded-lg border border-slate-50 hover:bg-slate-50/50 transition-colors">
                                    <div className="min-w-0">
                                        <h4 className="text-[12px] font-semibold text-slate-900 truncate">{camp.name}</h4>
                                        <span className="text-[10px] text-slate-400 block mt-0.5">{camp.date}</span>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${camp.statusBg} flex-shrink-0`}>
                                        {camp.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* QUICK ACTION UTILITIES */}
                    <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm">
                        <h3 className="text-[14px] font-[600] mb-3 font-inter">Quick Actions</h3>
                        <div className="grid grid-cols-2 gap-2">
                            <button className="p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-all flex flex-col items-center justify-center gap-1.5 text-center group">
                                <Plus size={16} className="text-indigo-500" />
                                <span className="text-[12px] font-[500]">New Campaign</span>
                            </button>
                            <button className="p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-all flex flex-col items-center justify-center gap-1.5 text-center group">
                                <FileText size={16} className="text-blue-500" />
                                <span className="text-[12px] font-[500]">Templates</span>
                            </button>
                            <button className="p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-all flex flex-col items-center justify-center gap-1.5 text-center group">
                                <Upload size={16} className="text-emerald-500" />
                                <span className="text-[12px] font-[500]">Upload Contacts</span>
                            </button>
                            <button className="p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-all flex flex-col items-center justify-center gap-1.5 text-center group">
                                <BarChart3 size={16} className="text-purple-500" />
                                <span className="text-[12px] font-[500]">Reports</span>
                            </button>
                        </div>
                    </div>

                </div>
            </div>

            {/* FOOTER TIPS NOTE */}
            <blockquote className="border-l-4 border-indigo-500 bg-indigo-50/50 p-3 rounded-r-xl text-[12px] font-[500] text-indigo-900">
                💡 <strong>Tip:</strong> Keep your SMS campaigns short, clear, and actionable for better conversion metrics and response rates.
            </blockquote>

        </div>
    );
}
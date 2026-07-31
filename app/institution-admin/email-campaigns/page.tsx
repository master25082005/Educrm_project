"use client";

import React from "react";
import {
    Mail,
    Send,
    MailOpen,
    MousePointerClick,
    ShieldAlert,
    Plus,
    SlidersHorizontal,
    FileText,
    BarChart3,
    MoreVertical,
    ChevronLeft,
    ChevronRight,
    Search,
    Upload
} from "lucide-react";

// Mock Data strictly mirroring the provided "Email Campaigns.png" dashboard context
const kpiData = [
    { id: 1, title: "Total Campaigns", value: "156", trend: "↑ 18.6% vs last month", color: "text-indigo-600", bg: "bg-indigo-50", hover: "hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-100/50 hover:bg-indigo-50/10" },
    { id: 2, title: "Emails Sent", value: "58,742", trend: "↑ 22.3% vs last month", color: "text-emerald-600", bg: "bg-emerald-50", hover: "hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-100/50 hover:bg-emerald-50/10" },
    { id: 3, title: "Open Rate", value: "24.3%", trend: "↑ 3.6% vs last month", color: "text-blue-600", bg: "bg-blue-50", hover: "hover:border-blue-300 hover:shadow-md hover:shadow-blue-100/50 hover:bg-blue-50/10" },
    { id: 4, title: "Click Rate", value: "6.8%", trend: "↑ 1.2% vs last month", color: "text-amber-600", bg: "bg-amber-50", hover: "hover:border-amber-300 hover:shadow-md hover:shadow-amber-100/50 hover:bg-amber-50/10" },
    { id: 5, title: "Bounce Rate", value: "1.6%", trend: "↓ 0.3% vs last month", color: "text-rose-600", bg: "bg-rose-50", hover: "hover:border-rose-300 hover:shadow-md hover:shadow-rose-100/50 hover:bg-rose-50/10" },
];

const campaignRows = [
    { name: "Summer Admissions 2025", sub: "Apply now and secure your future", type: "Promotional", typeBg: "bg-purple-50 text-purple-600", audience: "1,256 All Leads", date: "May 22, 2025 10:30 AM", openRate: "28.6%", openCount: "16,812", clickRate: "7.2%", clickCount: "4,233", status: "Sent", statusBg: "bg-emerald-50 text-emerald-600" },
    { name: "Scholarship Program", sub: "Unlock up to 100% scholarship", type: "Promotional", typeBg: "bg-purple-50 text-purple-600", audience: "856 B.Tech Leads", date: "May 20, 2025 03:15 PM", openRate: "31.4%", openCount: "7,958", clickRate: "8.1%", clickCount: "2,058", status: "Sent", statusBg: "bg-emerald-50 text-emerald-600" },
    { name: "Application Deadline Reminder", sub: "Last date to apply is May 31", type: "Transactional", typeBg: "bg-blue-50 text-blue-600", audience: "1,024 Applied Students", date: "May 19, 2025 11:00 AM", openRate: "42.7%", openCount: "10,512", clickRate: "11.3%", clickCount: "2,788", status: "Sent", statusBg: "bg-emerald-50 text-emerald-600" },
    { name: "Webinar Invitation: Career in AI", sub: "Join our exclusive webinar", type: "Event", typeBg: "bg-orange-50 text-orange-600", audience: "642 All Leads", date: "May 18, 2025 04:00 PM", openRate: "25.1%", openCount: "1,612", clickRate: "6.5%", clickCount: "417", status: "Sent", statusBg: "bg-emerald-50 text-emerald-600" },
    { name: "Course Brochure", sub: "Download our latest brochure", type: "Informational", typeBg: "bg-green-50 text-green-600", audience: "1,856 Enquired Leads", date: "May 17, 2025 09:45 AM", openRate: "22.8%", openCount: "4,230", clickRate: "5.7%", clickCount: "1,058", status: "Sent", statusBg: "bg-emerald-50 text-emerald-600" },
    { name: "University Visit Invitation", sub: "Visit our campus this weekend", type: "Event", typeBg: "bg-orange-50 text-orange-600", audience: "532 Shortlisted", date: "May 16, 2025 02:30 PM", openRate: "23.6%", openCount: "1,256", clickRate: "4.2%", clickCount: "223", status: "Draft", statusBg: "bg-slate-100 text-slate-600" },
    { name: "Hostel Facilities Update", sub: "New hostel facilities for 2025 batch", type: "Informational", typeBg: "bg-green-50 text-green-600", audience: "1,128 All Students", date: "-", openRate: "-", openCount: "", clickRate: "-", clickCount: "", status: "Scheduled", statusBg: "bg-indigo-50 text-indigo-600" },
    { name: "Fee Payment Reminder", sub: "Reminder: Pending fee payment", type: "Transactional", typeBg: "bg-blue-50 text-blue-600", audience: "483 Pending Fee", date: "-", openRate: "-", openCount: "", clickRate: "-", clickCount: "", status: "Scheduled", statusBg: "bg-indigo-50 text-indigo-600" },
];

const recentCampaigns = [
    { name: "Summer Admissions 2025", date: "May 22, 2025", status: "Sent", statusBg: "bg-emerald-50 text-emerald-600" },
    { name: "Scholarship Program", date: "May 20, 2025", status: "Sent", statusBg: "bg-emerald-50 text-emerald-600" },
    { name: "Application Deadline Reminder", date: "May 19, 2025", status: "Sent", statusBg: "bg-emerald-50 text-emerald-600" },
];

export default function EmailCampaigns() {
    return (
        <div className="space-y-6 text-[#000000] font-sans antialiased">

            {/* HEADER SECTION */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-xl font-bold font-sora flex items-center gap-2">
                        Email Campaigns
                    </h1>
                    <p className="text-[12px] font-[500] text-slate-500 mt-1">
                        Create, manage and track email campaigns to engage your contacts.
                    </p>
                </div>

            </div>

            {/* KPI CARDS (Icons adjusted on the left side, slightly enlarged) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {kpiData.map((kpi) => (
                    <div key={kpi.id} className={`bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4 transition-all duration-300 cursor-pointer ${kpi.hover}`}>
                        <span className={`p-3 rounded-xl ${kpi.bg} ${kpi.color} flex-shrink-0`}>
                            {kpi.id === 1 && <Mail size={22} />}
                            {kpi.id === 2 && <Send size={22} />}
                            {kpi.id === 3 && <MailOpen size={22} />}
                            {kpi.id === 4 && <MousePointerClick size={22} />}
                            {kpi.id === 5 && <ShieldAlert size={22} />}
                        </span>
                        <div className="min-w-0 flex-1">
                            <span className="text-[13px] font-[500] text-slate-500 font-inter block truncate">{kpi.title}</span>
                            <span className="text-[13px] font-[500] font-inter tracking-tight block mt-0.5">{kpi.value}</span>
                            <span className="text-[11px] font-[500] block text-slate-400 mt-0.5 truncate">{kpi.trend}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* TWO-COLUMN LAYOUT STRUCTURE */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">

                {/* LEFT COLUMN: MAIN WORKSPACE TABLE */}
                <div className="lg:col-span-3 bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">

                    {/* SEARCH BAR INPUT AND ACTIONS ROW */}
                    <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
                        <div className="relative max-w-md w-full">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search by campaign name or subject..."
                                className="w-full bg-slate-50 pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-[12px] font-[500] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                            />
                        </div>
                        <div className="flex items-center gap-2 self-stretch sm:self-auto shrink-0">
                            <button className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-[12px] font-semibold font-inter shadow-sm hover:bg-slate-50 transition-colors flex-1 sm:flex-none">
                                <FileText size={16} /> Email Templates
                            </button>
                            <button className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-[12px] font-semibold font-inter shadow-sm hover:bg-indigo-700 transition-colors flex-1 sm:flex-none">
                                <Plus size={16} /> New Campaign
                            </button>
                        </div>
                    </div>

                    {/* SYSTEM DATA TABLE */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/70 border-b border-slate-100 text-[12px] font-[500] text-slate-500">
                                    <th className="p-4 w-4"><input type="checkbox" className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" /></th>
                                    <th className="p-4 font-inter">Campaign Name</th>
                                    <th className="p-4 font-inter">Type</th>
                                    <th className="p-4 font-inter">Audience</th>
                                    <th className="p-4 font-inter">Sent</th>
                                    <th className="p-4 font-inter">Open Rate</th>
                                    <th className="p-4 font-inter">Click Rate</th>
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
                                        <td className="p-4">
                                            <div className="text-slate-900 font-medium">{row.openRate}</div>
                                            {row.openCount && <div className="text-[10px] text-slate-400">{row.openCount}</div>}
                                        </td>
                                        <td className="p-4">
                                            <div className="text-slate-900 font-medium">{row.clickRate}</div>
                                            {row.clickCount && <div className="text-[10px] text-slate-400">{row.clickCount}</div>}
                                        </td>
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

                    {/* TABLE PAGINATION FOOTER */}
                    <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white text-[12px] font-[500] text-slate-500">
                        <span>Showing 1 to 8 of 156 campaigns</span>
                        <div className="flex items-center gap-2">
                            <button className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors" disabled>
                                <ChevronLeft size={14} />
                            </button>
                            <button className="px-2.5 py-1 bg-indigo-600 text-white rounded-lg text-[11px] font-semibold">1</button>
                            <button className="px-2.5 py-1 border border-slate-200 rounded-lg text-[11px] hover:bg-slate-50 transition-colors">2</button>
                            <button className="px-2.5 py-1 border border-slate-200 rounded-lg text-[11px] hover:bg-slate-50 transition-colors">3</button>
                            <span className="text-slate-300 px-1">...</span>
                            <button className="px-2.5 py-1 border border-slate-200 rounded-lg text-[11px] hover:bg-slate-50 transition-colors">16</button>
                            <button className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                                <ChevronRight size={14} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: ANALYTICS & UTILITY WIDGETS */}
                <div className="space-y-6">

                    {/* CAMPAIGN PERFORMANCE (Left: Visual Graph | Right: Breakdown Data List) */}
                    <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm">
                        <h3 className="text-[14px] font-[600] mb-4 font-inter">Campaign Performance</h3>

                        <div className="grid grid-cols-5 items-center gap-4">
                            {/* Chart Side */}
                            <div className="col-span-2 flex items-center justify-center">
                                <div className="w-24 h-24 rounded-full border-[10px] border-emerald-500 border-t-blue-500 border-r-amber-500 border-b-slate-300 flex flex-col items-center justify-center">
                                    <span className="text-[11px] font-bold">58,742</span>
                                    <span className="text-[8px] text-slate-400">Sent</span>
                                </div>
                            </div>

                            {/* Data Content Details Side */}
                            <div className="col-span-3 space-y-1.5 text-[12px] font-[500]">
                                <div className="flex justify-between items-center">
                                    <span className="flex items-center gap-1.5 text-slate-500 truncate"><span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" /> Opened</span>
                                    <span className="text-slate-800 font-medium whitespace-nowrap text-[11px]">24.3%</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="flex items-center gap-1.5 text-slate-500 truncate"><span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" /> Clicked</span>
                                    <span className="text-slate-800 font-medium whitespace-nowrap text-[11px]">6.8%</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="flex items-center gap-1.5 text-slate-500 truncate"><span className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" /> Bounced</span>
                                    <span className="text-slate-800 font-medium whitespace-nowrap text-[11px]">1.6%</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="flex items-center gap-1.5 text-slate-500 truncate"><span className="w-2 h-2 rounded-full bg-slate-300 flex-shrink-0" /> Unopened</span>
                                    <span className="text-slate-800 font-medium whitespace-nowrap text-[11px]">67.3%</span>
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

                    {/* QUICK ACTION BUTTONS */}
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

            {/* SYSTEM BOTTOM TIP NOTE */}
            <blockquote className="border-l-4 border-indigo-500 bg-indigo-50/50 p-3 rounded-r-xl text-[12px] font-[500] text-indigo-900">
                💡 <strong>Tip:</strong> Personalize your emails and segment your audience to improve open and click-through rates.
            </blockquote>

        </div>
    );
}
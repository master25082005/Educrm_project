"use client";

import React, { useState, useMemo } from "react";
import {
  FileText,
  Plus,
  Calendar,
  ChevronDown,
  Search,
  Download,
  Trash2,
  Eye,
  CheckCircle,
  Clock,
  HelpCircle,
  FileBarChart2,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

// --- Mock Data ---
export interface ReportItem {
  id: string;
  name: string;
  description: string;
  category: string;
  type: string;
  date: string;
  time: string;
  author: string;
  avatar: string;
  status: string;
}

const INITIAL_REPORTS: ReportItem[] = [
  {
    id: "1",
    name: "Daily Call Summary",
    description: "Overview of daily call activities",
    category: "Calls",
    type: "Summary",
    date: "May 22, 2025",
    time: "11:00 AM",
    author: "Neha Verma",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    status: "Completed",
  },
  {
    id: "2",
    name: "Leads Conversion Report",
    description: "Conversion analysis of leads",
    category: "Leads",
    type: "Analytics",
    date: "May 22, 2025",
    time: "10:30 AM",
    author: "Neha Verma",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    status: "Completed",
  },
  {
    id: "3",
    name: "Follow Ups Report",
    description: "Follow up activities summary",
    category: "Follow Ups",
    type: "Summary",
    date: "May 22, 2025",
    time: "09:45 AM",
    author: "Neha Verma",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    status: "Completed",
  },
  {
    id: "4",
    name: "Enquiries Source Report",
    description: "Enquiries by source breakdown",
    category: "Leads & Enquiries",
    type: "Analytics",
    date: "May 21, 2025",
    time: "06:30 PM",
    author: "Neha Verma",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    status: "Completed",
  },
  {
    id: "5",
    name: "Student Enquiry Report",
    description: "Student enquiries detailed report",
    category: "Students",
    type: "Detailed",
    date: "May 21, 2025",
    time: "05:15 PM",
    author: "Neha Verma",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    status: "Completed",
  },
  {
    id: "6",
    name: "Call Disposition Report",
    description: "Call disposition analysis",
    category: "Calls",
    type: "Analytics",
    date: "May 21, 2025",
    time: "03:20 PM",
    author: "Neha Verma",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    status: "Completed",
  },
  {
    id: "7",
    name: "Inactive Leads Report",
    description: "List of inactive leads",
    category: "Leads",
    type: "Detailed",
    date: "May 21, 2025",
    time: "11:00 AM",
    author: "Neha Verma",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    status: "Completed",
  },
  {
    id: "8",
    name: "Telecaller Performance",
    description: "Individual performance report",
    category: "Performance",
    type: "Performance",
    date: "May 20, 2025",
    time: "07:45 PM",
    author: "Neha Verma",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    status: "Completed",
  },
  {
    id: "9",
    name: "Weekly Summary Report",
    description: "Weekly overall summary",
    category: "Performance",
    type: "Summary",
    date: "May 20, 2025",
    time: "06:00 PM",
    author: "Neha Verma",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    status: "Scheduled",
  },
  {
    id: "10",
    name: "Target vs Achievement",
    description: "Target vs achievement analysis",
    category: "Performance",
    type: "Analytics",
    date: "May 20, 2025",
    time: "05:30 PM",
    author: "Neha Verma",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    status: "Scheduled",
  },
];

export default function ReportsPage() {
  const [toast, setToast] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("All Reports");
  const [dateRange] = useState<string>("May 16 - May 22, 2025");

  // New Report Modal State
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [newReportName, setNewReportName] = useState<string>("");
  const [newReportCategory, setNewReportCategory] = useState<string>("Calls");
  const [newReportType, setNewReportType] = useState<string>("Summary");

  const [reports, setReports] = useState<ReportItem[]>(INITIAL_REPORTS);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  // --- Tab Filter helper ---
  const filteredReports = useMemo(() => {
    return reports.filter((item) => {
      // Tab check
      if (activeTab !== "All Reports") {
        if (activeTab === "Performance" && item.category !== "Performance") return false;
        if (activeTab === "Leads & Enquiries" && item.category !== "Leads & Enquiries" && item.category !== "Leads") return false;
        if (activeTab === "Calls" && item.category !== "Calls") return false;
        if (activeTab === "Students" && item.category !== "Students") return false;
        if (
          activeTab === "Others" &&
          (item.category === "Performance" ||
            item.category === "Leads" ||
            item.category === "Leads & Enquiries" ||
            item.category === "Calls" ||
            item.category === "Students")
        )
          return false;
      }

      return true;
    });
  }, [reports, activeTab]);

  // --- Create Report Handler ---
  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReportName.trim()) {
      showToast("Please enter a report name");
      return;
    }
    const newItem: ReportItem = {
      id: String(reports.length + 1),
      name: newReportName,
      description: `Custom ${newReportCategory.toLowerCase()} report`,
      category: newReportCategory,
      type: newReportType,
      date: "May 22, 2025",
      time: "12:00 PM",
      author: "Neha Verma",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
      status: "Completed",
    };
    setReports([newItem, ...reports]);
    setNewReportName("");
    setShowCreateModal(false);
    showToast(`Report "${newReportName}" generated successfully!`);
  };

  // --- Delete Report Handler ---
  const handleDeleteReport = (id: string) => {
    setReports(reports.filter((r) => r.id !== id));
    showToast("Report deleted successfully");
  };

  return (
    <div className="relative h-full flex flex-col select-none pr-1 p-3 sm:p-6 text-left gap-3 sm:gap-4">
      {/* Toast Alert */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-[11px] font-bold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 animate-in slide-in-from-bottom-5 duration-200">
          <CheckCircle className="w-4 h-4 text-emerald-450" />
          <span>{toast}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-black text-slate-900 flex items-center gap-1.5 leading-none">
            Reports
            <FileText className="w-5 h-5 text-[#4F46E5]" />
          </h1>
          <p className="text-xs text-slate-400 font-semibold mt-1">Generate and analyze reports to track performance and activities.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[10px] font-bold rounded-xl shadow-md transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Report</span>
          </button>
        </div>
      </div>

      {/* KPI Widgets Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 shrink-0">
        {[
          { title: "Total Reports", val: String(reports.length), color: "text-indigo-600 bg-indigo-50", hoverBorder: "hover:border-indigo-500 hover:bg-indigo-50/40 hover:shadow-indigo-500/10 hover:shadow-lg" },
          { title: "Completed", val: String(reports.filter(r => r.status === "Completed").length), color: "text-emerald-600 bg-emerald-50", hoverBorder: "hover:border-emerald-500 hover:bg-emerald-50/40 hover:shadow-emerald-500/10 hover:shadow-lg" },
          { title: "Scheduled", val: String(reports.filter(r => r.status === "Scheduled").length), color: "text-amber-600 bg-amber-50", hoverBorder: "hover:border-amber-500 hover:bg-amber-50/40 hover:shadow-amber-500/10 hover:shadow-lg" },
        ].map((kpi, idx) => (
          <div key={idx} className={cn("bg-white border border-slate-200/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5 flex items-center gap-2.5 sm:gap-3 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group", kpi.hoverBorder)}>
            <div className={cn("p-2 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110", kpi.color)}>
              <FileBarChart2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{kpi.title}</span>
              <p className="text-xl font-black text-slate-900 mt-0.5 leading-tight">{kpi.val}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Outer Wrapper */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 flex-1">
        {/* Left Column: Table & Filters */}
        <div className="lg:col-span-9 bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl shadow-sm/5 flex flex-col flex-1 overflow-hidden">
          {/* Tabs Selector */}
          <div className="flex border-b border-slate-100 px-4 shrink-0 overflow-x-auto whitespace-nowrap scrollbar-none">
            {["All Reports", "Calls", "Leads & Enquiries", "Performance", "Students", "Others"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-3.5 py-2.5 text-[11px] font-bold transition-all relative border-b-2 cursor-pointer shrink-0 whitespace-nowrap",
                  activeTab === tab
                    ? "text-indigo-600 border-indigo-600"
                    : "text-slate-500 border-transparent hover:text-slate-800"
                )}
              >
                {tab}
              </button>
            ))}
          </div>



          {/* Table list */}
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-455 uppercase">
                  <th className="py-2.5 px-3">Report Name</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Generated Date</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-600 font-medium">
                {filteredReports.length > 0 ? (
                  filteredReports.map((report) => (
                    <tr key={report.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-2.5 px-3">
                        <div>
                          <p className="font-bold text-slate-850">{report.name}</p>
                          <p className="text-[10px] text-slate-400">{report.description}</p>
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-indigo-50 text-indigo-600 uppercase">
                          {report.category}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-500">{report.type}</td>
                      <td className="py-2.5 px-3 whitespace-nowrap text-slate-400">{report.date}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-full text-[9px] font-black uppercase",
                            report.status === "Completed" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                          )}
                        >
                          {report.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => showToast(`Downloading ${report.name}`)}
                            className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteReport(report.id)}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400 font-bold">
                      No reports generated match selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Sidebar Analytics */}
        <div className="lg:col-span-3 flex flex-col gap-4 sm:gap-6">
          {/* Quick Analytics Summary */}
          <div className="bg-white border border-slate-200/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5 text-left">
            <span className="text-[12px] font-bold text-slate-900 block mb-3">Analytics Summary</span>
            <div className="space-y-3">
              {[
                { label: "Call performance reports", count: 4, pct: "40%" },
                { label: "Lead logs", count: 3, pct: "30%" },
                { label: "Scheduled automation", count: 2, pct: "20%" },
                { label: "Other logs", count: 1, pct: "10%" },
              ].map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-bold">
                    <span className="text-slate-450">{item.label}</span>
                    <span className="text-slate-800">{item.count}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: item.pct }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick actions panel */}
          <div className="bg-white border border-slate-200/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5 text-left">
            <span className="text-[12px] font-bold text-slate-900 block mb-3">Templates Quick Links</span>
            <div className="space-y-2 text-[11px] font-bold">
              {[
                "Daily Agent Call Stats Log",
                "Conversion Analysis by Source",
                "Monthly Targets vs Achievements",
              ].map((link, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setNewReportName(link);
                    setNewReportCategory("Performance");
                    setNewReportType("Detailed");
                    setShowCreateModal(true);
                  }}
                  className="w-full text-left p-2.5 rounded-xl border border-slate-100 hover:border-indigo-300 hover:bg-indigo-50/10 text-slate-600 hover:text-indigo-600 transition-all"
                >
                  {link}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Create Report Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xl w-full max-w-[400px] text-left space-y-4">
            <div>
              <h3 className="text-sm font-black text-slate-900">Generate New Report</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Select configuration to build your custom report.</p>
            </div>

            <form onSubmit={handleCreateReport} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Report Name</label>
                <input
                  type="text"
                  value={newReportName}
                  onChange={(e) => setNewReportName(e.target.value)}
                  placeholder="e.g. Agent Outbound Log"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Category</label>
                <select
                  value={newReportCategory}
                  onChange={(e) => setNewReportCategory(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white"
                >
                  <option value="Calls">Calls</option>
                  <option value="Leads">Leads & Enquiries</option>
                  <option value="Performance">Performance</option>
                  <option value="Students">Students</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Report Type</label>
                <select
                  value={newReportType}
                  onChange={(e) => setNewReportType(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white"
                >
                  <option value="Summary">Summary</option>
                  <option value="Analytics">Analytics</option>
                  <option value="Detailed">Detailed</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setNewReportName("");
                  }}
                  className="px-3.5 py-2 text-xs font-bold text-slate-500 hover:text-slate-700 bg-white border border-slate-200 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-[#4F46E5] hover:bg-[#4338CA] rounded-xl shadow-md"
                >
                  Generate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

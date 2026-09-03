"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  Plus,
  Search,
  Download,
  Trash2,
  CheckCircle,
  MoreVertical,
  FileBarChart2,
} from "lucide-react";
import EduSelect from "@/components/ui/EduSelect";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

// Inlined CSV Exporter utility
const exportToCSV = (title: string, columns: { header: string; accessor: string }[], data: any[]) => {
  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += columns.map(c => `"${c.header}"`).join(",") + "\n";
  data.forEach(row => {
    csvContent += columns.map(c => `"${row[c.accessor] || ""}"`).join(",") + "\n";
  });
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `${title.toLowerCase().replace(/\s+/g, "_")}_export.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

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

export default function ReportsPage() {
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("All Reports");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // New Report Modal State
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [newReportName, setNewReportName] = useState<string>("");
  const [newReportCategory, setNewReportCategory] = useState<string>("Calls");
  const [newReportType, setNewReportType] = useState<string>("Summary");

  const [reports, setReports] = useState<ReportItem[]>([]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const { data: callsData, error: callsErr } = await supabase.from("calls").select("*");
      const { data: leadsData } = await supabase.from("leads").select("*");

      if (callsErr) console.error("Fetch calls error:", callsErr);

      const generatedReports: ReportItem[] = [
        {
          id: "1",
          name: "Daily Call Log Summary",
          description: `Summary of ${callsData?.length || 0} total calls logged in system`,
          category: "Calls",
          type: "Summary",
          date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
          time: "09:00 AM",
          author: "Telecaller System",
          avatar: "T",
          status: "Completed",
        },
        {
          id: "2",
          name: "Lead Pipeline & Conversion Analytics",
          description: `Analysis of ${leadsData?.length || 0} leads in funnel`,
          category: "Leads & Enquiries",
          type: "Analytics",
          date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
          time: "10:30 AM",
          author: "Telecaller System",
          avatar: "T",
          status: "Completed",
        },
        {
          id: "3",
          name: "Follow Ups Activity Log",
          description: "Follow-up calls and scheduled activities report",
          category: "Calls",
          type: "Summary",
          date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
          time: "11:15 AM",
          author: "Telecaller System",
          avatar: "T",
          status: "Completed",
        }
      ];

      setReports(generatedReports);
    } catch (err: any) {
      console.error("Error generating call reports:", err);
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // Click outside listener for row action popovers
  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  // --- Search & Category Filter helper ---
  const filteredReports = useMemo(() => {
    return reports.filter((item) => {
      // Category Filter check
      if (activeCategory !== "All Reports") {
        if (activeCategory === "Performance" && item.category !== "Performance") return false;
        if (activeCategory === "Leads & Enquiries" && item.category !== "Leads & Enquiries" && item.category !== "Leads") return false;
        if (activeCategory === "Calls" && item.category !== "Calls") return false;
        if (activeCategory === "Students" && item.category !== "Students") return false;
        if (
          activeCategory === "Others" &&
          (item.category === "Performance" ||
            item.category === "Leads" ||
            item.category === "Leads & Enquiries" ||
            item.category === "Calls" ||
            item.category === "Students")
        )
          return false;
      }

      // Search Query filter
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        const matchName = item.name.toLowerCase().includes(q);
        const matchDesc = item.description.toLowerCase().includes(q);
        const matchCat = item.category.toLowerCase().includes(q);
        const matchType = item.type.toLowerCase().includes(q);
        return matchName || matchDesc || matchCat || matchType;
      }

      return true;
    });
  }, [reports, activeCategory, searchQuery]);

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
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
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

  const handleDownloadReport = async (report: ReportItem) => {
    try {
      showToast(`Generating export for ${report.name}...`);
      if (report.category === "Calls") {
        const { data: callsData } = await supabase.from("calls").select("*");
        const columns = [
          { header: "Call ID", accessor: "id" },
          { header: "Call Type", accessor: "type" },
          { header: "Outcome", accessor: "outcome" },
          { header: "Duration", accessor: "duration" },
          { header: "Date", accessor: "created_at" },
        ];
        exportToCSV(report.name, columns, callsData || []);
      } else {
        const { data: leadsData } = await supabase.from("leads").select("*");
        const columns = [
          { header: "Lead Name", accessor: "name" },
          { header: "Phone", accessor: "phone" },
          { header: "Course", accessor: "course" },
          { header: "Source", accessor: "source" },
          { header: "Status", accessor: "status" },
        ];
        exportToCSV(report.name, columns, leadsData || []);
      }
      showToast(`Downloaded ${report.name} as CSV!`);
    } catch (err: any) {
      showToast(`Download failed: ${err.message}`);
    }
  };

  const handleDeleteReport = (id: string) => {
    setReports(reports.filter((r) => r.id !== id));
    showToast("Report deleted successfully");
  };

  return (
    <div className="w-full bg-slate-50/40 relative font-sans min-h-screen">
      {/* Toast Alert */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-[11px] font-bold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 animate-in slide-in-from-bottom-5 duration-200">
          <CheckCircle className="w-4 h-4 text-emerald-450" />
          <span>{toast}</span>
        </div>
      )}

      <div className="p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto text-left">
        
        {/* ── 1. Page Header with + New Report Button ────────────────── */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/telecaller/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                  Dashboard
                </Link>
              </div>
              <span className="text-[10px] font-bold text-slate-400 mx-0.5">&gt;</span>
              <span className="text-[10px] font-bold text-[#64748B]">Reports</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none flex items-center gap-2">
              Reports
              <FileText className="w-5 h-5 text-[#613AF5]" />
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Generate and analyze reports to track performance and activities.
            </p>
          </div>

          <div className="flex items-center gap-2 self-end md:self-center">
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-xs font-semibold transition-all shadow-xs hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Report</span>
            </button>
          </div>
        </div>

        {/* ── 2. KPI Cards Row ─────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 flex-shrink-0">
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

        {/* ── 3. Admission Manager Style Filter Card ───────────────────── */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search reports..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-medium"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <div className="w-48 shrink-0">
              <EduSelect
                value={activeCategory}
                onChange={(val) => setActiveCategory(val)}
                options={[
                  { value: "All Reports", label: "All Reports" },
                  { value: "Calls", label: "Calls" },
                  { value: "Leads & Enquiries", label: "Leads & Enquiries" },
                  { value: "Performance", label: "Performance" },
                  { value: "Students", label: "Students" },
                  { value: "Others", label: "Others" }
                ]}
                size="sm"
              />
            </div>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-xs">
              {filteredReports.length} Reports
            </div>
          </div>
        </div>

        {/* ── 4. Admission Manager Style Table Card (Single Column Layout) ─ */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden h-auto">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[850px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4 rounded-tl-2xl">Report Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Generated Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center rounded-tr-2xl">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredReports.length > 0 ? (
                  filteredReports.map((report) => (
                    <tr key={report.id} className="hover:bg-[#F8FAFC] transition-colors duration-150">
                      <td className="py-3 px-4">
                        <div>
                          <strong className="font-bold text-slate-800 leading-tight block">{report.name}</strong>
                          <span className="text-[10px] text-slate-400 font-medium block">{report.description}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-violet-50 text-[#613AF5] border border-violet-100 uppercase">
                          {report.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-semibold">{report.type}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium whitespace-nowrap">{report.date}</td>
                      <td className="py-3 px-4">
                        <span
                          className={cn(
                            "inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                            report.status === "Completed"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          )}
                        >
                          {report.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {/* 3-Dots Action Popover Menu */}
                        <div className="relative flex justify-center">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId(openMenuId === report.id ? null : report.id);
                            }}
                            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-[#613AF5] hover:bg-violet-50 transition-colors cursor-pointer"
                            title="Actions"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {openMenuId === report.id && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="absolute right-2 top-9 z-40 w-40 bg-white border border-slate-200/90 rounded-xl shadow-xl p-1.5 flex flex-col gap-1 text-xs font-semibold animate-in fade-in zoom-in-95 duration-150"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  handleDownloadReport(report);
                                }}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors text-left cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5 text-indigo-600" />
                                <span>Download</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  handleDeleteReport(report.id);
                                }}
                                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-rose-50 hover:text-rose-700 transition-colors text-left cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                                <span>Delete</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-xs text-slate-400 font-medium">
                      No reports generated match selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Create Report Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xl w-full max-w-[400px] text-left space-y-4 font-sans">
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
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#613AF5]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Category</label>
                <select
                  value={newReportCategory}
                  onChange={(e) => setNewReportCategory(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#613AF5] bg-white"
                >
                  <option value="Calls">Calls</option>
                  <option value="Leads & Enquiries">Leads & Enquiries</option>
                  <option value="Performance">Performance</option>
                  <option value="Students">Students</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Report Type</label>
                <select
                  value={newReportType}
                  onChange={(e) => setNewReportType(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#613AF5] bg-white"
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
                  className="px-3.5 py-2 text-xs font-bold text-slate-500 hover:text-slate-700 bg-white border border-slate-200 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-[#613AF5] hover:bg-[#4f2de8] rounded-xl shadow-xs cursor-pointer"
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

"use client";

import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import {
  Briefcase,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Eye,
  X,
  Users,
  Building2,
  UserCheck,
  Percent,
  Filter,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

export interface InternshipItem {
  id: number;
  company: string;
  role: string;
  type: "On-site" | "Hybrid" | "Remote";
  stipend: string;
  duration: string;
  lastDateToApply: string;
  eligibleStudentsCount: number;
  applicationsCount: number;
  status: "Active" | "Upcoming" | "Completed" | "Closed";
  daysLeft: number;
  selectedCount?: number;
  contactPerson?: string;
  contactEmail?: string;
  description?: string;
}

export default function InternshipPage() {
  const [mounted, setMounted] = useState(false);
  const [internships, setInternships] = useState<InternshipItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);

  // View Modal state
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [currentInternship, setCurrentInternship] = useState<InternshipItem | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchInternships = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("internships").select("*").order("id", { ascending: false });
      if (error) {
        console.error("Supabase error fetching internships:", error);
        setInternships([]);
        return;
      }
      if (data && data.length > 0) {
        const mapped = data.map((item: any) => ({
          id: item.id,
          company: item.company || item.company_name || "Company",
          role: item.role || item.title || "Role",
          type: (item.type || "On-site") as any,
          stipend: item.stipend || "₹ 0 / month",
          duration: item.duration || "-",
          lastDateToApply: item.last_date || item.last_date_to_apply || "-",
          eligibleStudentsCount: Number(item.eligible_students || item.eligible_students_count || 0),
          applicationsCount: Number(item.applications_count || item.applications || 0),
          status: (item.status || "Active") as any,
          daysLeft: Number(item.days_left || 0),
          selectedCount: Number(item.selected_count || 0),
          contactPerson: item.contact_person || "-",
          contactEmail: item.contact_email || "-",
          description: item.description || ""
        }));
        setInternships(mapped);
      } else {
        setInternships([]);
      }
    } catch (err) {
      console.error("Error fetching internships:", err);
      setInternships([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchInternships();

    const channel = supabase
      .channel("realtime-internships-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "internships" }, () => fetchInternships())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Filter Logic
  const filteredInternships = useMemo(() => {
    return internships.filter((item) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        item.company.toLowerCase().includes(query) ||
        item.role.toLowerCase().includes(query) ||
        item.type.toLowerCase().includes(query);

      const matchesStatus = selectedStatus === "All" || item.status === selectedStatus;
      return matchesSearch && matchesStatus;
    });
  }, [internships, searchQuery, selectedStatus]);

  // Pagination
  const pageSize = 10;
  const totalItems = filteredInternships.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedInternships = filteredInternships.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );
  const indexOfFirstItem = (currentPage - 1) * pageSize;
  const indexOfLastItem = Math.min(currentPage * pageSize, totalItems);

  // Dynamic Stats from real Supabase records
  const totalActiveOpportunities = useMemo(() => {
    return internships.filter((item) => item.status === "Active").length;
  }, [internships]);

  const totalPartnerCompanies = useMemo(() => {
    return new Set(internships.map((item) => item.company)).size;
  }, [internships]);

  const totalApplied = useMemo(() => {
    return internships.reduce((sum, item) => sum + (item.applicationsCount || 0), 0);
  }, [internships]);

  const totalSelected = useMemo(() => {
    return internships.reduce((sum, item) => sum + (item.selectedCount || 0), 0);
  }, [internships]);

  const completionRate = useMemo(() => {
    if (totalApplied === 0) return "0%";
    return `${((totalSelected / totalApplied) * 100).toFixed(1)}%`;
  }, [totalApplied, totalSelected]);

  // Dynamic Top Internship Partners
  const topPartners = useMemo(() => {
    const partnerMap: Record<string, number> = {};
    internships.forEach((item) => {
      if (item.company) {
        partnerMap[item.company] = (partnerMap[item.company] || 0) + 1;
      }
    });
    return Object.entries(partnerMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [internships]);

  const getCompanyLogo = (company: string) => {
    const initials = company.slice(0, 2).toUpperCase();
    return (
      <div className="w-8.5 h-8.5 rounded-lg flex items-center justify-center font-black text-[12.5px] border shrink-0 bg-indigo-50 text-indigo-600 border-indigo-100">
        {initials}
      </div>
    );
  };

  const renderPaginationLinks = () => {
    const links: React.ReactNode[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        links.push(
          <button
            key={i}
            onClick={() => setCurrentPage(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
              currentPage === i
                ? "bg-violet-600 text-white shadow-md shadow-violet-100"
                : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            {i}
          </button>
        );
      }
    } else {
      for (let i = 1; i <= 3; i++) {
        links.push(
          <button
            key={i}
            onClick={() => setCurrentPage(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
              currentPage === i
                ? "bg-violet-600 text-white shadow-md shadow-violet-100"
                : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            {i}
          </button>
        );
      }
      if (currentPage > 3 && currentPage < totalPages) {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
        links.push(
          <button
            key={currentPage}
            onClick={() => setCurrentPage(currentPage)}
            className="w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center bg-violet-600 text-white shadow-md shadow-violet-100 cursor-pointer"
          >
            {currentPage}
          </button>
        );
      } else {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
      }
      links.push(
        <button
          key={totalPages}
          onClick={() => setCurrentPage(totalPages)}
          className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
            currentPage === totalPages
              ? "bg-violet-600 text-white shadow-md shadow-violet-100"
              : "text-slate-500 hover:bg-slate-100"
          }`}
        >
          {totalPages}
        </button>
      );
    }
    return links;
  };

  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, item: InternshipItem) => {
    e.stopPropagation();
    if (activeDropdownId === item.id) {
      setActiveDropdownId(null);
      setDropdownCoords(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const popoverHeight = 50;
      const popoverWidth = 120;
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < popoverHeight && spaceAbove > spaceBelow;
      const top = openUpward ? rect.top - popoverHeight - 6 : rect.bottom + 6;
      let left = rect.right - popoverWidth;
      if (left < 12) left = 12;
      if (left + popoverWidth > window.innerWidth - 12) left = window.innerWidth - popoverWidth - 12;
      setDropdownCoords({ top, left, openUpward });
      setActiveDropdownId(item.id);
    }
  };

  useEffect(() => {
    if (activeDropdownId !== null) {
      const handleClose = () => { setActiveDropdownId(null); setDropdownCoords(null); };
      const handleKeyDown = (e: KeyboardEvent) => { if (e.key === "Escape") handleClose(); };
      window.addEventListener("scroll", handleClose, true);
      window.addEventListener("resize", handleClose);
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        window.removeEventListener("scroll", handleClose, true);
        window.removeEventListener("resize", handleClose);
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [activeDropdownId]);

  if (!mounted) return null;

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      <div className="flex-grow p-4 flex flex-col space-y-4 w-full text-slate-800 antialiased select-none">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 mb-2 text-left w-full shrink-0">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/institution-owner/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Internship</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                <Briefcase className="w-4.5 h-4.5" />
              </span>
              <span>Internship</span>
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage internship opportunities, partners and student internships.
            </p>
          </div>
        </div>

        {/* Metrics Row (5 compact cards) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 shrink-0 w-full text-left">
          {/* Card 1 */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
              <Briefcase className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalActiveOpportunities}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Active Internships</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <Building2 className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalPartnerCompanies}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Partner Companies</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalApplied.toLocaleString()}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Students Applied</span>
            </div>
          </div>

          {/* Card 4 */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-orange-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center border border-orange-100/60 flex-shrink-0">
              <UserCheck className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalSelected}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Students Selected</span>
            </div>
          </div>

          {/* Card 5 */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-indigo-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100/60 flex-shrink-0">
              <Percent className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{completionRate}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Completion Rate</span>
            </div>
          </div>
        </div>

        {/* Layout Grid: 2 columns on desktop (Left: filter card + table, Right: Top Internship Partners card) */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-4 min-h-0 w-full">
          {/* Left Column: Filter Card and Table */}
          <div className="flex flex-col gap-4 min-w-0">
            {/* Dedicated Filter Card */}
            <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search by company, role, type..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full h-10 bg-white border border-slate-200 rounded-xl pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors text-left"
                />
              </div>

              <div className="w-full sm:w-56 shrink-0 text-left">
                <EduSelect
                  value={selectedStatus}
                  onChange={(val) => {
                    setSelectedStatus(val);
                    setCurrentPage(1);
                  }}
                  options={[
                    { value: "All", label: "All Opportunities" },
                    { value: "Active", label: "Active" },
                    { value: "Upcoming", label: "Upcoming" },
                    { value: "Completed", label: "Completed" },
                    { value: "Closed", label: "Closed" }
                  ]}
                  icon={<Filter className="w-3.5 h-3.5 text-slate-400" />}
                  placeholder="Filter Status"
                />
              </div>
            </div>

            {/* Table Container Card */}
            <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden text-left">
              {/* Scrollable Table View */}
              <div className="overflow-x-auto w-full">
                <table className="w-full text-left border-collapse min-w-[1000px] table-auto">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                      <th className="py-2.5 px-4 w-10 text-center rounded-tl-2xl">#</th>
                      <th className="py-2.5 px-3 min-w-[170px]">Company / Role</th>
                      <th className="py-2.5 px-3 min-w-[90px]">Type</th>
                      <th className="py-2.5 px-3 min-w-[120px]">Stipend</th>
                      <th className="py-2.5 px-3 min-w-[100px]">Duration</th>
                      <th className="py-2.5 px-3 min-w-[140px]">Application Deadline</th>
                      <th className="py-2.5 px-3 min-w-[110px]">Eligible Students</th>
                      <th className="py-2.5 px-3 min-w-[100px]">Applications</th>
                      <th className="py-2.5 px-3 w-[88px]">Status</th>
                      <th className="py-2.5 px-3 text-center w-[60px] rounded-tr-2xl">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {paginatedInternships.length > 0 ? (
                      paginatedInternships.map((item, index) => {
                        const absoluteIndex = indexOfFirstItem + index + 1;
                        return (
                          <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px]">
                            <td className="py-3 px-4 text-center text-slate-400 font-semibold">{absoluteIndex}</td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-2">
                                {getCompanyLogo(item.company)}
                                <div className="flex flex-col min-w-0 leading-tight">
                                  <span className="truncate text-slate-800 font-extrabold text-[12.5px]">{item.company}</span>
                                  <span className="text-[10px] font-semibold text-slate-500 truncate">{item.role}</span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <span className={cn(
                                "inline-block px-2 py-0.5 rounded text-[11px] font-semibold border",
                                item.type === "On-site" && "bg-purple-50 text-purple-700 border-purple-200",
                                item.type === "Hybrid" && "bg-emerald-50 text-emerald-700 border-emerald-200",
                                item.type === "Remote" && "bg-blue-50 text-blue-700 border-blue-200"
                              )}>
                                {item.type}
                              </span>
                            </td>
                            <td className="py-3 px-3 font-bold text-slate-700 font-sans">{item.stipend}</td>
                            <td className="py-3 px-3 font-semibold text-slate-500">{item.duration}</td>
                            <td className="py-3 px-3 font-semibold text-slate-500">
                              <div className="flex flex-col leading-none">
                                <span>{item.lastDateToApply}</span>
                                {item.status === "Active" && item.daysLeft > 0 && (
                                  <span className="text-[9.5px] font-extrabold text-rose-600 mt-1">{item.daysLeft} days left</span>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-3 font-semibold text-slate-600">{item.eligibleStudentsCount}</td>
                            <td className="py-3 px-3 font-semibold text-slate-600">{item.applicationsCount}</td>
                            <td className="py-3 px-3">
                              <span className={cn(
                                "inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border",
                                item.status === "Active" && "bg-emerald-50 text-emerald-700 border-emerald-200",
                                item.status === "Upcoming" && "bg-amber-50 text-amber-700 border-amber-200",
                                item.status === "Completed" && "bg-blue-50 text-blue-700 border-blue-200",
                                item.status === "Closed" && "bg-rose-50 text-rose-700 border-rose-200"
                              )}>
                                {item.status}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-center relative" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={(e) => handleToggleActions(e, item)}
                                className={`p-1 border rounded-lg cursor-pointer bg-white transition-all ${
                                  activeDropdownId === item.id 
                                    ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50" 
                                    : "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                                }`}
                              >
                                <MoreHorizontal className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    ) : loading ? (
                      <tr>
                        <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                          <div className="flex items-center justify-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin text-[#613AF5]" />
                            <span>Loading internships...</span>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      <tr>
                        <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                          No internship opportunities found matching search query.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0">
                <span className="text-[12px] font-semibold text-slate-500">
                  Showing {totalItems === 0 ? 0 : indexOfFirstItem + 1}–{indexOfLastItem} of {totalItems} opportunities
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                  >
                    <ChevronLeft className="w-4 h-4 text-slate-600" />
                  </button>
                  <div className="flex items-center gap-1">{renderPaginationLinks()}</div>
                  <button
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages || totalPages === 0}
                    className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                  >
                    <ChevronRight className="w-4 h-4 text-slate-600" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Widgets */}
          <div className="w-full lg:w-[320px] lg:shrink-0 flex flex-col gap-3 overflow-hidden font-sans">
            {/* Widget 2: Top Internship Partners */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col gap-3 shadow-sm text-left shrink-0">
              <h3 className="text-[13px] font-bold text-slate-800 border-b border-slate-100 pb-2">Top Internship Partners</h3>
              <div className="flex flex-col gap-3 pt-1">
                {topPartners.length > 0 ? (
                  topPartners.map((co, idx) => (
                    <div key={idx} className="flex justify-between items-center text-[12px] font-semibold text-slate-600">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {getCompanyLogo(co.name)}
                        <span className="text-slate-700 font-bold truncate">{co.name}</span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-bold shrink-0">{co.count} Opps</span>
                    </div>
                  ))
                ) : (
                  <div className="py-6 text-center text-slate-400 font-semibold text-[12px]">
                    No partner companies available.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* VIEW OPPORTUNITY MODAL */}
        {isViewModalOpen && currentInternship && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-2 text-left">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                    <Briefcase className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-slate-800">Internship: {currentInternship.company}</h3>
                    <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Role: {currentInternship.role}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsViewModalOpen(false);
                    setCurrentInternship(null);
                  }}
                  className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-grow overflow-y-auto p-4 space-y-4 text-left">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-100">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Duration</span>
                    <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentInternship.duration}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Stipend</span>
                    <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentInternship.stipend}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Type</span>
                    <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentInternship.type}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Status</span>
                    <div className="mt-1">
                      <span className={cn(
                        "inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold",
                        currentInternship.status === "Active" && "bg-emerald-50 text-emerald-700 border border-emerald-100",
                        currentInternship.status === "Upcoming" && "bg-amber-50 text-amber-700 border border-amber-100",
                        currentInternship.status === "Completed" && "bg-blue-50 text-blue-700 border border-blue-100",
                        currentInternship.status === "Closed" && "bg-rose-50 text-rose-700 border border-rose-100"
                      )}>
                        {currentInternship.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <h4 className="text-[12px] font-bold text-slate-800">Contact Information</h4>
                    <p className="text-[12px] font-semibold text-slate-600 mt-0.5">
                      {currentInternship.contactPerson} ({currentInternship.contactEmail})
                    </p>
                  </div>

                  {currentInternship.description && (
                    <div>
                      <h4 className="text-[12px] font-bold text-slate-800">Opportunity Description</h4>
                      <p className="text-[12px] text-slate-600 mt-0.5 leading-relaxed">{currentInternship.description}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="p-3 border-t border-slate-100 bg-slate-50/50 flex justify-end">
                <button
                  onClick={() => {
                    setIsViewModalOpen(false);
                    setCurrentInternship(null);
                  }}
                  className="px-4 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-semibold text-[12px] transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Portal Actions Menu */}
        {activeDropdownId !== null && dropdownCoords && mounted && typeof document !== "undefined" && createPortal(
          <>
            <div
              className="fixed inset-0 z-[9998] bg-transparent"
              onClick={(e) => { e.stopPropagation(); setActiveDropdownId(null); setDropdownCoords(null); }}
            />
            <div
              style={{ position: "fixed", top: dropdownCoords.top, left: dropdownCoords.left, width: "7.5rem" }}
              className="bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 z-[9999] text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              {(() => {
                const item = internships.find((i) => i.id === activeDropdownId);
                if (!item) return null;
                return (
                  <button
                    onClick={() => {
                      setCurrentInternship(item);
                      setIsViewModalOpen(true);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Eye className="w-4 h-4 text-slate-400" /><span>View</span>
                  </button>
                );
              })()}
            </div>
          </>,
          document.body
        )}

      </div>
    </div>
  );
}

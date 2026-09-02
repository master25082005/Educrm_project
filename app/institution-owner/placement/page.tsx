"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import {
  Briefcase,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Eye,
  X,
  Users,
  Building,
  ClipboardCheck,
  UserCheck,
  Percent,
  Filter,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

export interface PlacementDriveItem {
  id: number;
  company: string;
  role: string;
  location: string;
  packageRange: string;
  eligibleStudents: number;
  lastDateToApply: string;
  driveDate: string;
  status: "Active" | "Upcoming" | "Closed";
  daysLeft: number;
  applicationsCount: number;
  placedCount?: number;
  contactPerson?: string;
  contactEmail?: string;
  description?: string;
}

export default function PlacementPage() {
  const [mounted, setMounted] = useState(false);
  const [drives, setDrives] = useState<PlacementDriveItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  // Actions Dropdown Menu state
  const [activeActionsId, setActiveActionsId] = useState<number | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);

  // View Modal state
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [currentDrive, setCurrentDrive] = useState<PlacementDriveItem | null>(null);

  const [loading, setLoading] = useState(true);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const fetchDrives = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("placements").select("*").order("id", { ascending: false });
      if (error) {
        console.error("Supabase error fetching placements:", error);
        setDrives([]);
        return;
      }
      if (data && data.length > 0) {
        const mapped = data.map((item: any) => ({
          id: item.id,
          company: item.company || item.company_name || "Company",
          role: item.role || item.title || "Role",
          location: item.location || "On-site",
          packageRange: item.package_range || item.package || "-",
          eligibleStudents: Number(item.eligible_students || item.eligible_students_count || 0),
          lastDateToApply: item.last_date || item.last_date_to_apply || "-",
          driveDate: item.drive_date || "-",
          status: (item.status || "Active") as any,
          daysLeft: Number(item.days_left || 0),
          applicationsCount: Number(item.applications_count || 0),
          placedCount: Number(item.placed_count || 0),
          contactPerson: item.contact_person || "-",
          contactEmail: item.contact_email || "-",
          description: item.description || ""
        }));
        setDrives(mapped);
      } else {
        setDrives([]);
      }
    } catch (err) {
      console.error("Error fetching placements:", err);
      setDrives([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchDrives();

    const channel = supabase
      .channel("realtime-placements-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "placements" }, () => fetchDrives())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Close dropdown on scroll / resize
  useEffect(() => {
    if (activeActionsId !== null) {
      const handleClose = () => { setActiveActionsId(null); setDropdownCoords(null); };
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
  }, [activeActionsId]);

  // Filter Logic
  const filteredDrives = useMemo(() => {
    return drives.filter((d) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        d.company.toLowerCase().includes(query) ||
        d.role.toLowerCase().includes(query) ||
        d.location.toLowerCase().includes(query);

      const matchesStatus = statusFilter === "All" || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [drives, searchQuery, statusFilter]);

  // Pagination
  const pageSize = 10;
  const totalItems = filteredDrives.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedDrives = filteredDrives.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setActiveActionsId(null);
      setDropdownCoords(null);
    }
  };

  const renderPaginationLinks = () => {
    const links: React.ReactNode[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        links.push(
          <button key={i} onClick={() => handlePageChange(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${currentPage === i ? "bg-[#613AF5] text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"}`}>
            {i}
          </button>
        );
      }
    } else {
      for (let i = 1; i <= 3; i++) {
        links.push(
          <button key={i} onClick={() => handlePageChange(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${currentPage === i ? "bg-[#613AF5] text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"}`}>
            {i}
          </button>
        );
      }
      if (currentPage > 3 && currentPage < totalPages) {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
        links.push(
          <button key={currentPage} onClick={() => handlePageChange(currentPage)}
            className="w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center bg-[#613AF5] text-white shadow-md shadow-violet-100 cursor-pointer">
            {currentPage}
          </button>
        );
      } else {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
      }
      links.push(
        <button key={totalPages} onClick={() => handlePageChange(totalPages)}
          className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${currentPage === totalPages ? "bg-[#613AF5] text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"}`}>
          {totalPages}
        </button>
      );
    }
    return links;
  };

  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, drive: PlacementDriveItem) => {
    e.stopPropagation();
    if (activeActionsId === drive.id) {
      setActiveActionsId(null);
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
      setActiveActionsId(drive.id);
    }
  };

  // Stats derived strictly from real Supabase records
  const totalDrives = drives.length;
  const activeCount = useMemo(() => drives.filter((d) => d.status === "Active").length, [drives]);
  const companiesCount = useMemo(() => new Set(drives.map((d) => d.company)).size, [drives]);
  const totalEligible = useMemo(() => drives.reduce((sum, d) => sum + (d.eligibleStudents || 0), 0), [drives]);
  const totalPlaced = useMemo(() => drives.reduce((sum, d) => sum + (d.placedCount || 0), 0), [drives]);
  const placementRate = useMemo(() => {
    if (totalEligible === 0) return "0%";
    return `${((totalPlaced / totalEligible) * 100).toFixed(1)}%`;
  }, [totalEligible, totalPlaced]);

  const getCompanyLogo = (company: string) => {
    const initials = company.slice(0, 2).toUpperCase();
    return (
      <div className="w-8.5 h-8.5 rounded-lg flex items-center justify-center font-black text-[12.5px] border shrink-0 bg-indigo-50 text-indigo-600 border-indigo-100">
        {initials}
      </div>
    );
  };

  if (!mounted) return null;

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      <div className="flex-grow p-4 flex flex-col space-y-4 w-full">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 mb-2 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/institution-owner/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Placement</span>
            </nav>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                <Briefcase className="w-4.5 h-4.5" />
              </div>
              <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
                Placement
              </h1>
            </div>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5 pl-10">
              Manage placement drives and student recruitments.
            </p>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 flex-shrink-0 text-left">
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
              <Briefcase className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalDrives}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Drives</span>
            </div>
          </div>
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <ClipboardCheck className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{activeCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Active Drives</span>
            </div>
          </div>
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <Building className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{companiesCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Companies</span>
            </div>
          </div>
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-amber-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalEligible.toLocaleString()}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Eligible Students</span>
            </div>
          </div>
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-pink-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center border border-pink-100/60 flex-shrink-0">
              <UserCheck className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalPlaced}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Students Placed</span>
            </div>
          </div>
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-indigo-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100/60 flex-shrink-0">
              <Percent className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{placementRate}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Placement Rate</span>
            </div>
          </div>
        </div>

        {/* Filter Card */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search by company, role, location..."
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
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setCurrentPage(1);
              }}
              options={[
                { value: "All", label: "All Drives" },
                { value: "Active", label: "Active" },
                { value: "Upcoming", label: "Upcoming" },
                { value: "Closed", label: "Closed" }
              ]}
              icon={<Filter className="w-3.5 h-3.5 text-slate-400" />}
              placeholder="Filter Status"
            />
          </div>
        </div>

        {/* Table Container Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden text-left">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[1000px] table-auto">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                  <th className="py-2.5 px-4 w-10 text-center rounded-tl-2xl">#</th>
                  <th className="py-2.5 px-3 min-w-[170px]">Company / Role</th>
                  <th className="py-2.5 px-3 min-w-[110px]">Location</th>
                  <th className="py-2.5 px-3 min-w-[120px]">Package (LPA)</th>
                  <th className="py-2.5 px-3 min-w-[110px]">Eligible Students</th>
                  <th className="py-2.5 px-3 min-w-[140px]">Last Date to Apply</th>
                  <th className="py-2.5 px-3 min-w-[110px]">Drive Date</th>
                  <th className="py-2.5 px-3 min-w-[100px]">Applications</th>
                  <th className="py-2.5 px-3 w-[88px]">Status</th>
                  <th className="py-2.5 px-3 text-center w-[60px] rounded-tr-2xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedDrives.length > 0 ? (
                  paginatedDrives.map((item, index) => {
                    const absoluteIndex = (currentPage - 1) * pageSize + index + 1;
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
                        <td className="py-3 px-3 font-semibold text-slate-600">{item.location}</td>
                        <td className="py-3 px-3 font-bold text-slate-700 font-sans">₹ {item.packageRange} LPA</td>
                        <td className="py-3 px-3 font-semibold text-slate-600">{item.eligibleStudents}</td>
                        <td className="py-3 px-3 font-semibold text-slate-500">
                          <div className="flex flex-col leading-none">
                            <span>{item.lastDateToApply}</span>
                            {item.status === "Active" && item.daysLeft > 0 && (
                              <span className="text-[9.5px] font-extrabold text-rose-600 mt-1">{item.daysLeft} days left</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-600">{item.driveDate}</td>
                        <td className="py-3 px-3 font-semibold text-slate-600">{item.applicationsCount}</td>
                        <td className="py-3 px-3">
                          <span className={cn(
                            "inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border",
                            item.status === "Active" && "bg-emerald-50 text-emerald-700 border-emerald-200",
                            item.status === "Upcoming" && "bg-amber-50 text-amber-700 border-amber-200",
                            item.status === "Closed" && "bg-rose-50 text-rose-700 border-rose-200"
                          )}>
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center relative" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => handleToggleActions(e, item)}
                            className={`p-1 border rounded-lg cursor-pointer bg-white transition-all ${
                              activeActionsId === item.id 
                                ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50" 
                                : "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                            }`}
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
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
                        <span>Loading placement drives...</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                      No placement drives found matching search query.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0">
            <span className="text-[12px] font-semibold text-slate-500">
              Showing {totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, totalItems)} of {totalItems} placement drives
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                <ChevronLeft className="w-4 h-4 text-slate-600" />
              </button>
              <div className="flex items-center gap-1">{renderPaginationLinks()}</div>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                <ChevronRight className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>
        </div>

        {/* VIEW DRIVE MODAL */}
        {isViewModalOpen && currentDrive && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-2 text-left">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                    <Briefcase className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-slate-800">Placement Drive: {currentDrive.company}</h3>
                    <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Role: {currentDrive.role}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsViewModalOpen(false);
                    setCurrentDrive(null);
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
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Package</span>
                    <span className="text-[12.5px] font-bold text-slate-700 mt-1">₹ {currentDrive.packageRange} LPA</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Location</span>
                    <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentDrive.location}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Drive Date</span>
                    <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentDrive.driveDate}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Status</span>
                    <div className="mt-1">
                      <span className={cn(
                        "inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold",
                        currentDrive.status === "Active" && "bg-emerald-50 text-emerald-700 border border-emerald-100",
                        currentDrive.status === "Upcoming" && "bg-amber-50 text-amber-700 border border-amber-100",
                        currentDrive.status === "Closed" && "bg-rose-50 text-rose-700 border border-rose-100"
                      )}>
                        {currentDrive.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <h4 className="text-[12px] font-bold text-slate-800">Contact Information</h4>
                    <p className="text-[12px] font-semibold text-slate-600 mt-0.5">
                      {currentDrive.contactPerson} ({currentDrive.contactEmail})
                    </p>
                  </div>

                  {currentDrive.description && (
                    <div>
                      <h4 className="text-[12px] font-bold text-slate-800">Drive Details</h4>
                      <p className="text-[12px] text-slate-600 mt-0.5 leading-relaxed">{currentDrive.description}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="p-3 border-t border-slate-100 bg-slate-50/50 flex justify-end">
                <button
                  onClick={() => {
                    setIsViewModalOpen(false);
                    setCurrentDrive(null);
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
        {activeActionsId !== null && dropdownCoords && mounted && typeof document !== "undefined" && createPortal(
          <>
            <div
              className="fixed inset-0 z-[9998] bg-transparent"
              onClick={(e) => { e.stopPropagation(); setActiveActionsId(null); setDropdownCoords(null); }}
            />
            <div
              style={{ position: "fixed", top: dropdownCoords.top, left: dropdownCoords.left, width: "7.5rem" }}
              className="bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 z-[9999] text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              {(() => {
                const item = drives.find((d) => d.id === activeActionsId);
                if (!item) return null;
                return (
                  <button
                    onClick={() => {
                      setCurrentDrive(item);
                      setIsViewModalOpen(true);
                      setActiveActionsId(null);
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

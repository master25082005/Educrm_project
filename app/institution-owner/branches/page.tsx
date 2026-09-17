"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  Building,
  Users,
  Target,
  IndianRupee,
  BarChart3,
  BookOpen,
  Download,
  Search,
  Eye,
  Edit2,
  MoreVertical,
  ChevronDown,
  Trash2,
  Building2,
  MapPin,
  ChevronLeft,
  ChevronRight,
  X,
  Save
} from "lucide-react";
export interface DetailedBranchItem {
  id: string;
  name: string;
  code: string;
  location: string;
  region: "North" | "South" | "East" | "West" | "Central";
  status: "Active" | "Inactive";
  headName: string;
  students: number;
  admissions: number;
  revenue: number;
  growth: string;
  trend: "up" | "down";
  coursesCount: number;
  staff: number;
  image?: string;
}

import { formatINR } from "@/lib/utils/formatCurrency";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";
import KPICard from "@/components/dashboard/KPICard";

export default function BranchesPage() {
  const [mounted, setMounted] = useState(false);
  const [branches, setBranches] = useState<DetailedBranchItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBranches = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setBranches([]);
        return;
      }
      const { data: profile } = await supabase
        .from("users")
        .select("institute_id")
        .eq("id", user.id)
        .maybeSingle();

      const userInstituteId = profile?.institute_id;
      if (!userInstituteId) {
        setBranches([]);
        return;
      }

      const res = await supabase
        .from("branches")
        .select("*")
        .eq("institute_id", userInstituteId)
        .order("id", { ascending: false });

      if (res.data && res.data.length > 0) {
        const mapped = res.data.map((b: any) => ({
          id: String(b.id),
          name: b.name || b.branch_name || "Branch",
          code: b.code || b.branch_code || `BR-${b.id}`,
          location: b.location || b.city || "Head Office",
          region: (b.region || "North") as any,
          status: (b.status || "Active") as any,
          headName: b.head_name || b.contact_person || "Branch Manager",
          students: Number(b.total_students || b.students_count || 0),
          admissions: Number(b.total_admissions || b.admissions_count || 0),
          revenue: Number(b.total_revenue || b.revenue || 0),
          growth: b.growth || "0%",
          trend: "up" as const,
          coursesCount: Number(b.courses_count || 0),
          staff: Number(b.total_staff || b.staff_count || 0)
        }));
        setBranches(mapped);
      } else {
        setBranches([]);
      }
    } catch (err) {
      console.error("Error fetching branches:", err);
      setBranches([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchBranches();

    const channel = supabase
      .channel("realtime-branches-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "branches" }, () => fetchBranches())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("All Regions");
  const [selectedStatus, setSelectedStatus] = useState("All Status");
  const [selectedCity, setSelectedCity] = useState("All Cities");
  const [sortBy, setSortBy] = useState("default");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals state
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [currentViewingBranch, setCurrentViewingBranch] = useState<DetailedBranchItem | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentEditingBranch, setCurrentEditingBranch] = useState<DetailedBranchItem | null>(null);
  const [currentDeletingBranch, setCurrentDeletingBranch] = useState<DetailedBranchItem | null>(null);
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    location: "",
    region: "North" as DetailedBranchItem["region"],
    status: "Active" as DetailedBranchItem["status"],
    headName: "",
    students: 0,
    admissions: 0,
    revenue: 0,
    staff: 0,
    coursesCount: 0
  });

  // Filter logic
  const filteredBranches = branches.filter((b) => {
    const matchesSearch =
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.headName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRegion = selectedRegion === "All Regions" || b.region === selectedRegion;
    const matchesStatus = selectedStatus === "All Status" || b.status === selectedStatus;
    const matchesCity = selectedCity === "All Cities" || b.location === selectedCity;

    return matchesSearch && matchesRegion && matchesStatus && matchesCity;
  });

  // Sort logic
  const sortedBranches = [...filteredBranches].sort((a, b) => {
    if (sortBy === "revenue-desc") return b.revenue - a.revenue;
    if (sortBy === "students-desc") return b.students - a.students;
    if (sortBy === "growth-desc") {
      const gA = parseFloat(a.growth);
      const gB = parseFloat(b.growth);
      return gB - gA;
    }
    if (sortBy === "name-asc") return a.name.localeCompare(b.name);
    return 0;
  });

  // Paginated branches
  const totalItems = sortedBranches.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedBranches = sortedBranches.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Stats summaries
  const totalBranches = branches.length;
  const totalStudents = branches.reduce((sum, b) => sum + b.students, 0);
  const totalAdmissions = branches.reduce((sum, b) => sum + b.admissions, 0);
  const totalRevenueSum = branches.reduce((sum, b) => sum + b.revenue, 0);

  const handleDownload = (data: any, fileName: string) => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(data, null, 2)
    )}`;
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `${fileName}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleOpenEditModal = (branch: DetailedBranchItem) => {
    setCurrentEditingBranch(branch);
    setFormData({
      name: branch.name,
      code: branch.code,
      location: branch.location,
      region: branch.region,
      status: branch.status,
      headName: branch.headName,
      students: branch.students,
      admissions: branch.admissions,
      revenue: branch.revenue,
      staff: branch.staff,
      coursesCount: branch.coursesCount
    });
    setIsEditModalOpen(true);
  };

  const handleOpenDeleteModal = (branch: DetailedBranchItem) => {
    setCurrentDeletingBranch(branch);
    setIsDeleteModalOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEditingBranch) return;

    const updatedBranches = branches.map((b) => {
      if (b.id === currentEditingBranch.id) {
        return {
          ...b,
          name: formData.name,
          code: formData.code.toUpperCase(),
          location: formData.location,
          region: formData.region,
          status: formData.status,
          headName: formData.headName,
          students: Number(formData.students),
          admissions: Number(formData.admissions),
          revenue: Number(formData.revenue),
          staff: Number(formData.staff),
          coursesCount: Number(formData.coursesCount)
        };
      }
      return b;
    });

    setBranches(updatedBranches);
    setIsEditModalOpen(false);
    setCurrentEditingBranch(null);
  };

  const handleDeleteSubmit = () => {
    if (!currentDeletingBranch) return;
    setBranches(branches.filter((b) => b.id !== currentDeletingBranch.id));
    setIsDeleteModalOpen(false);
    setCurrentDeletingBranch(null);
  };

  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, branch: DetailedBranchItem) => {
    e.stopPropagation();
    if (activeDropdownId === branch.id) {
      setActiveDropdownId(null);
      setDropdownCoords(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const popoverHeight = 160; // Estimated popup height
      const popoverWidth = 120;  // 7.5rem is 120px
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < popoverHeight && spaceAbove > spaceBelow;
      const top = openUpward ? rect.top - popoverHeight - 6 : rect.bottom + 6;
      let left = rect.right - popoverWidth;
      if (left < 12) left = 12;
      if (left + popoverWidth > window.innerWidth - 12) left = window.innerWidth - popoverWidth - 12;
      setDropdownCoords({ top, left, openUpward });
      setActiveDropdownId(branch.id);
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

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setActiveDropdownId(null);
      setDropdownCoords(null);
    }
  };

  const renderPaginationLinks = () => {
    const links: React.ReactNode[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        links.push(
          <button
            key={i}
            onClick={() => handlePageChange(i)}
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
            onClick={() => handlePageChange(i)}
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
            onClick={() => handlePageChange(currentPage)}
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
          onClick={() => handlePageChange(totalPages)}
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

  if (!mounted) return null;

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      <div className="flex-grow p-4 flex flex-col space-y-4 w-full">

        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 mb-2 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/institution-owner/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Branches</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Branches
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage and monitor all your institute branches from one place.
            </p>
          </div>
        </div>

        {/* 6 KPI Cards Row */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 flex-shrink-0">
          <KPICard
            label="Total Branches"
            value={totalBranches}
            icon={Building}
            variant="purple"
          />
          <KPICard
            label="Total Students"
            value={totalStudents.toLocaleString()}
            icon={Users}
            variant="blue"
          />
          <KPICard
            label="Total Admissions"
            value={totalAdmissions.toLocaleString()}
            icon={Target}
            variant="emerald"
          />
          <KPICard
            label="Total Revenue"
            value={formatINR(totalRevenueSum)}
            icon={IndianRupee}
            variant="indigo"
          />
          <KPICard
            label="Avg. Collection"
            value="78%"
            icon={BarChart3}
            variant="orange"
          />
          <KPICard
            label="Total Courses"
            value="24"
            icon={BookOpen}
            variant="pink"
          />
        </div>

        {/* Search Toolbar */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search branches..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors text-left"
            />
          </div>

          <button
            onClick={() => handleDownload(branches, "branches")}
            className="h-9 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-[#613AF5] rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#613AF5]" /> Export Branches
          </button>

          <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
            {filteredBranches.length} Branches
          </div>
        </div>

        {/* Table Container Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[1100px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                  <th className="py-2.5 px-4 w-12 text-center rounded-tl-2xl">#</th>
                  <th className="py-2.5 px-3 min-w-[200px]">Branch Name</th>
                  <th className="py-2.5 px-3 w-[120px]">Branch Code</th>
                  <th className="py-2.5 px-3 min-w-[140px]">Location</th>
                  <th className="py-2.5 px-3 w-[100px]">Region</th>
                  <th className="py-2.5 px-3 w-[110px] text-right">Students</th>
                  <th className="py-2.5 px-3 w-[110px] text-right">Admissions</th>
                  <th className="py-2.5 px-3 w-[120px] text-right">Revenue</th>
                  <th className="py-2.5 px-3 w-[100px] text-center">Status</th>
                  <th className="py-2.5 px-3 w-[80px] text-center rounded-tr-2xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedBranches.length > 0 ? (
                  paginatedBranches.map((branch, index) => {
                    const absoluteIndex = (currentPage - 1) * pageSize + index + 1;
                    const isActive = branch.status === "Active";
                    return (
                      <tr key={branch.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px] h-[47px] align-middle">
                        <td className="py-3 px-4 text-center text-slate-400 font-semibold">{absoluteIndex}</td>
                        <td className="py-3 px-3 font-semibold text-slate-800">
                          <div className="flex items-center gap-3">
                            <img
                              src={branch.image || "https://images.unsplash.com/photo-1577495508048-b635879837f1?q=80&w=100&h=100&fit=crop"}
                              alt="Branch Thumbnail"
                              className="w-9 h-9 rounded-lg object-cover border border-slate-200 shadow-sm shrink-0"
                            />
                            <div className="flex flex-col min-w-0">
                              <span className="text-[13px] font-extrabold text-slate-800 truncate leading-none">
                                {branch.name}
                              </span>
                              <span className="text-[11px] font-semibold text-slate-400 mt-1 leading-none">
                                Head: {branch.headName}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-500 font-mono truncate max-w-[110px]" title={branch.code}>
                          {branch.code}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-655 truncate max-w-[130px]" title={branch.location}>
                          <div className="flex items-center gap-1 leading-none">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{branch.location}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-500">{branch.region}</td>
                        <td className="py-3 px-3 font-semibold text-slate-700 text-right font-mono pr-2">
                          {branch.students.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-500 text-right pr-2">
                          {branch.admissions.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 font-extrabold text-slate-800 text-right font-mono pr-2">
                          {formatINR(branch.revenue)}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={cn(
                              "inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border",
                              isActive
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                            )}
                          >
                            {branch.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => handleToggleActions(e, branch)}
                            className={cn(
                              "p-1 border rounded-lg cursor-pointer bg-white transition-all",
                              activeDropdownId === branch.id
                                ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50"
                                : "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                            )}
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                      No branches found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0">
            <span className="text-[12px] font-semibold text-slate-500">
              Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, totalItems)} of {totalItems} branches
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

      </div>

      {/* ================= VIEW BRANCH DETAILS MODAL ================= */}
      {isViewModalOpen && currentViewingBranch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/60 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-600 font-bold shrink-0 shadow-xs">
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[16px] font-bold text-slate-800">{currentViewingBranch.name}</h3>
                    <span className="text-[10px] font-extrabold text-violet-700 bg-violet-50 border border-violet-100 px-2 py-0.5 rounded-full uppercase">
                      {currentViewingBranch.code}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">Branch details and performance metrics</p>
                </div>
              </div>
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 transition-colors flex items-center justify-center cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 overflow-y-auto space-y-5 text-left">
              {/* Core Information Section */}
              <div className="bg-slate-50/50 rounded-xl border border-slate-100 p-4 space-y-3">
                <h4 className="text-[11px] font-extrabold text-violet-600 uppercase tracking-wider">Branch Profile</h4>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-[13px]">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide block">Branch Name</span>
                    <span className="font-bold text-slate-800 mt-0.5 block">{currentViewingBranch.name}</span>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide block">Branch Code</span>
                    <span className="font-bold text-slate-800 mt-0.5 block font-mono">{currentViewingBranch.code}</span>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide block">Branch Head</span>
                    <span className="font-bold text-slate-800 mt-0.5 block">{currentViewingBranch.headName}</span>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide block">Location / City</span>
                    <span className="font-bold text-slate-800 mt-0.5 block flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {currentViewingBranch.location}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide block">Region</span>
                    <span className="font-bold text-slate-800 mt-0.5 block">{currentViewingBranch.region}</span>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide block">Status</span>
                    <span className={cn(
                      "inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border mt-0.5",
                      currentViewingBranch.status === "Active"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-rose-50 text-rose-700 border-rose-200"
                    )}>
                      {currentViewingBranch.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Performance & Metrics Section */}
              <div className="bg-slate-50/50 rounded-xl border border-slate-100 p-4 space-y-3">
                <h4 className="text-[11px] font-extrabold text-indigo-600 uppercase tracking-wider">Metrics & Performance</h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-white p-3 rounded-xl border border-slate-200/70 shadow-2xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Students</span>
                    <span className="text-[18px] font-black text-slate-800 mt-0.5 block">{currentViewingBranch.students.toLocaleString()}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200/70 shadow-2xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Admissions</span>
                    <span className="text-[18px] font-black text-slate-800 mt-0.5 block">{currentViewingBranch.admissions.toLocaleString()}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200/70 shadow-2xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Revenue</span>
                    <span className="text-[16px] font-black text-emerald-600 mt-0.5 block">{formatINR(currentViewingBranch.revenue)}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="bg-white p-3 rounded-xl border border-slate-200/70 shadow-2xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Staff Count</span>
                    <span className="text-[16px] font-bold text-slate-700 mt-0.5 block">{currentViewingBranch.staff} Members</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200/70 shadow-2xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Courses Offered</span>
                    <span className="text-[16px] font-bold text-slate-700 mt-0.5 block">{currentViewingBranch.coursesCount} Programs</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsViewModalOpen(false)}
                className="px-5 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-[12px] font-bold text-slate-700 transition-all cursor-pointer shadow-2xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= EDIT BRANCH MODAL ================= */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg mx-4 overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                  <Edit2 className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
                  <h3 className="text-[15px] font-bold text-slate-800">Edit Branch Details</h3>
                  <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Modify information for "{currentEditingBranch?.name}"</p>
                </div>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleEditSubmit} className="flex-1 overflow-y-auto p-4 space-y-3.5 text-left">
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Branch Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 bg-slate-50/10"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Branch Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 bg-slate-50/10 uppercase font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">City / Location *</label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 bg-slate-50/10"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Region *</label>
                  <div className="relative">
                    <select
                      value={formData.region}
                      onChange={(e) => setFormData({ ...formData, region: e.target.value as DetailedBranchItem["region"] })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="North">North</option>
                      <option value="West">West</option>
                      <option value="South">South</option>
                      <option value="East">Central</option>
                      <option value="Central">Central</option>
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Branch Head Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.headName}
                    onChange={(e) => setFormData({ ...formData, headName: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 bg-slate-50/10"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Status *</label>
                  <div className="relative">
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as DetailedBranchItem["status"] })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <span className="block text-[11px] font-bold text-indigo-650 uppercase tracking-wider mb-3">Metrics & Resource Counters</span>
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">Students</label>
                    <input
                      type="number"
                      required
                      value={formData.students}
                      onChange={(e) => setFormData({ ...formData, students: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 bg-slate-50/10 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">Admissions</label>
                    <input
                      type="number"
                      required
                      value={formData.admissions}
                      onChange={(e) => setFormData({ ...formData, admissions: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 bg-slate-50/10 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">Staff Count</label>
                    <input
                      type="number"
                      required
                      value={formData.staff}
                      onChange={(e) => setFormData({ ...formData, staff: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 bg-slate-50/10 font-semibold"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <div>
                    <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">Monthly Revenue (₹)</label>
                    <input
                      type="number"
                      required
                      value={formData.revenue}
                      onChange={(e) => setFormData({ ...formData, revenue: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 bg-slate-50/10 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">Courses Offered</label>
                    <input
                      type="number"
                      required
                      value={formData.coursesCount}
                      onChange={(e) => setFormData({ ...formData, coursesCount: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 bg-slate-50/10 font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="border-t border-slate-100 pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 h-9.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-semibold text-slate-500 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 px-5 h-9.5 rounded-xl bg-violet-600 hover:bg-violet-750 text-[12px] font-semibold text-white shadow-sm transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4 text-white" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= DELETE BRANCH MODAL ================= */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md mx-4 overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col">
            <div className="p-5 text-center flex-1">
              <div className="w-12 h-12 rounded-full bg-red-50 text-red-650 flex items-center justify-center mx-auto mb-3.5">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-[16px] font-bold text-slate-800">Delete Branch</h3>
              <p className="text-[13px] text-slate-500 mt-2 font-semibold">
                Are you sure you want to delete <strong>{currentDeletingBranch?.name}</strong>? This action will remove all registration records and cannot be undone.
              </p>
            </div>

            <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-[12px] font-semibold text-slate-600 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteSubmit}
                className="px-4 h-9 rounded-xl bg-rose-650 hover:bg-rose-700 text-[12px] font-semibold text-white shadow-xs transition-colors cursor-pointer"
              >
                Delete Permanent
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= PORTAL ACTION MENU ================= */}
      {activeDropdownId !== null && dropdownCoords && mounted && typeof document !== "undefined" && createPortal(
        <>
          <div
            className="fixed inset-0 z-[9998] bg-transparent"
            onClick={(e) => { e.stopPropagation(); setActiveDropdownId(null); setDropdownCoords(null); }}
          />
          <div
            style={{ position: "fixed", top: dropdownCoords.top, left: dropdownCoords.left, width: "7.5rem" }}
            className="bg-white border border-slate-150 rounded-xl shadow-lg p-1.5 z-[9999] text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const branch = branches.find((b) => b.id === activeDropdownId);
              if (!branch) return null;
              return (
                <>
                  <button
                    onClick={() => {
                      setCurrentViewingBranch(branch);
                      setIsViewModalOpen(true);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Eye className="w-4 h-4 text-slate-400" /><span>View</span>
                  </button>
                  <button
                    onClick={() => {
                      handleOpenEditModal(branch);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Edit2 className="w-4 h-4 text-slate-400" /><span>Edit</span>
                  </button>
                  <button
                    onClick={() => {
                      handleDownload(branch, `branch_${branch.code}`);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Download className="w-4 h-4 text-slate-400" /><span>Download</span>
                  </button>
                  <div className="border-t border-slate-100 my-1" />
                  <button
                    onClick={() => {
                      handleOpenDeleteModal(branch);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-rose-500" /><span>Delete</span>
                  </button>
                </>
              );
            })()}
          </div>
        </>,
        document.body
      )}

    </div>
  );
}

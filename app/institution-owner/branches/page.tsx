"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Building,
  Users,
  Target,
  IndianRupee,
  BarChart3,
  BookOpen,
  FileUp,
  Download,
  Search,
  SlidersHorizontal,
  Eye,
  Edit2,
  MoreHorizontal,
  ChevronDown,
  Trash2,
  Building2,
  MapPin,
  User,
  Phone,
  Mail,
  Calendar,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  X,
  FileSpreadsheet,
  CheckCircle,
  HelpCircle
} from "lucide-react";
import { detailedBranchesData, DetailedBranchItem } from "@/components/dashboard/mockData";
import { formatINR } from "@/lib/utils/formatCurrency";
import { cn } from "@/lib/utils/cn";
import BranchAnalytics from "@/modules/branches/components/BranchAnalytics";
import { supabase } from "@/lib/supabase";

export default function BranchesPage() {
  const [mounted, setMounted] = useState(false);
  const [branches, setBranches] = useState<DetailedBranchItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBranches = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("institutes").select("*").order("id", { ascending: false });
      if (data && data.length > 0) {
        const mapped = data.map((b: any) => ({
          id: String(b.id),
          name: b.name || b.institute_name || "Branch",
          code: b.code || b.institute_code || `BR-${b.id}`,
          location: b.location || b.city || "Head Office",
          region: (b.region || "North") as any,
          status: (b.status || "Active") as any,
          headName: b.head_name || b.contact_person || "Branch Manager",
          students: b.total_students || 0,
          admissions: b.total_admissions || 0,
          revenue: b.total_revenue || 0,
          growth: b.growth || "10.0%",
          trend: "up" as const,
          coursesCount: b.courses_count || 12,
          staff: b.total_staff || 15
        }));
        setBranches(mapped);
      } else {
        setBranches([]);
      }
    } catch (err) {
      console.error("Error fetching branches:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchBranches();

    const channel = supabase
      .channel("realtime-branches-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "institutes" }, () => fetchBranches())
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
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentEditingBranch, setCurrentEditingBranch] = useState<DetailedBranchItem | null>(null);
  const [currentDeletingBranch, setCurrentDeletingBranch] = useState<DetailedBranchItem | null>(null);
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);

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

  useEffect(() => {
    setMounted(true);
  }, []);

  // Collect unique cities/locations for filters
  const uniqueCities = Array.from(new Set(branches.map((b) => b.location)));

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
  const totalPages = Math.ceil(totalItems / pageSize);
  const paginatedBranches = sortedBranches.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Stats summaries (re-calculated dynamically)
  const totalBranches = branches.length;
  const activeCount = branches.filter((b) => b.status === "Active").length;
  const totalStudents = branches.reduce((sum, b) => sum + b.students, 0);
  const totalAdmissions = branches.reduce((sum, b) => sum + b.admissions, 0);
  const totalRevenueSum = branches.reduce((sum, b) => sum + b.revenue, 0);
  const totalStaffCount = branches.reduce((sum, b) => sum + b.staff, 0);

  // Distribution chart data
  const regionsCount = { North: 0, West: 0, South: 0, East: 0, Central: 0 };
  branches.forEach((b) => {
    if (regionsCount[b.region] !== undefined) {
      regionsCount[b.region]++;
    }
  });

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

  return (
    <div className="flex-1 flex flex-col gap-4 min-h-0 w-full font-sans">

      {/* 3-Column Layout Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-0 w-full overflow-y-auto lg:overflow-hidden">

        {/* CENTER COLUMN: Central Dynamic Workspace */}
        <div className="flex-1 flex flex-col min-h-0 min-w-0 gap-4">

          {/* Dashboard Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0 bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
            <div className="text-left">
              <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight">Branches</h2>
              <p className="text-[12px] text-slate-500 mt-1 font-medium">
                Manage and monitor all your institute branches from one place.
              </p>
            </div>
          </div>

          {/* KPI Summary Grid */}
          <div className="grid grid-cols-6 gap-2.5 shrink-0 w-full">
            {/* KPI 1 */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 shadow-3xs">
                <Building className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
                <span className="text-[11px] font-bold text-slate-400 truncate" title="Total Branches">Total Branches</span>
                <span className="text-[15px] font-black text-slate-800 leading-tight">{totalBranches}</span>
                <span className="text-[9.5px] text-slate-400 font-semibold truncate">of 15 branches</span>
              </div>
            </div>

            {/* KPI 2 */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 shadow-3xs">
                <Users className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
                <span className="text-[11px] font-bold text-slate-400 truncate" title="Total Students">Total Students</span>
                <span className="text-[15px] font-black text-slate-800 leading-tight">{totalStudents.toLocaleString()}</span>
                <span className="text-[9.5px] text-[#22C55E] font-bold truncate">▲ 12.5%</span>
              </div>
            </div>

            {/* KPI 3 */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
              <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 shrink-0 shadow-3xs">
                <Target className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
                <span className="text-[11px] font-bold text-slate-400 truncate" title="Total Admissions">Total Admissions</span>
                <span className="text-[15px] font-black text-slate-800 leading-tight">{totalAdmissions.toLocaleString()}</span>
                <span className="text-[9.5px] text-[#22C55E] font-bold truncate">▲ 15.8%</span>
              </div>
            </div>

            {/* KPI 4 */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 shadow-3xs">
                <IndianRupee className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
                <span className="text-[11px] font-bold text-slate-400 truncate" title="Total Revenue">Total Revenue</span>
                <span className="text-[15px] font-black text-slate-800 leading-tight">{formatINR(totalRevenueSum)}</span>
                <span className="text-[9.5px] text-[#22C55E] font-bold truncate">▲ 18.6%</span>
              </div>
            </div>

            {/* KPI 5 */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
              <div className="w-9 h-9 rounded-xl bg-pink-50 flex items-center justify-center text-pink-600 shrink-0 shadow-3xs">
                <BarChart3 className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
                <span className="text-[11px] font-bold text-slate-400 truncate" title="Avg. Collection">Avg. Collection</span>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="text-[15px] font-black text-slate-800 leading-none">{`78%`}</span>
                  <div className="w-6 bg-slate-150 rounded-full h-1 overflow-hidden shrink-0">
                    <div className="bg-pink-500 h-1 rounded-full" style={{ width: "78%" }} />
                  </div>
                </div>
                <span className="text-[9.5px] text-[#22C55E] font-bold truncate">▲ 8.3%</span>
              </div>
            </div>

            {/* KPI 6 */}
            <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
              <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center text-violet-600 shrink-0 shadow-3xs">
                <BookOpen className="w-4.5 h-4.5" />
              </div>
              <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
                <span className="text-[11px] font-bold text-slate-400 truncate" title="Total Courses">Total Courses</span>
                <span className="text-[15px] font-black text-slate-800 leading-tight">24</span>
                <span className="text-[9.5px] text-slate-400 font-semibold truncate">All courses</span>
              </div>
            </div>
          </div>

          {/* Data Table Container */}
          <div className="h-[695px] bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden flex flex-col justify-between">
            <div className="flex items-center justify-between p-3 border-b border-slate-100 bg-white shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-[14px] font-bold text-slate-800">Branch List</span>
                {/* Inline search bar */}
                <div className="relative w-80 h-10 bg-slate-50 border border-slate-200 rounded-xl flex items-center px-3 gap-2 hover:border-slate-300 transition-colors">
                  <Search className="w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search branches..."
                    className="w-full h-full text-[13px] font-semibold text-slate-700 focus:outline-none placeholder:text-slate-400 bg-transparent text-left font-sans"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleDownload(branches, "branches")}
                  className="flex items-center justify-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer select-none"
                >
                  <Download className="w-4 h-4 text-slate-400" />
                  <span>Export Branches</span>
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto">
              <table className="min-w-full divide-y divide-slate-100 table-fixed font-sans">
                <thead className="bg-slate-50/75 sticky top-0 z-10">
                  <tr>
                    <th scope="col" className="w-[22%] px-4 py-1.5 text-left text-[11.5px] font-bold text-slate-400 uppercase tracking-wider">
                      Branch Name
                    </th>
                    <th scope="col" className="w-[12%] px-3 py-1.5 text-left text-[11.5px] font-bold text-slate-400 uppercase tracking-wider">
                      Branch Code
                    </th>
                    <th scope="col" className="w-[12%] px-3 py-1.5 text-left text-[11.5px] font-bold text-slate-400 uppercase tracking-wider">
                      Location
                    </th>
                    <th scope="col" className="w-[10%] px-3 py-1.5 text-left text-[11.5px] font-bold text-slate-400 uppercase tracking-wider">
                      Region
                    </th>
                    <th scope="col" className="w-[10%] px-3 py-1.5 text-right text-[11.5px] font-bold text-slate-400 uppercase tracking-wider">
                      Students
                    </th>
                    <th scope="col" className="w-[10%] px-3 py-1.5 text-right text-[11.5px] font-bold text-slate-400 uppercase tracking-wider">
                      Admissions
                    </th>
                    <th scope="col" className="w-[12%] px-3 py-1.5 text-right text-[11.5px] font-bold text-slate-400 uppercase tracking-wider">
                      Revenue
                    </th>
                    <th scope="col" className="w-[12%] px-4 py-1.5 text-center text-[11.5px] font-bold text-slate-400 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {paginatedBranches.length > 0 ? (
                    paginatedBranches.map((branch) => {
                      const isActive = branch.status === "Active";
                      return (
                        <tr
                          key={branch.id}
                          className="h-[47px] hover:bg-slate-50/50 transition-colors duration-150 group"
                        >
                          {/* Branch Name with thumbnail */}
                          <td className="px-4 py-1.5 text-left truncate">
                            <div className="flex items-center gap-3">
                              <img
                                src={branch.image || "https://images.unsplash.com/photo-1577495508048-b635879837f1?q=80&w=100&h=100&fit=crop"}
                                alt="Branch Thumbnail"
                                className="w-7 h-7 rounded-lg object-cover ring-2 ring-slate-100 shrink-0"
                              />
                              <div className="flex flex-col min-w-0">
                                <Link
                                  href={`/institution-owner/branches/${branch.id}`}
                                  className="text-[13px] font-bold text-slate-800 hover:text-indigo-600 truncate transition-colors leading-tight"
                                >
                                  {branch.name}
                                </Link>
                                <span className="text-[10.5px] text-slate-400 truncate mt-0.5">
                                  Head: {branch.headName}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Code */}
                          <td className="px-3 py-1.5 text-left text-[13px] font-mono font-semibold text-slate-600">
                            {branch.code}
                          </td>

                          {/* Location */}
                          <td className="px-3 py-1.5 text-left text-[13px] text-slate-600 font-medium truncate">
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{branch.location}</span>
                            </div>
                          </td>

                          {/* Region */}
                          <td className="px-3 py-1.5 text-left text-[13px] text-slate-600 font-medium">
                            {branch.region}
                          </td>

                          {/* Students */}
                          <td className="px-3 py-1.5 text-right text-[13px] text-slate-700 font-semibold font-mono">
                            {branch.students.toLocaleString()}
                          </td>

                          {/* Admissions */}
                          <td className="px-3 py-1.5 text-right text-[13px] text-slate-500 font-medium font-mono">
                            {branch.admissions.toLocaleString()}
                          </td>

                          {/* Revenue */}
                          <td className="px-3 py-1.5 text-right text-[13px] text-slate-800 font-bold font-mono">
                            {formatINR(branch.revenue)}
                          </td>

                          {/* Status Badge */}
                          <td className="px-4 py-1.5 text-center">
                            <span
                              className={cn(
                                "inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold tracking-wide",
                                isActive
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                  : "bg-rose-50 text-rose-700 border border-rose-100"
                              )}
                            >
                              {branch.status}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="px-4 py-1.5 text-center relative">
                            <div className="flex items-center justify-center">
                              <button
                                onClick={() => setActiveDropdownId(activeDropdownId === branch.id ? null : branch.id)}
                                className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-50 transition-all cursor-pointer focus:outline-none"
                                title="Actions"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </button>

                              {activeDropdownId === branch.id && (
                                <>
                                  {/* Overlay for clicking outside to close */}
                                  <div
                                    className="fixed inset-0 z-20"
                                    onClick={() => setActiveDropdownId(null)}
                                  />
                                  {/* Dropdown Menu */}
                                  <div className="absolute right-4 top-full mt-1 w-32 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-30 text-left animate-in fade-in slide-in-from-top-1 duration-100">
                                    <Link
                                      href={`/institution-owner/branches/${branch.id}`}
                                      className="flex items-center gap-2 px-3 py-1.5 text-[12.5px] font-semibold text-slate-600 hover:text-indigo-600 hover:bg-slate-50 transition-colors"
                                      onClick={() => setActiveDropdownId(null)}
                                    >
                                      <Eye className="w-3.5 h-3.5 text-slate-400" />
                                      <span>View</span>
                                    </Link>
                                    <button
                                      onClick={() => {
                                        handleOpenEditModal(branch);
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-3 py-1.5 text-[12.5px] font-semibold text-slate-600 hover:text-amber-600 hover:bg-slate-50 transition-colors text-left"
                                    >
                                      <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                                      <span>Edit</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        handleOpenDeleteModal(branch);
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-3 py-1.5 text-[12.5px] font-semibold text-rose-600 hover:bg-rose-50 transition-colors text-left border-t border-slate-100 mt-1 pt-1.5"
                                    >
                                      <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                                      <span>Delete</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        handleDownload(branch, `branch_${branch.code}`);
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-3 py-1.5 text-[12.5px] font-semibold text-slate-600 hover:text-indigo-600 hover:bg-slate-50 transition-colors text-left border-t border-slate-100 mt-1 pt-1.5"
                                    >
                                      <Download className="w-3.5 h-3.5 text-slate-400" />
                                      <span>Download</span>
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={9} className="px-4 py-10 text-center text-slate-400 text-sm font-medium">
                        No branches match your filters. Try adjusting them or clear filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-slate-50/50 shrink-0 font-sans">
              <div className="text-left">
                <span className="text-[12px] text-slate-400 font-semibold">
                  Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0} to{" "}
                  {Math.min(currentPage * pageSize, totalItems)} of {totalItems} branches
                </span>
              </div>

              {/* Block pagination */}
              <div className="flex items-center gap-1.5 justify-end">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                  className="p-1 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-600" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={cn(
                      "w-7.5 h-7.5 rounded-lg text-[13px] font-bold border transition-all cursor-pointer",
                      currentPage === page
                        ? "bg-[#4F46E5] border-[#4F46E5] text-white shadow-sm shadow-indigo-600/10"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    {page}
                  </button>
                ))}
                <button
                  disabled={currentPage === totalPages || totalPages === 0}
                  onClick={() => setCurrentPage(currentPage + 1)}
                  className="p-1 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <BranchAnalytics
          branches={branches}
          mounted={mounted}
        />

      </div>

      {/* Global Footer element */}
      <footer className="w-full text-center py-1 text-[11px] font-semibold text-slate-400 tracking-wide mt-1.5 shrink-0 border-t border-slate-100 pt-1.5">
        <span>© 2025 EduCRM AI. All rights reserved.</span>
      </footer>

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
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleEditSubmit} className="flex-1 overflow-y-auto p-4 space-y-3.5 text-left">
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Branch Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5] text-slate-700 bg-slate-50/10"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Branch Code</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5] text-slate-700 bg-slate-50/10 uppercase font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">City / Location</label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5] text-slate-700 bg-slate-50/10"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Region</label>
                  <div className="relative">
                    <select
                      value={formData.region}
                      onChange={(e) => setFormData({ ...formData, region: e.target.value as DetailedBranchItem["region"] })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[13px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="North">North</option>
                      <option value="West">West</option>
                      <option value="South">South</option>
                      <option value="East">East</option>
                      <option value="Central">Central</option>
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Branch Head Name</label>
                  <input
                    type="text"
                    required
                    value={formData.headName}
                    onChange={(e) => setFormData({ ...formData, headName: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5] text-slate-700 bg-slate-50/10"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Status</label>
                  <div className="relative">
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as DetailedBranchItem["status"] })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[13px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <span className="block text-[11px] font-bold text-indigo-600 uppercase tracking-wider mb-3">Metrics & Resource Counters</span>
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">Students</label>
                    <input
                      type="number"
                      required
                      value={formData.students}
                      onChange={(e) => setFormData({ ...formData, students: Number(e.target.value) })}
                      className="w-full px-2.5 py-1 border border-slate-200 rounded-xl text-[12.5px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5] text-slate-700 bg-slate-50/10 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">Admissions</label>
                    <input
                      type="number"
                      required
                      value={formData.admissions}
                      onChange={(e) => setFormData({ ...formData, admissions: Number(e.target.value) })}
                      className="w-full px-2.5 py-1 border border-slate-200 rounded-xl text-[12.5px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5] text-slate-700 bg-slate-50/10 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">Staff Count</label>
                    <input
                      type="number"
                      required
                      value={formData.staff}
                      onChange={(e) => setFormData({ ...formData, staff: Number(e.target.value) })}
                      className="w-full px-2.5 py-1 border border-slate-200 rounded-xl text-[12.5px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5] text-slate-700 bg-slate-50/10 font-semibold"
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
                      className="w-full px-2.5 py-1 border border-slate-200 rounded-xl text-[12.5px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5] text-slate-700 bg-slate-50/10 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">Courses Offered</label>
                    <input
                      type="number"
                      required
                      value={formData.coursesCount}
                      onChange={(e) => setFormData({ ...formData, coursesCount: Number(e.target.value) })}
                      className="w-full px-2.5 py-1 border border-slate-200 rounded-xl text-[12.5px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5] text-slate-700 bg-slate-50/10 font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="border-t border-slate-100 pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 h-9.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[13px] font-semibold text-slate-600 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 h-9.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-[13px] font-semibold text-white shadow-sm transition-all active:scale-98 cursor-pointer"
                >
                  Save Changes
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
              <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3.5">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-[16px] font-bold text-slate-800">Delete Branch</h3>
              <p className="text-[13px] text-slate-500 mt-2 font-medium">
                Are you sure you want to delete <strong>{currentDeletingBranch?.name}</strong>? This action will remove all registration records and cannot be undone.
              </p>
            </div>

            <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-[12.5px] font-semibold text-slate-600 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteSubmit}
                className="px-4 h-9 rounded-xl bg-red-600 hover:bg-red-700 text-[12.5px] font-semibold text-white shadow-xs transition-colors cursor-pointer"
              >
                Delete Permanent
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

function PlusCircleIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}

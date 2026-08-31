"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  Layers,
  Search,
  ChevronRight,
  Download,
  ChevronLeft,
  ChevronRight as ChevronRightIcon,
  MoreVertical,
  Eye,
  Edit2,
  Trash2,
  Calendar,
  X,
  Save,
  Users,
  TrendingUp,
  Filter,
  Check
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

export interface BatchItem {
  id: number;
  name: string;
  code: string;
  course: string;
  branch: string;
  department: string;
  academicYear: string;
  startDate: string;
  endDate: string;
  students: number;
  capacity?: number;
  status: "Active" | "Completed" | "Upcoming" | "Cancelled";
  batchType?: string;
  modeOfLearning?: string;
  color?: string;
  startTime?: string;
  endTime?: string;
  days?: string[];
  timeZone?: string;
  faculty?: string;
  description?: string;
  remarks?: string;
  attendanceAvg?: number;
  attendanceGrowth?: string;
  progress?: number;
  locationRoom?: string;
  isPrimary?: boolean;
}

export default function BatchesPage() {
  const [mounted, setMounted] = useState(false);
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedYear, setSelectedYear] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  
  // Dropdowns states
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);
  
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [filterDropdownCoords, setFilterDropdownCoords] = useState<{ top: number; left: number } | null>(null);

  const [loading, setLoading] = useState(true);

  // Modals state
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentBatch, setCurrentBatch] = useState<BatchItem | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<BatchItem>>({});

  const importInputRef = useRef<HTMLInputElement | null>(null);

  const fetchBatches = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("batches").select("*").order("id", { ascending: false });
      if (data && data.length > 0) {
        const mapped = data.map((b: any) => ({
          id: b.id,
          name: b.name || b.batch_name || "Batch",
          code: b.code || b.batch_code || `BCH-${b.id}`,
          course: b.course || b.course_name || "B.Tech",
          branch: b.branch || b.branch_name || "Head Office",
          department: b.department || "Computer Science",
          academicYear: b.academic_year || b.academicYear || "2025-2026",
          startDate: b.start_date || b.startDate || "May 2025",
          endDate: b.end_date || b.endDate || "Jun 2025",
          students: b.total_students || b.students || 25,
          capacity: b.capacity || 30,
          status: (b.status || "Active") as any,
          batchType: b.batch_type || "Regular",
          modeOfLearning: b.mode || "Classroom",
          color: "#6366F1",
          faculty: b.trainer_name || b.faculty || "Faculty",
          attendanceAvg: b.attendance_avg || 90,
          progress: b.progress || 50
        }));
        setBatches(mapped);
      } else {
        setBatches([]);
      }
    } catch (err) {
      console.error("Error fetching batches:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchBatches();

    const channel = supabase
      .channel("realtime-batches-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "batches" }, () => fetchBatches())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text !== "string") return;

      try {
        let importedList: any[] = [];
        if (file.name.endsWith(".json")) {
          const parsed = JSON.parse(text);
          importedList = Array.isArray(parsed) ? parsed : [parsed];
        } else {
          const lines = text.split("\n").map(line => line.trim()).filter(line => line.length > 0);
          if (lines.length <= 1) {
            alert("CSV file seems to be empty or lacks data rows.");
            return;
          }
          const headers = lines[0].toLowerCase().split(",").map(h => h.trim().replace(/^["']|["']$/g, ""));
          const dataLines = lines.slice(1);

          importedList = dataLines.map(line => {
            const values = line.split(",").map(v => v.trim().replace(/^["']|["']$/g, ""));
            const item: any = {};
            headers.forEach((header, index) => {
              if (values[index] !== undefined) {
                item[header] = values[index];
              }
            });
            return item;
          });
        }

        const currentMaxId = batches.length > 0 ? Math.max(...batches.map(b => b.id)) : 0;
        const newBatches = importedList.map((item, idx) => {
          return {
            id: currentMaxId + idx + 1,
            name: item.name || item.batchname || "Imported Batch",
            code: (item.code || item.batchcode || `BTC-${currentMaxId + idx + 1}`).toUpperCase(),
            course: item.course || "B.Tech Computer Science",
            branch: item.branch || "Head Office - Delhi",
            department: item.department || "Computer Science",
            academicYear: item.academicyear || item.year || "2025 - 2026",
            startDate: item.startdate || "01 Jun, 2025",
            endDate: item.enddate || "31 May, 2028",
            students: Number(item.students || 0),
            status: (item.status || "Active") as BatchItem["status"],
            color: item.color || "#5B21FF",
            faculty: item.faculty || "Mrs. Shweta Patil"
          };
        });

        if (newBatches.length > 0) {
          const updated = [...batches, ...newBatches];
          setBatches(updated);
          alert(`Successfully imported ${newBatches.length} batches!`);
        } else {
          alert("No valid batches found in file.");
        }
      } catch (err) {
        console.error(err);
        alert("Failed to parse file. Please check if the format is correct CSV or JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // Filter Logic
  const filteredBatches = batches.filter((b) => {
    const matchesSearch =
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.course.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.branch.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.faculty?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCourse = selectedCourse === "All" || b.course === selectedCourse;
    const matchesBranch = selectedBranch === "All" || b.branch === selectedBranch;
    const matchesStatus = selectedStatus === "All" || b.status === selectedStatus;
    const matchesYear = selectedYear === "All" || b.academicYear === selectedYear;

    return matchesSearch && matchesCourse && matchesBranch && matchesStatus && matchesYear;
  });

  // Pagination Logic
  const pageSize = 10;
  const totalItems = filteredBatches.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedBatches = filteredBatches.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Dynamic calculations
  const totalCount = batches.length;
  const activeCount = batches.filter((b) => b.status === "Active").length;
  const completedCount = batches.filter((b) => b.status === "Completed").length;
  const upcomingCount = batches.filter((b) => b.status === "Upcoming").length;
  const totalStudents = batches.reduce((sum, b) => sum + b.students, 0);
  const totalRevenue = batches.filter(b => b.status === "Active").reduce((sum, b) => sum + (b.students * 50000), 0); // Mock fee calculation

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

  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, batch: BatchItem) => {
    e.stopPropagation();
    setActiveDropdownId(null);
    setDropdownCoords(null);
    setIsFilterDropdownOpen(false);
    
    if (activeDropdownId !== batch.id) {
      const rect = e.currentTarget.getBoundingClientRect();
      const popoverHeight = 160;
      const popoverWidth = 120;
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < popoverHeight && spaceAbove > spaceBelow;
      const top = openUpward ? rect.top - popoverHeight - 6 : rect.bottom + 6;
      let left = rect.right - popoverWidth;
      if (left < 12) left = 12;
      if (left + popoverWidth > window.innerWidth - 12) left = window.innerWidth - popoverWidth - 12;
      setDropdownCoords({ top, left, openUpward });
      setActiveDropdownId(batch.id);
    }
  };

  const handleToggleFilterDropdown = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setActiveDropdownId(null);
    setDropdownCoords(null);
    
    if (isFilterDropdownOpen) {
      setIsFilterDropdownOpen(false);
      setFilterDropdownCoords(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const dropdownHeight = 220;
      const dropdownWidth = 220;
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < dropdownHeight && spaceAbove > spaceBelow;
      const top = openUpward ? rect.top - dropdownHeight - 6 : rect.bottom + 6;
      let left = rect.left;
      if (left + dropdownWidth > window.innerWidth - 12) {
        left = window.innerWidth - dropdownWidth - 12;
      }
      setFilterDropdownCoords({ top, left });
      setIsFilterDropdownOpen(true);
    }
  };

  useEffect(() => {
    if (activeDropdownId !== null || isFilterDropdownOpen) {
      const handleClose = () => {
        setActiveDropdownId(null);
        setDropdownCoords(null);
        setIsFilterDropdownOpen(false);
        setFilterDropdownCoords(null);
      };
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
  }, [activeDropdownId, isFilterDropdownOpen]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setActiveDropdownId(null);
      setDropdownCoords(null);
      setIsFilterDropdownOpen(false);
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
              <span className="text-[10px] font-bold text-[#64748B]">Batches</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Batches
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage all batches across your institute.
            </p>
          </div>
          {/* Hidden input for import */}
          <input
            ref={importInputRef}
            type="file"
            accept=".csv,.json"
            onChange={handleImportFileChange}
            className="hidden"
          />
        </div>

        {/* 5 KPI Cards Row */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 flex-shrink-0">
          {/* Card 1: Total Batches */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
              <Layers className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Batches</span>
            </div>
          </div>

          {/* Card 2: Active Batches */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <Layers className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{activeCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Active Batches</span>
            </div>
          </div>

          {/* Card 3: Total Students */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalStudents.toLocaleString()}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Students</span>
            </div>
          </div>

          {/* Card 4: Total Revenue */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-650 flex items-center justify-center border border-indigo-100/60 flex-shrink-0">
              <TrendingUp className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">₹{(totalRevenue / 10000000).toFixed(2)}Cr</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Revenue</span>
            </div>
          </div>

          {/* Card 5: Upcoming Batches */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-orange-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center border border-orange-100/60 flex-shrink-0">
              <Calendar className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{upcomingCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Upcoming Batches</span>
            </div>
          </div>
        </div>

        {/* Search Toolbar */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 w-full min-w-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search batches..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors text-left"
            />
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto flex-wrap">
            {/* Custom Filter Button */}
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={isFilterDropdownOpen}
              onClick={handleToggleFilterDropdown}
              className={cn(
                "h-9 px-3 rounded-lg border text-[13px] font-semibold flex items-center gap-2 transition-colors cursor-pointer select-none whitespace-nowrap",
                selectedStatus !== "All"
                  ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50 hover:bg-violet-50"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-violet-300"
              )}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filter</span>
              {selectedStatus !== "All" && (
                <span className="ml-0.5 bg-[#613AF5] text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-full uppercase leading-none">
                  {selectedStatus === "Active" ? "Live" : selectedStatus}
                </span>
              )}
            </button>

            <button
              onClick={() => handleDownload(batches, "batches")}
              className="h-9 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-[#613AF5] rounded-lg text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#613AF5]" /> Export Batches
            </button>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px] whitespace-nowrap ml-auto sm:ml-0">
              {filteredBatches.length} Batches
            </div>
          </div>
        </div>

        {/* Batch Table Container */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[1100px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                  <th className="py-2.5 px-4 w-12 text-center rounded-tl-2xl">#</th>
                  <th className="py-2.5 px-3 min-w-[200px]">Batch Name</th>
                  <th className="py-2.5 px-3 min-w-[180px]">Course</th>
                  <th className="py-2.5 px-3 min-w-[150px]">Branch</th>
                  <th className="py-2.5 px-3 w-[110px]">Duration</th>
                  <th className="py-2.5 px-3 w-[110px]">Start Date</th>
                  <th className="py-2.5 px-3 w-[110px]">End Date</th>
                  <th className="py-2.5 px-3 w-[100px] text-center">Students</th>
                  <th className="py-2.5 px-3 w-[115px] text-center">Attendance Avg</th>
                  <th className="py-2.5 px-3 w-[120px] text-left">Progress</th>
                  <th className="py-2.5 px-3 w-[110px] text-center">Status</th>
                  <th className="py-2.5 px-3 w-[80px] text-center rounded-tr-2xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedBatches.length > 0 ? (
                  paginatedBatches.map((batch, index) => {
                    const absoluteIndex = (currentPage - 1) * pageSize + index + 1;
                    return (
                      <tr key={batch.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px] h-[60px] align-middle">
                        <td className="py-3 px-4 text-center text-slate-400 font-semibold">{absoluteIndex}</td>
                        <td className="py-3 px-3">
                          <div className="flex flex-col text-left">
                            <span className="font-bold text-slate-800 leading-tight">{batch.name}</span>
                            <span className="text-[11px] text-slate-500 mt-1 font-mono flex items-center gap-1">
                              <span>{batch.code}</span>
                              <span className="text-slate-300">•</span>
                              <Calendar className="w-3 h-3 text-slate-400" />
                              <span>{batch.startDate}</span>
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex flex-col text-left">
                            <span className="font-semibold text-slate-700 truncate max-w-[170px]">{batch.course}</span>
                            <span className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[170px]">{batch.department}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="text-left font-semibold text-slate-700 truncate max-w-[140px]" title={batch.branch}>
                            {batch.branch}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-600 font-medium">{batch.academicYear}</td>
                        <td className="py-3 px-3 text-slate-600 font-medium">{batch.startDate}</td>
                        <td className="py-3 px-3 text-slate-600 font-medium">{batch.endDate}</td>
                        <td className="py-3 px-3 text-center">
                          <span className="text-[12px] font-bold text-slate-850">
                            {batch.students} <span className="text-slate-400 text-[11px] font-normal">/{batch.capacity || 30}</span>
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center font-bold text-slate-700">
                          {batch.attendanceAvg !== undefined ? `${batch.attendanceAvg}%` : '0%'}
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2">
                            <div className="w-[45px] h-1.5 bg-slate-100 rounded-full overflow-hidden shrink-0">
                              <div
                                className="h-full bg-[#613AF5] rounded-full"
                                style={{ width: `${batch.progress || 0}%` }}
                              />
                            </div>
                            <span className="text-[11px] font-extrabold text-slate-600 shrink-0">{batch.progress || 0}%</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={cn(
                              "inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider leading-none",
                              batch.status === "Active" && "bg-emerald-50 text-emerald-700 border-emerald-200",
                              batch.status === "Upcoming" && "bg-blue-50 text-blue-700 border-blue-200",
                              batch.status === "Completed" && "bg-violet-50 text-violet-700 border-violet-200",
                              batch.status === "Cancelled" && "bg-rose-50 text-rose-700 border-rose-200"
                            )}
                          >
                            {batch.status === "Active" ? "Live" : batch.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={(e) => handleToggleActions(e, batch)}
                            className={cn(
                              "w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer transition-all bg-white",
                              activeDropdownId === batch.id
                                ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50"
                                : "border-slate-200 text-slate-500 hover:bg-slate-55 hover:text-slate-700"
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
                    <td colSpan={12} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                      No batches found matching current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table pagination footer */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0">
            <span className="text-[12px] font-semibold text-slate-500">
              Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, totalItems)} of {totalItems} batches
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
                <ChevronRightIcon className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* ================= VIEW BATCH DETAILS MODAL ================= */}
      {isViewModalOpen && currentBatch && (
        <div className="fixed inset-0 z-[9995] flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2 text-left">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-[#613AF5] shrink-0">
                  <Layers className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-slate-800">Batch Details: {currentBatch.name}</h3>
                  <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Batch configuration and overview</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setCurrentBatch(null);
                }}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-grow overflow-y-auto p-4 space-y-4 text-left">
              {/* Header Info */}
              <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-3xs shrink-0" style={{ backgroundColor: `${currentBatch.color || '#6366F1'}10`, color: currentBatch.color || '#6366F1' }}>
                  <Layers className="w-7 h-7" />
                </div>
                <div className="min-w-0 text-left">
                  <h4 className="text-[16px] font-extrabold text-slate-800 leading-snug truncate">{currentBatch.name}</h4>
                  <p className="text-[12px] font-semibold text-slate-400 font-mono mt-0.5">{currentBatch.code}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-100">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Course</span>
                  <span className="text-[12px] font-bold text-slate-700 mt-1">{currentBatch.course}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Branch</span>
                  <span className="text-[12px] font-bold text-slate-700 mt-1">{currentBatch.branch}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Department</span>
                  <span className="text-[12px] font-bold text-slate-700 mt-1">{currentBatch.department}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Academic Year</span>
                  <span className="text-[12px] font-bold text-slate-700 mt-1">{currentBatch.academicYear}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-100">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Start Date</span>
                  <span className="text-[12px] font-bold text-slate-700 mt-1">{currentBatch.startDate}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">End Date</span>
                  <span className="text-[12px] font-bold text-slate-700 mt-1">{currentBatch.endDate}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Students</span>
                  <span className="text-[12px] font-bold text-slate-700 mt-1">{currentBatch.students} Students</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Status</span>
                  <div className="mt-1">
                    <span className={cn(
                      "inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider",
                      currentBatch.status === "Active" && "bg-emerald-50 text-emerald-700 border-emerald-100",
                      currentBatch.status === "Completed" && "bg-violet-50 text-violet-700 border-violet-100",
                      currentBatch.status === "Upcoming" && "bg-blue-50 text-blue-700 border-blue-100",
                      currentBatch.status === "Cancelled" && "bg-rose-50 text-rose-700 border-rose-100"
                    )}>
                      {currentBatch.status === "Active" ? "Live" : currentBatch.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-100">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Batch Type</span>
                  <span className="text-[12px] font-bold text-slate-700 mt-1">{currentBatch.batchType || "Regular"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Learning Mode</span>
                  <span className="text-[12px] font-bold text-slate-700 mt-1">{currentBatch.modeOfLearning || "Classroom"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Timing</span>
                  <span className="text-[12px] font-bold text-slate-700 mt-1">
                    {currentBatch.startTime && currentBatch.endTime ? `${currentBatch.startTime} - ${currentBatch.endTime}` : "N/A"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Faculty / Trainer</span>
                  <span className="text-[12px] font-bold text-slate-700 mt-1">{currentBatch.faculty || "N/A"}</span>
                </div>
              </div>

              {/* Description & Outcomes */}
              <div className="space-y-3">
                {currentBatch.description && (
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Batch Description</span>
                    <p className="text-[12px] text-slate-600 font-semibold mt-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed">{currentBatch.description}</p>
                  </div>
                )}
                {currentBatch.remarks && (
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Remarks</span>
                    <p className="text-[12px] text-slate-600 font-semibold mt-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed">{currentBatch.remarks}</p>
                  </div>
                )}
                {currentBatch.days && currentBatch.days.length > 0 && (
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Scheduled Days</span>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {currentBatch.days.map((day) => (
                        <span key={day} className="px-2 py-0.5 bg-slate-50 text-slate-600 text-[11px] font-bold rounded-lg border border-slate-200">
                          {day}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setIsViewModalOpen(false);
                  setCurrentBatch(null);
                }}
                className="px-4 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-semibold text-slate-500 rounded-xl transition-colors cursor-pointer"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= EDIT BATCH MODAL ================= */}
      {isEditModalOpen && currentBatch && (
        <div className="fixed inset-0 z-[9995] flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2 text-left">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-650 shrink-0">
                  <Edit2 className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-slate-800">Edit Batch: {currentBatch.name}</h3>
                  <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Modify batch details and settings</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setCurrentBatch(null);
                }}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Body */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const updatedList = batches.map((b) => {
                  if (b.id === currentBatch.id) {
                    return {
                      ...b,
                      name: editFormData.name || "",
                      code: (editFormData.code || "").toUpperCase(),
                      course: editFormData.course || "",
                      branch: editFormData.branch || "",
                      department: editFormData.department || "",
                      academicYear: editFormData.academicYear || "",
                      startDate: editFormData.startDate || "",
                      endDate: editFormData.endDate || "",
                      students: Number(editFormData.students || 0),
                      status: editFormData.status as BatchItem["status"],
                      batchType: editFormData.batchType,
                      modeOfLearning: editFormData.modeOfLearning,
                      color: editFormData.color || "#5B21FF",
                      startTime: editFormData.startTime,
                      endTime: editFormData.endTime,
                      faculty: editFormData.faculty,
                      description: editFormData.description,
                      remarks: editFormData.remarks
                    };
                  }
                  return b;
                });
                setBatches(updatedList);
                setIsEditModalOpen(false);
                setCurrentBatch(null);
              }}
              className="flex-grow overflow-y-auto p-4 space-y-3.5 text-left text-slate-700"
            >
              {/* Batch Info Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Batch Name *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.name || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Batch Code *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.code || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, code: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5] uppercase font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Course *</label>
                  <div className="relative">
                    <select
                      required
                      value={editFormData.course || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, course: e.target.value })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="">Select course</option>
                      <option value="B.Tech CSE - Sem 2">B.Tech CSE - Sem 2</option>
                      <option value="B.Tech CSE - Sem 4">B.Tech CSE - Sem 4</option>
                      <option value="B.Tech CSE - Sem 6">B.Tech CSE - Sem 6</option>
                    </select>
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">▼</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Branch *</label>
                  <div className="relative">
                    <select
                      required
                      value={editFormData.branch || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, branch: e.target.value })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-655 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="">Select branch</option>
                      <option value="Head Office - Delhi">Head Office - Delhi</option>
                      <option value="Noida Branch">Noida Branch</option>
                      <option value="Jaipur Branch">Jaipur Branch</option>
                      <option value="Lucknow Branch">Lucknow Branch</option>
                      <option value="Bhopal Branch">Bhopal Branch</option>
                      <option value="Bangalore Branch">Bangalore Branch</option>
                    </select>
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">▼</span>
                  </div>
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Department *</label>
                  <div className="relative">
                    <select
                      required
                      value={editFormData.department || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, department: e.target.value })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-655 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="">Select department</option>
                      <option value="Computer Science">Computer Science</option>
                      <option value="Management">Management</option>
                      <option value="Commerce">Commerce</option>
                      <option value="Engineering">Engineering</option>
                    </select>
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">▼</span>
                  </div>
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Academic Year *</label>
                  <div className="relative">
                    <select
                      required
                      value={editFormData.academicYear || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, academicYear: e.target.value })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-655 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="">Select academic year</option>
                      <option value="2025 - 2026">2025 - 2026</option>
                      <option value="2024 - 2025">2024 - 2025</option>
                      <option value="2026 - 2027">2026 - 2027</option>
                    </select>
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">▼</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Start Date *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.startDate || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, startDate: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">End Date *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.endDate || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, endDate: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Status *</label>
                  <div className="relative">
                    <select
                      required
                      value={editFormData.status || "Active"}
                      onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value as BatchItem["status"] })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-655 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="Active">Active</option>
                      <option value="Completed">Completed</option>
                      <option value="Upcoming">Upcoming</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">▼</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Type</label>
                  <input
                    type="text"
                    value={editFormData.batchType || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, batchType: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Mode</label>
                  <input
                    type="text"
                    value={editFormData.modeOfLearning || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, modeOfLearning: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Faculty</label>
                  <input
                    type="text"
                    value={editFormData.faculty || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, faculty: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Students</label>
                  <input
                    type="number"
                    value={editFormData.students || 0}
                    onChange={(e) => setEditFormData({ ...editFormData, students: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Batch Description</label>
                <textarea
                  rows={2}
                  value={editFormData.description || ""}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5] resize-none"
                />
              </div>

              {/* Actions Row */}
              <div className="border-t border-slate-100 pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setCurrentBatch(null);
                  }}
                  className="px-4 h-9 rounded-lg border border-slate-200 bg-white text-[12px] font-semibold text-slate-500 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 px-5 h-9 rounded-lg bg-[#613AF5] hover:bg-[#4f2de8] text-[13px] font-bold text-white shadow-sm transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4 text-white" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= PORTAL ACTIONS & FILTER DROPDOWNS ================= */}
      {/* 1. Actions Dropdown */}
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
              const batch = batches.find((b) => b.id === activeDropdownId);
              if (!batch) return null;
              return (
                <>
                  <button
                    onClick={() => {
                      setCurrentBatch(batch);
                      setIsViewModalOpen(true);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-55 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Eye className="w-4 h-4 text-slate-400" /><span>View</span>
                  </button>
                  <button
                    onClick={() => {
                      setCurrentBatch(batch);
                      setEditFormData({ ...batch });
                      setIsEditModalOpen(true);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-55 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Edit2 className="w-4 h-4 text-slate-400" /><span>Edit</span>
                  </button>
                  <button
                    onClick={() => {
                      handleDownload(batch, `batch_${batch.code}`);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-55 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Download className="w-4 h-4 text-slate-400" /><span>Download</span>
                  </button>
                  <div className="border-t border-slate-100 my-1" />
                  <button
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete batch ${batch.name}?`)) {
                        const updated = batches.filter((b) => b.id !== batch.id);
                        setBatches(updated);
                      }
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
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

      {/* 2. Custom Filter Dropdown */}
      {isFilterDropdownOpen && filterDropdownCoords && mounted && typeof document !== "undefined" && createPortal(
        <>
          <div
            className="fixed inset-0 z-[9998] bg-transparent"
            onClick={(e) => { e.stopPropagation(); setIsFilterDropdownOpen(false); setFilterDropdownCoords(null); }}
          />
          <div
            style={{ position: "fixed", top: filterDropdownCoords.top, left: filterDropdownCoords.left }}
            className="w-[220px] bg-white border border-slate-200 rounded-xl shadow-lg z-[9999] p-2 text-left space-y-1 animate-in fade-in slide-in-from-top-2 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2.5 pt-1">
              Filter by Status
            </div>
            <div className="border-t border-slate-100 my-1.5" />
            <div className="space-y-0.5">
              {["All", "Active", "Upcoming", "Completed", "Cancelled"].map((tab) => {
                const statusVal = tab === "All" ? "All" : tab;
                const count = tab === "All"
                  ? batches.length
                  : batches.filter(b => b.status === tab).length;
                const isSelected = selectedStatus === statusVal;

                return (
                  <button
                    key={tab}
                    onClick={() => {
                      setSelectedStatus(statusVal);
                      setCurrentPage(1);
                      setIsFilterDropdownOpen(false);
                      setFilterDropdownCoords(null);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer text-left",
                      isSelected
                        ? "bg-violet-50 text-[#613AF5] font-bold"
                        : "text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      {isSelected ? (
                        <Check className="w-3.5 h-3.5 text-[#613AF5]" />
                      ) : (
                        <div className="w-3.5 h-3.5" />
                      )}
                      <span>{tab === "All" ? "All Batches" : tab === "Active" ? "Live" : tab}</span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-normal">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </>,
        document.body
      )}

    </div>
  );
}

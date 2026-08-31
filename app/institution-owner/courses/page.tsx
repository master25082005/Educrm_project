"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  BookOpen,
  GraduationCap,
  DollarSign,
  Download,
  Search,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Eye,
  Edit2,
  Trash2,
  Users,
  X,
  Save
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

export interface CourseItem {
  id: number;
  name: string;
  code: string;
  department: string;
  level: string;
  duration: string;
  fee: number;
  enrollments: number;
  status: "Active" | "Inactive";
  category: string;
  image?: string;
  courseType?: string;
  learningMode?: string;
  credits?: string;
  discount?: number;
  intake?: string;
  shortDesc?: string;
  detailedDesc?: string;
  eligibility?: string;
  learningOutcomes?: string;
  careerOpportunities?: string;
  displayOrder?: number;
}

export default function CoursesPage() {
  const [mounted, setMounted] = useState(false);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<CourseItem | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<CourseItem>>({});

  const importInputRef = useRef<HTMLInputElement | null>(null);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("enrolled_courses").select("*").order("id", { ascending: false });
      if (data && data.length > 0) {
        const mapped = data.map((c: any) => ({
          id: c.id,
          name: c.course_name || c.name || "Course",
          code: c.code || c.course_code || `CRS-${c.id}`,
          department: c.department || "Computer Science",
          level: c.level || "Undergraduate",
          duration: c.duration || "3 Years",
          fee: Number(c.fee || c.course_fee || 100000),
          enrollments: c.enrollments || c.total_students || 0,
          status: (c.status || "Active") as any,
          category: c.category || "General"
        }));
        setCourses(mapped);
      } else {
        setCourses([]);
      }
    } catch (err) {
      console.error("Error fetching courses:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchCourses();

    const channel = supabase
      .channel("realtime-courses-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "enrolled_courses" }, () => fetchCourses())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem("educrm_courses", JSON.stringify(courses));
    }
  }, [courses, mounted]);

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
          // Simple CSV Parser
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

        const currentMaxId = courses.length > 0 ? Math.max(...courses.map(c => c.id)) : 0;
        const newCourses = importedList.map((item, idx) => {
          return {
            id: currentMaxId + idx + 1,
            name: item.name || item.coursename || "Imported Course",
            code: (item.code || item.coursecode || `CRS-${currentMaxId + idx + 1}`).toUpperCase(),
            department: item.department || "Computer Science",
            level: item.level || "Undergraduate",
            duration: item.duration || "3 Years",
            fee: Number(item.fee || 50000),
            enrollments: Number(item.enrollments || item.students || 0),
            status: item.status || "Active",
            category: item.category || "General",
            image: item.image || undefined,
            courseType: item.coursetype || undefined,
            learningMode: item.learningmode || undefined,
            credits: item.credits || undefined,
            discount: item.discount ? Number(item.discount) : undefined,
            intake: item.intake || undefined,
            shortDesc: item.shortdesc || undefined,
            detailedDesc: item.detaileddesc || undefined,
            eligibility: item.eligibility || undefined,
            learningOutcomes: item.learningoutcomes || undefined,
            careerOpportunities: item.careeropportunities || undefined,
            displayOrder: item.displayorder ? Number(item.displayorder) : undefined
          };
        });

        if (newCourses.length > 0) {
          const updated = [...courses, ...newCourses];
          setCourses(updated);
          alert(`Successfully imported ${newCourses.length} courses!`);
        } else {
          alert("No valid courses found in file.");
        }
      } catch (err) {
        console.error(err);
        alert("Failed to parse file. Please check if the format is correct CSV or JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedDept("All");
    setSelectedLevel("All");
    setSelectedStatus("All");
    setSelectedCategory("All");
    setCurrentPage(1);
  };

  // Filter Logic
  const filteredCourses = courses.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDept = selectedDept === "All" || c.department === selectedDept;
    const matchesLevel = selectedLevel === "All" || c.level === selectedLevel;
    const matchesStatus = selectedStatus === "All" || c.status === selectedStatus;
    const matchesCategory = selectedCategory === "All" || c.category === selectedCategory;

    return matchesSearch && matchesDept && matchesLevel && matchesStatus && matchesCategory;
  });

  // Pagination Logic
  const pageSize = 10;
  const totalItems = filteredCourses.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedCourses = filteredCourses.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Dynamic calculations
  const totalCount = courses.length;
  const activeCount = courses.filter((c) => c.status === "Active").length;
  const activePercent = totalCount ? Math.round((activeCount / totalCount) * 100) : 0;
  const totalEnrollments = courses.reduce((sum, c) => sum + c.enrollments, 0);
  const totalRevenue = courses.reduce((sum, c) => sum + c.fee * c.enrollments, 0);
  const avgFee = totalCount ? Math.round(courses.reduce((sum, c) => sum + c.fee, 0) / totalCount) : 0;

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

  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, course: CourseItem) => {
    e.stopPropagation();
    if (activeDropdownId === course.id) {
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
      setActiveDropdownId(course.id);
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
              <span className="text-[10px] font-bold text-[#64748B]">Courses</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Courses
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage all courses offered across your institute.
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
          {/* Card 1: Total Courses */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
              <BookOpen className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Courses</span>
            </div>
          </div>

          {/* Card 2: Active Courses */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <GraduationCap className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{activeCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">
                Active Courses <span className="text-emerald-600 font-bold ml-1">▲ {activePercent}%</span>
              </span>
            </div>
          </div>

          {/* Card 3: Total Enrollments */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalEnrollments.toLocaleString()}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Enrollments</span>
            </div>
          </div>

          {/* Card 4: Total Revenue */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100/60 flex-shrink-0">
              <DollarSign className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">₹{(totalRevenue / 10000000).toFixed(2)}Cr</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Revenue</span>
            </div>
          </div>

          {/* Card 5: Avg. Course Fee */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-orange-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center border border-orange-100/60 flex-shrink-0">
              <DollarSign className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">₹{avgFee.toLocaleString()}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Avg. Course Fee</span>
            </div>
          </div>
        </div>

        {/* Search Toolbar */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors text-left"
            />
          </div>

          <button
            onClick={() => handleDownload(courses, "courses")}
            className="h-9 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-[#613AF5] rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#613AF5]" /> Export Courses
          </button>

          <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
            {filteredCourses.length} Courses
          </div>
        </div>

        {/* Table Container Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                  <th className="py-2.5 px-4 w-12 text-center rounded-tl-2xl">#</th>
                  <th className="py-2.5 px-3 min-w-[200px]">Course Name</th>
                  <th className="py-2.5 px-3 w-[120px]">Course Code</th>
                  <th className="py-2.5 px-3 min-w-[140px]">Department</th>
                  <th className="py-2.5 px-3 w-[120px]">Level</th>
                  <th className="py-2.5 px-3 w-[100px]">Duration</th>
                  <th className="py-2.5 px-3 w-[100px] text-right">Fee (₹)</th>
                  <th className="py-2.5 px-3 w-[110px] text-right">Enrollments</th>
                  <th className="py-2.5 px-3 w-[90px] text-center">Status</th>
                  <th className="py-2.5 px-3 w-[80px] text-center rounded-tr-2xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedCourses.length > 0 ? (
                  paginatedCourses.map((course, index) => {
                    const absoluteIndex = (currentPage - 1) * pageSize + index + 1;
                    return (
                      <tr key={course.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px] h-[47px] align-middle">
                        <td className="py-3 px-4 text-center text-slate-400 font-semibold">{absoluteIndex}</td>
                        <td className="py-3 px-3 font-semibold text-slate-800">
                          <div className="flex items-center gap-2">
                            <div className="w-6.5 h-6.5 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 overflow-hidden shadow-3xs">
                              {course.image ? (
                                <img src={course.image} alt={course.name} className="w-full h-full object-cover" />
                              ) : (
                                <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                              )}
                            </div>
                            <span className="truncate max-w-[240px] inline-block" title={course.name}>{course.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-500 font-mono truncate max-w-[110px]" title={course.code}>
                          {course.code}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-655 truncate max-w-[130px]" title={course.department}>
                          {course.department}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-500">{course.level}</td>
                        <td className="py-3 px-3 font-semibold text-slate-500">{course.duration}</td>
                        <td className="py-3 px-3 font-extrabold text-slate-700 text-right font-mono pr-2">
                          ₹{course.fee.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-600 text-right pr-2">
                          {course.enrollments.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className={cn(
                            "inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border",
                            course.status === "Active"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          )}>
                            {course.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => handleToggleActions(e, course)}
                            className={cn(
                              "p-1 border rounded-lg cursor-pointer bg-white transition-all",
                              activeDropdownId === course.id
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
                      No courses found matching current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0">
            <span className="text-[12px] font-semibold text-slate-500">
              Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, totalItems)} of {totalItems} courses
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

      {/* ================= VIEW COURSE DETAILS MODAL ================= */}
      {isViewModalOpen && selectedCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                  <BookOpen className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
                  <h3 className="text-[15px] font-bold text-slate-800">{selectedCourse.name}</h3>
                  <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Course Code: <span className="font-mono">{selectedCourse.code}</span></p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setSelectedCourse(null);
                }}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-grow overflow-y-auto p-5 space-y-4 text-left">
              {/* Top Details Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-100">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Category</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{selectedCourse.category}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Department</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{selectedCourse.department}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Level</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{selectedCourse.level}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Duration</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{selectedCourse.duration}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-100">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Fee (₹)</span>
                  <span className="text-[12.5px] font-extrabold text-slate-700 mt-1 font-mono">₹{selectedCourse.fee.toLocaleString()}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Discount (%)</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{selectedCourse.discount ? `${selectedCourse.discount}%` : "0%"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Enrollments</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{selectedCourse.enrollments.toLocaleString()}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Status</span>
                  <div className="mt-1">
                    <span className={cn(
                      "inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold",
                      selectedCourse.status === "Active"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                        : "bg-rose-50 text-rose-700 border border-rose-100"
                    )}>
                      {selectedCourse.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-100">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Course Type</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{selectedCourse.courseType || "Full Time"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Learning Mode</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{selectedCourse.learningMode || "Classroom"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Credits</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{selectedCourse.credits || "N/A"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Intake</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{selectedCourse.intake || "N/A"}</span>
                </div>
              </div>

              {/* Description & Outcomes */}
              <div className="space-y-3">
                {selectedCourse.shortDesc && (
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Short Description</span>
                    <p className="text-[12px] text-slate-600 font-semibold mt-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed">{selectedCourse.shortDesc}</p>
                  </div>
                )}
                {selectedCourse.detailedDesc && (
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Detailed Description</span>
                    <p className="text-[12px] text-slate-600 font-semibold mt-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed whitespace-pre-wrap">{selectedCourse.detailedDesc}</p>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4.5 pt-1">
                  {selectedCourse.eligibility && (
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Eligibility</span>
                      <p className="text-[11.5px] text-slate-600 font-semibold mt-1 leading-relaxed bg-slate-50/50 p-2 rounded-lg border border-slate-100/50">{selectedCourse.eligibility}</p>
                    </div>
                  )}
                  {selectedCourse.learningOutcomes && (
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">What You Will Learn</span>
                      <p className="text-[11.5px] text-slate-600 font-semibold mt-1 leading-relaxed bg-slate-50/50 p-2 rounded-lg border border-slate-100/50">{selectedCourse.learningOutcomes}</p>
                    </div>
                  )}
                  {selectedCourse.careerOpportunities && (
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Career Opportunities</span>
                      <p className="text-[11.5px] text-slate-600 font-semibold mt-1 leading-relaxed bg-slate-50/50 p-2 rounded-lg border border-slate-100/50">{selectedCourse.careerOpportunities}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setIsViewModalOpen(false);
                  setSelectedCourse(null);
                }}
                className="px-4 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-semibold text-slate-600 rounded-xl transition-colors cursor-pointer"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= EDIT COURSE MODAL ================= */}
      {isEditModalOpen && selectedCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                  <Edit2 className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
                  <h3 className="text-[15px] font-bold text-slate-800">Edit Course: {selectedCourse.name}</h3>
                  <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Modify course details and settings</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setSelectedCourse(null);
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
                const updatedList = courses.map((c) => {
                  if (c.id === selectedCourse.id) {
                    return {
                      ...c,
                      name: editFormData.name || "",
                      code: (editFormData.code || "").toUpperCase(),
                      category: editFormData.category || "",
                      department: editFormData.department || "",
                      level: editFormData.level || "",
                      duration: editFormData.duration || "",
                      fee: Number(editFormData.fee || 0),
                      status: editFormData.status as "Active" | "Inactive",
                      courseType: editFormData.courseType,
                      learningMode: editFormData.learningMode,
                      credits: editFormData.credits,
                      discount: editFormData.discount ? Number(editFormData.discount) : undefined,
                      intake: editFormData.intake,
                      shortDesc: editFormData.shortDesc,
                      detailedDesc: editFormData.detailedDesc,
                      eligibility: editFormData.eligibility,
                      learningOutcomes: editFormData.learningOutcomes,
                      careerOpportunities: editFormData.careerOpportunities,
                      displayOrder: editFormData.displayOrder ? Number(editFormData.displayOrder) : undefined,
                      image: editFormData.image || undefined
                    };
                  }
                  return c;
                });
                setCourses(updatedList);
                setIsEditModalOpen(false);
                setSelectedCourse(null);
              }}
              className="flex-grow overflow-y-auto p-4 space-y-3.5 text-left"
            >
              {/* Course Info Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Course Name *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.name || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Course Code *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.code || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, code: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 uppercase font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Category *</label>
                  <div className="relative">
                    <select
                      required
                      value={editFormData.category || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="">Select category</option>
                      <option value="Engineering">Engineering</option>
                      <option value="Management">Management</option>
                      <option value="Commerce">Commerce</option>
                      <option value="Design">Design</option>
                      <option value="Science">Science</option>
                      <option value="Law">Law</option>
                      <option value="Arts">Arts</option>
                    </select>
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">▼</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Department *</label>
                  <div className="relative">
                    <select
                      required
                      value={editFormData.department || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, department: e.target.value })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="">Select department</option>
                      <option value="Computer Science">Computer Science</option>
                      <option value="Management">Management</option>
                      <option value="Commerce">Commerce</option>
                      <option value="Design">Design</option>
                      <option value="Engineering">Engineering</option>
                      <option value="Law">Law</option>
                      <option value="Arts">Arts</option>
                      <option value="Applied Sciences">Applied Sciences</option>
                      <option value="Humanities">Humanities</option>
                    </select>
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">▼</span>
                  </div>
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Level *</label>
                  <div className="relative">
                    <select
                      required
                      value={editFormData.level || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, level: e.target.value })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="">Select level</option>
                      <option value="Undergraduate">Undergraduate</option>
                      <option value="Postgraduate">Postgraduate</option>
                      <option value="Diploma">Diploma</option>
                      <option value="Certification">Certification</option>
                    </select>
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">▼</span>
                  </div>
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Duration *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 4 Years"
                    value={editFormData.duration || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, duration: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Fee (₹) *</label>
                  <input
                    type="number"
                    required
                    value={editFormData.fee || 0}
                    onChange={(e) => setEditFormData({ ...editFormData, fee: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Discount (%)</label>
                  <input
                    type="number"
                    value={editFormData.discount || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, discount: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Status *</label>
                  <div className="relative">
                    <select
                      required
                      value={editFormData.status || "Active"}
                      onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value as "Active" | "Inactive" })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">▼</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Course Type</label>
                  <div className="relative">
                    <select
                      value={editFormData.courseType || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, courseType: e.target.value })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="">Select course type</option>
                      <option value="Full Time">Full Time</option>
                      <option value="Part Time">Part Time</option>
                      <option value="Distance Learning">Distance Learning</option>
                    </select>
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">▼</span>
                  </div>
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Mode</label>
                  <div className="relative">
                    <select
                      value={editFormData.learningMode || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, learningMode: e.target.value })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="">Select mode</option>
                      <option value="Classroom">Classroom</option>
                      <option value="Online">Online</option>
                      <option value="Hybrid">Hybrid</option>
                    </select>
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">▼</span>
                  </div>
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Credits</label>
                  <input
                    type="text"
                    value={editFormData.credits || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, credits: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Intake</label>
                  <input
                    type="text"
                    value={editFormData.intake || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, intake: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Short Description *</label>
                <textarea
                  rows={1}
                  required
                  value={editFormData.shortDesc || ""}
                  onChange={(e) => setEditFormData({ ...editFormData, shortDesc: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 resize-none"
                />
              </div>

              <div>
                <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Detailed Description</label>
                <textarea
                  rows={2}
                  value={editFormData.detailedDesc || ""}
                  onChange={(e) => setEditFormData({ ...editFormData, detailedDesc: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Eligibility</label>
                  <textarea
                    rows={2}
                    value={editFormData.eligibility || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, eligibility: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Learning Outcomes</label>
                  <textarea
                    rows={2}
                    value={editFormData.learningOutcomes || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, learningOutcomes: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Career Opportunities</label>
                  <textarea
                    rows={2}
                    value={editFormData.careerOpportunities || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, careerOpportunities: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 resize-none"
                  />
                </div>
              </div>

              {/* Actions Row */}
              <div className="border-t border-slate-100 pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setSelectedCourse(null);
                  }}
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
              const course = courses.find((c) => c.id === activeDropdownId);
              if (!course) return null;
              return (
                <>
                  <button
                    onClick={() => {
                      setSelectedCourse(course);
                      setIsViewModalOpen(true);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Eye className="w-4 h-4 text-slate-400" /><span>View</span>
                  </button>
                  <button
                    onClick={() => {
                      setSelectedCourse(course);
                      setEditFormData({ ...course });
                      setIsEditModalOpen(true);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Edit2 className="w-4 h-4 text-slate-400" /><span>Edit</span>
                  </button>
                  <button
                    onClick={() => {
                      handleDownload(course, `course_${course.code}`);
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
                      if (confirm(`Are you sure you want to delete course ${course.name}?`)) {
                        const updated = courses.filter((c) => c.id !== course.id);
                        setCourses(updated);
                      }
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

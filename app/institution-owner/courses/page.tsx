"use client";

import { useState, useEffect, useRef } from "react";


import {
  BookOpen,
  GraduationCap,
  TrendingUp,
  DollarSign,
  Building,
  Upload,
  Download,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Eye,
  Edit2,
  Trash2,
  FileSpreadsheet,
  BarChart3,
  UserCheck,
  Users,
  Layers,
  ChevronDown,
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

const initialCourses: CourseItem[] = [
  { id: 1, name: "B.Tech CSE - Sem 2", code: "BTECH-CSE-S2", department: "Computer Science", level: "Undergraduate", duration: "4 Years", fee: 120000, enrollments: 2145, status: "Active", category: "Engineering" },
  { id: 2, name: "B.Tech CSE - Sem 4", code: "BTECH-CSE-S4", department: "Computer Science", level: "Undergraduate", duration: "4 Years", fee: 120000, enrollments: 1256, status: "Active", category: "Engineering" },
  { id: 3, name: "B.Tech CSE - Sem 6", code: "BTECH-CSE-S6", department: "Computer Science", level: "Undergraduate", duration: "4 Years", fee: 120000, enrollments: 1876, status: "Active", category: "Engineering" },
  { id: 4, name: "B.Des Graphic Design", code: "B.DES-GD", department: "Design", level: "Undergraduate", duration: "4 Years", fee: 110000, enrollments: 890, status: "Active", category: "Design" },
  { id: 5, name: "B.Sc Data Science", code: "BSC-DS", department: "Computer Science", level: "Undergraduate", duration: "3 Years", fee: 90000, enrollments: 1780, status: "Active", category: "Science" },
  { id: 6, name: "B.Tech Mechanical Engineering", code: "BTECH-ME", department: "Engineering", level: "Undergraduate", duration: "4 Years", fee: 120000, enrollments: 987, status: "Active", category: "Engineering" },
  { id: 7, name: "Bachelor of Law (LL.B)", code: "LLB", department: "Law", level: "Undergraduate", duration: "3 Years", fee: 75000, enrollments: 654, status: "Inactive", category: "Law" },
  { id: 8, name: "B.A. Psychology", code: "BA-PSY", department: "Arts", level: "Undergraduate", duration: "3 Years", fee: 50000, enrollments: 1098, status: "Active", category: "Arts" },
  { id: 9, name: "B.Sc Information Technology", code: "BSC-IT", department: "Computer Science", level: "Undergraduate", duration: "3 Years", fee: 85000, enrollments: 412, status: "Active", category: "Science" },
  { id: 10, name: "M.Tech Software Engineering", code: "MTECH-SE", department: "Computer Science", level: "Postgraduate", duration: "2 Years", fee: 140000, enrollments: 156, status: "Active", category: "Engineering" },
];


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
  const uniqueDepts = Array.from(new Set(courses.map((c) => c.department))).length;

  // Sidebar dynamic category calculations
  const categoryCounts: Record<string, number> = {};
  courses.forEach((c) => {
    categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
  });

  // Top Enrolled
  const topEnrolledCourses = [...courses]
    .sort((a, b) => b.enrollments - a.enrollments)
    .slice(0, 5);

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

  if (!mounted) return null;

  return (
    <div className="flex-grow flex flex-col gap-3 min-h-0 w-full font-sans select-none bg-[#FAFBFF]">

      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0 bg-white p-3 rounded-2xl border border-slate-100 shadow-2xs">
        <div className="text-left">
          <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight">Courses</h2>
          <p className="text-[12px] text-slate-500 mt-0.5 font-medium">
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

      {/* Metrics Row (6 compact cards) */}
      <div className="grid grid-cols-6 gap-2.5 shrink-0 w-full">
        {/* Card 1 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px] text-left">
          <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center text-violet-600 shrink-0 shadow-3xs">
            <BookOpen className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Total Courses">Total Courses</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">{totalCount}</span>
            <span className="text-[9.5px] text-slate-400 font-semibold truncate">All branches</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px] text-left">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 shadow-3xs">
            <GraduationCap className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Active Courses">Active Courses</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">{activeCount}</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ {activePercent}%</span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px] text-left">
          <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 shadow-3xs">
            <Users className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Total Enrollments">Total Enrollments</span>
            <span className="text-[15px] font-black text-slate-850 leading-tight">{totalEnrollments.toLocaleString()}</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 12.4%</span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px] text-left">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0 shadow-3xs">
            <DollarSign className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Total Revenue">Total Revenue</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">₹{(totalRevenue / 10000000).toFixed(2)}Cr</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 18.6%</span>
          </div>
        </div>

        {/* Card 5 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px] text-left">
          <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 shrink-0 shadow-3xs">
            <DollarSign className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Avg. Course Fee">Avg. Course Fee</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">₹{avgFee.toLocaleString()}</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 6.3%</span>
          </div>
        </div>

        {/* Card 6 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px] text-left">
          <div className="w-9 h-9 rounded-xl bg-pink-50 flex items-center justify-center text-pink-600 shrink-0 shadow-3xs">
            <Building className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Departments">Departments</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">{uniqueDepts}</span>
            <span className="text-[9.5px] text-slate-400 font-semibold truncate">All depts</span>
          </div>
        </div>
      </div>

      {/* Main Workspace (Left Column: Table, Right Column: Sidebars) */}
      <div className="flex-1 flex flex-col lg:flex-row gap-3 min-h-0 w-full overflow-hidden">

        {/* Left Column: Table and local filter */}
        <div className="h-[695px] flex flex-col gap-3 bg-white border border-slate-100 rounded-2xl p-3 shadow-3xs overflow-hidden">

          {/* Sub header query filter row - REPLACED with Add/Import buttons */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 shrink-0 pb-1.5 border-b border-slate-100 bg-white">
            <div className="flex items-center gap-3">
              <span className="text-[14px] font-bold text-slate-800">Course List</span>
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
                  placeholder="Search courses..."
                  className="w-full h-full text-[13px] font-semibold text-slate-700 focus:outline-none placeholder:text-slate-400 bg-transparent text-left font-sans"
                />
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleDownload(courses, "courses")}
                className="flex items-center justify-center gap-1.5 px-3 h-8.5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer select-none"
              >
                <Download className="w-4 h-4 text-slate-400" />
                <span>Export Courses</span>
              </button>

            </div>
          </div>

          {/* Table Container (Scrollable) */}
          <div className="flex-grow min-h-0 border border-slate-100 rounded-xl overflow-y-auto bg-slate-50/10 relative">
            <table className="w-full text-left border-collapse table-fixed">
              <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-100 select-none">
                <tr className="h-9 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="w-[200px] pl-3 py-2">Course Name</th>
                  <th className="w-[100px] py-2">Course Code</th>
                  <th className="w-[125px] py-2">Department</th>
                  <th className="w-[105px] py-2">Level</th>
                  <th className="w-[95px] py-2">Duration</th>
                  <th className="w-[95px] py-2 text-right">Fee (₹)</th>
                  <th className="w-[105px] py-2 text-right">Enrollments</th>
                  <th className="w-[90px] text-center">Status</th>
                  <th className="w-[85px] text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedCourses.length > 0 ? (
                  paginatedCourses.map((course) => (
                    <tr key={course.id} className="h-[47px] hover:bg-slate-50/40 transition-colors align-middle text-[12px]">
                      <td className="pl-3 py-1 font-bold text-slate-800">
                        <div className="flex items-center gap-2">
                          <div className="w-6.5 h-6.5 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 overflow-hidden shadow-3xs">
                            {course.image ? (
                              <img src={course.image} alt={course.name} className="w-full h-full object-cover" />
                            ) : (
                              <BookOpen className="w-3.5 h-3.5" />
                            )}
                          </div>
                          <span className="truncate leading-tight">{course.name}</span>
                        </div>
                      </td>
                      <td className="font-semibold text-slate-500 font-mono truncate">{course.code}</td>
                      <td className="font-semibold text-slate-600 truncate">{course.department}</td>
                      <td className="font-semibold text-slate-500">{course.level}</td>
                      <td className="font-semibold text-slate-500">{course.duration}</td>
                      <td className="font-bold text-slate-700 text-right font-mono pr-2">{course.fee.toLocaleString()}</td>
                      <td className="font-semibold text-slate-600 text-right pr-2">{course.enrollments.toLocaleString()}</td>
                      <td className="text-center">
                        <span
                          className={cn(
                            "inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10.5px] font-extrabold leading-none",
                            course.status === "Active"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                              : "bg-rose-50 text-rose-700 border border-rose-100"
                          )}
                        >
                          {course.status}
                        </span>
                      </td>
                      <td className="text-center relative">
                        <button
                          type="button"
                          onClick={() => setActiveDropdownId(activeDropdownId === course.id ? null : course.id)}
                          className="w-7 h-7 rounded-lg border border-slate-100 bg-white flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all cursor-pointer mx-auto shadow-3xs"
                        >
                          <MoreHorizontal className="w-3.5 h-3.5" />
                        </button>
                        {activeDropdownId === course.id && (
                          <>
                            <div className="fixed inset-0 z-20" onClick={() => setActiveDropdownId(null)} />
                            <div className="absolute right-3.5 mt-1 w-24 bg-white border border-slate-100 rounded-xl shadow-lg z-30 py-1 text-left font-sans">
                              <button
                                onClick={() => {
                                  setSelectedCourse(course);
                                  setIsViewModalOpen(true);
                                  setActiveDropdownId(null);
                                }}
                                className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-600 flex items-center gap-1.5 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-slate-400" />
                                <span>View</span>
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedCourse(course);
                                  setEditFormData({ ...course });
                                  setIsEditModalOpen(true);
                                  setActiveDropdownId(null);
                                }}
                                className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-600 flex items-center gap-1.5 cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                                <span>Edit</span>
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`Are you sure you want to delete course ${course.name}?`)) {
                                    const updated = courses.filter((c) => c.id !== course.id);
                                    setCourses(updated);
                                  }
                                  setActiveDropdownId(null);
                                }}
                                className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-rose-600 flex items-center gap-1.5 cursor-pointer border-t border-slate-50"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                                <span>Delete</span>
                              </button>
                              <button
                                onClick={() => {
                                  handleDownload(course, `course_${course.code}`);
                                  setActiveDropdownId(null);
                                }}
                                className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-600 flex items-center gap-1.5 cursor-pointer border-t border-slate-50"
                              >
                                <Download className="w-3.5 h-3.5 text-slate-400" />
                                <span>Download</span>
                              </button>
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={9} className="text-center py-12 text-[12.5px] font-bold text-slate-400 bg-slate-50/20">
                      No courses found matching current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table pagination footer */}
          <div className="h-[36px] flex items-center justify-between shrink-0 px-1 mt-1 font-sans">
            <div className="text-left">
              <span className="text-[12px] text-slate-400 font-bold">
                Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, totalItems)} of {totalItems} courses
              </span>
            </div>

            {/* Pagination Controls Right-aligned */}
            <div className="flex items-center gap-1 justify-end">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                className="w-7.5 h-7.5 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={cn(
                    "w-7.5 h-7.5 rounded-lg text-[12.5px] font-bold border transition-colors cursor-pointer",
                    currentPage === i + 1
                      ? "bg-[#5B21FF] border-[#5B21FF] text-white"
                      : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                  )}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                className="w-7.5 h-7.5 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Widgets */}
        <div className="w-full lg:w-[320px] lg:shrink-0 flex flex-col gap-3 overflow-hidden font-sans">

          {/* Widget 1: Course Categories */}
          <div className="bg-white rounded-2xl border border-slate-100 p-3 flex flex-col gap-2 shadow-3xs text-left shrink-0 h-[230px]">
            <div className="flex justify-between items-center border-b border-slate-50 pb-1.5">
              <h3 className="text-[13.5px] font-bold text-slate-800">Course Categories</h3>
              <button
                type="button"
                onClick={() => setSelectedCategory("All")}
                className={cn(
                  "text-[10px] font-bold cursor-pointer hover:underline",
                  selectedCategory === "All" ? "text-[#5B21FF]" : "text-indigo-600"
                )}
              >
                View All
              </button>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pt-0.5">
              {Object.keys(categoryCounts).map((cat, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setSelectedCategory(selectedCategory === cat ? "All" : cat)}
                  className={cn(
                    "flex justify-between items-center text-[12px] font-semibold py-1 px-1.5 rounded-lg transition-colors text-left w-full cursor-pointer hover:bg-slate-50",
                    selectedCategory === cat ? "bg-indigo-50/50 text-[#5B21FF]" : "text-slate-600"
                  )}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={cn(
                      "w-2 h-2 rounded-full shrink-0",
                      cat === "Engineering" && "bg-blue-500",
                      cat === "Management" && "bg-emerald-500",
                      cat === "Commerce" && "bg-orange-500",
                      cat === "Design" && "bg-pink-500",
                      cat === "Science" && "bg-violet-500",
                      cat === "Law" && "bg-amber-500",
                      cat === "Arts" && "bg-sky-500"
                    )} />
                    <span className="truncate">{cat}</span>
                  </div>
                  <span className={cn("font-bold ml-1 shrink-0", selectedCategory === cat ? "text-[#5B21FF]" : "text-slate-400")}>
                    {categoryCounts[cat]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Widget 2: Top Enrolled Courses */}
          <div className="bg-white rounded-2xl border border-slate-100 p-3 flex flex-col gap-2 shadow-3xs text-left shrink-0">
            <div className="flex justify-between items-center border-b border-slate-50 pb-1.5">
              <h3 className="text-[13.5px] font-bold text-slate-800">Top Enrolled Courses</h3>
              <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-bold uppercase leading-none">This Month</span>
            </div>
            <div className="flex flex-col gap-2 pt-0.5">
              {topEnrolledCourses.map((c, index) => (
                <div key={c.id} className="flex items-center justify-between gap-1.5 py-1 border-b border-slate-50 last:border-b-0 last:pb-0">
                  <div className="flex items-center gap-2.5 truncate">
                    <div className="flex flex-col truncate">
                      <span className="text-[12px] font-bold text-slate-700 truncate leading-tight">{c.name}</span>
                      <span className="text-[9.5px] text-slate-400 font-mono mt-0.5 leading-none">{c.code}</span>
                    </div>
                  </div>
                  <span className="text-[12px] font-extrabold text-slate-500 shrink-0">{c.enrollments}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Footer Copy */}
      <div className="text-center py-1 text-[11px] text-slate-400 font-semibold border-t border-slate-100/60 shrink-0">
        © 2025 EduCRM AI. All rights reserved. Version 2.5.1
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
                className="px-4 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-[12.5px] font-bold text-slate-600 rounded-xl transition-colors cursor-pointer"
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
                  className="px-4 h-9.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[13px] font-bold text-slate-500 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 px-5 h-9.5 rounded-xl bg-[#5B21FF] hover:bg-[#4d17db] text-[13px] font-bold text-white shadow-sm transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4 text-white" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

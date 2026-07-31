"use client";

import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils/cn";

import Sidebar from "@/components/layout/Sidebar";
import TopNav from "@/components/navigation/TopNav";

import {
  GraduationCap,
  LayoutDashboard,
  GitBranch,
  BookOpen,
  Layers,
  UserCheck,
  Building,
  UserPlus,
  FileText,
  ClipboardCheck,
  PhoneCall,
  Megaphone,
  DollarSign,
  Wallet,
  TrendingDown,
  BarChart2,
  PieChart as PieIcon,
  TrendingUp,
  Shield,
  Settings,
  Menu,
  Search,
  Bell,
  MessageSquare,
  Calendar,
  ChevronDown,
  Upload,
  SlidersHorizontal,
  Filter,
  Eye,
  Edit2,
  MoreHorizontal,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Download,
  Send,
  Mail
} from "lucide-react";

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { supabase } from "@/lib/supabase";

// Mock student rows matching the mockup text and layout exactly
const initialStudents = [
  {
    id: 1,
    name: "Aarav Sharma",
    roll: "CS25A001",
    email: "aarav@gmail.com",
    course: "B.Tech Computer Science",
    batch: "BTC25A",
    branch: "Head Office - Delhi",
    contact: "98765 43210",
    date: "01 Jun, 2025",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=256&h=256&fit=crop"
  },
  {
    id: 2,
    name: "Priya Singh",
    roll: "MBA25B01",
    email: "priya.singh@gmail.com",
    course: "MBA",
    batch: "MBA25B1",
    branch: "Noida Branch",
    contact: "91234 56789",
    date: "15 May, 2025",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=256&h=256&fit=crop"
  },
  {
    id: 3,
    name: "Rohan Mehta",
    roll: "BCOM25A02",
    email: "rohanmehta@gmail.com",
    course: "B.Com",
    batch: "BCOM25A",
    branch: "Jaipur Branch",
    contact: "99887 76655",
    date: "10 Jun, 2025",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=256&h=256&fit=crop"
  },
  {
    id: 4,
    name: "Ananya Gupta",
    roll: "BTME25A03",
    email: "ananya.gupta@gmail.com",
    course: "B.Tech Mechanical Engg.",
    batch: "BTME25A",
    branch: "Lucknow Branch",
    contact: "87654 32109",
    date: "01 Jun, 2025",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=256&h=256&fit=crop"
  },
  {
    id: 5,
    name: "Karan Verma",
    roll: "BBA25A04",
    email: "karan.verma@gmail.com",
    course: "BBA",
    batch: "BBA25A",
    branch: "Bhopal Branch",
    contact: "93456 78901",
    date: "20 May, 2025",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=256&h=256&fit=crop"
  },
  {
    id: 6,
    name: "Sneha Iyer",
    roll: "BCA25A05",
    email: "sneha.iyer@gmail.com",
    course: "BCA",
    batch: "BCA25A",
    branch: "Patna Branch",
    contact: "90123 45678",
    date: "05 Jun, 2025",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=256&h=256&fit=crop"
  },
  {
    id: 7,
    name: "Dev Patel",
    roll: "BSDS25A01",
    email: "dev.patel@gmail.com",
    course: "B.Sc Data Science",
    batch: "BSDS25A",
    branch: "Mumbai Branch",
    contact: "98980 12345",
    date: "12 Jun, 2025",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=256&h=256&fit=crop"
  },
  {
    id: 8,
    name: "Neha Kumari",
    roll: "BPSY25A01",
    email: "neha.kumari@gmail.com",
    course: "B.A. Psychology",
    batch: "BPSY25A",
    branch: "Head Office - Delhi",
    contact: "81234 56780",
    date: "18 May, 2025",
    status: "Inactive",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&h=256&fit=crop"
  },
  {
    id: 9,
    name: "Aditya Nair",
    roll: "BTCS24B02",
    email: "aditya.nair@gmail.com",
    course: "B.Tech Computer Science",
    batch: "BTCS24B",
    branch: "Bangalore Branch",
    contact: "90987 65432",
    date: "01 Dec, 2024",
    status: "Completed",
    avatar: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?q=80&w=256&h=256&fit=crop"
  },
  {
    id: 10,
    name: "Meera Joshi",
    roll: "MBA24B01",
    email: "meera.joshi@gmail.com",
    course: "MBA",
    batch: "MBA24B",
    branch: "Noida Branch",
    contact: "92345 67890",
    date: "01 Aug, 2024",
    status: "Completed",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=256&h=256&fit=crop"
  }
];

// Recharts data format matching mockup exactly
const donutChartData = [
  { name: "Active", value: 1067, color: "#10B981" },
  { name: "Inactive", value: 76, color: "#EF4444" },
  { name: "Completed", value: 86, color: "#3B82F6" },
  { name: "Cancelled", value: 14, color: "#F97316" }
];

export default function StudentsDashboard() {
  const [students, setStudents] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");
  const [batchFilter, setBatchFilter] = useState("All");
  const [branchFilter, setBranchFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [mounted, setMounted] = useState(false);
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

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

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("students").select("*").order("id", { ascending: false });
      if (data && data.length > 0) {
        const mapped = data.map((item: any) => ({
          id: item.id,
          name: item.name || item.student_name || "Student",
          roll: item.roll || item.roll_no || item.roll_number || `STU-${item.id}`,
          email: item.email || "N/A",
          course: item.course || item.course_name || "General",
          batch: item.batch || item.batch_name || "2025",
          branch: item.branch || item.branch_name || "Main",
          contact: item.contact || item.phone || "N/A",
          date: item.created_at ? new Date(item.created_at).toLocaleDateString() : "Today",
          status: item.status || "Active",
          avatar: item.avatar || item.profile_image || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=256&h=256&fit=crop"
        }));
        setStudents(mapped);
      } else {
        setStudents([]);
      }
    } catch (err) {
      console.error("Error fetching students:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchStudents();

    const channel = supabase
      .channel("realtime-students-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "students" }, () => fetchStudents())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Keyboard shortcut Ctrl + K to focus top search bar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Filter students based on selection state
  const filteredStudents = students.filter(student => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      student.name.toLowerCase().includes(query) ||
      student.roll.toLowerCase().includes(query) ||
      student.email.toLowerCase().includes(query) ||
      student.contact.includes(query) ||
      student.course.toLowerCase().includes(query) ||
      student.batch.toLowerCase().includes(query) ||
      student.branch.toLowerCase().includes(query);

    const matchesCourse = courseFilter === "All" || student.course === courseFilter;
    const matchesBatch = batchFilter === "All" || student.batch === batchFilter;
    const matchesBranch = branchFilter === "All" || student.branch === branchFilter;
    const matchesStatus = statusFilter === "All" || student.status === statusFilter;

    return matchesSearch && matchesCourse && matchesBatch && matchesBranch && matchesStatus;
  });

  // Pagination Logic
  const pageSize = 10;
  const totalPages = Math.ceil(filteredStudents.length / pageSize) || 1;
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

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
          // Determine headers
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

        // Format imported items to match Student interface
        const currentMaxId = students.length > 0 ? Math.max(...students.map(s => s.id)) : 0;
        const newStudents = importedList.map((item, idx) => {
          return {
            id: currentMaxId + idx + 1,
            name: item.name || item.studentname || "Imported Student",
            roll: item.roll || item.rollno || `CS25A${String(currentMaxId + idx + 1).padStart(3, "0")}`,
            email: item.email || "imported@educrm.com",
            course: item.course || "B.Tech Computer Science",
            batch: item.batch || "BTC25A",
            branch: item.branch || "Head Office - Delhi",
            contact: item.contact || item.phone || "99999 99999",
            date: item.date || item.admissiondate || "19 Jun, 2026",
            status: item.status || "Active",
            avatar: item.avatar || item.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=256&h=256&fit=crop"
          };
        });

        if (newStudents.length > 0) {
          const updatedStudents = [...students, ...newStudents];
          setStudents(updatedStudents);
          alert(`Successfully imported ${newStudents.length} students!`);
        } else {
          alert("No valid students found in file.");
        }
      } catch (err) {
        console.error(err);
        alert("Failed to parse file. Please check if the format is correct CSV or JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredStudents.map(s => s.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(item => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setCourseFilter("All");
    setBatchFilter("All");
    setBranchFilter("All");
    setStatusFilter("All");
  };

  // Viewport Scaling Logic
  const [scale, setScale] = useState(1);
  const [containerWidth, setContainerWidth] = useState(1536);
  const [mountedScale, setMountedScale] = useState(false);

  useEffect(() => {
    setMountedScale(true);
    const handleResize = () => {
      const targetHeight = 1024;
      const newScale = window.innerHeight > 0 ? window.innerHeight / targetHeight : 1;
      setScale(newScale);
      setContainerWidth(newScale > 0 ? window.innerWidth / newScale : 1536);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-100 flex items-center justify-center">
      <div
        style={
          mountedScale
            ? {
              width: `${containerWidth}px`,
              height: "1024px",
              transform: `scale(${scale})`,
              transformOrigin: "center center",
              flexShrink: 0,
            }
            : {
              width: "100%",
              height: "100%",
            }
        }
        className="flex bg-[#FAFBFF] font-sans antialiased text-slate-800 select-none box-border overflow-hidden"
      >
        {/* 1. LEFT SIDEBAR */}
        <Sidebar />

        {/* 2. MAIN CONTENT AREA */}
        <main className="flex-grow h-full flex flex-col p-4 box-border overflow-hidden bg-[#FAFBFF]">
          {/* Header Panel */}
          <TopNav />

          {/* Page Action Header Row */}
          <section className="h-[52px] flex justify-between items-center shrink-0 mb-4 px-1">
            <div className="text-left">
              <h1 className="text-[34px] font-extrabold text-slate-900 leading-none tracking-tight">Students</h1>
              <p className="text-[14px] font-semibold text-slate-400 mt-1.5 leading-none">
                Manage all students across your institute.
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
          </section>

          {/* Top Metric Cards and Filters */}
          <section className="h-[74px] grid grid-cols-[1fr_320px] gap-5 shrink-0 mb-4 px-1 select-none font-sans">
            {/* Metric Row */}
            <div className="grid grid-cols-5 gap-2.5">
              {/* Metric Card 1 */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px] text-left">
                <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center text-[#5B21FF] shrink-0 shadow-3xs">
                  <GraduationCap className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
                  <span className="text-[11px] font-bold text-slate-400 truncate" title="Total Students">Total Students</span>
                  <span className="text-[15px] font-black text-slate-800 leading-tight">1,243</span>
                  <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 12.5% <span className="text-slate-400 font-semibold">vs last month</span></span>
                </div>
              </div>

              {/* Metric Card 2 */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px] text-left">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 shadow-3xs">
                  <UserCheck className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
                  <span className="text-[11px] font-bold text-slate-400 truncate" title="Active Students">Active Students</span>
                  <span className="text-[15px] font-black text-slate-800 leading-tight">1,067</span>
                  <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 10.2% <span className="text-slate-400 font-semibold">vs last month</span></span>
                </div>
              </div>

              {/* Metric Card 3 */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px] text-left">
                <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 shadow-3xs">
                  <UserPlus className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
                  <span className="text-[11px] font-bold text-slate-400 truncate" title="New This Month">New This Month</span>
                  <span className="text-[15px] font-black text-slate-800 leading-tight">98</span>
                  <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 8.4% <span className="text-slate-400 font-semibold">vs last month</span></span>
                </div>
              </div>

              {/* Metric Card 4 */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px] text-left">
                <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0 shadow-3xs">
                  <Layers className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
                  <span className="text-[11px] font-bold text-slate-400 truncate" title="Total Enrolled">Total Enrolled</span>
                  <span className="text-[15px] font-black text-slate-800 leading-tight">1,326</span>
                  <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 11.3% <span className="text-slate-400 font-semibold">vs last month</span></span>
                </div>
              </div>

              {/* Metric Card 5 */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px] text-left">
                <div className="w-9 h-9 rounded-xl bg-pink-50 flex items-center justify-center text-pink-600 shrink-0 shadow-3xs">
                  <ClipboardCheck className="w-4.5 h-4.5" />
                </div>
                <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
                  <span className="text-[11px] font-bold text-slate-400 truncate" title="Placed / Completed">Placed / Completed</span>
                  <span className="text-[15px] font-black text-slate-800 leading-tight">256</span>
                  <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 6.7% <span className="text-slate-400 font-semibold">vs last month</span></span>
                </div>
              </div>
            </div>

            {/* Quick Filters funnel box - REPLACED WITH EMPTY SPACER FOR ALIGNMENT */}
            <div className="flex items-center justify-end" />
          </section>

          {/* Main Dashboard Layout Area (Left Table Grid, Right sidebars) */}
          <section className="flex-grow min-h-0 grid grid-cols-[1fr_320px] gap-5 mb-4 select-text">

            {/* Table Container Card */}
            <div className="h-[695px] bg-white border border-[#EAEAF4] rounded-2xl flex flex-col pt-4 pb-4 px-4 box-border justify-between overflow-hidden shadow-3xs">

              {/* Sub header query filter row - with Add/Import buttons and inline search */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 shrink-0 pb-1.5 border-b border-[#EAEAF4] bg-white mb-3.5">
                <div className="flex items-center gap-3">
                  <span className="text-[14px] font-bold text-slate-800">Student List</span>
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
                      placeholder="Search students..."
                      className="w-full h-full text-[13px] font-semibold text-slate-700 focus:outline-none placeholder:text-slate-400 bg-transparent text-left font-sans"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleDownload(students, "students")}
                    className="h-10 px-4 border border-slate-200 bg-white rounded-xl flex items-center justify-center gap-2 text-[13px] font-bold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-slate-500" />
                    <span>Export Students</span>
                  </button>

                </div>
              </div>

              {/* Table wrapper - Marked scrollable vertically to resolve cut-off issues */}
              <div className="flex-grow min-h-0 border border-[#EAEAF4] rounded-xl overflow-y-auto bg-slate-50/20 relative">
                <table className="w-full text-left border-collapse table-fixed">
                  <thead className="bg-slate-50/90 backdrop-blur-xs sticky top-0 z-10 border-b border-[#EAEAF4]">
                    <tr className="h-[42px] text-[11px] font-bold text-slate-400 uppercase tracking-wider select-none">
                      <th className="w-[48px] text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.length === filteredStudents.length && filteredStudents.length > 0}
                          onChange={handleSelectAll}
                          className="w-4 h-4 rounded border-slate-300 text-[#5B21FF] focus:ring-[#5B21FF] cursor-pointer"
                        />
                      </th>
                      <th className="w-[230px] pl-3.5 text-left font-bold py-2">
                        <div className="flex items-center gap-1 cursor-pointer hover:text-slate-600">
                          <span>Student Details</span>
                          <ChevronDown className="w-3 h-3" />
                        </div>
                      </th>
                      <th className="w-[180px] text-left font-bold">
                        <div className="flex items-center gap-1 cursor-pointer hover:text-slate-600">
                          <span>Course & Batch</span>
                          <ChevronDown className="w-3 h-3" />
                        </div>
                      </th>
                      <th className="w-[140px] text-left font-bold">
                        <div className="flex items-center gap-1 cursor-pointer hover:text-slate-600">
                          <span>Branch</span>
                          <ChevronDown className="w-3 h-3" />
                        </div>
                      </th>
                      <th className="w-[160px] text-left font-bold">Contact</th>
                      <th className="w-[125px] text-left font-bold">
                        <div className="flex items-center gap-1 cursor-pointer hover:text-slate-600">
                          <span>Enrollment</span>
                          <ChevronDown className="w-3 h-3" />
                        </div>
                      </th>
                      <th className="w-[100px] text-center font-bold">
                        <div className="flex items-center gap-1 justify-center cursor-pointer hover:text-slate-600">
                          <span>Status</span>
                          <ChevronDown className="w-3 h-3" />
                        </div>
                      </th>
                      <th className="w-[110px] text-center font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEAF4] bg-white">
                    {paginatedStudents.length > 0 ? (
                      paginatedStudents.map((student) => {
                        const isChecked = selectedIds.includes(student.id);

                        return (
                          <tr
                            key={student.id}
                            className={cn(
                              "h-[47px] hover:bg-slate-50/40 transition-colors align-middle",
                              isChecked && "bg-indigo-50/10"
                            )}
                          >
                            <td className="text-center">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleSelectRow(student.id)}
                                className="w-4 h-4 rounded border-slate-300 text-[#5B21FF] focus:ring-[#5B21FF] cursor-pointer"
                              />
                            </td>
                            <td className="pl-3.5">
                              <div className="flex items-center gap-3">
                                <img
                                  src={student.avatar}
                                  alt={student.name}
                                  className="w-8 h-8 rounded-full object-cover ring-2 ring-slate-100 shrink-0"
                                />
                                <div className="flex flex-col text-left truncate">
                                  <span className="text-[13px] font-extrabold text-slate-800 leading-none truncate">
                                    {student.name}
                                  </span>
                                  <span className="text-[10.5px] font-semibold text-slate-400 mt-1 leading-none truncate">
                                    Roll No: {student.roll}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="text-[12.5px] font-semibold text-slate-700 text-left">
                              <div className="flex flex-col truncate">
                                <span className="truncate leading-tight text-slate-700">{student.course}</span>
                                <span className="text-[10.5px] text-slate-400 font-semibold leading-none mt-1">
                                  {student.batch}
                                </span>
                              </div>
                            </td>
                            <td className="text-[12.5px] font-semibold text-slate-600 text-left truncate">
                              {student.branch}
                            </td>
                            <td className="text-[12.5px] font-semibold text-slate-600 text-left truncate">
                              <div className="flex flex-col truncate">
                                <span className="truncate text-slate-700">{student.contact}</span>
                                <span className="text-[10.5px] text-slate-400 font-semibold leading-none mt-1 truncate">
                                  {student.email}
                                </span>
                              </div>
                            </td>
                            <td className="text-[12.5px] font-semibold text-slate-500 text-left">
                              {student.date}
                            </td>
                            <td className="text-center">
                              <span
                                className={cn(
                                  "inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10.5px] font-extrabold leading-none",
                                  student.status === "Active" && "bg-emerald-50 text-emerald-700 border border-emerald-100",
                                  student.status === "Inactive" && "bg-rose-50 text-rose-700 border border-rose-100",
                                  student.status === "Completed" && "bg-blue-50 text-blue-700 border border-blue-100"
                                )}
                              >
                                {student.status}
                              </span>
                            </td>
                            <td className="text-center relative">
                              <div className="flex items-center justify-center">
                                <button
                                  type="button"
                                  onClick={() => setActiveDropdownId(activeDropdownId === student.id ? null : student.id)}
                                  className="w-7 h-7 rounded-lg border border-slate-100 bg-white flex items-center justify-center text-slate-400 hover:text-slate-650 transition-all cursor-pointer mx-auto shadow-3xs"
                                >
                                  <MoreHorizontal className="w-3.5 h-3.5" />
                                </button>

                                {activeDropdownId === student.id && (
                                  <>
                                    <div
                                      className="fixed inset-0 z-20"
                                      onClick={() => setActiveDropdownId(null)}
                                    />
                                    <div className="absolute right-4 top-full mt-1 w-32 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-30 text-left animate-in fade-in slide-in-from-top-1 duration-100 font-sans">
                                      <button
                                        onClick={() => {
                                          alert(`View student details: ${student.name}`);
                                          setActiveDropdownId(null);
                                        }}
                                        className="w-full flex items-center gap-2 px-3 py-1.5 text-[12px] font-semibold text-slate-600 hover:text-indigo-600 hover:bg-slate-50 transition-colors text-left"
                                      >
                                        <Eye className="w-3.5 h-3.5 text-slate-400" />
                                        <span>View</span>
                                      </button>
                                      <button
                                        onClick={() => {
                                          alert(`Edit student: ${student.name}`);
                                          setActiveDropdownId(null);
                                        }}
                                        className="w-full flex items-center gap-2 px-3 py-1.5 text-[12px] font-semibold text-slate-600 hover:text-amber-600 hover:bg-slate-50 transition-colors text-left"
                                      >
                                        <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                                        <span>Edit</span>
                                      </button>
                                      <button
                                        onClick={() => {
                                          if (confirm(`Are you sure you want to delete student ${student.name}?`)) {
                                            setStudents(students.filter((s) => s.id !== student.id));
                                          }
                                          setActiveDropdownId(null);
                                        }}
                                        className="w-full flex items-center gap-2 px-3 py-1.5 text-[12px] font-semibold text-rose-600 hover:bg-rose-50 transition-colors text-left border-t border-slate-100 mt-1 pt-1.5"
                                      >
                                        <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                                        <span>Delete</span>
                                      </button>
                                      <button
                                        onClick={() => {
                                          handleDownload(student, `student_${student.roll}`);
                                          setActiveDropdownId(null);
                                        }}
                                        className="w-full flex items-center gap-2 px-3 py-1.5 text-[12px] font-semibold text-slate-600 hover:text-indigo-600 hover:bg-slate-50 transition-colors text-left border-t border-slate-100 mt-1 pt-1.5"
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
                        <td colSpan={8} className="text-center py-10 text-[13px] font-bold text-slate-400 bg-slate-50/20">
                          No students found matching current filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              {/* Table pagination footer */}
              <div className="h-[40px] flex items-center justify-between shrink-0 px-1 select-none mt-3.5 font-sans">
                <span className="text-[12px] text-slate-400 font-bold">
                  Showing {filteredStudents.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to{" "}
                  {Math.min(currentPage * pageSize, filteredStudents.length)} of {filteredStudents.length} students
                </span>

                {/* Page Navigation Selectors */}
                <div className="flex items-center gap-1.5 justify-end">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    className="w-8 h-8 rounded-lg border border-[#EAEAF4] flex items-center justify-center text-slate-400 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPage(i + 1)}
                      className={cn(
                        "w-8 h-8 rounded-lg text-[13px] font-bold border transition-colors cursor-pointer",
                        currentPage === i + 1
                          ? "bg-[#5B21FF] border-[#5B21FF] text-white"
                          : "bg-white border-[#EAEAF4] text-slate-500 hover:bg-slate-50"
                      )}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    className="w-8 h-8 rounded-lg border border-[#EAEAF4] flex items-center justify-center text-slate-400 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Panel Widgets Grid (Total width 320px) */}
            <div className="w-[320px] h-full flex flex-col gap-3 shrink-0 box-border font-sans">

              {/* Widget 1: Students Overview (Donut chart representation) */}
              <div className="h-[240px] bg-white border border-[#EAEAF4] rounded-2xl p-3.5 flex flex-col shrink-0 box-border text-left justify-between shadow-3xs">
                <h3 className="text-[14px] font-extrabold text-slate-800 leading-none shrink-0">
                  Students Overview
                </h3>

                <div className="flex items-center justify-between flex-grow mt-1.5">
                  {/* Recharts Donut */}
                  <div className="w-[110px] h-[110px] relative shrink-0">
                    {mounted && (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={donutChartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={40}
                            outerRadius={48}
                            paddingAngle={0}
                            dataKey="value"
                            startAngle={90}
                            endAngle={-270}
                          >
                            {donutChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                    {/* Inner Label values */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <GraduationCap className="w-3.5 h-3.5 text-[#10B981] mb-0.5 shrink-0" />
                      <span className="text-[12px] font-extrabold text-slate-800 leading-none">1,243</span>
                      <span className="text-[8px] font-bold text-slate-400 mt-0.5 leading-none">Total</span>
                    </div>
                  </div>

                  {/* Legend Grid */}
                  <div className="flex flex-col gap-1.5 text-[11px] font-bold text-slate-400 shrink-0 pl-1 w-[155px]">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" />
                        <span className="text-slate-700">Active</span>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500">1,067 (85.9%)</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#EF4444] shrink-0" />
                        <span className="text-slate-700">Inactive</span>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500">76 (6.1%)</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#3B82F6] shrink-0" />
                        <span className="text-slate-700">Completed</span>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500">86 (6.9%)</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#F97316] shrink-0" />
                        <span className="text-slate-700">Cancelled</span>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500">14 (1.1%)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Widget 2: Students by Course */}
              <div className="h-[240px] bg-white border border-[#EAEAF4] rounded-2xl pt-4 pb-3.5 px-4 flex flex-col shrink-0 box-border text-left justify-between shadow-3xs">
                <div className="flex justify-between items-center mb-2 shrink-0">
                  <h3 className="text-[15px] font-extrabold text-slate-800 leading-none">Students by Course</h3>
                  <a
                    href="/institution-owner/courses"
                    className="text-[11.5px] font-bold text-[#5B21FF] hover:underline leading-none cursor-pointer"
                  >
                    View All
                  </a>
                </div>

                {/* Custom rows lists */}
                <div className="flex-grow flex flex-col justify-between mt-1.5">
                  {[
                    { name: "B.Tech Computer Science", count: 412 },
                    { name: "MBA", count: 298 },
                    { name: "B.Com", count: 179 },
                    { name: "BCA", count: 156 },
                    { name: "B.Tech Mechanical Engg.", count: 124 }
                  ].map((course, idx) => (
                    <div
                      key={idx}
                      className="h-[34px] flex items-center justify-between text-[12px] font-bold border-b border-slate-100/60 last:border-0 select-none"
                    >
                      <span className="text-slate-700 truncate pr-2">{course.name}</span>
                      <span className="text-slate-400 font-extrabold shrink-0">{course.count}</span>
                    </div>
                  ))}
                </div>
              </div>


            </div>
          </section>

          {/* Copyright Footer */}
          <footer className="h-[14px] flex justify-between items-center text-[11px] text-slate-400 font-bold shrink-0 px-1 select-none font-sans mt-0.5">
            <span>© 2025 EduCRM AI. All rights reserved.</span>
            <span>Version 2.5.1</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

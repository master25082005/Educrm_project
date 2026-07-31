"use client";

import { useState, useEffect, useRef } from "react";


import {
  Layers,
  Search,
  SlidersHorizontal,
  ChevronDown,
  Upload,
  Download,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Eye,
  Edit2,
  Trash2,
  Calendar,
  FileSpreadsheet,
  BarChart3,
  Clock,
  X,
  Save,
  Users,
  TrendingUp,
  MonitorPlay,
  Terminal,
  Code,
  Globe,
  Brain,
  Database,
  HelpCircle
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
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
  // new visual fields matching screenshot
  attendanceAvg?: number;
  attendanceGrowth?: string;
  progress?: number;
  locationRoom?: string;
  isPrimary?: boolean;
}

const initialBatches: BatchItem[] = [
  {
    id: 1,
    name: "Python Programming",
    code: "PY-2025-01",
    course: "B.Tech CSE - Sem 2",
    branch: "Head Office - Delhi",
    department: "Computer Science",
    academicYear: "2025 - 2026",
    startDate: "May 7 - Jun 28, 2025",
    endDate: "28 Jun, 2025",
    students: 28,
    capacity: 30,
    status: "Active",
    batchType: "Regular",
    modeOfLearning: "Classroom",
    color: "#6366F1",
    startTime: "09:00 AM",
    endTime: "10:30 AM",
    days: ["Mon", "Wed", "Fri"],
    faculty: "Dr. Amit Verma",
    attendanceAvg: 92.1,
    attendanceGrowth: "+4.2%",
    progress: 66,
    locationRoom: "Lab 1",
    isPrimary: true
  },
  {
    id: 2,
    name: "Data Structures",
    code: "DS-2025-02",
    course: "B.Tech CSE - Sem 2",
    branch: "Noida Branch",
    department: "Computer Science",
    academicYear: "2025 - 2026",
    startDate: "May 7 - Jun 28, 2025",
    endDate: "28 Jun, 2025",
    students: 25,
    capacity: 30,
    status: "Upcoming",
    batchType: "Regular",
    modeOfLearning: "Classroom",
    color: "#10B981",
    startTime: "11:00 AM",
    endTime: "12:30 PM",
    days: ["Tue", "Thu", "Sat"],
    faculty: "Ms. Priya Singh",
    attendanceAvg: 88.7,
    attendanceGrowth: "+3.1%",
    progress: 58,
    locationRoom: "Lab 2"
  },
  {
    id: 3,
    name: "Web Development",
    code: "WD-2025-03",
    course: "B.Tech CSE - Sem 4",
    branch: "Jaipur Branch",
    department: "Computer Science",
    academicYear: "2025 - 2026",
    startDate: "May 5 - Jun 26, 2025",
    endDate: "26 Jun, 2025",
    students: 26,
    capacity: 30,
    status: "Active",
    batchType: "Regular",
    modeOfLearning: "Classroom",
    color: "#3B82F6",
    startTime: "02:00 PM",
    endTime: "03:30 PM",
    days: ["Mon", "Wed", "Fri"],
    faculty: "Mr. Sanjay Kothari",
    attendanceAvg: 84.6,
    attendanceGrowth: "-1.4%",
    progress: 70,
    locationRoom: "Lab 3"
  },
  {
    id: 4,
    name: "Machine Learning",
    code: "ML-2025-04",
    course: "B.Tech CSE - Sem 6",
    branch: "Lucknow Branch",
    department: "Computer Science",
    academicYear: "2025 - 2026",
    startDate: "May 6 - Jun 27, 2025",
    endDate: "27 Jun, 2025",
    students: 18,
    capacity: 25,
    status: "Upcoming",
    batchType: "Regular",
    modeOfLearning: "Classroom",
    color: "#F59E0B",
    startTime: "04:00 PM",
    endTime: "05:30 PM",
    days: ["Tue", "Thu", "Sat"],
    faculty: "Dr. Ritu Sharma",
    attendanceAvg: 82.0,
    attendanceGrowth: "+2.0%",
    progress: 40,
    locationRoom: "Lab 4"
  },
  {
    id: 5,
    name: "Data Science",
    code: "DS-2025-05",
    course: "B.Tech CSE - Sem 6",
    branch: "Bhopal Branch",
    department: "Computer Science",
    academicYear: "2025 - 2026",
    startDate: "Apr 15 - May 10, 2025",
    endDate: "10 May, 2025",
    students: 20,
    capacity: 25,
    status: "Completed",
    batchType: "Regular",
    modeOfLearning: "Online",
    color: "#EC4899",
    startTime: "10:00 AM",
    endTime: "11:30 AM",
    days: ["Mon", "Wed", "Fri"],
    faculty: "Mr. Alok Mishra",
    attendanceAvg: 90.5,
    attendanceGrowth: "+5.6%",
    progress: 100,
    locationRoom: "Online"
  },
  {
    id: 6,
    name: "Database Management Systems",
    code: "DBMS-2025-06",
    course: "B.Tech CSE - Sem 4",
    branch: "Patna Branch",
    department: "Computer Science",
    academicYear: "2025 - 2026",
    startDate: "Apr 20 - Apr 30, 2025",
    endDate: "30 Apr, 2025",
    students: 22,
    capacity: 30,
    status: "Cancelled",
    batchType: "Regular",
    modeOfLearning: "Classroom",
    color: "#6B7280",
    startTime: "01:00 PM",
    endTime: "02:30 PM",
    days: ["Tue", "Thu"],
    faculty: "Mrs. Shweta Patil",
    attendanceAvg: 0,
    attendanceGrowth: "0%",
    progress: 0,
    locationRoom: "Lab 2"
  },
  {
    id: 7,
    name: "Digital Marketing",
    code: "DM-2025-07",
    course: "BBA Marketing",
    branch: "Mumbai Branch",
    department: "Management",
    academicYear: "2025 - 2026",
    startDate: "Jun 1 - Jul 30, 2025",
    endDate: "30 Jul, 2025",
    students: 24,
    capacity: 30,
    status: "Active",
    batchType: "Regular",
    modeOfLearning: "Classroom",
    color: "#8B5CF6",
    startTime: "10:00 AM",
    endTime: "11:30 AM",
    days: ["Mon", "Wed", "Fri"],
    faculty: "Ms. Kavita Devi",
    attendanceAvg: 87.3,
    attendanceGrowth: "+2.8%",
    progress: 45,
    locationRoom: "Room A1"
  },
  {
    id: 8,
    name: "Financial Accounting",
    code: "FA-2025-08",
    course: "BBA Finance",
    branch: "Bangalore Branch",
    department: "Management",
    academicYear: "2025 - 2026",
    startDate: "May 15 - Jul 15, 2025",
    endDate: "15 Jul, 2025",
    students: 22,
    capacity: 25,
    status: "Active",
    batchType: "Regular",
    modeOfLearning: "Classroom",
    color: "#10B981",
    startTime: "01:00 PM",
    endTime: "02:30 PM",
    days: ["Tue", "Thu", "Sat"],
    faculty: "Dr. Sandeep Hedge",
    attendanceAvg: 91.2,
    attendanceGrowth: "+3.5%",
    progress: 60,
    locationRoom: "Room B2"
  },
  {
    id: 9,
    name: "Networking Fundamentals",
    code: "NF-2025-09",
    course: "B.Sc Information Technology",
    branch: "Hyderabad Branch",
    department: "Computer Science",
    academicYear: "2025 - 2026",
    startDate: "Jun 10 - Aug 10, 2025",
    endDate: "10 Aug, 2025",
    students: 20,
    capacity: 25,
    status: "Upcoming",
    batchType: "Regular",
    modeOfLearning: "Online",
    color: "#F97316",
    startTime: "03:00 PM",
    endTime: "04:30 PM",
    days: ["Mon", "Wed", "Fri"],
    faculty: "Mr. K. S. Rao",
    attendanceAvg: 0,
    attendanceGrowth: "0%",
    progress: 0,
    locationRoom: "Online"
  },
  {
    id: 10,
    name: "Legal Research & Writing",
    code: "LRW-2025-10",
    course: "Bachelor of Law (LL.B)",
    branch: "Chennai Branch",
    department: "Law",
    academicYear: "2025 - 2026",
    startDate: "Mar 1 - Apr 30, 2025",
    endDate: "30 Apr, 2025",
    students: 18,
    capacity: 20,
    status: "Completed",
    batchType: "Regular",
    modeOfLearning: "Classroom",
    color: "#EF4444",
    startTime: "11:00 AM",
    endTime: "12:30 PM",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    faculty: "Ms. Meera Krishnan",
    attendanceAvg: 95.0,
    attendanceGrowth: "+6.2%",
    progress: 100,
    locationRoom: "Room C3"
  }
];


export default function BatchesPage() {
  const [mounted, setMounted] = useState(false);
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedYear, setSelectedYear] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);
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

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCourse("All");
    setSelectedBranch("All");
    setSelectedStatus("All");
    setSelectedYear("All");
    setCurrentPage(1);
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
  const cancelledCount = batches.filter((b) => b.status === "Cancelled").length;

  const totalStudents = batches.reduce((sum, b) => sum + b.students, 0);
  const totalRevenue = batches.filter(b => b.status === "Active").reduce((sum, b) => sum + (b.students * 50000), 0); // Mock fee calculation

  // Chart data
  const donutData = [
    { name: "Active", value: activeCount, color: "#10B981" },
    { name: "Completed", value: completedCount, color: "#3B82F6" },
    { name: "Upcoming", value: upcomingCount, color: "#F59E0B" },
    { name: "Cancelled", value: cancelledCount, color: "#EF4444" }
  ].filter(d => d.value > 0);

  const upcomingBatchesList = batches.filter(b => b.status === "Upcoming").slice(0, 3);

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
          <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight">Batches</h2>
          <p className="text-[12px] text-slate-500 mt-0.5 font-medium">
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

      {/* Metrics Row (5 compact cards) */}
      <div className="grid grid-cols-5 gap-2.5 shrink-0 w-full">
        {/* Card 1 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px] text-left">
          <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center text-violet-600 shrink-0 shadow-3xs">
            <Layers className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Total Batches">Total Batches</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">{totalCount}</span>
            <span className="text-[9.5px] text-slate-400 font-semibold truncate">Across courses</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px] text-left">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 shadow-3xs">
            <Layers className="w-4.5 h-4.5" style={{ color: "#10B981" }} />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Active Batches">Active Batches</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">{activeCount}</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">{(totalCount ? (activeCount / totalCount) * 100 : 0).toFixed(0)}% of total</span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px] text-left">
          <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 shadow-3xs">
            <Users className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Total Students">Total Students</span>
            <span className="text-[15px] font-black text-slate-850 leading-tight">{totalStudents.toLocaleString()}</span>
            <span className="text-[9.5px] text-slate-400 font-semibold truncate">All batches</span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px] text-left">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0 shadow-3xs">
            <TrendingUp className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Total Revenue">Total Revenue</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">₹{(totalRevenue / 10000000).toFixed(2)}Cr</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">Active batches</span>
          </div>
        </div>

        {/* Card 5 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px] text-left">
          <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 shrink-0 shadow-3xs">
            <Calendar className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Upcoming Batches">Upcoming Batches</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">{upcomingCount}</span>
            <span className="text-[9.5px] text-orange-500 font-bold truncate">Next 30 days</span>
          </div>
        </div>
      </div>

      {/* Main Workspace (Left Column: Table, Right Column: Sidebars) */}
      <div className="flex-grow flex flex-col lg:flex-row gap-4 min-h-0 w-full overflow-hidden">

        {/* Left Column: Cards List & Filter Controls */}
        <div className="flex-1 flex flex-col gap-3 min-h-0 overflow-hidden bg-transparent">

          {/* Tabs Row */}
          <div className="flex items-center justify-between border-b border-slate-200/60 pb-2 mb-3 shrink-0">
            <div className="flex items-center gap-6">
              {["All", "Active", "Upcoming", "Completed", "Cancelled"].map((tab) => {
                const statusVal = tab === "All" ? "All" : tab;
                const count = tab === "All"
                  ? batches.length
                  : batches.filter(b => b.status === tab).length;
                const isActive = selectedStatus === statusVal;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setSelectedStatus(statusVal);
                      setCurrentPage(1);
                    }}
                    className={cn(
                      "pb-2 text-[13.5px] font-bold transition-all relative cursor-pointer select-none",
                      isActive ? "text-[#4F46E5] font-extrabold" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    <span>{tab === "All" ? "All Batches" : tab} ({count})</span>
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#4F46E5] rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2">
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
                  placeholder="Search batches..."
                  className="w-full h-full text-[13px] font-semibold text-slate-700 focus:outline-none placeholder:text-slate-400 bg-transparent text-left font-sans"
                />
              </div>
              <button
                type="button"
                onClick={() => handleDownload(batches, "batches")}
                className="flex items-center justify-center gap-1.5 px-3 h-8.5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer select-none"
              >
                <Download className="w-4 h-4 text-slate-400" />
                <span>Export Batches</span>
              </button>
            </div>
          </div>

          {/* Cards List container */}
          <div className="flex-grow min-h-0 overflow-y-auto pr-1 flex flex-col gap-3">
            {paginatedBatches.length > 0 ? (
              paginatedBatches.map((batch) => {
                const statusColors = {
                  Active: { bg: "bg-emerald-50/60", text: "text-emerald-700", border: "border-emerald-100", accent: "bg-emerald-500", label: "Live" },
                  Upcoming: { bg: "bg-blue-50/60", text: "text-blue-700", border: "border-blue-100", accent: "bg-blue-500", label: "Upcoming" },
                  Completed: { bg: "bg-slate-50/60", text: "text-slate-700", border: "border-slate-100", accent: "bg-slate-500", label: "Completed" },
                  Cancelled: { bg: "bg-rose-50/60", text: "text-rose-700", border: "border-rose-100", accent: "bg-rose-500", label: "Cancelled" }
                };
                const currentStyle = statusColors[batch.status] || statusColors.Active;

                const getBatchIcon = (name: string) => {
                  const normalized = name.toLowerCase();
                  if (normalized.includes("python")) return <Terminal className="w-5.5 h-5.5 text-indigo-600" />;
                  if (normalized.includes("data structure")) return <Code className="w-5.5 h-5.5 text-emerald-600" />;
                  if (normalized.includes("web")) return <Globe className="w-5.5 h-5.5 text-blue-600" />;
                  if (normalized.includes("machine")) return <Brain className="w-5.5 h-5.5 text-amber-600" />;
                  if (normalized.includes("database") || normalized.includes("dbms")) return <Database className="w-5.5 h-5.5 text-slate-600" />;
                  if (normalized.includes("science")) return <TrendingUp className="w-5.5 h-5.5 text-pink-600" />;
                  return <Layers className="w-5.5 h-5.5 text-violet-600" />;
                };

                return (
                  <div
                    key={batch.id}
                    className="bg-white rounded-2xl border border-slate-150/70 p-3.5 shadow-3xs flex flex-col md:flex-row md:items-center justify-between gap-3 hover:shadow-2xs transition-all relative text-left"
                  >
                    <div className={cn("absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl", currentStyle.accent)} />

                    <div className="flex items-center gap-3.5 flex-1 min-w-0">
                      <div className="w-11 h-11 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 shadow-3xs">
                        {getBatchIcon(batch.name)}
                      </div>

                      <div className="flex-grow min-w-0 flex flex-col gap-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-[15px] font-extrabold text-slate-800 leading-snug truncate">
                            {batch.name}
                          </h4>
                          {batch.isPrimary && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-violet-50 text-violet-700 border border-violet-100">
                              Primary
                            </span>
                          )}
                        </div>

                        <div className="text-[12px] text-slate-400 font-semibold tracking-wide truncate mt-0.5">
                          Batch: <span className="text-slate-600 font-bold font-mono">{batch.code}</span> • <span className="text-slate-600">{batch.course}</span>
                        </div>

                        <div className="flex items-center gap-3 text-[11.5px] text-slate-500 font-semibold flex-wrap mt-1.5">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{batch.startDate}</span>
                            <span className="text-slate-300">•</span>
                            <span className="font-extrabold text-slate-600">{batch.days?.join(', ')}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{batch.startTime} - {batch.endTime}</span>
                            <span className="text-slate-300">•</span>
                            <span className="font-bold text-indigo-600">{batch.locationRoom || 'Lab 1'}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-4.5 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                      <div className="flex flex-col items-center text-center w-[65px] min-w-0">
                        <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Students</span>
                        <span className="text-[13px] font-extrabold text-slate-800">
                          {batch.students} <span className="text-slate-400 font-medium">/{batch.capacity || 30}</span>
                        </span>
                      </div>

                      <div className="flex flex-col items-center text-center w-[105px] min-w-0">
                        <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Attendance Avg</span>
                        <div className="flex items-center gap-1">
                          <span className="text-[13px] font-black text-slate-800">
                            {batch.attendanceAvg !== undefined ? `${batch.attendanceAvg}%` : '0%'}
                          </span>
                          {batch.attendanceGrowth && batch.attendanceGrowth !== "0%" && (
                            <span className={cn(
                              "text-[9.5px] font-extrabold",
                              batch.attendanceGrowth.startsWith("+") ? "text-emerald-600" : "text-rose-600"
                            )}>
                              {batch.attendanceGrowth}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col w-[70px] text-left">
                        <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Progress</span>
                        <div className="flex items-center gap-1.5">
                          <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-indigo-600 rounded-full"
                              style={{ width: `${batch.progress || 0}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-extrabold text-slate-600">{batch.progress || 0}%</span>
                        </div>
                      </div>

                      <div className="w-[75px] text-center flex justify-center">
                        <span className={cn(
                          "inline-flex px-2 py-0.5 rounded-md text-[9.5px] font-extrabold uppercase leading-none border",
                          currentStyle.bg,
                          currentStyle.text,
                          currentStyle.border
                        )}>
                          {currentStyle.label}
                        </span>
                      </div>

                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setActiveDropdownId(activeDropdownId === batch.id ? null : batch.id)}
                          className="w-8 h-8 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all cursor-pointer shadow-3xs"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                        {activeDropdownId === batch.id && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setActiveDropdownId(null)} />
                            <div className="absolute right-0 mt-1.5 w-28 bg-white border border-slate-150 rounded-2xl shadow-xl z-50 py-1 text-left font-sans">
                              <button
                                type="button"
                                onClick={() => {
                                  setCurrentBatch(batch);
                                  setIsViewModalOpen(true);
                                  setActiveDropdownId(null);
                                }}
                                className="w-full px-3.5 py-1.5 hover:bg-slate-50 text-[12px] font-bold text-slate-600 flex items-center gap-2 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-slate-400" />
                                <span>View</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setCurrentBatch(batch);
                                  setEditFormData({ ...batch });
                                  setIsEditModalOpen(true);
                                  setActiveDropdownId(null);
                                }}
                                className="w-full px-3.5 py-1.5 hover:bg-slate-50 text-[12px] font-bold text-slate-600 flex items-center gap-2 cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`Are you sure you want to delete batch ${batch.name}?`)) {
                                    const updated = batches.filter((b) => b.id !== batch.id);
                                    setBatches(updated);
                                  }
                                  setActiveDropdownId(null);
                                }}
                                className="w-full px-3.5 py-1.5 hover:bg-slate-50 text-[12px] font-bold text-rose-600 flex items-center gap-2 cursor-pointer border-t border-slate-50"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                                <span>Delete</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  handleDownload(batch, `batch_${batch.code}`);
                                  setActiveDropdownId(null);
                                }}
                                className="w-full px-3.5 py-1.5 hover:bg-slate-50 text-[12px] font-bold text-slate-600 flex items-center gap-2 cursor-pointer border-t border-slate-50"
                              >
                                <Download className="w-3.5 h-3.5 text-slate-400" />
                                <span>Download</span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-16 text-[13px] font-bold text-slate-400 bg-white border border-slate-100 rounded-2xl shadow-3xs">
                No batches found matching current filters.
              </div>
            )}
          </div>

          {/* Table pagination footer */}
          <div className="h-[36px] flex items-center justify-between shrink-0 px-1 mt-2 font-sans bg-transparent">
            <div className="text-left">
              <span className="text-[12px] text-slate-400 font-bold">
                Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, totalItems)} of {totalItems} batches
              </span>
            </div>

            <div className="flex items-center gap-1 justify-end">
              <button
                type="button"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                className="w-7.5 h-7.5 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-400 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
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
                type="button"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                className="w-7.5 h-7.5 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-400 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Widgets */}
        <div className="w-full lg:w-[350px] lg:shrink-0 flex flex-col gap-3.5 overflow-y-auto pr-1 font-sans lg:ml-auto">

          {/* Widget 1: Batches Overview (Donut Chart) */}
          <div className="bg-white rounded-2xl border border-slate-100 p-3.5 flex flex-col gap-2 shadow-2xs text-left shrink-0 h-[240px] justify-between">
            <div className="flex items-center gap-1.5 border-b border-slate-50 pb-1.5 shrink-0">
              <Layers className="w-4 h-4 text-[#4F46E5]" />
              <h3 className="text-[13px] font-bold text-slate-800">Batches by Status</h3>
            </div>
            <div className="flex items-center gap-3 flex-grow mt-1 select-none">
              <div className="w-[110px] h-[110px] shrink-0 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={36}
                      outerRadius={46}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {donutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute flex flex-col justify-center items-center pointer-events-none">
                  <Layers className="w-3.5 h-3.5 text-[#4F46E5] mb-0.5 shrink-0" />
                  <span className="text-[12px] font-black text-slate-800 leading-none">{totalCount}</span>
                  <span className="text-[7.5px] text-slate-400 font-bold uppercase mt-0.5 leading-none">Total</span>
                </div>
              </div>
              {/* Legend List */}
              <div className="flex-grow flex flex-col gap-1.5 min-w-0">
                {donutData.map((item) => (
                  <div key={item.name} className="flex justify-between items-center text-[10.5px] font-semibold text-slate-600 min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="truncate">{item.name}</span>
                    </div>
                    <span className="text-slate-400 font-bold ml-1 shrink-0 text-right">
                      {item.value} <span className="text-[9.5px] font-medium text-slate-400">({totalCount ? ((item.value / totalCount) * 100).toFixed(0) : 0}%)</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Widget 2: Top Performing Batches */}
          <div className="bg-white rounded-2xl border border-slate-100 p-3 py-2.5 flex flex-col gap-2 shadow-2xs text-left shrink-0 h-[240px]">
            <h3 className="text-[13px] font-bold text-slate-800 border-b border-slate-50 pb-1.5">Top Performing Batches</h3>
            <div className="flex flex-col gap-2 pt-0.5">
              {batches
                .filter(b => b.attendanceAvg !== undefined && b.attendanceAvg > 0)
                .sort((a, b) => (b.attendanceAvg || 0) - (a.attendanceAvg || 0))
                .slice(0, 3)
                .map((b, index) => {
                  const barColors = ["bg-emerald-500", "bg-blue-500", "bg-indigo-500"];
                  return (
                    <div key={b.id} className="flex items-start gap-2.5 animate-none">
                      <span className="text-[13px] font-black text-slate-300 w-4 shrink-0 text-center mt-0.5">
                        {index + 1}
                      </span>
                      <div className="flex-1 flex flex-col min-w-0 gap-0.5">
                        <div className="flex justify-between items-center text-[11.5px] font-bold text-slate-700 min-w-0">
                          <span className="truncate pr-1">{b.name}</span>
                          <span className="text-slate-400 shrink-0 font-medium text-[10px]">Progress</span>
                        </div>
                        <div className="flex justify-between items-center text-[10.5px] text-slate-400 font-semibold">
                          <span>Attendance: <strong className="text-slate-600 font-bold">{b.attendanceAvg}%</strong></span>
                        </div>
                        <div className="w-20 h-1 bg-slate-100 rounded-full overflow-hidden mt-0.5">
                          <div
                            className={cn("h-full rounded-full", barColors[index] || "bg-indigo-500")}
                            style={{ width: `${b.attendanceAvg || 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>



          {/* Widget 4: Need Help? */}
          <div className="bg-white rounded-2xl border border-slate-100 p-3 py-2.5 shadow-2xs text-left shrink-0 flex flex-col gap-2 h-[240]">
            <div className="flex items-center gap-2.5">
              <div className="w-8.5 h-8.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 shadow-3xs">
                <HelpCircle className="w-4.5 h-4.5 text-slate-600" />
              </div>
              <div className="flex flex-col leading-none text-left">
                <h4 className="text-[12.5px] font-bold text-slate-800">Need Help?</h4>
                <span className="text-[9.5px] text-slate-400 mt-0.5 font-semibold">Contact Support</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 leading-normal font-semibold mt-0.5">
              Have questions about managing batches, schedules or assigning student capacities?
            </p>

            <button
              type="button"
              onClick={() => alert("Opening Support ticket system...")}
              className="w-full py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-[11.5px] font-bold text-center shadow-3xs transition-all cursor-pointer"
            >
              Contact Support
            </button>
          </div>



        </div>
      </div>

      {/* Footer Copy */}
      <div className="text-center py-1 text-[11px] text-slate-400 font-semibold border-t border-slate-100/60 shrink-0">
        © 2025 EduCRM AI. All rights reserved. Version 2.5.1
      </div>

      {/* ================= VIEW BATCH DETAILS MODAL ================= */}
      {isViewModalOpen && currentBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                  <Layers className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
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
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-3xs shrink-0" style={{ backgroundColor: `${currentBatch.color}10`, color: currentBatch.color }}>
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
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentBatch.course}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Branch</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentBatch.branch}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Department</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentBatch.department}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Academic Year</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentBatch.academicYear}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-100">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Start Date</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentBatch.startDate}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">End Date</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentBatch.endDate}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Students</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentBatch.students} Students</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Status</span>
                  <div className="mt-1">
                    <span className={cn(
                      "inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold",
                      currentBatch.status === "Active" && "bg-emerald-50 text-emerald-700 border border-emerald-100",
                      currentBatch.status === "Completed" && "bg-blue-50 text-blue-700 border border-blue-100",
                      currentBatch.status === "Upcoming" && "bg-amber-50 text-amber-700 border border-amber-100",
                      currentBatch.status === "Cancelled" && "bg-rose-50 text-rose-700 border border-rose-100"
                    )}>
                      {currentBatch.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-100">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Batch Type</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentBatch.batchType || "Regular"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Learning Mode</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentBatch.modeOfLearning || "Classroom"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Timing</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">
                    {currentBatch.startTime && currentBatch.endTime ? `${currentBatch.startTime} - ${currentBatch.endTime}` : "N/A"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Faculty / Trainer</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentBatch.faculty || "N/A"}</span>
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
                        <span key={day} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[11px] font-bold rounded-lg border border-slate-200">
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
                className="px-4 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-[12.5px] font-bold text-slate-600 rounded-xl transition-colors cursor-pointer"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= EDIT BATCH MODAL ================= */}
      {isEditModalOpen && currentBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                  <Edit2 className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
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
              className="flex-grow overflow-y-auto p-4 space-y-3.5 text-left"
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
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Batch Code *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.code || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, code: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 uppercase font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Course *</label>
                  <div className="relative">
                    <select
                      required
                      value={editFormData.course || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, course: e.target.value })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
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
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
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
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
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
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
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
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">End Date *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.endDate || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, endDate: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Status *</label>
                  <div className="relative">
                    <select
                      required
                      value={editFormData.status || "Active"}
                      onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value as BatchItem["status"] })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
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
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Mode</label>
                  <input
                    type="text"
                    value={editFormData.modeOfLearning || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, modeOfLearning: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Faculty</label>
                  <input
                    type="text"
                    value={editFormData.faculty || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, faculty: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Students</label>
                  <input
                    type="number"
                    value={editFormData.students || 0}
                    onChange={(e) => setEditFormData({ ...editFormData, students: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Batch Description</label>
                <textarea
                  rows={2}
                  value={editFormData.description || ""}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 resize-none"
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

"use client";

import { useState, useEffect, useRef } from "react";
import {
  Briefcase,
  Search,
  SlidersHorizontal,
  ChevronDown,
  Download,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Eye,
  Edit2,
  Trash2,
  Calendar,
  Clock,
  X,
  Save,
  Users,
  TrendingUp,
  Building,
  ClipboardCheck,
  UserCheck,
  Percent,
  Plus,
  HelpCircle,
  FileSpreadsheet
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import Sidebar from "@/components/layout/Sidebar";
import TopNav from "@/components/navigation/TopNav";
import { supabase } from "@/lib/supabase";

export interface PlacementDriveItem {
  id: number;
  company: string;
  role: string;
  location: string;
  packageRange: string; // LPA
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

const initialDrives: PlacementDriveItem[] = [
  {
    id: 1,
    company: "TCS",
    role: "Software Developer",
    location: "Remote / Hyderabad",
    packageRange: "3.5 - 7.0",
    eligibleStudents: 120,
    lastDateToApply: "25 May 2025",
    driveDate: "30 May 2025",
    status: "Active",
    daysLeft: 5,
    applicationsCount: 88,
    placedCount: 0,
    contactPerson: "Rajiv Nambiar",
    contactEmail: "rajiv.nambiar@tcs.com",
    description: "Recruitment for Tata Consultancy Services' core engineering group. Focus on DSA, System Design, and basic system scripting."
  },
  {
    id: 2,
    company: "Infosys",
    role: "System Engineer",
    location: "Bangalore",
    packageRange: "4.0 - 6.0",
    eligibleStudents: 95,
    lastDateToApply: "30 May 2025",
    driveDate: "05 Jun 2025",
    status: "Active",
    daysLeft: 10,
    applicationsCount: 65,
    placedCount: 0,
    contactPerson: "Sunita Deshmukh",
    contactEmail: "sunita.d@infosys.com",
    description: "Infosys system development role. Requires strong programming fundamentals in Java, C++ or Python."
  },
  {
    id: 3,
    company: "Wipro",
    role: "Project Engineer",
    location: "Pune",
    packageRange: "3.0 - 5.0",
    eligibleStudents: 80,
    lastDateToApply: "05 Jun 2025",
    driveDate: "12 Jun 2025",
    status: "Active",
    daysLeft: 16,
    applicationsCount: 45,
    placedCount: 0,
    contactPerson: "Ankit Saxena",
    contactEmail: "ankit.saxena@wipro.com",
    description: "Wipro Elite National Talent Hunt hiring role. Involves client project onboarding, testing, and deployment cycles."
  },
  {
    id: 4,
    company: "Accenture",
    role: "Associate Software Engineer",
    location: "Bangalore",
    packageRange: "4.5 - 6.5",
    eligibleStudents: 110,
    lastDateToApply: "10 Jun 2025",
    driveDate: "18 Jun 2025",
    status: "Upcoming",
    daysLeft: 21,
    applicationsCount: 92,
    placedCount: 0,
    contactPerson: "Meera Krishnaswamy",
    contactEmail: "meera.k@accenture.com",
    description: "Accenture Advanced Technology Centers in India (ATCI) hiring. Focus on full-stack web architectures and cloud deployments."
  },
  {
    id: 5,
    company: "Cognizant",
    role: "Programmer Analyst",
    location: "Chennai",
    packageRange: "3.8 - 6.0",
    eligibleStudents: 100,
    lastDateToApply: "15 Jun 2025",
    driveDate: "25 Jun 2025",
    status: "Upcoming",
    daysLeft: 26,
    applicationsCount: 74,
    placedCount: 0,
    contactPerson: "Rohan Advani",
    contactEmail: "rohan.advani@cognizant.com",
    description: "Hiring for Cognizant GenC Developer track. Requires knowledge of DB management systems, SQL, and agile methods."
  },
  {
    id: 6,
    company: "Tech Mahindra",
    role: "Software Engineer",
    location: "Hyderabad",
    packageRange: "3.2 - 5.5",
    eligibleStudents: 70,
    lastDateToApply: "20 Jun 2025",
    driveDate: "30 Jun 2025",
    status: "Upcoming",
    daysLeft: 31,
    applicationsCount: 38,
    placedCount: 0,
    contactPerson: "Vikram Sethi",
    contactEmail: "vikram.sethi@techmahindra.com",
    description: "Tech Mahindra digital technologies division recruitment. Key focus on cloud computing and telecom architectures."
  },
  {
    id: 7,
    company: "HCL Technologies",
    role: "Graduate Engineer Trainee",
    location: "Noida",
    packageRange: "3.0 - 5.0",
    eligibleStudents: 90,
    lastDateToApply: "22 Jun 2025",
    driveDate: "02 Jul 2025",
    status: "Closed",
    daysLeft: 33,
    applicationsCount: 80,
    placedCount: 18,
    contactPerson: "Divya Sharma",
    contactEmail: "divya.s@hcl.com",
    description: "HCL engineering recruitment. Fully completed hiring process. Placed students will join Noida/NCR centers."
  },
  {
    id: 8,
    company: "Capgemini",
    role: "Analyst",
    location: "Chennai",
    packageRange: "3.5 - 5.5",
    eligibleStudents: 85,
    lastDateToApply: "25 Jun 2025",
    driveDate: "04 Jul 2025",
    status: "Closed",
    daysLeft: 36,
    applicationsCount: 62,
    placedCount: 15,
    contactPerson: "Arjun Goel",
    contactEmail: "arjun.goel@capgemini.com",
    description: "Completed analyst recruitment drive. Key areas: application testing, analytics, and business client coordination."
  }
];

export default function PlacementPage() {
  const [mounted, setMounted] = useState(false);
  const [drives, setDrives] = useState<PlacementDriveItem[]>(initialDrives);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);

  // Layout states for pixel-perfect scaling
  const [scale, setScale] = useState(1);
  const [containerWidth, setContainerWidth] = useState(1536);

  // Modals state
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [currentDrive, setCurrentDrive] = useState<PlacementDriveItem | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<PlacementDriveItem>>({
    company: "",
    role: "",
    location: "",
    packageRange: "",
    eligibleStudents: 0,
    lastDateToApply: "",
    driveDate: "",
    status: "Active",
    daysLeft: 10,
    applicationsCount: 0,
    placedCount: 0,
    contactPerson: "",
    contactEmail: "",
    description: ""
  });

  const [loading, setLoading] = useState(true);

  const fetchDrives = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("placements").select("*").order("id", { ascending: false });
      if (data && data.length > 0) {
        const mapped = data.map((item: any) => ({
          id: item.id,
          company: item.company || item.company_name || "Company",
          role: item.role || item.title || "Software Engineer",
          location: item.location || "Remote",
          packageRange: item.package_range || item.package || "4.0 - 8.0",
          eligibleStudents: item.eligible_students || 100,
          lastDateToApply: item.last_date || "30 Jun 2025",
          driveDate: item.drive_date || "05 Jul 2025",
          status: (item.status || "Active") as any,
          daysLeft: item.days_left || 10,
          applicationsCount: item.applications_count || 50,
          placedCount: item.placed_count || 12
        }));
        setDrives(mapped);
      } else {
        setDrives([]);
      }
    } catch (err) {
      console.error("Error fetching placements:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);

    const handleResize = () => {
      const targetHeight = 1024;
      const newScale = window.innerHeight > 0 ? window.innerHeight / targetHeight : 1;
      setScale(newScale);
      setContainerWidth(newScale > 0 ? window.innerWidth / newScale : 1536);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    fetchDrives();

    const channel = supabase
      .channel("realtime-placements-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "placements" }, () => fetchDrives())
      .subscribe();

    return () => {
      window.removeEventListener("resize", handleResize);
      supabase.removeChannel(channel);
    };
  }, []);

  const saveToLocalStorage = (list: PlacementDriveItem[]) => {
    localStorage.setItem("educrm_placement_drives", JSON.stringify(list));
    setDrives(list);
  };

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

  // Filter Logic
  const filteredDrives = drives.filter((d) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      d.company.toLowerCase().includes(query) ||
      d.role.toLowerCase().includes(query) ||
      d.location.toLowerCase().includes(query);

    const matchesStatus = selectedStatus === "All" || d.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const pageSize = 10;
  const totalItems = filteredDrives.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedDrives = filteredDrives.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Stats
  const totalDrives = drives.length;
  const activeCount = drives.filter((d) => d.status === "Active").length;
  const upcomingCount = drives.filter((d) => d.status === "Upcoming").length;
  const closedCount = drives.filter((d) => d.status === "Closed").length;

  const totalEligible = 1248; // visual spec alignment
  const totalPlaced = drives.reduce((sum, d) => sum + (d.placedCount || 0), 0) + 203; // mock base count
  const placementRate = "18.91%";

  // Donut chart data
  const donutData = [
    { name: "Active", value: activeCount, color: "#10B981" },
    { name: "Upcoming", value: upcomingCount, color: "#3B82F6" },
    { name: "Closed", value: closedCount, color: "#EF4444" }
  ].filter((d) => d.value > 0);

  const getCompanyLogo = (company: string) => {
    const initials = company.slice(0, 2).toUpperCase();
    const colorClasses: Record<string, string> = {
      TCS: "bg-red-50 text-red-600 border-red-100",
      Infosys: "bg-blue-50 text-blue-600 border-blue-100",
      Wipro: "bg-purple-50 text-purple-600 border-purple-100",
      Accenture: "bg-slate-900 text-purple-400 border-slate-800",
      Cognizant: "bg-sky-50 text-sky-600 border-sky-100",
      "Tech Mahindra": "bg-amber-50 text-amber-600 border-amber-100",
      "HCL Technologies": "bg-indigo-50 text-indigo-600 border-indigo-100",
      Capgemini: "bg-cyan-50 text-cyan-600 border-cyan-100"
    };
    const colorClass = colorClasses[company] || "bg-indigo-50 text-indigo-600 border-indigo-100";
    return (
      <div className={cn("w-8.5 h-8.5 rounded-lg flex items-center justify-center font-black text-[12.5px] border shrink-0", colorClass)}>
        {initials}
      </div>
    );
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = drives.length > 0 ? Math.max(...drives.map((d) => d.id)) + 1 : 1;
    const newDrive: PlacementDriveItem = {
      id: newId,
      company: formData.company || "Unknown Company",
      role: formData.role || "Software Developer",
      location: formData.location || "On-site / Delhi",
      packageRange: formData.packageRange || "4.0 - 6.0",
      eligibleStudents: Number(formData.eligibleStudents || 50),
      lastDateToApply: formData.lastDateToApply || "20 May 2025",
      driveDate: formData.driveDate || "25 May 2025",
      status: formData.status as PlacementDriveItem["status"],
      daysLeft: Number(formData.daysLeft || 10),
      applicationsCount: Number(formData.applicationsCount || 0),
      placedCount: Number(formData.placedCount || 0),
      contactPerson: formData.contactPerson || "HR Desk",
      contactEmail: formData.contactEmail || "hr@company.com",
      description: formData.description || ""
    };
    const updated = [newDrive, ...drives];
    saveToLocalStorage(updated);
    setIsAddModalOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentDrive) return;
    const updated = drives.map((d) => {
      if (d.id === currentDrive.id) {
        return {
          ...d,
          company: formData.company || d.company,
          role: formData.role || d.role,
          location: formData.location || d.location,
          packageRange: formData.packageRange || d.packageRange,
          eligibleStudents: Number(formData.eligibleStudents ?? d.eligibleStudents),
          lastDateToApply: formData.lastDateToApply || d.lastDateToApply,
          driveDate: formData.driveDate || d.driveDate,
          status: (formData.status || d.status) as PlacementDriveItem["status"],
          daysLeft: Number(formData.daysLeft ?? d.daysLeft),
          applicationsCount: Number(formData.applicationsCount ?? d.applicationsCount),
          placedCount: Number(formData.placedCount ?? d.placedCount),
          contactPerson: formData.contactPerson || d.contactPerson,
          contactEmail: formData.contactEmail || d.contactEmail,
          description: formData.description || d.description
        };
      }
      return d;
    });
    saveToLocalStorage(updated);
    setIsEditModalOpen(false);
    setCurrentDrive(null);
  };

  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-100 flex items-center justify-center">
      <div
        style={{
          width: `${containerWidth}px`,
          height: "1024px",
          transform: `scale(${scale})`,
          transformOrigin: "center center",
          flexShrink: 0,
        }}
        className="flex bg-[#FAFBFF] font-sans antialiased text-slate-800 select-none box-border overflow-hidden"
      >
        {/* Sidebar */}
        <Sidebar />

        {/* Workspace Container */}
        <div className="flex-grow flex flex-col min-w-0 overflow-hidden h-full">
          {/* Header Panel */}
          <TopNav />

          {/* Page main content */}
          <main className="flex-grow overflow-hidden p-4 flex flex-col min-w-0 bg-[#FAFBFF] gap-3 text-left">
            <div className="flex-grow flex flex-col gap-3 min-h-0 w-full font-sans select-none bg-[#FAFBFF] text-left overflow-y-auto">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0 bg-white p-3 rounded-2xl border border-slate-100 shadow-2xs">
        <div className="text-left">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
              <Briefcase className="w-4.5 h-4.5" />
            </div>
            <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight">Placement</h2>
          </div>
          <p className="text-[12px] text-slate-500 mt-1 font-medium pl-10">
            Manage placement- [ ] Clear mock data in `app/institution-owner/students/page.tsx`ments.
          </p>
        </div>
        <button
          onClick={() => {
            setFormData({
              company: "",
              role: "",
              location: "",
              packageRange: "",
              eligibleStudents: 100,
              lastDateToApply: "28 May 2025",
              driveDate: "02 Jun 2025",
              status: "Active",
              daysLeft: 8,
              applicationsCount: 0,
              placedCount: 0,
              contactPerson: "",
              contactEmail: "",
              description: ""
            });
            setIsAddModalOpen(true);
          }}
          className="flex items-center justify-center gap-1.5 px-4 h-9.5 rounded-xl bg-[#5B21FF] hover:bg-[#4d17db] text-[13px] font-bold text-white shadow-sm transition-all cursor-pointer select-none ml-auto"
        >
          <Plus className="w-4 h-4 text-white" />
          <span>Add Placement Drive</span>
        </button>
      </div>

      {/* Metrics Row (6 compact cards) */}
      <div className="grid grid-cols-6 gap-2.5 shrink-0 w-full">
        {/* Card 1 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0 shadow-3xs">
            <Briefcase className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Total Drives">Total Drives</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">{totalDrives}</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 16.7% vs last month</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 shadow-3xs">
            <ClipboardCheck className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Active Drives">Active Drives</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">{activeCount}</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 14.3% vs last month</span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
          <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 shadow-3xs">
            <Building className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Companies">Companies</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">24</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 9.5% vs last month</span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
          <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 shrink-0 shadow-3xs">
            <Users className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Students Eligible">Eligible Students</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">{totalEligible.toLocaleString()}</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 8.2% vs last month</span>
          </div>
        </div>

        {/* Card 5 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
          <div className="w-9 h-9 rounded-xl bg-pink-50 flex items-center justify-center text-pink-600 shrink-0 shadow-3xs">
            <UserCheck className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Students Placed">Students Placed</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">{totalPlaced}</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 12.8% vs last month</span>
          </div>
        </div>

        {/* Card 6 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
          <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center text-violet-600 shrink-0 shadow-3xs">
            <Percent className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Placement Rate">Placement Rate</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">{placementRate}</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 12.8% vs last month</span>
          </div>
        </div>
      </div>

      {/* Main Workspace (Left Column: Table, Right Column: Sidebars) */}
      <div className="flex-1 flex flex-col lg:flex-row gap-3 min-h-0 w-full overflow-hidden">
        {/* Left Column: Table and local filter */}
        <div className="flex-1 flex flex-col gap-3 bg-white border border-slate-100 rounded-2xl p-3 shadow-3xs overflow-hidden">
          {/* Sub header query filter row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 shrink-0 pb-1.5 border-b border-slate-100 bg-white">
            <div className="flex items-center gap-6">
              {["All", "Active", "Upcoming", "Closed"].map((tab) => {
                const count = tab === "All" ? drives.length : drives.filter((d) => d.status === tab).length;
                const isActive = selectedStatus === tab;
                return (
                  <button
                    key={tab}
                    onClick={() => {
                      setSelectedStatus(tab);
                      setCurrentPage(1);
                    }}
                    className={cn(
                      "pb-2 text-[13.5px] font-bold transition-all relative cursor-pointer select-none",
                      isActive ? "text-[#4F46E5] font-extrabold" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    <span>{tab === "All" ? "All Drives" : tab} ({count})</span>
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
                  placeholder="Search by company, role..."
                  className="w-full h-full text-[13px] font-semibold text-slate-700 focus:outline-none placeholder:text-slate-400 bg-transparent text-left font-sans"
                />
              </div>
            </div>
          </div>

          {/* Table Container (Scrollable) */}
          <div className="flex-grow min-h-0 border border-slate-100 rounded-xl overflow-y-auto bg-slate-50/10 relative">
            <table className="w-full text-left border-collapse table-fixed">
              <thead className="bg-slate-55 sticky top-0 z-10 border-b border-slate-100 select-none bg-slate-50">
                <tr className="h-9 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="w-[200px] pl-3 py-2">Company / Role</th>
                  <th className="w-[110px] py-2">Package (LPA)</th>
                  <th className="w-[120px] py-2">Eligible Students</th>
                  <th className="w-[155px] py-2">Last Date to Apply</th>
                  <th className="w-[145px] py-2">Drive Date</th>
                  <th className="w-[90px] py-2 text-center">Status</th>
                  <th className="w-[95px] py-2 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedDrives.length > 0 ? (
                  paginatedDrives.map((drive) => (
                    <tr key={drive.id} className="h-[47px] hover:bg-slate-50/40 transition-colors align-middle text-[12px]">
                      <td className="pl-3 py-1.5 font-bold text-slate-800">
                        <div className="flex items-center gap-2">
                          {getCompanyLogo(drive.company)}
                          <div className="flex flex-col min-w-0 leading-tight">
                            <span className="truncate text-slate-800 font-extrabold text-[12.5px]">{drive.company}</span>
                            <span className="text-[10px] font-semibold text-slate-400 truncate">{drive.role}</span>
                            <span className="text-[9px] font-medium text-slate-400 truncate">{drive.location}</span>
                          </div>
                        </div>
                      </td>
                      <td className="font-bold text-slate-600 font-mono">{drive.packageRange}</td>
                      <td className="font-semibold text-slate-600">{drive.eligibleStudents}</td>
                      <td className="font-semibold text-slate-500">
                        <div className="flex flex-col leading-none">
                          <span>{drive.lastDateToApply}</span>
                          {drive.status === "Active" && (
                            <span className="text-[9.5px] font-extrabold text-rose-600 mt-0.5">{drive.daysLeft} days left</span>
                          )}
                        </div>
                      </td>
                      <td className="font-semibold text-slate-500">{drive.driveDate}</td>
                      <td className="text-center">
                        <span
                          className={cn(
                            "inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-extrabold leading-none",
                            drive.status === "Active"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                              : drive.status === "Upcoming"
                              ? "bg-blue-50 text-blue-700 border border-blue-100"
                              : "bg-rose-50 text-rose-700 border border-rose-100"
                          )}
                        >
                          {drive.status}
                        </span>
                      </td>
                      <td className="text-center relative">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => {
                              setCurrentDrive(drive);
                              setIsViewModalOpen(true);
                            }}
                            className="w-7 h-7 rounded-lg border border-slate-100 bg-white flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all cursor-pointer shadow-3xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setCurrentDrive(drive);
                              setFormData({ ...drive });
                              setIsEditModalOpen(true);
                            }}
                            className="w-7 h-7 rounded-lg border border-slate-100 bg-white flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all cursor-pointer shadow-3xs"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setActiveDropdownId(activeDropdownId === drive.id ? null : drive.id)}
                            className="w-7 h-7 rounded-lg border border-slate-100 bg-white flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all cursor-pointer shadow-3xs"
                          >
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {activeDropdownId === drive.id && (
                          <>
                            <div className="fixed inset-0 z-20" onClick={() => setActiveDropdownId(null)} />
                            <div className="absolute right-3.5 mt-1 w-32 bg-white border border-slate-100 rounded-xl shadow-lg z-30 py-1 text-left font-sans">
                              <button
                                onClick={() => {
                                  if (confirm(`Are you sure you want to delete the drive for ${drive.company}?`)) {
                                    const updated = drives.filter((item) => item.id !== drive.id);
                                    saveToLocalStorage(updated);
                                  }
                                  setActiveDropdownId(null);
                                }}
                                className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-rose-600 flex items-center gap-1.5 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                                <span>Delete Drive</span>
                              </button>
                              <button
                                onClick={() => {
                                  handleDownload(drive, `drive_${drive.company}_${drive.role.replace(/\s+/g, "_")}`);
                                  setActiveDropdownId(null);
                                }}
                                className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-600 flex items-center gap-1.5 cursor-pointer border-t border-slate-50"
                              >
                                <Download className="w-3.5 h-3.5 text-slate-400" />
                                <span>Download JSON</span>
                              </button>
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-[12.5px] font-bold text-slate-400 bg-slate-50/20">
                      No placement drives found matching search query.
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
                Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, totalItems)} of {totalItems} drives
              </span>
            </div>

            <div className="flex items-center gap-1 justify-end">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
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
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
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
          {/* Widget 1: Placement Overview (Donut Chart) */}
          <div className="bg-white rounded-2xl border border-slate-100 p-3 flex flex-col gap-2 shadow-3xs text-left shrink-0 h-[225px] justify-between">
            <div className="flex items-center gap-1.5 border-b border-slate-50 pb-1.5 shrink-0">
              <Briefcase className="w-4 h-4 text-[#4F46E5]" />
              <h3 className="text-[13px] font-bold text-slate-800">Placement Drive Overview</h3>
            </div>
            <div className="flex items-center gap-3 flex-grow mt-1 select-none">
              <div className="w-[100px] h-[100px] shrink-0 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={32}
                      outerRadius={42}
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
                  <Briefcase className="w-3 h-3 text-[#4F46E5] mb-0.5 shrink-0" />
                  <span className="text-[11px] font-black text-slate-800 leading-none">{totalDrives}</span>
                  <span className="text-[7px] text-slate-400 font-bold uppercase mt-0.5 leading-none">Total</span>
                </div>
              </div>
              {/* Legend List */}
              <div className="flex-grow flex flex-col gap-1.5 min-w-0">
                {donutData.map((item) => (
                  <div key={item.name} className="flex justify-between items-center text-[10px] font-semibold text-slate-600 min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="truncate">{item.name} Drives</span>
                    </div>
                    <span className="text-slate-400 font-bold ml-1 shrink-0 text-right">
                      {item.value} <span className="text-[9px] font-medium text-slate-400">({totalDrives ? ((item.value / totalDrives) * 100).toFixed(0) : 0}%)</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Widget 2: Top Recruiting Companies */}
          <div className="bg-white rounded-2xl border border-slate-100 p-3 flex flex-col gap-2 shadow-3xs text-left shrink-0 h-[225px]">
            <h3 className="text-[13px] font-bold text-slate-800 border-b border-slate-50 pb-1.5">Top Recruiting Companies</h3>
            <div className="flex flex-col gap-2.5 pt-1">
              {[
                { name: "TCS", count: 5 },
                { name: "Infosys", count: 4 },
                { name: "Wipro", count: 3 },
                { name: "Accenture", count: 3 },
                { name: "Cognizant", count: 2 }
              ].map((co, idx) => (
                <div key={idx} className="flex justify-between items-center text-[11.5px] font-semibold text-slate-650">
                  <div className="flex items-center gap-2">
                    {getCompanyLogo(co.name)}
                    <span className="text-slate-700 font-bold">{co.name}</span>
                  </div>
                  <span className="text-[11.5px] text-slate-400 font-bold">{co.count} Drives</span>
                </div>
              ))}
            </div>
          </div>

          {/* Widget 3: Quick Actions */}
          <div className="bg-white rounded-2xl border border-slate-100 p-3 shadow-3xs text-left shrink-0 flex flex-col gap-2 h-[225px] justify-between">
            <h3 className="text-[13px] font-bold text-slate-800 border-b border-slate-50 pb-1 shrink-0">Quick Actions</h3>
            <div className="flex flex-col gap-1.5 flex-grow mt-1 justify-center">
              <button
                onClick={() => {
                  setFormData({
                    company: "",
                    role: "",
                    location: "",
                    packageRange: "",
                    eligibleStudents: 100,
                    lastDateToApply: "28 May 2025",
                    driveDate: "02 Jun 2025",
                    status: "Active",
                    daysLeft: 8,
                    applicationsCount: 0,
                    placedCount: 0,
                    contactPerson: "",
                    contactEmail: "",
                    description: ""
                  });
                  setIsAddModalOpen(true);
                }}
                className="w-full text-left py-1.5 px-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-[11.5px] font-bold shadow-3xs transition-all cursor-pointer flex items-center gap-2"
              >
                <Plus className="w-3.5 h-3.5 text-indigo-600" />
                <span>Add Placement Drive</span>
              </button>
              <button
                onClick={() => alert("Uploading placement brochure...")}
                className="w-full text-left py-1.5 px-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-[11.5px] font-bold shadow-3xs transition-all cursor-pointer flex items-center gap-2"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-600" />
                <span>Upload Placement Brochure</span>
              </button>
              <button
                onClick={() => handleDownload(drives, "placement_drives")}
                className="w-full text-left py-1.5 px-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-[11.5px] font-bold shadow-3xs transition-all cursor-pointer flex items-center gap-2"
              >
                <Download className="w-3.5 h-3.5 text-[#5B21FF]" />
                <span className="text-[#5B21FF]">Export Drives (JSON)</span>
              </button>
            </div>
            <div className="text-[10px] text-slate-400 font-semibold border-t border-slate-50 pt-1 shrink-0 text-center">
              Available to system administrator
            </div>
          </div>
        </div>
      </div>

      {/* Stepper Footer: How it works? */}
      <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-3xs mt-2 shrink-0">
        <h4 className="text-[12.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5">How it works?</h4>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-3">
          {[
            { step: "Step 1", title: "Add Placement Drive", desc: "Add company details, role, package, eligibility and other information." },
            { step: "Step 2", title: "Share with Students", desc: "Publish the drive so eligible students can view and apply." },
            { step: "Step 3", title: "Track Applications", desc: "Monitor student applications and shortlisting status." },
            { step: "Step 4", title: "Placement Results", desc: "Update results and track placed student counts." }
          ].map((s, idx) => (
            <div key={idx} className="flex gap-2.5">
              <div className="w-6.5 h-6.5 rounded-lg bg-indigo-50 flex items-center justify-center font-bold text-[11.5px] text-[#4F46E5] shrink-0 border border-indigo-100">
                {idx + 1}
              </div>
              <div className="flex flex-col text-left leading-tight">
                <span className="text-[11px] text-slate-400 font-extrabold uppercase">{s.step}</span>
                <span className="text-[12px] font-bold text-slate-800 mt-0.5">{s.title}</span>
                <p className="text-[10.5px] text-slate-500 mt-1 leading-normal">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* VIEW MODAL */}
      {isViewModalOpen && currentDrive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                  <Briefcase className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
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
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Eligible Students</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentDrive.eligibleStudents} Students</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Package (LPA)</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1 font-mono">{currentDrive.packageRange} LPA</span>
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
                      currentDrive.status === "Upcoming" && "bg-blue-50 text-blue-700 border border-blue-100",
                      currentDrive.status === "Closed" && "bg-rose-50 text-rose-700 border border-rose-100"
                    )}>
                      {currentDrive.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-slate-100">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Contact Person</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentDrive.contactPerson || "HR Desk"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Contact Email</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1 font-mono">{currentDrive.contactEmail || "hr@company.com"}</span>
                </div>
              </div>

              {currentDrive.description && (
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-sans">Drive Description</span>
                  <p className="text-[12px] text-slate-600 font-semibold mt-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed">
                    {currentDrive.description}
                  </p>
                </div>
              )}
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setCurrentDrive(null);
                }}
                className="px-4 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-[12.5px] font-bold text-slate-600 rounded-xl transition-colors cursor-pointer"
              >
                Close details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD DRIVE MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                  <Plus className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
                  <h3 className="text-[15px] font-bold text-slate-800">Add Placement Drive</h3>
                  <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Register a new recruitment opportunity</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleAddSubmit} className="flex-grow overflow-y-auto p-4 space-y-4 text-left">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Role / Designation *</label>
                  <input
                    type="text"
                    required
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Location / Mode *</label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Package Range (LPA) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 4.0 - 6.5"
                    value={formData.packageRange}
                    onChange={(e) => setFormData({ ...formData, packageRange: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Eligible Students *</label>
                  <input
                    type="number"
                    required
                    value={formData.eligibleStudents}
                    onChange={(e) => setFormData({ ...formData, eligibleStudents: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Last Date to Apply *</label>
                  <input
                    type="text"
                    required
                    value={formData.lastDateToApply}
                    onChange={(e) => setFormData({ ...formData, lastDateToApply: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Drive Date *</label>
                  <input
                    type="text"
                    required
                    value={formData.driveDate}
                    onChange={(e) => setFormData({ ...formData, driveDate: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as PlacementDriveItem["status"] })}
                    className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Upcoming">Upcoming</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Contact HR Name</label>
                  <input
                    type="text"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Drive Description</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 resize-none"
                />
              </div>

              <div className="border-t border-slate-100 pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 h-9.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[13px] font-bold text-slate-550 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 px-5 h-9.5 rounded-xl bg-[#5B21FF] hover:bg-[#4d17db] text-[13px] font-bold text-white shadow-sm transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4 text-white" />
                  <span>Create Drive</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT DRIVE MODAL */}
      {isEditModalOpen && currentDrive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                  <Edit2 className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
                  <h3 className="text-[15px] font-bold text-slate-800">Edit Drive: {currentDrive.company}</h3>
                  <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Modify drive details and options</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setCurrentDrive(null);
                }}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleEditSubmit} className="flex-grow overflow-y-auto p-4 space-y-4 text-left">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Role / Designation *</label>
                  <input
                    type="text"
                    required
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Location / Mode *</label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Package Range (LPA) *</label>
                  <input
                    type="text"
                    required
                    value={formData.packageRange}
                    onChange={(e) => setFormData({ ...formData, packageRange: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Eligible Students *</label>
                  <input
                    type="number"
                    required
                    value={formData.eligibleStudents}
                    onChange={(e) => setFormData({ ...formData, eligibleStudents: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Last Date to Apply *</label>
                  <input
                    type="text"
                    required
                    value={formData.lastDateToApply}
                    onChange={(e) => setFormData({ ...formData, lastDateToApply: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Drive Date *</label>
                  <input
                    type="text"
                    required
                    value={formData.driveDate}
                    onChange={(e) => setFormData({ ...formData, driveDate: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as PlacementDriveItem["status"] })}
                    className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Upcoming">Upcoming</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Contact HR Name</label>
                  <input
                    type="text"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Drive Description</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 resize-none"
                />
              </div>

              <div className="border-t border-slate-100 pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setCurrentDrive(null);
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
          </main>
        </div>
      </div>
    </div>
  );
}

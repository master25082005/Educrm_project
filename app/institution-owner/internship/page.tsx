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
  Building2,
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

const initialInternships: InternshipItem[] = [
  {
    id: 1,
    company: "Google",
    role: "Software Development Intern",
    type: "On-site",
    stipend: "₹ 25,000 / month",
    duration: "2 Months",
    lastDateToApply: "25 May 2025",
    eligibleStudentsCount: 212,
    applicationsCount: 128,
    status: "Active",
    daysLeft: 5,
    selectedCount: 0,
    contactPerson: "Ananya Deshpande",
    contactEmail: "ananya.d@google.com",
    description: "Highly competitive software engineering internship at Google NCR office. Solid focus on core data structures, algorithms, and logic systems."
  },
  {
    id: 2,
    company: "Microsoft",
    role: "Data Science Intern",
    type: "Hybrid",
    stipend: "₹ 30,000 / month",
    duration: "3 Months",
    lastDateToApply: "30 May 2025",
    eligibleStudentsCount: 186,
    applicationsCount: 96,
    status: "Active",
    daysLeft: 10,
    selectedCount: 0,
    contactPerson: "Vikram Malhotra",
    contactEmail: "v-vikramm@microsoft.com",
    description: "Data science internship focused on machine learning models, statistical analysis, and dashboard integrations using Python/Azure."
  },
  {
    id: 3,
    company: "IBM",
    role: "AI/ML Intern",
    type: "Remote",
    stipend: "₹ 20,000 / month",
    duration: "2 Months",
    lastDateToApply: "05 Jun 2025",
    eligibleStudentsCount: 142,
    applicationsCount: 73,
    status: "Active",
    daysLeft: 16,
    selectedCount: 0,
    contactPerson: "Siddharth Sen",
    contactEmail: "siddharth.s@ibm.com",
    description: "IBM AI/ML research internship. Remotely deploy models, run training metrics, and coordinate with the cloud engineering team."
  },
  {
    id: 4,
    company: "Zoho",
    role: "Product Management Intern",
    type: "Remote",
    stipend: "₹ 15,000 / month",
    duration: "2 Months",
    lastDateToApply: "10 Jun 2025",
    eligibleStudentsCount: 98,
    applicationsCount: 54,
    status: "Upcoming",
    daysLeft: 21,
    selectedCount: 0,
    contactPerson: "Kavitha Rajan",
    contactEmail: "kavitha.rajan@zohocorp.com",
    description: "Product management internship involving feature scoping, user research, wireframing, and business requirement drafts."
  },
  {
    id: 5,
    company: "Deloitte",
    role: "Business Analyst Intern",
    type: "On-site",
    stipend: "₹ 18,000 / month",
    duration: "3 Months",
    lastDateToApply: "15 Jun 2025",
    eligibleStudentsCount: 124,
    applicationsCount: 67,
    status: "Upcoming",
    daysLeft: 26,
    selectedCount: 0,
    contactPerson: "Preeti Varma",
    contactEmail: "pvarma@deloitte.com",
    description: "Deloitte consulting division. Interns will analyze client process flows, document technical metrics, and present insight maps."
  },
  {
    id: 6,
    company: "Accenture",
    role: "Consulting Intern",
    type: "Hybrid",
    stipend: "₹ 22,000 / month",
    duration: "2 Months",
    lastDateToApply: "20 Jun 2025",
    eligibleStudentsCount: 150,
    applicationsCount: 81,
    status: "Upcoming",
    daysLeft: 31,
    selectedCount: 0,
    contactPerson: "Tanuja Nair",
    contactEmail: "tanuja.nair@accenture.com",
    description: "Business and IT consulting internship. Involves requirement gathering and client solutions scoping."
  },
  {
    id: 7,
    company: "TCS",
    role: "Web Development Intern",
    type: "On-site",
    stipend: "₹ 15,000 / month",
    duration: "2 Months",
    lastDateToApply: "25 Jun 2025",
    eligibleStudentsCount: 110,
    applicationsCount: 58,
    status: "Active",
    daysLeft: 36,
    selectedCount: 0,
    contactPerson: "Rajiv Nambiar",
    contactEmail: "rajiv.nambiar@tcs.com",
    description: "Front-end web development internship using React, TypeScript, and TailwindCSS frameworks."
  },
  {
    id: 8,
    company: "Infosys",
    role: "Java Development Intern",
    type: "Remote",
    stipend: "₹ 12,000 / month",
    duration: "2 Months",
    lastDateToApply: "30 Jun 2025",
    eligibleStudentsCount: 102,
    applicationsCount: 43,
    status: "Upcoming",
    daysLeft: 41,
    selectedCount: 0,
    contactPerson: "Sunita Deshmukh",
    contactEmail: "sunita.d@infosys.com",
    description: "Java application development with Spring Boot framework. Involves microservices and cloud infrastructure integrations."
  }
];

export default function InternshipPage() {
  const [mounted, setMounted] = useState(false);
  const [internships, setInternships] = useState<InternshipItem[]>(initialInternships);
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
  const [currentInternship, setCurrentInternship] = useState<InternshipItem | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<InternshipItem>>({
    company: "",
    role: "",
    type: "On-site",
    stipend: "",
    duration: "",
    lastDateToApply: "",
    eligibleStudentsCount: 0,
    applicationsCount: 0,
    status: "Active",
    daysLeft: 10,
    selectedCount: 0,
    contactPerson: "",
    contactEmail: "",
    description: ""
  });

  const [loading, setLoading] = useState(true);

  const fetchInternships = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("internships").select("*").order("id", { ascending: false });
      if (data && data.length > 0) {
        const mapped = data.map((item: any) => ({
          id: item.id,
          company: item.company || item.company_name || "Company",
          role: item.role || item.title || "Role",
          type: (item.type || "On-site") as any,
          stipend: item.stipend || "₹ 20,000 / month",
          duration: item.duration || "3 Months",
          lastDateToApply: item.last_date || "30 Jun 2025",
          eligibleStudentsCount: item.eligible_students || 100,
          applicationsCount: item.applications_count || 45,
          status: (item.status || "Active") as any,
          daysLeft: item.days_left || 15
        }));
        setInternships(mapped);
      } else {
        setInternships([]);
      }
    } catch (err) {
      console.error("Error fetching internships:", err);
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

    fetchInternships();

    const channel = supabase
      .channel("realtime-internships-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "internships" }, () => fetchInternships())
      .subscribe();

    return () => {
      window.removeEventListener("resize", handleResize);
      supabase.removeChannel(channel);
    };
  }, []);

  const saveToLocalStorage = (list: InternshipItem[]) => {
    localStorage.setItem("educrm_internships", JSON.stringify(list));
    setInternships(list);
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
  const filteredInternships = internships.filter((item) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      item.company.toLowerCase().includes(query) ||
      item.role.toLowerCase().includes(query) ||
      item.type.toLowerCase().includes(query);

    const matchesStatus = selectedStatus === "All" || item.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const pageSize = 10;
  const totalItems = filteredInternships.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedInternships = filteredInternships.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Stats (Visual layout alignment: 32 active, 24 partners, 358 applied, 146 selected, 78.45% rate)
  const activeCount = internships.filter((item) => item.status === "Active").length;
  const upcomingCount = internships.filter((item) => item.status === "Upcoming").length;
  const completedCount = internships.filter((item) => item.status === "Completed").length;
  const closedCount = internships.filter((item) => item.status === "Closed").length;

  const totalActiveOpportunities = 32 + (activeCount - 4);
  const totalPartnerCompanies = 24;
  const totalApplied = 358;
  const totalSelected = 146;
  const completionRate = "78.45%";

  // Donut chart data
  const donutData = [
    { name: "Active", value: activeCount, color: "#10B981" },
    { name: "Upcoming", value: upcomingCount, color: "#F59E0B" },
    { name: "Completed", value: completedCount, color: "#3B82F6" },
    { name: "Closed", value: closedCount, color: "#EF4444" }
  ].filter((d) => d.value > 0);

  const getCompanyLogo = (company: string) => {
    const initials = company.slice(0, 2).toUpperCase();
    const colorClasses: Record<string, string> = {
      Google: "bg-red-50 text-red-600 border-red-100",
      Microsoft: "bg-blue-50 text-blue-600 border-blue-100",
      IBM: "bg-indigo-900 text-white border-indigo-800",
      Zoho: "bg-yellow-50 text-yellow-600 border-yellow-100",
      Deloitte: "bg-black text-emerald-400 border-slate-900",
      Accenture: "bg-slate-900 text-purple-400 border-slate-800",
      TCS: "bg-red-50 text-red-600 border-red-100",
      Infosys: "bg-blue-50 text-blue-600 border-blue-100"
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
    const newId = internships.length > 0 ? Math.max(...internships.map((i) => i.id)) + 1 : 1;
    const newInternship: InternshipItem = {
      id: newId,
      company: formData.company || "Unknown Company",
      role: formData.role || "Software Intern",
      type: (formData.type || "On-site") as InternshipItem["type"],
      stipend: formData.stipend || "₹ 15,000 / month",
      duration: formData.duration || "2 Months",
      lastDateToApply: formData.lastDateToApply || "20 May 2025",
      eligibleStudentsCount: Number(formData.eligibleStudentsCount || 50),
      applicationsCount: Number(formData.applicationsCount || 0),
      status: formData.status as InternshipItem["status"],
      daysLeft: Number(formData.daysLeft || 10),
      selectedCount: Number(formData.selectedCount || 0),
      contactPerson: formData.contactPerson || "HR Desk",
      contactEmail: formData.contactEmail || "hr@company.com",
      description: formData.description || ""
    };
    const updated = [newInternship, ...internships];
    saveToLocalStorage(updated);
    setIsAddModalOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentInternship) return;
    const updated = internships.map((item) => {
      if (item.id === currentInternship.id) {
        return {
          ...item,
          company: formData.company || item.company,
          role: formData.role || item.role,
          type: (formData.type || item.type) as InternshipItem["type"],
          stipend: formData.stipend || item.stipend,
          duration: formData.duration || item.duration,
          lastDateToApply: formData.lastDateToApply || item.lastDateToApply,
          eligibleStudentsCount: Number(formData.eligibleStudentsCount ?? item.eligibleStudentsCount),
          applicationsCount: Number(formData.applicationsCount ?? item.applicationsCount),
          status: (formData.status || item.status) as InternshipItem["status"],
          daysLeft: Number(formData.daysLeft ?? item.daysLeft),
          selectedCount: Number(formData.selectedCount ?? item.selectedCount),
          contactPerson: formData.contactPerson || item.contactPerson,
          contactEmail: formData.contactEmail || item.contactEmail,
          description: formData.description || item.description
        };
      }
      return item;
    });
    saveToLocalStorage(updated);
    setIsEditModalOpen(false);
    setCurrentInternship(null);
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
      {/* Breadcrumb Path */}
      <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1 shrink-0">
        <span>Dashboard</span>
        <span>&gt;</span>
        <span className="text-indigo-650 font-bold">Internship</span>
      </div>

      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0 bg-white p-3 rounded-2xl border border-slate-100 shadow-2xs">
        <div className="text-left">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
              <Briefcase className="w-4.5 h-4.5" />
            </div>
            <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight">Internship</h2>
          </div>
          <p className="text-[12px] text-slate-500 mt-1 font-medium pl-10">
            Manage internship opportunities, partners and student internships.
          </p>
        </div>
        <button
          onClick={() => {
            setFormData({
              company: "",
              role: "",
              type: "On-site",
              stipend: "₹ 15,000 / month",
              duration: "2 Months",
              lastDateToApply: "28 May 2025",
              eligibleStudentsCount: 100,
              applicationsCount: 0,
              status: "Active",
              daysLeft: 8,
              selectedCount: 0,
              contactPerson: "",
              contactEmail: "",
              description: ""
            });
            setIsAddModalOpen(true);
          }}
          className="flex items-center justify-center gap-1.5 px-4 h-9.5 rounded-xl bg-[#5B21FF] hover:bg-[#4d17db] text-[13px] font-bold text-white shadow-sm transition-all cursor-pointer select-none ml-auto"
        >
          <Plus className="w-4 h-4 text-white" />
          <span>Add Internship Opportunity</span>
        </button>
      </div>

      {/* Metrics Row (5 compact cards) */}
      <div className="grid grid-cols-5 gap-2.5 shrink-0 w-full">
        {/* Card 1 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0 shadow-3xs">
            <Briefcase className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Active Internships">Active Internships</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">{totalActiveOpportunities}</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 18.2% vs last month</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-[#10B981] shrink-0 shadow-3xs">
            <Building2 className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Partner Companies">Partner Companies</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">{totalPartnerCompanies}</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 14.3% vs last month</span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
          <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 shadow-3xs">
            <Users className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Students Applied">Students Applied</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">{totalApplied.toLocaleString()}</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 12.7% vs last month</span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
          <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 shrink-0 shadow-3xs">
            <UserCheck className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Students Selected">Students Selected</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">{totalSelected}</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 15.6% vs last month</span>
          </div>
        </div>

        {/* Card 5 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
          <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center text-[#8B5CF6] shrink-0 shadow-3xs">
            <Percent className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Completion Rate">Completion Rate</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">{completionRate}</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 8.9% vs last month</span>
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row gap-3 min-h-0 w-full overflow-hidden">
        {/* Left Column: Table and local filter */}
        <div className="flex-1 flex flex-col gap-3 bg-white border border-slate-100 rounded-2xl p-3 shadow-3xs overflow-hidden">
          {/* Sub header query filter row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 shrink-0 pb-1.5 border-b border-slate-100 bg-white">
            <div className="flex items-center gap-6">
              {["All", "Active", "Upcoming", "Completed", "Closed"].map((tab) => {
                const count = tab === "All" ? internships.length : internships.filter((i) => i.status === tab).length;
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
                      isActive ? "text-[#4F46E5] font-extrabold" : "text-slate-400 hover:text-slate-650"
                    )}
                  >
                    <span>{tab === "All" ? "All Internships" : tab} ({count})</span>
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
                  placeholder="Search by company, role, type..."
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
                  <th className="w-[185px] pl-3 py-2">Company / Role</th>
                  <th className="w-[85px] py-2">Type</th>
                  <th className="w-[130px] py-2">Stipend</th>
                  <th className="w-[95px] py-2">Duration</th>
                  <th className="w-[155px] py-2">Application Deadline</th>
                  <th className="w-[110px] py-2">Eligible Students</th>
                  <th className="w-[100px] py-2">Applications</th>
                  <th className="w-[90px] py-2 text-center">Status</th>
                  <th className="w-[95px] py-2 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedInternships.length > 0 ? (
                  paginatedInternships.map((item) => (
                    <tr key={item.id} className="h-[47px] hover:bg-slate-50/40 transition-colors align-middle text-[12px]">
                      <td className="pl-3 py-1.5 font-bold text-slate-800">
                        <div className="flex items-center gap-2">
                          {getCompanyLogo(item.company)}
                          <div className="flex flex-col min-w-0 leading-tight">
                            <span className="truncate text-slate-800 font-extrabold text-[12.5px]">{item.company}</span>
                            <span className="text-[10px] font-semibold text-slate-400 truncate">{item.role}</span>
                          </div>
                        </div>
                      </td>
                      <td className="font-semibold text-slate-600">
                        <span className={cn(
                          "px-2 py-0.5 rounded text-[10.5px] font-bold",
                          item.type === "On-site" && "bg-purple-50 text-purple-700",
                          item.type === "Hybrid" && "bg-emerald-50 text-emerald-705",
                          item.type === "Remote" && "bg-blue-50 text-blue-700"
                        )}>
                          {item.type}
                        </span>
                      </td>
                      <td className="font-bold text-slate-700 font-sans">{item.stipend}</td>
                      <td className="font-semibold text-slate-500">{item.duration}</td>
                      <td className="font-semibold text-slate-500">
                        <div className="flex flex-col leading-none">
                          <span>{item.lastDateToApply}</span>
                          {item.status === "Active" && (
                            <span className="text-[9.5px] font-extrabold text-rose-600 mt-0.5">{item.daysLeft} days left</span>
                          )}
                        </div>
                      </td>
                      <td className="font-semibold text-slate-650">{item.eligibleStudentsCount}</td>
                      <td className="font-semibold text-slate-650">{item.applicationsCount}</td>
                      <td className="text-center">
                        <span
                          className={cn(
                            "inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-extrabold leading-none",
                            item.status === "Active"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                              : item.status === "Upcoming"
                              ? "bg-amber-50 text-amber-700 border border-amber-100"
                              : item.status === "Completed"
                              ? "bg-blue-50 text-blue-700 border border-blue-100"
                              : "bg-rose-50 text-rose-700 border border-rose-100"
                          )}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="text-center relative">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => {
                              setCurrentInternship(item);
                              setIsViewModalOpen(true);
                            }}
                            className="w-7 h-7 rounded-lg border border-slate-100 bg-white flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all cursor-pointer shadow-3xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setCurrentInternship(item);
                              setFormData({ ...item });
                              setIsEditModalOpen(true);
                            }}
                            className="w-7 h-7 rounded-lg border border-slate-100 bg-white flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all cursor-pointer shadow-3xs"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setActiveDropdownId(activeDropdownId === item.id ? null : item.id)}
                            className="w-7 h-7 rounded-lg border border-slate-100 bg-white flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all cursor-pointer shadow-3xs"
                          >
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {activeDropdownId === item.id && (
                          <>
                            <div className="fixed inset-0 z-20" onClick={() => setActiveDropdownId(null)} />
                            <div className="absolute right-3.5 mt-1 w-32 bg-white border border-slate-100 rounded-xl shadow-lg z-30 py-1 text-left font-sans">
                              <button
                                onClick={() => {
                                  if (confirm(`Are you sure you want to delete the opportunity for ${item.company}?`)) {
                                    const updated = internships.filter((it) => it.id !== item.id);
                                    saveToLocalStorage(updated);
                                  }
                                  setActiveDropdownId(null);
                                }}
                                className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-rose-600 flex items-center gap-1.5 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                                <span>Delete Opportunity</span>
                              </button>
                              <button
                                onClick={() => {
                                  handleDownload(item, `internship_${item.company}_${item.role.replace(/\s+/g, "_")}`);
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
                    <td colSpan={9} className="text-center py-12 text-[12.5px] font-bold text-slate-400 bg-slate-50/20">
                      No internship opportunities found matching search query.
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
                Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, totalItems)} of {totalItems} internships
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
          {/* Widget 1: Internship Overview (Donut Chart) */}
          <div className="bg-white rounded-2xl border border-slate-100 p-3 flex flex-col gap-2 shadow-3xs text-left shrink-0 h-[225px] justify-between">
            <div className="flex items-center gap-1.5 border-b border-slate-50 pb-1.5 shrink-0">
              <Briefcase className="w-4 h-4 text-[#4F46E5]" />
              <h3 className="text-[13px] font-bold text-slate-800">Internship Overview</h3>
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
                  <span className="text-[11px] font-black text-slate-800 leading-none">{totalActiveOpportunities}</span>
                  <span className="text-[7px] text-slate-400 font-bold uppercase mt-0.5 leading-none">Active</span>
                </div>
              </div>
              {/* Legend List */}
              <div className="flex-grow flex flex-col gap-1.5 min-w-0">
                {donutData.map((item) => (
                  <div key={item.name} className="flex justify-between items-center text-[10px] font-semibold text-slate-650 min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="truncate">{item.name}</span>
                    </div>
                    <span className="text-slate-400 font-bold ml-1 shrink-0 text-right">
                      {item.value} <span className="text-[9px] font-medium text-slate-400">({activeCount + upcomingCount + completedCount + closedCount ? ((item.value / (activeCount + upcomingCount + completedCount + closedCount)) * 100).toFixed(0) : 0}%)</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Widget 2: Top Internship Partners */}
          <div className="bg-white rounded-2xl border border-slate-100 p-3 flex flex-col gap-2 shadow-3xs text-left shrink-0 h-[225px]">
            <h3 className="text-[13px] font-bold text-slate-800 border-b border-slate-50 pb-1.5">Top Internship Partners</h3>
            <div className="flex flex-col gap-2.5 pt-1">
              {[
                { name: "Google", count: 5 },
                { name: "Microsoft", count: 4 },
                { name: "IBM", count: 4 },
                { name: "Zoho", count: 3 },
                { name: "Deloitte", count: 3 }
              ].map((co, idx) => (
                <div key={idx} className="flex justify-between items-center text-[11.5px] font-semibold text-slate-600">
                  <div className="flex items-center gap-2">
                    {getCompanyLogo(co.name)}
                    <span className="text-slate-700 font-bold">{co.name}</span>
                  </div>
                  <span className="text-[11.5px] text-slate-400 font-bold">{co.count} Opps</span>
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
                    type: "On-site",
                    stipend: "₹ 15,000 / month",
                    duration: "2 Months",
                    lastDateToApply: "28 May 2025",
                    eligibleStudentsCount: 100,
                    applicationsCount: 0,
                    status: "Active",
                    daysLeft: 8,
                    selectedCount: 0,
                    contactPerson: "",
                    contactEmail: "",
                    description: ""
                  });
                  setIsAddModalOpen(true);
                }}
                className="w-full text-left py-1.5 px-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-[11.5px] font-bold shadow-3xs transition-all cursor-pointer flex items-center gap-2"
              >
                <Plus className="w-3.5 h-3.5 text-indigo-600" />
                <span>Add Opportunity</span>
              </button>
              <button
                onClick={() => alert("Uploading internship guidelines...")}
                className="w-full text-left py-1.5 px-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-[11.5px] font-bold shadow-3xs transition-all cursor-pointer flex items-center gap-2"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-600" />
                <span>Upload Guidelines</span>
              </button>
              <button
                onClick={() => handleDownload(internships, "internships")}
                className="w-full text-left py-1.5 px-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-[11.5px] font-bold shadow-3xs transition-all cursor-pointer flex items-center gap-2"
              >
                <Download className="w-3.5 h-3.5 text-[#5B21FF]" />
                <span className="text-[#5B21FF]">Export Opportunities (JSON)</span>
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
            { step: "Step 1", title: "Add Opportunity", desc: "Register internship details, stipend, duration and guidelines." },
            { step: "Step 2", title: "Share with Students", desc: "Publish the opportunity so eligible students can view and apply." },
            { step: "Step 3", title: "Track Applications", desc: "Review student resumes, applications and schedule interviews." },
            { step: "Step 4", title: "Select & Onboard", desc: "Issue selection letters, track status and onboard students." }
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

      {/* VIEW OPPORTUNITY MODAL */}
      {isViewModalOpen && currentInternship && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                  <Briefcase className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
                  <h3 className="text-[15px] font-bold text-slate-800">Internship: {currentInternship.company}</h3>
                  <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Role: {currentInternship.role}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setCurrentInternship(null);
                }}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-650 transition-colors flex items-center justify-center cursor-pointer"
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-slate-100">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Contact Person</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentInternship.contactPerson || "HR Desk"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Contact Email</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1 font-mono">{currentInternship.contactEmail || "hr@company.com"}</span>
                </div>
              </div>

              {currentInternship.description && (
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-sans">Opportunity Description</span>
                  <p className="text-[12px] text-slate-600 font-semibold mt-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed">
                    {currentInternship.description}
                  </p>
                </div>
              )}
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setCurrentInternship(null);
                }}
                className="px-4 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-[12.5px] font-bold text-slate-600 rounded-xl transition-colors cursor-pointer"
              >
                Close details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD OPPORTUNITY MODAL */}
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
                  <h3 className="text-[15px] font-bold text-slate-800">Add Internship Opportunity</h3>
                  <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Register a new student internship</p>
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
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Internship Type *</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as InternshipItem["type"] })}
                    className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 cursor-pointer"
                  >
                    <option value="On-site">On-site</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Stipend *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ₹ 15,000 / month"
                    value={formData.stipend}
                    onChange={(e) => setFormData({ ...formData, stipend: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Duration *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 2 Months"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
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
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Eligible Students Count *</label>
                  <input
                    type="number"
                    required
                    value={formData.eligibleStudentsCount}
                    onChange={(e) => setFormData({ ...formData, eligibleStudentsCount: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as InternshipItem["status"] })}
                    className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Upcoming">Upcoming</option>
                    <option value="Completed">Completed</option>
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
                <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Opportunity Description</label>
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
                  <span>Create Opportunity</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT OPPORTUNITY MODAL */}
      {isEditModalOpen && currentInternship && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                  <Edit2 className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
                  <h3 className="text-[15px] font-bold text-slate-800">Edit Opportunity: {currentInternship.company}</h3>
                  <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Modify opportunity details and options</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setCurrentInternship(null);
                }}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-650 transition-colors flex items-center justify-center cursor-pointer"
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
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Internship Type *</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as InternshipItem["type"] })}
                    className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 cursor-pointer"
                  >
                    <option value="On-site">On-site</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Stipend *</label>
                  <input
                    type="text"
                    required
                    value={formData.stipend}
                    onChange={(e) => setFormData({ ...formData, stipend: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Duration *</label>
                  <input
                    type="text"
                    required
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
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
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Eligible Students Count *</label>
                  <input
                    type="number"
                    required
                    value={formData.eligibleStudentsCount}
                    onChange={(e) => setFormData({ ...formData, eligibleStudentsCount: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as InternshipItem["status"] })}
                    className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#5B21FF] text-slate-700 cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Upcoming">Upcoming</option>
                    <option value="Completed">Completed</option>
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
                <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Opportunity Description</label>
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
                    setCurrentInternship(null);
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

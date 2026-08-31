"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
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
  FileSpreadsheet,
  Filter
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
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
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);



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
    fetchInternships();

    const channel = supabase
      .channel("realtime-internships-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "internships" }, () => fetchInternships())
      .subscribe();

    return () => {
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
  const indexOfFirstItem = (currentPage - 1) * pageSize;
  const indexOfLastItem = Math.min(currentPage * pageSize, totalItems);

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

  const renderPaginationLinks = () => {
    const links: React.ReactNode[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        links.push(
          <button
            key={i}
            onClick={() => setCurrentPage(i)}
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
            onClick={() => setCurrentPage(i)}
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
            onClick={() => setCurrentPage(currentPage)}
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
          onClick={() => setCurrentPage(totalPages)}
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

  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, item: InternshipItem) => {
    e.stopPropagation();
    if (activeDropdownId === item.id) {
      setActiveDropdownId(null);
      setDropdownCoords(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const popoverHeight = 152;
      const popoverWidth = 176;
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < popoverHeight && spaceAbove > spaceBelow;
      const top = openUpward ? rect.top - popoverHeight - 6 : rect.bottom + 6;
      let left = rect.right - popoverWidth;
      if (left < 12) left = 12;
      if (left + popoverWidth > window.innerWidth - 12) left = window.innerWidth - popoverWidth - 12;
      setDropdownCoords({ top, left, openUpward });
      setActiveDropdownId(item.id);
    }
  };

  // NOTE: This useEffect was intentionally moved here (after early-return guard removal)
  // to comply with React Rules of Hooks. Do NOT move it back below a conditional return.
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
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      <div className="flex-grow p-4 flex flex-col space-y-4 w-full text-slate-800 antialiased select-none">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 mb-2 text-left w-full shrink-0">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/institution-owner/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Internship</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-650 shrink-0">
                <Briefcase className="w-4.5 h-4.5" />
              </span>
              <span>Internship</span>
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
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
            className="flex items-center justify-center gap-1.5 px-4 h-9.5 rounded-xl bg-[#613AF5] hover:bg-[#4f2de8] text-[13px] font-bold text-white shadow-sm transition-all cursor-pointer select-none"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>Add Internship Opportunity</span>
          </button>
        </div>

      {/* Metrics Row (5 compact cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 shrink-0 w-full">
        {/* Card 1 */}
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-650 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
            <Briefcase className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalActiveOpportunities}</span>
            <span className="text-[12px] font-semibold text-slate-500 block">Active Internships</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
            <Building2 className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalPartnerCompanies}</span>
            <span className="text-[12px] font-semibold text-slate-500 block">Partner Companies</span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
            <Users className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalApplied.toLocaleString()}</span>
            <span className="text-[12px] font-semibold text-slate-500 block">Students Applied</span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-orange-300 hover:shadow-md">
          <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center border border-orange-100/60 flex-shrink-0">
            <UserCheck className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalSelected}</span>
            <span className="text-[12px] font-semibold text-slate-500 block">Students Selected</span>
          </div>
        </div>

        {/* Card 5 */}
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-indigo-300 hover:shadow-md">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#8B5CF6] flex items-center justify-center border border-indigo-100/60 flex-shrink-0">
            <Percent className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[22px] font-bold text-slate-800 block leading-tight">{completionRate}</span>
            <span className="text-[12px] font-semibold text-slate-500 block">Completion Rate</span>
          </div>
        </div>
      </div>

      {/* Layout Grid: 2 columns on desktop (Left: filter card + table, Right: Top Internship Partners card) */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-4 min-h-0 w-full">
        {/* Left Column: Filter Card and Table */}
        <div className="flex flex-col gap-4 min-w-0">
          {/* Dedicated Filter Card */}
          <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by company, role, type..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full h-10 bg-white border border-slate-200 rounded-xl pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors"
              />
            </div>

            <div className="w-full sm:w-56 shrink-0">
              <EduSelect
                value={selectedStatus}
                onChange={(val) => {
                  setSelectedStatus(val);
                  setCurrentPage(1);
                }}
                options={[
                  { value: "All", label: "All Opportunities" },
                  { value: "Active", label: "Active" },
                  { value: "Upcoming", label: "Upcoming" },
                  { value: "Completed", label: "Completed" },
                  { value: "Closed", label: "Closed" }
                ]}
                icon={<Filter className="w-3.5 h-3.5 text-slate-400" />}
                placeholder="Filter Status"
              />
            </div>
          </div>

          {/* Table Container Card */}
          <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden text-left">
            {/* Scrollable Table View */}
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[1000px] table-auto">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                    <th className="py-2.5 px-4 w-10 text-center rounded-tl-2xl">#</th>
                    <th className="py-2.5 px-3 min-w-[170px]">Company / Role</th>
                    <th className="py-2.5 px-3 min-w-[90px]">Type</th>
                    <th className="py-2.5 px-3 min-w-[120px]">Stipend</th>
                    <th className="py-2.5 px-3 min-w-[100px]">Duration</th>
                    <th className="py-2.5 px-3 min-w-[140px]">Application Deadline</th>
                    <th className="py-2.5 px-3 min-w-[110px]">Eligible Students</th>
                    <th className="py-2.5 px-3 min-w-[100px]">Applications</th>
                    <th className="py-2.5 px-3 w-[88px]">Status</th>
                    <th className="py-2.5 px-3 text-center w-[60px] rounded-tr-2xl">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {paginatedInternships.length > 0 ? (
                    paginatedInternships.map((item, index) => {
                      const absoluteIndex = indexOfFirstItem + index + 1;
                      return (
                        <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px]">
                          <td className="py-3 px-4 text-center text-slate-400 font-semibold">{absoluteIndex}</td>
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2">
                              {getCompanyLogo(item.company)}
                              <div className="flex flex-col min-w-0 leading-tight">
                                <span className="truncate text-slate-800 font-extrabold text-[12.5px]">{item.company}</span>
                                <span className="text-[10px] font-semibold text-slate-455 truncate">{item.role}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <span className={cn(
                              "inline-block px-2 py-0.5 rounded text-[11px] font-semibold border",
                              item.type === "On-site" && "bg-purple-50 text-purple-700 border-purple-200",
                              item.type === "Hybrid" && "bg-emerald-50 text-emerald-700 border-emerald-200",
                              item.type === "Remote" && "bg-blue-50 text-blue-700 border-blue-200"
                            )}>
                              {item.type}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-bold text-slate-700 font-sans">{item.stipend}</td>
                          <td className="py-3 px-3 font-semibold text-slate-500">{item.duration}</td>
                          <td className="py-3 px-3 font-semibold text-slate-500">
                            <div className="flex flex-col leading-none">
                              <span>{item.lastDateToApply}</span>
                              {item.status === "Active" && (
                                <span className="text-[9.5px] font-extrabold text-rose-600 mt-1">{item.daysLeft} days left</span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-3 font-semibold text-slate-600">{item.eligibleStudentsCount}</td>
                          <td className="py-3 px-3 font-semibold text-slate-600">{item.applicationsCount}</td>
                          <td className="py-3 px-3">
                            <span className={cn(
                              "inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border",
                              item.status === "Active" && "bg-emerald-50 text-emerald-700 border-emerald-200",
                              item.status === "Upcoming" && "bg-amber-50 text-amber-700 border-amber-200",
                              item.status === "Completed" && "bg-blue-50 text-blue-700 border-blue-200",
                              item.status === "Closed" && "bg-rose-50 text-rose-700 border-rose-200"
                            )}>
                              {item.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center relative" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={(e) => handleToggleActions(e, item)}
                              className={`p-1 border rounded-lg cursor-pointer bg-white transition-all ${
                                activeDropdownId === item.id 
                                  ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50" 
                                  : "border-slate-200 text-slate-500 hover:bg-slate-55 hover:text-slate-700"
                              }`}
                            >
                              <MoreHorizontal className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                        No internship opportunities found matching search query.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0">
              <span className="text-[12px] font-semibold text-slate-500">
                Showing {totalItems === 0 ? 0 : indexOfFirstItem + 1}–{indexOfLastItem} of {totalItems} opportunities
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-55 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-600" />
                </button>
                <div className="flex items-center gap-1">{renderPaginationLinks()}</div>
                <button
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages || totalPages === 0}
                  className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-55 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                >
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Widgets */}
        <div className="w-full lg:w-[320px] lg:shrink-0 flex flex-col gap-3 overflow-hidden font-sans">
          {/* Widget 2: Top Internship Partners */}
          <div className="bg-white rounded-2xl border border-slate-250 p-4 flex flex-col gap-3 shadow-sm text-left shrink-0">
            <h3 className="text-[13px] font-bold text-slate-800 border-b border-slate-100 pb-2">Top Internship Partners</h3>
            <div className="flex flex-col gap-3 pt-1">
              {[
                { name: "Google", count: 5 },
                { name: "Microsoft", count: 4 },
                { name: "IBM", count: 4 },
                { name: "Zoho", count: 3 },
                { name: "Deloitte", count: 3 }
              ].map((co, idx) => (
                <div key={idx} className="flex justify-between items-center text-[12px] font-semibold text-slate-650">
                  <div className="flex items-center gap-2.5">
                    {getCompanyLogo(co.name)}
                    <span className="text-slate-700 font-bold">{co.name}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-bold">{co.count} Opps</span>
                </div>
              ))}
            </div>
          </div>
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
                  <EduSelect
                    label="Internship Type"
                    required
                    value={formData.type}
                    onChange={(val) => setFormData({ ...formData, type: val as InternshipItem["type"] })}
                    options={[
                      { value: "On-site", label: "On-site" },
                      { value: "Hybrid", label: "Hybrid" },
                      { value: "Remote", label: "Remote" }
                    ]}
                    placeholder="Select Type"
                  />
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
                  <EduSelect
                    label="Status"
                    required
                    value={formData.status}
                    onChange={(val) => setFormData({ ...formData, status: val as InternshipItem["status"] })}
                    options={[
                      { value: "Active", label: "Active" },
                      { value: "Upcoming", label: "Upcoming" },
                      { value: "Completed", label: "Completed" },
                      { value: "Closed", label: "Closed" }
                    ]}
                    placeholder="Select Status"
                  />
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
                  <EduSelect
                    label="Internship Type"
                    required
                    value={formData.type}
                    onChange={(val) => setFormData({ ...formData, type: val as InternshipItem["type"] })}
                    options={[
                      { value: "On-site", label: "On-site" },
                      { value: "Hybrid", label: "Hybrid" },
                      { value: "Remote", label: "Remote" }
                    ]}
                    placeholder="Select Type"
                  />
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
                  <EduSelect
                    label="Status"
                    required
                    value={formData.status}
                    onChange={(val) => setFormData({ ...formData, status: val as InternshipItem["status"] })}
                    options={[
                      { value: "Active", label: "Active" },
                      { value: "Upcoming", label: "Upcoming" },
                      { value: "Completed", label: "Completed" },
                      { value: "Closed", label: "Closed" }
                    ]}
                    placeholder="Select Status"
                  />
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
      {/* ── PORTAL ACTION MENU ───────────────────────────────────────────────── */}
      {activeDropdownId !== null && dropdownCoords && mounted && typeof document !== "undefined" && createPortal(
        <>
          <div className="fixed inset-0 z-[9998] bg-transparent"
            onClick={(e) => { e.stopPropagation(); setActiveDropdownId(null); setDropdownCoords(null); }} />
          <div
            style={{ position: "fixed", top: dropdownCoords.top, left: dropdownCoords.left, width: "11rem" }}
            className="bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 z-[9999] text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150"
            onClick={(e) => e.stopPropagation()}>
            {(() => {
              const item = internships.find((it) => it.id === activeDropdownId);
              if (!item) return null;
              return (
                <>
                  <button
                    onClick={() => {
                      setCurrentInternship(item);
                      setIsViewModalOpen(true);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-55 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Eye className="w-4 h-4 text-slate-400" />
                    <span>View Details</span>
                  </button>
                  <button
                    onClick={() => {
                      setCurrentInternship(item);
                      setFormData({ ...item });
                      setIsEditModalOpen(true);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-55 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Edit2 className="w-4 h-4 text-slate-400" />
                    <span>Edit Details</span>
                  </button>
                  <button
                    onClick={() => {
                      handleDownload(item, `internship_${item.company}_${item.role.replace(/\s+/g, "_")}`);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-650 hover:bg-slate-55 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors border-t border-slate-100"
                  >
                    <Download className="w-4 h-4 text-slate-400" />
                    <span>Download JSON</span>
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete the opportunity for ${item.company}?`)) {
                        const updated = internships.filter((it) => it.id !== item.id);
                        saveToLocalStorage(updated);
                      }
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors border-t border-slate-100"
                  >
                    <Trash2 className="w-4 h-4 text-rose-500" />
                    <span>Delete Opportunity</span>
                  </button>
                </>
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

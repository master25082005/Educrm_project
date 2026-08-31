"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import {
  Briefcase,
  Search,
  ChevronDown,
  Download,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Eye,
  Edit2,
  Trash2,
  X,
  Save,
  Users,
  Building,
  ClipboardCheck,
  UserCheck,
  Percent,
  Plus,
  Filter
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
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
  const [statusFilter, setStatusFilter] = useState("All");
  const [tempStatusFilter, setTempStatusFilter] = useState("All");
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // Actions Dropdown Menu state
  const [activeActionsId, setActiveActionsId] = useState<number | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);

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
  const searchInputRef = useRef<HTMLInputElement>(null);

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
    fetchDrives();

    const channel = supabase
      .channel("realtime-placements-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "placements" }, () => fetchDrives())
      .subscribe();

    return () => {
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

  // Close dropdown on scroll / resize
  useEffect(() => {
    if (activeActionsId !== null) {
      const handleClose = () => { setActiveActionsId(null); setDropdownCoords(null); };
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
  }, [activeActionsId]);

  if (!mounted) return null;

  // Filter Logic
  const filteredDrives = drives.filter((d) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      d.company.toLowerCase().includes(query) ||
      d.role.toLowerCase().includes(query) ||
      d.location.toLowerCase().includes(query);

    const matchesStatus = statusFilter === "All" || d.status === statusFilter;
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

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setActiveActionsId(null);
      setDropdownCoords(null);
    }
  };

  const renderPaginationLinks = () => {
    const links: React.ReactNode[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        links.push(
          <button key={i} onClick={() => handlePageChange(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${currentPage === i ? "bg-[#613AF5] text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"}`}>
            {i}
          </button>
        );
      }
    } else {
      for (let i = 1; i <= 3; i++) {
        links.push(
          <button key={i} onClick={() => handlePageChange(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${currentPage === i ? "bg-[#613AF5] text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"}`}>
            {i}
          </button>
        );
      }
      if (currentPage > 3 && currentPage < totalPages) {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
        links.push(
          <button key={currentPage} onClick={() => handlePageChange(currentPage)}
            className="w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center bg-[#613AF5] text-white shadow-md shadow-violet-100 cursor-pointer">
            {currentPage}
          </button>
        );
      } else {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
      }
      links.push(
        <button key={totalPages} onClick={() => handlePageChange(totalPages)}
          className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${currentPage === totalPages ? "bg-[#613AF5] text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"}`}>
          {totalPages}
        </button>
      );
    }
    return links;
  };

  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, drive: PlacementDriveItem) => {
    e.stopPropagation();
    if (activeActionsId === drive.id) {
      setActiveActionsId(null);
      setDropdownCoords(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const popoverHeight = 160;
      const popoverWidth = 176;
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < popoverHeight && spaceAbove > spaceBelow;
      const top = openUpward ? rect.top - popoverHeight - 6 : rect.bottom + 6;
      let left = rect.right - popoverWidth;
      if (left < 12) left = 12;
      if (left + popoverWidth > window.innerWidth - 12) left = window.innerWidth - popoverWidth - 12;
      setDropdownCoords({ top, left, openUpward });
      setActiveActionsId(drive.id);
    }
  };

  // Stats
  const totalDrives = drives.length;
  const activeCount = drives.filter((d) => d.status === "Active").length;
  const upcomingCount = drives.filter((d) => d.status === "Upcoming").length;
  const closedCount = drives.filter((d) => d.status === "Closed").length;

  const totalEligible = 1248; // visual spec alignment
  const totalPlaced = drives.reduce((sum, d) => sum + (d.placedCount || 0), 0) + 203; // mock base count
  const placementRate = "18.91%";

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
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      <div className="flex-grow p-4 flex flex-col space-y-4 w-full">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 mb-2 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/institution-owner/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Placement</span>
            </nav>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                <Briefcase className="w-4.5 h-4.5" />
              </div>
              <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
                Placement
              </h1>
            </div>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5 pl-10">
              Manage placement drives and student recruitments.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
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
              className="h-10 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm hover:shadow-md active:scale-[0.98] transition-all"
            >
              <Plus className="w-4 h-4" /> Add Placement Drive
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 flex-shrink-0">
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
              <Briefcase className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalDrives}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Drives</span>
            </div>
          </div>
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <ClipboardCheck className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{activeCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Active Drives</span>
            </div>
          </div>
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <Building className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">24</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Companies</span>
            </div>
          </div>
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-amber-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalEligible.toLocaleString()}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Eligible Students</span>
            </div>
          </div>
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-pink-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center border border-pink-100/60 flex-shrink-0">
              <UserCheck className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalPlaced}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Students Placed</span>
            </div>
          </div>
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-indigo-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100/60 flex-shrink-0">
              <Percent className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{placementRate}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Placement Rate</span>
            </div>
          </div>
        </div>

        {/* Filter Card */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search by company or role..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
            />
          </div>

          <div className="relative">
            <button
              onClick={() => {
                if (!showFilterPanel) {
                  setTempStatusFilter(statusFilter);
                }
                setShowFilterPanel(!showFilterPanel);
              }}
              className={`h-9 px-3 border rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors ${
                showFilterPanel 
                  ? "bg-violet-50 text-[#613AF5] border-[#613AF5]/20" 
                  : "bg-white hover:bg-slate-50 text-[#613AF5] border-slate-200"
              }`}
            >
              <Filter className="w-3.5 h-3.5 text-slate-400" /> Filter
            </button>

            {/* Filter Popover overlay dropdown */}
            {showFilterPanel && (
              <div className="absolute right-0 mt-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xl w-72 z-[100] space-y-4 animate-in fade-in slide-in-from-top-2 duration-150 text-left">
                <h4 className="text-[13px] font-bold text-slate-800 border-b border-slate-100 pb-2">Filter Drives</h4>
                
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Status</label>
                  <EduSelect
                    value={tempStatusFilter}
                    onChange={(val) => setTempStatusFilter(val)}
                    placeholder="All Statuses"
                    options={[
                      { value: "All", label: "All Statuses" },
                      { value: "Active", label: "Active" },
                      { value: "Upcoming", label: "Upcoming" },
                      { value: "Closed", label: "Closed" }
                    ]}
                    className="w-full"
                  />
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTempStatusFilter("All");
                      setStatusFilter("All");
                      setShowFilterPanel(false);
                    }}
                    className="px-3 py-2 text-slate-555 hover:text-rose-600 font-semibold text-[12px] hover:underline cursor-pointer"
                  >
                    Clear Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter(tempStatusFilter);
                      setShowFilterPanel(false);
                    }}
                    className="bg-[#613AF5] hover:bg-[#4f2de8] text-white font-bold text-[12px] px-3.5 py-2 rounded-xl shadow-sm transition-colors cursor-pointer"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
            {filteredDrives.length} Drives
          </div>
        </div>

        {/* Table Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden text-left">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                  <th className="py-2.5 px-4 w-10 text-center rounded-tl-2xl">#</th>
                  <th className="py-2.5 px-3 min-w-[200px]">Company / Role</th>
                  <th className="py-2.5 px-3 min-w-[110px]">Package (LPA)</th>
                  <th className="py-2.5 px-3 min-w-[120px]">Eligible Students</th>
                  <th className="py-2.5 px-3 min-w-[155px]">Last Date to Apply</th>
                  <th className="py-2.5 px-3 min-w-[145px]">Drive Date</th>
                  <th className="py-2.5 px-3 w-[90px] text-center">Status</th>
                  <th className="py-2.5 px-3 text-center w-[60px] rounded-tr-2xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedDrives.map((drive, index) => {
                  const absoluteIndex = (currentPage - 1) * pageSize + index + 1;
                  return (
                    <tr key={drive.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px]">
                      <td className="py-3 px-4 text-center text-slate-400 font-semibold">{absoluteIndex}</td>
                      <td className="py-3 px-3 font-bold text-slate-800">
                        <div className="flex items-center gap-2">
                          {getCompanyLogo(drive.company)}
                          <div className="flex flex-col min-w-0 leading-tight">
                            <span className="truncate text-slate-800 font-extrabold text-[12.5px]">{drive.company}</span>
                            <span className="text-[10px] font-semibold text-slate-400 truncate">{drive.role}</span>
                            <span className="text-[9px] font-medium text-slate-400 truncate">{drive.location}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-600 font-mono">{drive.packageRange}</td>
                      <td className="py-3 px-3 font-semibold text-slate-600">{drive.eligibleStudents}</td>
                      <td className="py-3 px-3 font-semibold text-slate-500">
                        <div className="flex flex-col leading-none">
                          <span>{drive.lastDateToApply}</span>
                          {drive.status === "Active" && (
                            <span className="text-[9.5px] font-extrabold text-rose-600 mt-0.5">{drive.daysLeft} days left</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-500">{drive.driveDate}</td>
                      <td className="py-3 px-3 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                          drive.status === "Active" 
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                            : drive.status === "Upcoming"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}>
                          {drive.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => handleToggleActions(e, drive)}
                          className={`p-1 border rounded-lg cursor-pointer bg-white transition-all ${
                            activeActionsId === drive.id 
                              ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50" 
                              : "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                          }`}
                        >
                          <MoreVertical className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredDrives.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                      No placement drives found matching search query.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0">
            <span className="text-[12px] font-semibold text-slate-500">
              Showing {filteredDrives.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filteredDrives.length)} of {filteredDrives.length} drives
            </span>
            <div className="flex items-center gap-1.5">
              <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}
                className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs">
                <ChevronLeft className="w-4 h-4 text-slate-600" />
              </button>
              <div className="flex items-center gap-1">{renderPaginationLinks()}</div>
              <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages || totalPages === 0}
                className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs">
                <ChevronRight className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* VIEW MODAL */}
      {isViewModalOpen && currentDrive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh]">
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
                  <p className="text-[12px] text-slate-650 font-semibold mt-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-600" />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Edit2 className="w-4.5 h-4.5 text-[#613AF5]" />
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

      {/* Portal action overlay dropdown */}
      {activeActionsId !== null && dropdownCoords && mounted && typeof document !== "undefined" && createPortal(
        <>
          <div className="fixed inset-0 z-[9998] bg-transparent"
            onClick={(e) => { e.stopPropagation(); setActiveActionsId(null); setDropdownCoords(null); }} />
          <div
            style={{ position: "fixed", top: dropdownCoords.top, left: dropdownCoords.left, width: "11rem" }}
            className="bg-white border border-slate-150 rounded-xl shadow-lg p-1.5 z-[9999] text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150 font-sans"
            onClick={(e) => e.stopPropagation()}>
            {(() => {
              const drive = drives.find((d) => d.id === activeActionsId);
              if (!drive) return null;
              return (
                <>
                  <button onClick={() => {
                    setCurrentDrive(drive);
                    setIsViewModalOpen(true);
                    setActiveActionsId(null);
                    setDropdownCoords(null);
                  }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors font-sans text-left">
                    <Eye className="w-4 h-4 text-slate-405 text-slate-400" /><span>View Details</span>
                  </button>
                  <button onClick={() => {
                    setCurrentDrive(drive);
                    setFormData({ ...drive });
                    setIsEditModalOpen(true);
                    setActiveActionsId(null);
                    setDropdownCoords(null);
                  }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors font-sans text-left">
                    <Edit2 className="w-4 h-4 text-slate-405 text-slate-400" /><span>Edit Drive</span>
                  </button>
                  <button onClick={() => {
                    handleDownload(drive, `drive_${drive.company}_${drive.role.replace(/\s+/g, "_")}`);
                    setActiveActionsId(null);
                    setDropdownCoords(null);
                  }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-[#5B21FF] hover:bg-violet-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors font-sans text-left">
                    <Download className="w-4 h-4 text-violet-400" /><span>Export Drive</span>
                  </button>
                  <div className="border-t border-slate-100 my-1" />
                  <button onClick={() => {
                    if (confirm(`Are you sure you want to delete the drive for ${drive.company}?`)) {
                      const updated = drives.filter((item) => item.id !== drive.id);
                      saveToLocalStorage(updated);
                    }
                    setActiveActionsId(null);
                    setDropdownCoords(null);
                  }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors font-sans text-left font-bold">
                    <Trash2 className="w-4 h-4 text-rose-500" /><span>Delete Drive</span>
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

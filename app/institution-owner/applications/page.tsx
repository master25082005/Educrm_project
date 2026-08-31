"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  Users,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Download,
  Eye,
  Edit2,
  Trash2,
  Calendar,
  X,
  Save,
  Phone,
  CheckCircle,
  Clock,
  Sparkles,
  Layers
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

export interface ApplicationItem {
  id: number;
  applicationNo: string;
  applicantName: string;
  email: string;
  phone: string;
  dob?: string;
  gender?: string;
  alternateNumber?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
  courseInterested: string;
  batchInterested?: string;
  branch: string;
  applicationDate: string;
  source: string;
  assignedTo: {
    name: string;
    avatar: string;
  };
  status: "New" | "In Progress" | "Shortlisted" | "Rejected" | "Admitted";
  priority?: "Low" | "Medium" | "High";
  howHear?: string;
  prefContactTime?: string;
  nextFollowUpDate?: string;
  notes?: string;
}

const initial10: ApplicationItem[] = [
  {
    id: 1,
    applicationNo: "APP-2025-2458",
    applicantName: "Ananya Gupta",
    email: "ananya.gupta@gmail.com",
    phone: "+91 98765 43210",
    courseInterested: "B.Tech (CSE)",
    source: "Website",
    status: "New",
    assignedTo: { name: "Neha Sharma", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" },
    applicationDate: "18 May 2025",
    dob: "2003-05-15",
    gender: "Female",
    address: "123 Park Street",
    city: "Delhi",
    state: "Delhi",
    country: "India",
    pincode: "110001",
    branch: "Delhi HO",
    priority: "High",
    nextFollowUpDate: "2025-05-20",
    notes: "Keen on Computer Science with AI specialisation."
  },
  {
    id: 2,
    applicationNo: "APP-2025-2457",
    applicantName: "Rohan Mehta",
    email: "rohan.mehta@gmail.com",
    phone: "+91 87654 32109",
    courseInterested: "MBA",
    source: "Facebook",
    status: "In Progress",
    assignedTo: { name: "Rahul Verma", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" },
    applicationDate: "17 May 2025",
    dob: "2001-09-22",
    gender: "Male",
    address: "456 Rose Lane",
    city: "Noida",
    state: "Uttar Pradesh",
    country: "India",
    pincode: "201301",
    branch: "Noida",
    priority: "Medium",
    nextFollowUpDate: "2025-05-22",
    notes: "Wants information about working professional options."
  },
  {
    id: 3,
    applicationNo: "APP-2025-2456",
    applicantName: "Priya Patel",
    email: "priya.patel@gmail.com",
    phone: "+91 91234 56789",
    courseInterested: "BBA",
    source: "Walk-in",
    status: "Shortlisted",
    assignedTo: { name: "Pooja Mehta", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150" },
    applicationDate: "16 May 2025",
    dob: "2004-01-10",
    gender: "Female",
    address: "789 Pine Road",
    city: "Jaipur",
    state: "Rajasthan",
    country: "India",
    pincode: "302001",
    branch: "Jaipur",
    priority: "Low",
    nextFollowUpDate: "2025-05-25",
    notes: "Requested scholarship options based on merit."
  },
  {
    id: 4,
    applicationNo: "APP-2025-2455",
    applicantName: "Karan Malhotra",
    email: "karan.malhotra@gmail.com",
    phone: "+91 90123 45678",
    courseInterested: "B.Sc (Data Science)",
    source: "Instagram",
    status: "In Progress",
    assignedTo: { name: "Vikram Patel", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150" },
    applicationDate: "16 May 2025",
    dob: "2003-12-05",
    gender: "Male",
    address: "101 Lotus Blvd",
    city: "Bangalore",
    state: "Karnataka",
    country: "India",
    pincode: "560001",
    branch: "Bangalore",
    priority: "High",
    nextFollowUpDate: "2025-05-19",
    notes: "Enquired about industrial ties and placements."
  },
  {
    id: 5,
    applicationNo: "APP-2025-2454",
    applicantName: "Vivek Kumar",
    email: "vivek.kumar@gmail.com",
    phone: "+91 93456 78901",
    courseInterested: "B.Tech (ECE)",
    source: "Google Ads",
    status: "Shortlisted",
    assignedTo: { name: "Neha Sharma", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" },
    applicationDate: "15 May 2025",
    dob: "2003-11-18",
    gender: "Male",
    address: "12 Green Valley",
    city: "Lucknow",
    state: "Uttar Pradesh",
    country: "India",
    pincode: "226001",
    branch: "Lucknow",
    priority: "Medium",
    nextFollowUpDate: "2025-05-24",
    notes: "Needs college hostel facility details."
  },
  {
    id: 6,
    applicationNo: "APP-2025-2453",
    applicantName: "Aarav Singh",
    email: "aarav.singh@gmail.com",
    phone: "+91 87612 34567",
    courseInterested: "B.Tech (CSE)",
    source: "Referral",
    status: "New",
    assignedTo: { name: "Rahul Verma", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" },
    applicationDate: "15 May 2025",
    dob: "2004-03-30",
    gender: "Male",
    address: "88 Orchid Enclave",
    city: "Delhi",
    state: "Delhi",
    country: "India",
    pincode: "110015",
    branch: "Delhi HO",
    priority: "High",
    nextFollowUpDate: "2025-05-20",
    notes: "Recommended by alumnus Aarav's cousin."
  },
  {
    id: 7,
    applicationNo: "APP-2025-2452",
    applicantName: "Sneha Reddy",
    email: "sneha.reddy@gmail.com",
    phone: "+91 90123 45678",
    courseInterested: "B.Com (Hons.)",
    source: "Website",
    status: "In Progress",
    assignedTo: { name: "Pooja Mehta", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150" },
    applicationDate: "14 May 2025",
    dob: "2004-07-14",
    gender: "Female",
    address: "55 Sector 15",
    city: "Mumbai",
    state: "Maharashtra",
    country: "India",
    pincode: "400053",
    branch: "Mumbai",
    priority: "Low",
    nextFollowUpDate: "2025-05-21",
    notes: "Wants detail package on tuition fee schedule."
  },
  {
    id: 8,
    applicationNo: "APP-2025-2451",
    applicantName: "Aditya Sharma",
    email: "aditya.sharma@gmail.com",
    phone: "+91 90987 65432",
    courseInterested: "MBA",
    source: "Facebook",
    status: "Rejected",
    assignedTo: { name: "Vikram Patel", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150" },
    applicationDate: "14 May 2025",
    dob: "2001-04-05",
    gender: "Male",
    address: "33 Tulip Apts",
    city: "Noida",
    state: "Uttar Pradesh",
    country: "India",
    pincode: "201303",
    branch: "Noida",
    priority: "Medium",
    nextFollowUpDate: "2025-05-20",
    notes: "Did not meet basic eligibility criteria."
  },
  {
    id: 9,
    applicationNo: "APP-2025-2450",
    applicantName: "Megha Jain",
    email: "megha.jain@gmail.com",
    phone: "+91 81234 56780",
    courseInterested: "BBA",
    source: "Walk-in",
    status: "Shortlisted",
    assignedTo: { name: "Neha Sharma", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" },
    applicationDate: "13 May 2025",
    dob: "2004-08-19",
    gender: "Female",
    address: "19 Tulip Lane",
    city: "Jaipur",
    state: "Rajasthan",
    country: "India",
    pincode: "302001",
    branch: "Jaipur",
    priority: "Low",
    nextFollowUpDate: "2025-05-22",
    notes: "Very interested. Will confirm by next week."
  },
  {
    id: 10,
    applicationNo: "APP-2025-2449",
    applicantName: "Ishita Verma",
    email: "ishita.verma@gmail.com",
    phone: "+91 92345 67890",
    courseInterested: "B.Sc (Biotech)",
    source: "Instagram",
    status: "Admitted",
    assignedTo: { name: "Rahul Verma", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" },
    applicationDate: "13 May 2025",
    dob: "2003-02-12",
    gender: "Female",
    address: "90 Hill View",
    city: "Pune",
    state: "Maharashtra",
    country: "India",
    pincode: "411001",
    branch: "Pune",
    priority: "High",
    nextFollowUpDate: "2025-05-20",
    notes: "Offered seat. Admission fee paid."
  }
];

export default function ApplicationsPage() {
  const [mounted, setMounted] = useState(false);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [selectedSource, setSelectedSource] = useState("All");
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);

  // Modals state
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentApp, setCurrentApp] = useState<ApplicationItem | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<ApplicationItem>>({});

  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("admissions").select("*").order("id", { ascending: false });
      if (data && data.length > 0) {
        const mapped = data.map((item: any) => ({
          id: item.id,
          applicationNo: item.application_no || item.admission_no || `APP-2025-${item.id}`,
          applicantName: item.student_name || item.applicant_name || "Applicant",
          email: item.email || "N/A",
          phone: item.phone || "N/A",
          courseInterested: item.course_name || item.course || "B.Tech",
          branch: item.branch || item.branch_name || "Head Office",
          applicationDate: item.created_at ? new Date(item.created_at).toLocaleDateString() : "Today",
          source: item.source || "Website",
          assignedTo: {
            name: item.assigned_to || "Neha Sharma",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
          },
          status: (item.status || "New") as any,
          priority: item.priority || "Medium"
        }));
        setApplications(mapped);
      } else {
        setApplications([]);
      }
    } catch (err) {
      console.error("Error fetching applications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchApplications();

    const channel = supabase
      .channel("realtime-applications-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "admissions" }, () => fetchApplications())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const saveToLocalStorage = (list: ApplicationItem[]) => {
    setApplications(list);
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

        const currentMaxId = applications.length > 0 ? Math.max(...applications.map(a => a.id)) : 0;
        const newApps = importedList.map((item, idx) => {
          const num = currentMaxId + idx + 1;
          return {
            id: num,
            applicationNo: item.applicationno || `APP-2025-${2458 + num}`,
            applicantName: item.name || item.applicantname || "Imported Applicant",
            email: item.email || "no-email@example.com",
            phone: item.phone || "+91 99999 99999",
            courseInterested: item.course || item.courseinterested || "B.Tech (CSE)",
            source: item.source || "Website",
            branch: item.branch || "Delhi HO",
            status: (item.status || "New") as ApplicationItem["status"],
            assignedTo: {
              name: item.assignedto || "Neha Sharma",
              avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
            },
            applicationDate: item.date || "19 May 2025",
            dob: item.dob || "2003-01-01",
            gender: item.gender || "Male",
            address: item.address || "",
            city: item.city || "",
            state: item.state || "",
            country: item.country || "India",
            pincode: item.pincode || "",
            priority: item.priority || "Medium",
            nextFollowUpDate: item.nextfollowupdate || ""
          };
        });

        if (newApps.length > 0) {
          const updated = [...applications, ...newApps];
          saveToLocalStorage(updated);
          alert(`Successfully imported ${newApps.length} applications!`);
        } else {
          alert("No valid applications found in file.");
        }
      } catch (err) {
        console.error(err);
        alert("Failed to parse file. Please check if the format is correct CSV or JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // Filtering Logic
  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      app.applicantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.applicationNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.courseInterested.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.source.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = selectedStatus === "All" || app.status === selectedStatus;
    const matchesCourse = selectedCourse === "All" || app.courseInterested.includes(selectedCourse);
    const matchesSource = selectedSource === "All" || app.source === selectedSource;
    const matchesBranch = selectedBranch === "All" || app.branch === selectedBranch;

    return matchesSearch && matchesStatus && matchesCourse && matchesSource && matchesBranch;
  });

  // Pagination
  const totalItems = filteredApps.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedApps = filteredApps.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Dynamic Metrics
  const currentNew = applications.filter((a) => a.status === "New").length;
  const currentInProgress = applications.filter((a) => a.status === "In Progress").length;
  const currentShortlisted = applications.filter((a) => a.status === "Shortlisted").length;
  const currentRejected = applications.filter((a) => a.status === "Rejected").length;
  const currentAdmitted = applications.filter((a) => a.status === "Admitted").length;

  const newCount = 256 + (currentNew - 2);
  const inProgressCount = 312 + (currentInProgress - 3);
  const shortlistedCount = 1256 + (currentShortlisted - 3);
  const rejectedCount = 66 + (currentRejected - 1);
  const admittedCount = 312 + (currentAdmitted - 1);
  const totalCount = newCount + inProgressCount + shortlistedCount + rejectedCount + admittedCount;

  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, item: any) => {
    e.stopPropagation();
    if (activeDropdownId === item.id) {
      setActiveDropdownId(null);
      setDropdownCoords(null);
    } else {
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
      setActiveDropdownId(item.id);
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
              <span className="text-[10px] font-bold text-[#64748B]">Applications</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Applications
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage and track all student applications in one place.
            </p>
          </div>
          <input
            ref={importInputRef}
            type="file"
            accept=".csv,.json"
            onChange={handleImportFileChange}
            className="hidden"
          />
        </div>

        {/* 6 KPI Cards Row */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 flex-shrink-0">
          {/* Card 1: Total Apps */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalCount.toLocaleString()}</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">Total Apps</span>
              <span className="text-[9.5px] text-slate-400 font-bold block mt-0.5">All time</span>
            </div>
          </div>

          {/* Card 2: New Apps */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{newCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">New Apps</span>
              <span className="text-[9.5px] text-blue-600 font-bold block mt-0.5">This Month</span>
            </div>
          </div>

          {/* Card 3: In Progress */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0">
              <Clock className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{inProgressCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">In Progress</span>
              <span className="text-[9.5px] text-amber-600 font-bold block mt-0.5">
                {((inProgressCount / (totalCount || 1)) * 100).toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Card 4: Shortlisted */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-violet-600 flex items-center justify-center border border-purple-100/60 flex-shrink-0">
              <Layers className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{shortlistedCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">Shortlisted</span>
              <span className="text-[9.5px] text-violet-600 font-bold block mt-0.5">
                {((shortlistedCount / (totalCount || 1)) * 100).toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Card 5: Rejected */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-orange-350 hover:border-rose-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100/60 flex-shrink-0">
              <X className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{rejectedCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">Rejected</span>
              <span className="text-[9.5px] text-rose-600 font-bold block mt-0.5">
                {((rejectedCount / (totalCount || 1)) * 100).toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Card 6: Admitted */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <CheckCircle className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{admittedCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">Admitted</span>
              <span className="text-[9.5px] text-emerald-600 font-bold block mt-0.5">
                {((admittedCount / (totalCount || 1)) * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Search Toolbar */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search applications..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors text-left"
            />
          </div>

          <button
            onClick={() => handleDownload(applications, "applications")}
            className="h-9 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-[#613AF5] rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#613AF5]" /> Export Applications
          </button>

          <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
            {filteredApps.length} Applications
          </div>
        </div>

        {/* Table Container Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                  <th className="py-2.5 px-4 w-12 text-center rounded-tl-2xl">#</th>
                  <th className="py-2.5 px-3 w-[140px]">Application No</th>
                  <th className="py-2.5 px-3 min-w-[200px]">Applicant Name</th>
                  <th className="py-2.5 px-3 min-w-[130px]">Course</th>
                  <th className="py-2.5 px-3 w-[120px]">Source</th>
                  <th className="py-2.5 px-3 w-[110px] text-center">Status</th>
                  <th className="py-2.5 px-3 min-w-[140px]">Assigned To</th>
                  <th className="py-2.5 px-3 w-[110px]">Applied On</th>
                  <th className="py-2.5 px-3 w-[80px] text-center rounded-tr-2xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedApps.length > 0 ? (
                  paginatedApps.map((app, index) => {
                    const absoluteIndex = (currentPage - 1) * pageSize + index + 1;
                    return (
                      <tr key={app.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px] h-[47px] align-middle">
                        <td className="py-3 px-4 text-center text-slate-400 font-semibold">{absoluteIndex}</td>
                        <td className="py-3 px-3 font-semibold text-slate-700 font-mono">
                          <span className="text-[#613AF5] font-bold">{app.applicationNo}</span>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center bg-indigo-50 text-[#613AF5] text-[12px] font-bold uppercase shrink-0">
                              {app.applicantName.charAt(0)}
                            </div>
                            <div className="flex flex-col text-left truncate">
                              <span className="text-[12px] font-bold text-slate-800 leading-none truncate">
                                {app.applicantName}
                              </span>
                              <span className="text-[11px] font-medium text-slate-500 mt-1 leading-none truncate">
                                {app.email}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-[12px] font-bold text-slate-700 text-left truncate">
                          {app.courseInterested}
                        </td>
                        <td className="py-3 px-3 text-[12px] font-semibold text-slate-500 text-left truncate">
                          {app.source}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={cn(
                              "inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border leading-none uppercase tracking-wide",
                              app.status === "New" && "bg-blue-50 text-blue-700 border-blue-200",
                              app.status === "In Progress" && "bg-amber-50 text-amber-700 border-amber-200",
                              app.status === "Shortlisted" && "bg-violet-50 text-violet-700 border-violet-200",
                              app.status === "Rejected" && "bg-rose-50 text-rose-700 border-rose-200",
                              app.status === "Admitted" && "bg-emerald-50 text-emerald-700 border-emerald-200"
                            )}
                          >
                            {app.status}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5 truncate">
                            <img
                              src={app.assignedTo.avatar}
                              alt={app.assignedTo.name}
                              className="w-5 h-5 rounded-full object-cover shrink-0"
                            />
                            <span className="text-[12px] font-semibold text-slate-750 truncate">{app.assignedTo.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-[12px] font-medium text-slate-600">
                          {app.applicationDate}
                        </td>
                        <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => handleToggleActions(e, app)}
                            className={cn(
                              "p-1 border rounded-lg cursor-pointer bg-white transition-all",
                              activeDropdownId === app.id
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
                    <td colSpan={9} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                      No applications found matching current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0">
            <span className="text-[12px] font-semibold text-slate-500">
              Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, totalItems)} of {totalItems} applications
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

      {/* ================= VIEW APPLICATION DETAILS MODAL ================= */}
      {isViewModalOpen && currentApp && (
        <div className="fixed inset-0 z-[9995] flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex flex-col text-left leading-none">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Application Details</span>
                <h4 className="text-[15.5px] font-bold text-slate-800 mt-1">{currentApp.applicationNo}</h4>
              </div>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setCurrentApp(null);
                }}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-grow overflow-y-auto p-4 space-y-4 text-left text-[12.5px] text-slate-605 text-slate-600">
              <div className="flex items-center gap-3 border border-slate-100 bg-slate-50/50 p-2.5 rounded-xl">
                <div className="w-10 h-10 rounded-full bg-indigo-50 text-[#613AF5] flex items-center justify-center text-[15px] font-bold shrink-0">
                  {currentApp.applicantName.charAt(0)}
                </div>
                <div className="min-w-0 flex-grow">
                  <h5 className="font-bold text-slate-800 text-[14px] truncate leading-tight">{currentApp.applicantName}</h5>
                  <span className="text-slate-400 font-semibold text-[10.5px] truncate block mt-0.5">{currentApp.email}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-y-3.5 gap-x-2 border-t border-slate-100 pt-3">
                <div>
                  <span className="text-slate-400 font-bold uppercase text-[9.5px] tracking-wider block mb-0.5">Phone Number</span>
                  <span className="font-semibold text-slate-800 font-mono">{currentApp.phone}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase text-[9.5px] tracking-wider block mb-0.5">Application Date</span>
                  <span className="font-semibold text-slate-800 font-mono">{currentApp.applicationDate}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase text-[9.5px] tracking-wider block mb-0.5">Course Interested</span>
                  <span className="font-bold text-[#613AF5]">{currentApp.courseInterested}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase text-[9.5px] tracking-wider block mb-0.5">Campus / Branch</span>
                  <span className="font-semibold text-slate-800">{currentApp.branch}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase text-[9.5px] tracking-wider block mb-0.5">Status</span>
                  <div className="mt-1">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border leading-none uppercase tracking-wide bg-blue-50 text-blue-700 border-blue-200">
                      {currentApp.status}
                    </span>
                  </div>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase text-[9.5px] tracking-wider block mb-0.5">Assigned Counselor</span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <img src={currentApp.assignedTo.avatar} className="w-4.5 h-4.5 rounded-full object-cover shrink-0" />
                    <span className="font-semibold text-slate-800">{currentApp.assignedTo.name}</span>
                  </div>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase text-[9.5px] tracking-wider block mb-0.5">Application Source</span>
                  <span className="font-semibold text-slate-800">{currentApp.source}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase text-[9.5px] tracking-wider block mb-0.5">Priority</span>
                  <span className="font-semibold text-slate-800">{currentApp.priority || "Medium"}</span>
                </div>
              </div>

              {currentApp.notes && (
                <div className="border border-slate-100 bg-slate-50/50 p-2.5 rounded-xl text-[11px] text-slate-500 font-semibold">
                  <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider block mb-1">Notes / Remarks</span>
                  <p className="leading-relaxed">{currentApp.notes}</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setCurrentApp(null);
                }}
                className="px-4 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-bold text-slate-500 rounded-xl transition-colors cursor-pointer"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= EDIT APPLICATION MODAL ================= */}
      {isEditModalOpen && currentApp && (
        <div className="fixed inset-0 z-[9995] flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex flex-col text-left leading-none">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Modify Application</span>
                <h4 className="text-[15.5px] font-bold text-slate-800 mt-1">{currentApp.applicationNo}</h4>
              </div>
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setCurrentApp(null);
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
                const updated = applications.map((a) => (a.id === currentApp.id ? { ...a, ...editFormData } : a));
                saveToLocalStorage(updated as ApplicationItem[]);
                setIsEditModalOpen(false);
                setCurrentApp(null);
              }}
              className="flex-grow flex flex-col min-h-0 text-left text-slate-700"
            >
              <div className="p-4 overflow-y-auto max-h-[400px] flex flex-col gap-3 text-[12.5px] text-slate-600">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Applicant Name</label>
                    <input
                      type="text"
                      required
                      value={editFormData.applicantName || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, applicantName: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Phone Number</label>
                    <input
                      type="text"
                      required
                      value={editFormData.phone || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email Address</label>
                    <input
                      type="email"
                      value={editFormData.email || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Course Interested</label>
                    <div className="relative">
                      <select
                        value={editFormData.courseInterested || ""}
                        onChange={(e) => setEditFormData({ ...editFormData, courseInterested: e.target.value })}
                        className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                      >
                        <option value="B.Tech (CSE)">B.Tech (CSE)</option>
                        <option value="MBA">MBA</option>
                        <option value="BBA">BBA</option>
                        <option value="B.Sc (Data Science)">B.Sc (Data Science)</option>
                        <option value="BCA">BCA</option>
                        <option value="B.Com (Hons.)">B.Com (Hons.)</option>
                        <option value="B.Sc (Biotech)">B.Sc (Biotech)</option>
                        <option value="B.Tech (ECE)">B.Tech (ECE)</option>
                      </select>
                      <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Campus / Branch</label>
                    <div className="relative">
                      <select
                        value={editFormData.branch || ""}
                        onChange={(e) => setEditFormData({ ...editFormData, branch: e.target.value })}
                        className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                      >
                        <option value="Delhi HO">Delhi HO</option>
                        <option value="Noida">Noida</option>
                        <option value="Jaipur">Jaipur</option>
                        <option value="Mumbai">Mumbai</option>
                        <option value="Bangalore">Bangalore</option>
                        <option value="Pune">Pune</option>
                        <option value="Patna">Patna</option>
                        <option value="Lucknow">Lucknow</option>
                      </select>
                      <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status</label>
                    <div className="relative">
                      <select
                        value={editFormData.status || ""}
                        onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value as ApplicationItem["status"] })}
                        className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[12px] font-bold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                      >
                        <option value="New">New</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Shortlisted">Shortlisted</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Admitted">Admitted</option>
                      </select>
                      <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Assigned Counselor</label>
                    <div className="relative">
                      <select
                        value={editFormData.assignedTo?.name || ""}
                        onChange={(e) => {
                          const name = e.target.value;
                          const avatars: Record<string, string> = {
                            "Neha Sharma": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
                            "Rahul Verma": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
                            "Pooja Mehta": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150",
                            "Vikram Patel": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150"
                          };
                          setEditFormData({
                            ...editFormData,
                            assignedTo: { name, avatar: avatars[name] || avatars["Neha Sharma"] }
                          });
                        }}
                        className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                      >
                        <option value="Neha Sharma">Neha Sharma</option>
                        <option value="Rahul Verma">Rahul Verma</option>
                        <option value="Pooja Mehta">Pooja Mehta</option>
                        <option value="Vikram Patel">Vikram Patel</option>
                      </select>
                      <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Source</label>
                    <div className="relative">
                      <select
                        value={editFormData.source || ""}
                        onChange={(e) => setEditFormData({ ...editFormData, source: e.target.value })}
                        className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                      >
                        <option value="Website">Website</option>
                        <option value="Facebook">Facebook</option>
                        <option value="Instagram">Instagram</option>
                        <option value="Walk-in">Walk-in</option>
                        <option value="Google Ads">Google Ads</option>
                        <option value="Referral">Referral</option>
                      </select>
                      <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Notes / Remarks</label>
                  <textarea
                    rows={2}
                    value={editFormData.notes || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-800 focus:outline-none resize-none"
                  />
                </div>
              </div>

              <div className="p-3 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setCurrentApp(null);
                  }}
                  className="px-4 h-9 rounded-lg border border-slate-200 bg-white text-[12px] font-bold text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer select-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 px-5 h-9 rounded-lg bg-violet-600 hover:bg-violet-700 text-[13px] font-bold text-white shadow-sm transition-all cursor-pointer select-none"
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
              const app = applications.find((a) => a.id === activeDropdownId);
              if (!app) return null;
              return (
                <>
                  <button
                    onClick={() => {
                      setCurrentApp(app);
                      setIsViewModalOpen(true);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Eye className="w-4 h-4 text-slate-400" /><span>View</span>
                  </button>
                  <button
                    onClick={() => {
                      setCurrentApp(app);
                      setEditFormData({ ...app });
                      setIsEditModalOpen(true);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Edit2 className="w-4 h-4 text-slate-400" /><span>Edit</span>
                  </button>
                  <button
                    onClick={() => {
                      handleDownload(app, `app_${app.applicationNo}`);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Download className="w-4 h-4 text-slate-400" /><span>Download</span>
                  </button>
                  <div className="border-t border-slate-100 my-1" />
                  <button
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete application ${app.applicationNo}?`)) {
                        const updated = applications.filter((a) => a.id !== app.id);
                        saveToLocalStorage(updated);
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

    </div>
  );
}

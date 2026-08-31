"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  Users,
  UserCheck,
  GraduationCap,
  Shield,
  Calendar,
  Search,
  Eye,
  Edit2,
  MoreVertical,
  Download,
  ChevronLeft,
  ChevronRight,
  ChevronRight as ChevronRightIcon,
  X,
  Trash2,
  Building,
  Briefcase,
  Mail,
  MapPin,
  Phone
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

// Exact Mock Staff Data matching mockup screenshot
const mockStaffMembers = [
  {
    id: 1,
    name: "Amit Kumar",
    email: "amit.kumar@marzelet.edu.in",
    employeeId: "EMP001",
    department: "Computer Science",
    designation: "Assistant Professor",
    branch: "Head Office - Delhi",
    contact: "98765 43210",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 2,
    name: "Neha Singh",
    email: "neha.singh@marzelet.edu.in",
    employeeId: "EMP002",
    department: "Training & Placement",
    designation: "Placement Officer",
    branch: "Noida Branch",
    contact: "91234 56789",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 3,
    name: "Rahul Verma",
    email: "rahul.verma@marzelet.edu.in",
    employeeId: "EMP003",
    department: "Mechanical Engg.",
    designation: "Assistant Professor",
    branch: "Lucknow Branch",
    contact: "99887 66554",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 4,
    name: "Pooja Mehta",
    email: "pooja.mehta@marzelet.edu.in",
    employeeId: "EMP004",
    department: "MBA",
    designation: "Assistant Professor",
    branch: "Noida Branch",
    contact: "87654 32109",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 5,
    name: "Sandeep Yadav",
    email: "sandeep.yadav@marzelet.edu.in",
    employeeId: "EMP005",
    department: "Administration",
    designation: "Admin Manager",
    branch: "Head Office - Delhi",
    contact: "90123 45678",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 6,
    name: "Kavita Sharma",
    email: "kavita.sharma@marzelet.edu.in",
    employeeId: "EMP006",
    department: "Accounts",
    designation: "Accountant",
    branch: "Jaipur Branch",
    contact: "98765 21098",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 7,
    name: "Vikram Patel",
    email: "vikram.patel@marzelet.edu.in",
    employeeId: "EMP007",
    department: "Electronics Engg.",
    designation: "Assistant Professor",
    branch: "Bhopal Branch",
    contact: "93456 78901",
    status: "On Leave",
    avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 8,
    name: "Sunita Devi",
    email: "sunita.devi@marzelet.edu.in",
    employeeId: "EMP008",
    department: "HR",
    designation: "HR Executive",
    branch: "Head Office - Delhi",
    contact: "81234 56780",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 9,
    name: "Manoj Tiwari",
    email: "manoj.tiwari@marzelet.edu.in",
    employeeId: "EMP009",
    department: "Library",
    designation: "Librarian",
    branch: "Patna Branch",
    contact: "90987 65432",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 10,
    name: "Arun Kumar",
    email: "arun.kumar@marzelet.edu.in",
    employeeId: "EMP010",
    department: "Examination",
    designation: "Exam Coordinator",
    branch: "Noida Branch",
    contact: "92345 67890",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=128&h=128&fit=crop"
  }
];

export default function TrainerPage() {
  const [mounted, setMounted] = useState(false);
  const [staff, setStaff] = useState(mockStaffMembers);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [selectedDesg, setSelectedDesg] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);
  const [loading, setLoading] = useState(true);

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

        const currentMaxId = staff.length > 0 ? Math.max(...staff.map(s => s.id)) : 0;
        const newStaffMembers = importedList.map((item, idx) => {
          return {
            id: currentMaxId + idx + 1,
            name: item.name || item.staffname || "Imported Staff",
            email: item.email || "imported.staff@educrm.com",
            employeeId: item.employeeid || item.empid || `EMP${String(currentMaxId + idx + 1).padStart(3, "0")}`,
            department: item.department || "Computer Science",
            designation: item.designation || "Assistant Professor",
            branch: item.branch || "Head Office - Delhi",
            contact: item.contact || item.phone || "99999 99999",
            status: item.status || "Active",
            avatar: item.avatar || item.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=256&h=256&fit=crop"
          };
        });

        if (newStaffMembers.length > 0) {
          const updatedStaff = [...staff, ...newStaffMembers];
          setStaff(updatedStaff);
          localStorage.setItem("educrm_trainer", JSON.stringify(updatedStaff));
          alert(`Successfully imported ${newStaffMembers.length} trainer members!`);
        } else {
          alert("No valid trainer members found in file.");
        }
      } catch (err) {
        console.error(err);
        alert("Failed to parse file. Please check if the format is correct CSV or JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleDeleteStaff = (id: number) => {
    if (window.confirm("Are you sure you want to delete this trainer member?")) {
      const updated = staff.filter((s) => s.id !== id);
      setStaff(updated);
      localStorage.setItem("educrm_trainer", JSON.stringify(updated));
    }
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

  const fetchTrainers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("users").select("*").order("id", { ascending: false });
      if (data && data.length > 0) {
        const mapped = data.map((u: any) => ({
          id: u.id,
          name: u.name || u.full_name || "Trainer Staff",
          email: u.email || "staff@educrm.com",
          employeeId: u.employee_id || `EMP00${u.id}`,
          department: u.department || "Computer Science",
          designation: u.designation || u.role || "Trainer",
          branch: u.branch || "Head Office",
          contact: u.phone || u.contact || "N/A",
          status: (u.status || "Active") as any,
          avatar: u.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=128&h=128&fit=crop"
        }));
        setStaff(mapped);
      } else {
        setStaff([]);
      }
    } catch (err) {
      console.error("Error fetching trainers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchTrainers();

    const channel = supabase
      .channel("realtime-trainers-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => fetchTrainers())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Filtering Logic
  const filteredStaff = staff.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.contact.includes(searchQuery);

    const matchesDept = selectedDept === "All" || item.department === selectedDept;
    const matchesDesg = selectedDesg === "All" || item.designation === selectedDesg;
    const matchesStatus = selectedStatus === "All" || item.status === selectedStatus;
    const matchesBranch = selectedBranch === "All" || item.branch === selectedBranch;

    return matchesSearch && matchesDept && matchesDesg && matchesStatus && matchesBranch;
  });

  // Paginated Data
  const totalItems = filteredStaff.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedStaff = filteredStaff.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, item: any) => {
    e.stopPropagation();
    if (activeDropdownId === item.id) {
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
              <span className="text-[10px] font-bold text-[#64748B]">Trainer</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Trainers
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage all trainer members and their information.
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
          {/* Card 1: Total Trainers */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">58</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Trainers</span>
            </div>
          </div>

          {/* Card 2: Active Trainers */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <UserCheck className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">51</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Active Trainers</span>
              <span className="text-[9.5px] text-emerald-600 font-bold block mt-0.5">
                ▲ 87.9% <span className="text-slate-400 font-semibold">of Total</span>
              </span>
            </div>
          </div>

          {/* Card 3: Teaching Trainers */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <GraduationCap className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">36</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Teaching Trainers</span>
              <span className="text-[9.5px] text-blue-600 font-bold block mt-0.5">
                ▲ 62.1% <span className="text-slate-400 font-semibold">of Total</span>
              </span>
            </div>
          </div>

          {/* Card 4: Non-Teaching Trainers */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center border border-orange-100/60 flex-shrink-0">
              <Shield className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">22</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Non-Teaching Trainers</span>
              <span className="text-[9.5px] text-orange-500 font-bold block mt-0.5">
                ▲ 37.9% <span className="text-slate-400 font-semibold">of Total</span>
              </span>
            </div>
          </div>

          {/* Card 5: On Leave */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-orange-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center border border-rose-100/60 flex-shrink-0">
              <Calendar className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">5</span>
              <span className="text-[12px] font-semibold text-slate-500 block">On Leave</span>
              <span className="text-[9.5px] text-rose-500 font-bold block mt-0.5">
                ▼ 8.6% <span className="text-slate-400 font-semibold">of Total</span>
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
              placeholder="Search staff..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors text-left"
            />
          </div>

          <button
            onClick={() => handleDownload(staff, "trainers")}
            className="h-9 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-[#613AF5] rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#613AF5]" /> Export Trainers
          </button>

          <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
            {filteredStaff.length} Trainers
          </div>
        </div>

        {/* Table Container Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                  <th className="py-2.5 px-4 w-12 text-center rounded-tl-2xl">#</th>
                  <th className="py-2.5 px-3 min-w-[200px]">Trainer Details</th>
                  <th className="py-2.5 px-3 w-[120px]">Employee ID</th>
                  <th className="py-2.5 px-3 min-w-[140px]">Department</th>
                  <th className="py-2.5 px-3 min-w-[140px]">Designation</th>
                  <th className="py-2.5 px-3 min-w-[140px]">Branch</th>
                  <th className="py-2.5 px-3 min-w-[120px]">Contact</th>
                  <th className="py-2.5 px-3 w-[100px] text-center">Status</th>
                  <th className="py-2.5 px-3 w-[80px] text-center rounded-tr-2xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedStaff.length > 0 ? (
                  paginatedStaff.map((item, index) => {
                    const absoluteIndex = (currentPage - 1) * pageSize + index + 1;
                    return (
                      <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px] h-[47px] align-middle">
                        <td className="py-3 px-4 text-center text-slate-400 font-semibold">{absoluteIndex}</td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.avatar}
                              alt={item.name}
                              className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                            />
                            <div className="flex flex-col text-left truncate">
                              <span className="text-[12px] font-bold text-slate-800 leading-none truncate">
                                {item.name}
                              </span>
                              <span className="text-[11px] font-medium text-slate-500 mt-1 leading-none truncate">
                                {item.email}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-[12px] font-semibold text-slate-700 font-mono truncate max-w-[160px]" title={item.employeeId}>
                          {item.employeeId}
                        </td>
                        <td className="py-3 px-3 text-[12px] font-semibold text-[#64748B] text-left truncate">
                          {item.department}
                        </td>
                        <td className="py-3 px-3 text-[12px] font-semibold text-slate-655 text-left truncate">
                          {item.designation}
                        </td>
                        <td className="py-3 px-3 text-[12px] font-semibold text-slate-500 text-left truncate">
                          {item.branch}
                        </td>
                        <td className="py-3 px-3 text-[12px] font-semibold text-slate-700 font-mono">
                          {item.contact}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={cn(
                              "inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border leading-none uppercase tracking-wide",
                              item.status === "Active" && "bg-emerald-50 text-emerald-700 border-emerald-200",
                              item.status === "Inactive" && "bg-rose-50 text-rose-700 border-rose-200",
                              item.status !== "Active" && item.status !== "Inactive" && "bg-amber-50 text-amber-700 border-amber-200"
                            )}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => handleToggleActions(e, item)}
                            className={cn(
                              "p-1 border rounded-lg cursor-pointer bg-white transition-all",
                              activeDropdownId === item.id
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
                    <td colSpan={9} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                      No trainers found matching current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0">
            <span className="text-[12px] font-semibold text-slate-500">
              Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, totalItems)} of {totalItems} trainers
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
              const item = staff.find((s) => s.id === activeDropdownId);
              if (!item) return null;
              return (
                <>
                  <button
                    onClick={() => {
                      alert(`View Trainer Details: ${item.name}`);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Eye className="w-4 h-4 text-slate-400" /><span>View</span>
                  </button>
                  <button
                    onClick={() => {
                      alert(`Edit trainer: ${item.name}`);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Edit2 className="w-4 h-4 text-slate-400" /><span>Edit</span>
                  </button>
                  <button
                    onClick={() => {
                      handleDownload(item, `trainer_${item.employeeId}`);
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
                      handleDeleteStaff(item.id);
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

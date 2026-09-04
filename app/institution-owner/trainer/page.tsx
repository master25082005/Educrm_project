"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { jsPDF } from "jspdf";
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
  Phone,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

export interface StaffItem {
  id: number | string;
  name: string;
  email: string;
  employeeId: string;
  department: string;
  designation: string;
  branch: string;
  contact: string;
  status: string;
  avatar?: string;
}

export default function TrainerPage() {
  const [mounted, setMounted] = useState(false);
  const [staff, setStaff] = useState<StaffItem[]>([]);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [selectedDesg, setSelectedDesg] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activeDropdownId, setActiveDropdownId] = useState<number | string | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [viewModalTrainer, setViewModalTrainer] = useState<StaffItem | null>(null);
  const [editModalTrainer, setEditModalTrainer] = useState<StaffItem | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    contact: "",
    employeeId: "",
    department: "",
    designation: "",
    branch: "",
    status: "Active"
  });
  const [isSaving, setIsSaving] = useState(false);

  const fetchTrainers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("users").select("*").order("id", { ascending: false });
      if (data && data.length > 0) {
        const mapped = data.map((u: any) => ({
          id: u.id,
          name: u.name || u.full_name || "-",
          email: u.email || "-",
          employeeId: u.employee_id || u.emp_id || "-",
          department: u.department || "-",
          designation: u.designation || u.role || "-",
          branch: u.branch || u.branch_name || "-",
          contact: u.phone || u.contact || "-",
          status: u.status || "Active",
          avatar: u.avatar || u.profile_image || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=128&h=128&fit=crop"
        }));
        setStaff(mapped);
      } else {
        setStaff([]);
      }
    } catch (err) {
      console.error("Error fetching trainers from Supabase:", err);
      setStaff([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModalTrainer) return;
    try {
      setIsSaving(true);
      const updates = {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        phone: editForm.contact.trim() || null,
        employee_id: editForm.employeeId.trim() || null,
        department: editForm.department.trim() || null,
        designation: editForm.designation.trim() || null,
        role: editForm.designation.trim() || "Trainer",
        branch: editForm.branch.trim() || null,
        campus: editForm.branch.trim() || null,
        status: editForm.status
      };

      const { error } = await supabase
        .from("users")
        .update(updates)
        .eq("id", editModalTrainer.id);

      if (error) {
        console.error("Error updating trainer in Supabase:", {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint
        });
        alert(`Failed to update trainer: ${error.message || "Database update failed"}`);
        return;
      }

      setEditModalTrainer(null);
      await fetchTrainers();
    } catch (err: any) {
      console.error("Save edit exception:", err);
      alert(`An error occurred while saving: ${err.message || String(err)}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownloadSingleTrainerPDF = (trainer: StaffItem) => {
    try {
      const doc = new jsPDF();

      // Page background
      doc.setFillColor(250, 251, 255);
      doc.rect(0, 0, 210, 297, "F");

      // Header banner
      doc.setFillColor(97, 58, 245);
      doc.rect(0, 0, 210, 48, "F");

      // Title text
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("EDUCRM AI MANAGEMENT", 15, 20);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.text("Official Trainer Profile & Employment Summary", 15, 29);
      doc.text(`Generated Date: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`, 15, 38);

      // Profile Card Container Box
      doc.setFillColor(255, 255, 255);
      doc.rect(15, 58, 180, 205, "F");
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.rect(15, 58, 180, 205, "S");

      // Profile Header Text inside Box
      doc.setTextColor(7, 16, 77);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(15);
      doc.text("TRAINER PROFILE DETAILS", 25, 75);

      doc.setDrawColor(97, 58, 245);
      doc.setLineWidth(1.5);
      doc.line(25, 79, 95, 79);

      // Details Grid
      const desLower = (trainer.designation || "").toLowerCase();
      const isTeaching = desLower.includes("teacher") || desLower.includes("professor") || desLower.includes("trainer") || desLower.includes("instructor") || desLower.includes("faculty");
      const teachingClassification = isTeaching ? "Teaching Faculty" : "Non-Teaching Staff";

      const fields = [
        { label: "Trainer Name", value: trainer.name },
        { label: "Email Address", value: trainer.email },
        { label: "Phone / Contact", value: trainer.contact },
        { label: "Employee ID", value: trainer.employeeId },
        { label: "Department", value: trainer.department },
        { label: "Designation", value: trainer.designation },
        { label: "Branch / Campus", value: trainer.branch },
        { label: "Account Status", value: trainer.status },
        { label: "Classification", value: teachingClassification }
      ];

      let y = 94;
      fields.forEach((field) => {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(71, 85, 105);
        doc.text(`${field.label}:`, 25, y);

        doc.setFont("helvetica", "normal");
        doc.setTextColor(15, 23, 42);
        const valStr = String(field.value || "-");
        doc.text(valStr !== "" ? valStr : "-", 85, y);

        doc.setDrawColor(241, 245, 249);
        doc.setLineWidth(0.5);
        doc.line(25, y + 4, 185, y + 4);

        y += 16;
      });

      doc.setFont("helvetica", "italic");
      doc.setFontSize(9);
      doc.setTextColor(148, 163, 184);
      doc.text("This document is automatically generated by EduCRM AI Institution Owner Portal.", 25, 252);

      const safeName = (trainer.name || "trainer").replace(/[^a-z0-9]/gi, "_").toLowerCase();
      doc.save(`Trainer_${safeName}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Failed to generate PDF for trainer.");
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

  const handleImportFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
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

        const newItemsToInsert = importedList.map((item) => ({
          name: item.name || item.staffname || "Imported Staff",
          email: item.email || "-",
          employee_id: item.employeeid || item.empid || `-`,
          department: item.department || "-",
          designation: item.designation || "-",
          branch: item.branch || "-",
          phone: item.contact || item.phone || "-",
          status: item.status || "Active"
        }));

        if (newItemsToInsert.length > 0) {
          const { error } = await supabase.from("users").insert(newItemsToInsert);
          if (error) {
            console.error("Import insert error:", error);
            alert("Failed to insert imported trainers into database.");
          } else {
            alert(`Successfully imported ${newItemsToInsert.length} trainer members!`);
            fetchTrainers();
          }
        }
      } catch (err) {
        console.error(err);
        alert("Failed to parse file. Please check if the format is correct CSV or JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleDeleteStaff = async (id: number | string) => {
    if (!window.confirm("Are you sure you want to delete this trainer member?")) return;
    try {
      const { error } = await supabase.from("users").delete().eq("id", id);
      if (error) {
        console.error("Error deleting trainer:", error);
        alert("Failed to delete trainer from database.");
      } else {
        setStaff((prev) => prev.filter((s) => s.id !== id));
      }
    } catch (err) {
      console.error(err);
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

  // KPI Metrics computations
  const totalCount = staff.length;
  const activeCount = staff.filter(s => s.status === "Active").length;
  const activePct = totalCount > 0 ? ((activeCount / totalCount) * 100).toFixed(1) : "0";

  const teachingCount = staff.filter(s => {
    const des = (s.designation || "").toLowerCase();
    return des.includes("teacher") || des.includes("professor") || des.includes("trainer") || des.includes("instructor") || des.includes("faculty");
  }).length;
  const teachingPct = totalCount > 0 ? ((teachingCount / totalCount) * 100).toFixed(1) : "0";

  const nonTeachingCount = Math.max(0, totalCount - teachingCount);
  const nonTeachingPct = totalCount > 0 ? ((nonTeachingCount / totalCount) * 100).toFixed(1) : "0";

  const leaveCount = staff.filter(s => s.status === "On Leave" || s.status === "Leave").length;
  const leavePct = totalCount > 0 ? ((leaveCount / totalCount) * 100).toFixed(1) : "0";

  // Filtering Logic
  const filteredStaff = staff.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.contact.includes(searchQuery) ||
      item.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.designation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.branch.toLowerCase().includes(searchQuery.toLowerCase());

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
                ? "bg-[#613AF5] text-white shadow-md shadow-violet-100"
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
                ? "bg-[#613AF5] text-white shadow-md shadow-violet-100"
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
            className="w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center bg-[#613AF5] text-white shadow-md shadow-violet-100 cursor-pointer"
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
              ? "bg-[#613AF5] text-white shadow-md shadow-violet-100"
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
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Trainers</span>
            </div>
          </div>

          {/* Card 2: Active Trainers */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <UserCheck className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{activeCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Active Trainers</span>
              <span className="text-[9.5px] text-emerald-600 font-bold block mt-0.5">
                ▲ {activePct}% <span className="text-slate-400 font-semibold">of Total</span>
              </span>
            </div>
          </div>

          {/* Card 3: Teaching Trainers */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <GraduationCap className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{teachingCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Teaching Trainers</span>
              <span className="text-[9.5px] text-blue-600 font-bold block mt-0.5">
                ▲ {teachingPct}% <span className="text-slate-400 font-semibold">of Total</span>
              </span>
            </div>
          </div>

          {/* Card 4: Non-Teaching Trainers */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center border border-orange-100/60 flex-shrink-0">
              <Shield className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{nonTeachingCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Non-Teaching Trainers</span>
              <span className="text-[9.5px] text-orange-500 font-bold block mt-0.5">
                ▲ {nonTeachingPct}% <span className="text-slate-400 font-semibold">of Total</span>
              </span>
            </div>
          </div>

          {/* Card 5: On Leave */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-orange-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center border border-rose-100/60 flex-shrink-0">
              <Calendar className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{leaveCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">On Leave</span>
              <span className="text-[9.5px] text-rose-500 font-bold block mt-0.5">
                ▼ {leavePct}% <span className="text-slate-400 font-semibold">of Total</span>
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
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden h-auto">
          {loading ? (
            <div className="py-12 flex items-center justify-center text-slate-500 gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-[#613AF5]" />
              <span className="text-xs font-semibold">Loading trainers...</span>
            </div>
          ) : (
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
                        No trainer records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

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
                <ChevronRightIcon className="w-4 h-4 text-slate-600" />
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
                      setViewModalTrainer(item);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Eye className="w-4 h-4 text-slate-400" /><span>View</span>
                  </button>
                  <button
                    onClick={() => {
                      setEditModalTrainer(item);
                      setEditForm({
                        name: item.name !== "-" ? item.name : "",
                        email: item.email !== "-" ? item.email : "",
                        contact: item.contact !== "-" ? item.contact : "",
                        employeeId: item.employeeId !== "-" ? item.employeeId : "",
                        department: item.department !== "-" ? item.department : "",
                        designation: item.designation !== "-" ? item.designation : "",
                        branch: item.branch !== "-" ? item.branch : "",
                        status: item.status || "Active"
                      });
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Edit2 className="w-4 h-4 text-slate-400" /><span>Edit</span>
                  </button>
                  <button
                    onClick={() => {
                      handleDownloadSingleTrainerPDF(item);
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

      {/* ================= VIEW TRAINER MODAL ================= */}
      {viewModalTrainer && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150 text-left">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-violet-50 text-[#613AF5] flex items-center justify-center font-bold">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">Trainer Profile</h3>
                  <p className="text-[11px] font-semibold text-slate-400">Viewing trainer details from database</p>
                </div>
              </div>
              <button
                onClick={() => setViewModalTrainer(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5">
              {/* Profile Card Summary */}
              <div className="flex items-center gap-4 p-4 rounded-xl bg-violet-50/40 border border-violet-100/60">
                <img
                  src={viewModalTrainer.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=128&h=128&fit=crop"}
                  alt={viewModalTrainer.name}
                  className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-sm shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 truncate">{viewModalTrainer.name}</h4>
                  <p className="text-[12px] font-semibold text-slate-500 truncate mt-0.5">{viewModalTrainer.email}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider",
                      viewModalTrainer.status === "Active" && "bg-emerald-50 text-emerald-700 border-emerald-200",
                      viewModalTrainer.status === "Inactive" && "bg-rose-50 text-rose-700 border-rose-200",
                      viewModalTrainer.status !== "Active" && viewModalTrainer.status !== "Inactive" && "bg-amber-50 text-amber-700 border-amber-200"
                    )}>
                      {viewModalTrainer.status}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-50 text-[#613AF5] border border-violet-100 uppercase tracking-wider">
                      {viewModalTrainer.designation}
                    </span>
                  </div>
                </div>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-3 text-[12px]">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Employee ID</span>
                  <span className="text-slate-800 font-bold mt-0.5 block font-mono">{viewModalTrainer.employeeId}</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Contact Phone</span>
                  <span className="text-slate-800 font-bold mt-0.5 block font-mono">{viewModalTrainer.contact}</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Department</span>
                  <span className="text-slate-800 font-bold mt-0.5 block">{viewModalTrainer.department}</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Branch / Campus</span>
                  <span className="text-slate-800 font-bold mt-0.5 block">{viewModalTrainer.branch}</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 col-span-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Classification</span>
                  <span className="text-slate-800 font-bold mt-0.5 block">
                    {(viewModalTrainer.designation || "").toLowerCase().includes("teacher") ||
                    (viewModalTrainer.designation || "").toLowerCase().includes("professor") ||
                    (viewModalTrainer.designation || "").toLowerCase().includes("trainer") ||
                    (viewModalTrainer.designation || "").toLowerCase().includes("instructor") ||
                    (viewModalTrainer.designation || "").toLowerCase().includes("faculty")
                      ? "Teaching Faculty"
                      : "Non-Teaching Staff"}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <button
                onClick={() => {
                  const itemToDownload = viewModalTrainer;
                  setViewModalTrainer(null);
                  handleDownloadSingleTrainerPDF(itemToDownload);
                }}
                className="h-9 px-3.5 border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-[12px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Download PDF</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewModalTrainer(null)}
                  className="h-9 px-4 border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-[12px] font-bold transition-colors cursor-pointer"
                >
                  Close
                </button>

                <button
                  onClick={() => {
                    const itemToEdit = viewModalTrainer;
                    setViewModalTrainer(null);
                    setEditModalTrainer(itemToEdit);
                    setEditForm({
                      name: itemToEdit.name !== "-" ? itemToEdit.name : "",
                      email: itemToEdit.email !== "-" ? itemToEdit.email : "",
                      contact: itemToEdit.contact !== "-" ? itemToEdit.contact : "",
                      employeeId: itemToEdit.employeeId !== "-" ? itemToEdit.employeeId : "",
                      department: itemToEdit.department !== "-" ? itemToEdit.department : "",
                      designation: itemToEdit.designation !== "-" ? itemToEdit.designation : "",
                      branch: itemToEdit.branch !== "-" ? itemToEdit.branch : "",
                      status: itemToEdit.status || "Active"
                    });
                  }}
                  className="h-9 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[12px] font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Trainer</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= EDIT TRAINER MODAL ================= */}
      {editModalTrainer && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150 text-left">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-violet-50 text-[#613AF5] flex items-center justify-center font-bold">
                  <Edit2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">Edit Trainer</h3>
                  <p className="text-[11px] font-semibold text-slate-400">Update database records for {editModalTrainer.name}</p>
                </div>
              </div>
              <button
                onClick={() => setEditModalTrainer(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSaveEdit} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-6 overflow-y-auto space-y-4 flex-1">
                {/* Full Name */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="w-full h-9 bg-slate-50 border border-slate-200 rounded-lg px-3 text-[13px] text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                  />
                </div>

                {/* Email Address */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    className="w-full h-9 bg-slate-50 border border-slate-200 rounded-lg px-3 text-[13px] text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Phone / Contact */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={editForm.contact}
                      onChange={(e) => setEditForm({ ...editForm, contact: e.target.value })}
                      className="w-full h-9 bg-slate-50 border border-slate-200 rounded-lg px-3 text-[13px] text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                    />
                  </div>

                  {/* Employee ID */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">Employee ID</label>
                    <input
                      type="text"
                      value={editForm.employeeId}
                      onChange={(e) => setEditForm({ ...editForm, employeeId: e.target.value })}
                      className="w-full h-9 bg-slate-50 border border-slate-200 rounded-lg px-3 text-[13px] text-slate-800 font-semibold font-mono focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Department */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">Department</label>
                    <input
                      type="text"
                      value={editForm.department}
                      onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                      placeholder="e.g. Training, Academics"
                      className="w-full h-9 bg-slate-50 border border-slate-200 rounded-lg px-3 text-[13px] text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                    />
                  </div>

                  {/* Designation */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">Designation / Role</label>
                    <input
                      type="text"
                      value={editForm.designation}
                      onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
                      placeholder="e.g. Senior Trainer, Faculty"
                      className="w-full h-9 bg-slate-50 border border-slate-200 rounded-lg px-3 text-[13px] text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Branch / Campus */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">Branch / Campus</label>
                    <input
                      type="text"
                      value={editForm.branch}
                      onChange={(e) => setEditForm({ ...editForm, branch: e.target.value })}
                      placeholder="e.g. Main Campus"
                      className="w-full h-9 bg-slate-50 border border-slate-200 rounded-lg px-3 text-[13px] text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                    />
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">Account Status</label>
                    <select
                      value={editForm.status}
                      onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                      className="w-full h-9 bg-slate-50 border border-slate-200 rounded-lg px-3 text-[13px] text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors cursor-pointer"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="On Leave">On Leave</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditModalTrainer(null)}
                  disabled={isSaving}
                  className="h-9 px-4 border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-[12px] font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="h-9 px-5 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[12px] font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Changes</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

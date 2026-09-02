"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import { jsPDF } from "jspdf";
import {
  GraduationCap,
  Layers,
  UserCheck,
  UserPlus,
  ClipboardCheck,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Edit2,
  MoreVertical,
  Trash2,
  X,
  Mail,
  MapPin,
  Phone,
  Filter,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

export default function StudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");
  const [batchFilter, setBatchFilter] = useState("All");
  const [branchFilter, setBranchFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  
  // Temporary states for popover filter panel
  const [tempCourseFilter, setTempCourseFilter] = useState("All");
  const [tempBatchFilter, setTempBatchFilter] = useState("All");
  const [tempBranchFilter, setTempBranchFilter] = useState("All");
  const [tempStatusFilter, setTempStatusFilter] = useState("All");
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [mounted, setMounted] = useState(false);
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);
  const [loading, setLoading] = useState(true);

  // Modals States
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Edit Form Fields States
  const [editName, setEditName] = useState("");
  const [editRoll, setEditRoll] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editContact, setEditContact] = useState("");
  const [editCourse, setEditCourse] = useState("");
  const [editBatch, setEditBatch] = useState("");
  const [editBranch, setEditBranch] = useState("");
  const [editStatus, setEditStatus] = useState("Active");

  const searchInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  // Export JSON (for top Export button)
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

  // Export PDF (for row actions button)
  const handleDownloadPDF = (student: any) => {
    try {
      const doc = new jsPDF();
      
      // Background base
      doc.setFillColor(250, 251, 255);
      doc.rect(0, 0, 210, 297, "F");
      
      // Top header banner
      doc.setFillColor(97, 58, 245);
      doc.rect(0, 0, 210, 45, "F");
      
      // Header Banner text
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("EDUCRM AI INSTITUTE", 15, 20);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.text("Student Academic Profile Details Summary", 15, 28);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 15, 36);

      // Card Content Box container wrapper
      doc.setFillColor(255, 255, 255);
      doc.rect(15, 55, 180, 210, "F");
      doc.setDrawColor(226, 232, 240);
      doc.rect(15, 55, 180, 210, "S");

      // Card Header title
      doc.setTextColor(7, 16, 77);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(15);
      doc.text("STUDENT PROFILE", 25, 72);
      
      doc.setDrawColor(97, 58, 245);
      doc.setLineWidth(1);
      doc.line(25, 76, 80, 76);

      // Label fields
      doc.setFontSize(11);
      const items = [
        { label: "Student Name", value: student.name },
        { label: "Roll Number", value: student.roll },
        { label: "Course / Degree", value: student.course },
        { label: "Academic Batch", value: student.batch },
        { label: "Branch Campus", value: student.branch },
        { label: "Contact Phone", value: student.contact },
        { label: "Email Address", value: student.email },
        { label: "Enrollment Date", value: student.date },
        { label: "Current Status", value: student.status }
      ];

      let yOffset = 90;
      items.forEach((item) => {
        doc.setFont("helvetica", "bold");
        doc.setTextColor(71, 85, 105);
        doc.text(`${item.label}:`, 25, yOffset);

        doc.setFont("helvetica", "normal");
        doc.setTextColor(15, 23, 42);
        doc.text(String(item.value || "N/A"), 75, yOffset);

        doc.setDrawColor(241, 245, 249);
        doc.setLineWidth(0.5);
        doc.line(25, yOffset + 4, 185, yOffset + 4);
        yOffset += 15;
      });

      // Bottom Footer text
      doc.setFontSize(9);
      doc.setTextColor(148, 163, 184);
      doc.text("© 2026 EduCRM AI. All rights reserved.", 25, 255);

      const sanitizedName = (student.name || "Student").replace(/[^a-zA-Z0-9]/g, "_");
      const sanitizedRoll = (student.roll || "ID").replace(/[^a-zA-Z0-9]/g, "_");
      doc.save(`Student_${sanitizedName}_${sanitizedRoll}.pdf`);
    } catch (err) {
      console.error("Failed to generate PDF:", err);
      alert("Error generating PDF file.");
    }
  };

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("students").select("*").order("id", { ascending: false });
      if (data && data.length > 0) {
        const mapped = data.map((item: any) => ({
          id: item.id,
          name: item.name || item.student_name || item.full_name || "-",
          roll: item.roll || item.roll_no || item.roll_number || item.student_id || "-",
          email: item.email || "-",
          course: item.course || item.course_name || "-",
          batch: item.batch || item.batch_name || "-",
          branch: item.branch || item.branch_name || "-",
          contact: item.contact || item.phone || item.mobile || "-",
          date: item.created_at ? new Date(item.created_at).toLocaleDateString() : (item.date || "-"),
          status: item.status || "Active",
          avatar: item.avatar || item.profile_image || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=256&h=256&fit=crop"
        }));
        setStudents(mapped);
      } else {
        setStudents([]);
      }
    } catch (err) {
      console.error("Error fetching students from Supabase:", err);
      setStudents([]);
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

  // Keyboard shortcut Ctrl + K to focus search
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

  // Escape key closes modals
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsViewModalOpen(false);
        setIsEditModalOpen(false);
        setSelectedStudent(null);
      }
    };
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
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
          name: item.name || item.studentname || "Imported Student",
          roll: item.roll || item.rollno || `STU-${Date.now()}`,
          email: item.email || "-",
          course: item.course || "-",
          batch: item.batch || "-",
          branch: item.branch || "-",
          contact: item.contact || item.phone || "-",
          status: item.status || "Active"
        }));

        if (newItemsToInsert.length > 0) {
          const { error } = await supabase.from("students").insert(newItemsToInsert);
          if (error) {
            console.error("Import insert error:", error);
            alert("Failed to insert imported students into database.");
          } else {
            alert(`Successfully imported ${newItemsToInsert.length} students!`);
            fetchStudents();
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

  // Filter options derived dynamically from students list
  const courseOptions = useMemo(() => {
    const courses = new Set(students.map(s => s.course).filter(c => c && c !== "-"));
    return [
      { value: "All", label: "All Courses" },
      ...Array.from(courses).map(c => ({ value: c, label: c }))
    ];
  }, [students]);

  const batchOptions = useMemo(() => {
    const batches = new Set(students.map(s => s.batch).filter(b => b && b !== "-"));
    return [
      { value: "All", label: "All Batches" },
      ...Array.from(batches).map(b => ({ value: b, label: b }))
    ];
  }, [students]);

  const branchOptions = useMemo(() => {
    const branches = new Set(students.map(s => s.branch).filter(br => br && br !== "-"));
    return [
      { value: "All", label: "All Branches" },
      ...Array.from(branches).map(br => ({ value: br, label: br }))
    ];
  }, [students]);

  // Filter students based on selection state
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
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
  }, [students, searchQuery, courseFilter, batchFilter, branchFilter, statusFilter]);

  // Pagination Logic
  const pageSize = 10;
  const totalItems = filteredStudents.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedStudents = useMemo(() => {
    return filteredStudents.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  }, [filteredStudents, currentPage]);

  // KPI Metrics computations
  const totalStudentsCount = students.length;
  const activeStudentsCount = students.filter(s => s.status === "Active").length;
  const newThisMonthCount = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    return students.filter(s => {
      if (!s.date || s.date === "-") return false;
      try {
        const d = new Date(s.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      } catch (e) {
        return false;
      }
    }).length;
  }, [students]);
  const totalEnrolledCount = students.length;
  const placedCompletedCount = students.filter(s => s.status === "Completed" || s.status === "Placed").length;

  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, student: any) => {
    e.stopPropagation();
    if (activeDropdownId === student.id) {
      setActiveDropdownId(null);
      setDropdownCoords(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const popoverHeight = 150;
      const popoverWidth = 120;
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < popoverHeight && spaceAbove > spaceBelow;
      const top = openUpward ? rect.top - popoverHeight - 6 : rect.bottom + 6;
      let left = rect.right - popoverWidth;
      if (left < 12) left = 12;
      if (left + popoverWidth > window.innerWidth - 12) left = window.innerWidth - popoverWidth - 12;
      setDropdownCoords({ top, left, openUpward });
      setActiveDropdownId(student.id);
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

  const openViewModal = (student: any) => {
    setSelectedStudent(student);
    setIsViewModalOpen(true);
  };

  const openEditModal = (student: any) => {
    setSelectedStudent(student);
    setEditName(student.name);
    setEditRoll(student.roll);
    setEditEmail(student.email);
    setEditContact(student.contact);
    setEditCourse(student.course);
    setEditBatch(student.batch);
    setEditBranch(student.branch);
    setEditStatus(student.status);
    setIsEditModalOpen(true);
  };

  const handleSaveStudentEdit = async () => {
    if (!editName.trim()) {
      alert("Please enter a student name.");
      return;
    }

    try {
      const { error } = await supabase
        .from("students")
        .update({
          name: editName,
          roll: editRoll,
          email: editEmail,
          contact: editContact,
          course: editCourse,
          batch: editBatch,
          branch: editBranch,
          status: editStatus
        })
        .eq("id", selectedStudent.id);
      if (error) {
        console.error("Error updating student details:", error);
        alert("Failed to update student in database.");
      } else {
        fetchStudents();
        setIsEditModalOpen(false);
        setSelectedStudent(null);
      }
    } catch (err) {
      console.error("Error updating student details:", err);
    }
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
              <span className="text-[10px] font-bold text-[#64748B]">Students</span>
            </nav>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                <GraduationCap className="w-4.5 h-4.5" />
              </div>
              <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none font-sans">
                Students
              </h1>
            </div>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5 pl-10 font-sans">
              Manage all students across your institute.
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
          {/* Card 1: Total Students */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md text-left">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
              <GraduationCap className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalStudentsCount.toLocaleString()}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Students</span>
            </div>
          </div>

          {/* Card 2: Active Students */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md text-left">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <UserCheck className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{activeStudentsCount.toLocaleString()}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Active Students</span>
            </div>
          </div>

          {/* Card 3: New This Month */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md text-left">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <UserPlus className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{newThisMonthCount.toLocaleString()}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">New This Month</span>
            </div>
          </div>

          {/* Card 4: Total Enrolled */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md text-left">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-650 flex items-center justify-center border border-indigo-100/60 flex-shrink-0">
              <Layers className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalEnrolledCount.toLocaleString()}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Enrolled</span>
            </div>
          </div>

          {/* Card 5: Placed / Completed */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-orange-300 hover:shadow-md text-left">
            <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center border border-pink-100/60 flex-shrink-0">
              <ClipboardCheck className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{placedCompletedCount.toLocaleString()}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Placed / Completed</span>
            </div>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm flex-shrink-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
            <div className="relative w-full sm:w-[280px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors text-left"
              />
            </div>

            <div className="relative">
              <button
                onClick={() => {
                  if (!showFilterPanel) {
                    setTempCourseFilter(courseFilter);
                    setTempBatchFilter(batchFilter);
                    setTempBranchFilter(branchFilter);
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
                  <h4 className="text-[13px] font-bold text-slate-800 border-b border-slate-100 pb-2">Filter Students</h4>
                  
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Status</label>
                    <EduSelect
                      value={tempStatusFilter}
                      onChange={(val) => setTempStatusFilter(val)}
                      placeholder="All Statuses"
                      options={[
                        { value: "All", label: "All Statuses" },
                        { value: "Active", label: "Active" },
                        { value: "Inactive", label: "Inactive" },
                        { value: "Completed", label: "Completed" }
                      ]}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Course</label>
                    <EduSelect
                      value={tempCourseFilter}
                      onChange={(val) => setTempCourseFilter(val)}
                      placeholder="All Courses"
                      options={courseOptions}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Batch</label>
                    <EduSelect
                      value={tempBatchFilter}
                      onChange={(val) => setTempBatchFilter(val)}
                      placeholder="All Batches"
                      options={batchOptions}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Branch</label>
                    <EduSelect
                      value={tempBranchFilter}
                      onChange={(val) => setTempBranchFilter(val)}
                      placeholder="All Branches"
                      options={branchOptions}
                      className="w-full"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTempCourseFilter("All");
                        setTempBatchFilter("All");
                        setTempBranchFilter("All");
                        setTempStatusFilter("All");
                        setCourseFilter("All");
                        setBatchFilter("All");
                        setBranchFilter("All");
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
                        setCourseFilter(tempCourseFilter);
                        setBatchFilter(tempBatchFilter);
                        setBranchFilter(tempBranchFilter);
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
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => handleDownload(students, "students")}
              className="h-9 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-[#613AF5] rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#613AF5]" /> Export Students
            </button>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
              {filteredStudents.length} Students
            </div>
          </div>
        </div>

        {/* Table Container Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden text-left h-auto">
          {loading ? (
            <div className="py-12 flex items-center justify-center text-slate-500 gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-[#613AF5]" />
              <span className="text-xs font-semibold">Loading students...</span>
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[1000px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                    <th className="py-2.5 px-4 w-12 text-center rounded-tl-2xl">#</th>
                    <th className="py-2.5 px-3 min-w-[200px]">Student Details</th>
                    <th className="py-2.5 px-3 min-w-[160px]">Course & Batch</th>
                    <th className="py-2.5 px-3 min-w-[140px]">Branch</th>
                    <th className="py-2.5 px-3 min-w-[160px]">Contact</th>
                    <th className="py-2.5 px-3 w-[120px]">Enrollment</th>
                    <th className="py-2.5 px-3 w-[100px] text-center">Status</th>
                    <th className="py-2.5 px-3 w-[80px] text-center rounded-tr-2xl">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {paginatedStudents.length > 0 ? (
                    paginatedStudents.map((student, index) => {
                      const absoluteIndex = (currentPage - 1) * pageSize + index + 1;
                      return (
                        <tr key={student.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px] h-[47px] align-middle">
                          <td className="py-3 px-4 text-center text-slate-400 font-semibold">{absoluteIndex}</td>
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={student.avatar}
                                alt={student.name}
                                className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                              />
                              <div className="flex flex-col text-left truncate">
                                <span className="text-[12px] font-bold text-slate-800 leading-none truncate">
                                  {student.name}
                                </span>
                                <span className="text-[11px] font-medium text-slate-500 mt-1 leading-none truncate">
                                  Roll No: {student.roll}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-[12px] font-semibold text-slate-700 text-left">
                            <div className="flex flex-col truncate">
                              <span className="truncate leading-tight text-slate-850">{student.course}</span>
                              <span className="text-[11px] text-slate-400 font-semibold leading-none mt-1">
                                {student.batch}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-[12px] font-semibold text-slate-500 text-left truncate">
                            {student.branch}
                          </td>
                          <td className="py-3 px-3 text-[12px] font-semibold text-slate-655 text-left truncate">
                            <div className="flex flex-col truncate">
                              <span className="truncate text-slate-700 font-bold">{student.contact}</span>
                              <span className="text-[11px] text-slate-450 font-semibold leading-none mt-1 truncate">
                                {student.email}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-[12px] font-semibold text-slate-500 text-left">
                            {student.date}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span
                              className={cn(
                                "inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border leading-none uppercase tracking-wide",
                                student.status === "Active" && "bg-emerald-50 text-emerald-700 border-emerald-200",
                                student.status === "Inactive" && "bg-rose-50 text-rose-700 border-rose-200",
                                student.status === "Completed" && "bg-blue-50 text-blue-700 border-blue-200"
                              )}
                            >
                              {student.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={(e) => handleToggleActions(e, student)}
                              className={cn(
                                "p-1 border rounded-lg cursor-pointer bg-white transition-all",
                                activeDropdownId === student.id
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
                      <td colSpan={8} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                        No student records found.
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
              Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, totalItems)} of {totalItems} students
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
              const student = students.find((s) => s.id === activeDropdownId);
              if (!student) return null;
              return (
                <>
                  <button
                    onClick={() => {
                      openViewModal(student);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Eye className="w-4 h-4 text-slate-400" /><span>View</span>
                  </button>
                  <button
                    onClick={() => {
                      openEditModal(student);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Edit2 className="w-4 h-4 text-slate-400" /><span>Edit</span>
                  </button>
                  <button
                    onClick={() => {
                      handleDownloadPDF(student);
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
                      if (confirm(`Are you sure you want to delete student ${student.name}?`)) {
                        supabase.from("students").delete().eq("id", student.id).then(({ error }) => {
                          if (error) console.error("Error deleting student:", error);
                        });
                        setStudents(students.filter((s) => s.id !== student.id));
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

      {/* ================= VIEW DETAILS MODAL ================= */}
      {isViewModalOpen && selectedStudent && createPortal(
        <div 
          onClick={() => { setIsViewModalOpen(false); setSelectedStudent(null); }}
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs select-text"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150 relative text-left flex flex-col max-h-[90vh]"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-[#F8FAFC]">
              <h3 className="text-[14px] font-black text-slate-800 tracking-tight">Student Details</h3>
              <button 
                onClick={() => { setIsViewModalOpen(false); setSelectedStudent(null); }}
                className="p-1.5 hover:bg-slate-200/60 rounded-lg cursor-pointer transition-colors text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-grow p-6 overflow-y-auto space-y-5">
              {/* Header Profile Section */}
              <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
                <img 
                  src={selectedStudent.avatar} 
                  alt={selectedStudent.name} 
                  className="w-16 h-16 rounded-full object-cover border-2 border-slate-200 shadow-sm shrink-0"
                />
                <div className="flex flex-col text-left truncate">
                  <span className="text-[16px] font-black text-slate-900 leading-tight truncate">{selectedStudent.name}</span>
                  <span className="text-[12px] font-semibold text-slate-500 mt-1 leading-none">Roll Number: {selectedStudent.roll}</span>
                  <span className={`inline-block w-fit mt-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border leading-none uppercase ${
                    selectedStudent.status === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"
                  }`}>
                    {selectedStudent.status}
                  </span>
                </div>
              </div>

              {/* Details grid split */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-left">
                {/* Academic Profile */}
                <div className="space-y-3">
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Academic Information</h4>
                  <div className="space-y-2 text-[12px] font-bold text-slate-700">
                    <div>
                      <span className="text-slate-400 font-semibold block text-[10px] uppercase">Course</span>
                      <span>{selectedStudent.course || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-semibold block text-[10px] uppercase">Batch</span>
                      <span>{selectedStudent.batch || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-semibold block text-[10px] uppercase">Branch</span>
                      <span>{selectedStudent.branch || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-semibold block text-[10px] uppercase">Enrollment Date</span>
                      <span>{selectedStudent.date || "N/A"}</span>
                    </div>
                  </div>
                </div>

                {/* Contact Profile */}
                <div className="space-y-3">
                  <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Contact Information</h4>
                  <div className="space-y-2 text-[12px] font-bold text-slate-700">
                    <div>
                      <span className="text-slate-400 font-semibold block text-[10px] uppercase">Phone Number</span>
                      <span>{selectedStudent.contact || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-semibold block text-[10px] uppercase">Email Address</span>
                      <span className="break-all">{selectedStudent.email || "N/A"}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 border-t border-slate-100 bg-[#F8FAFC] flex justify-end gap-2 shrink-0">
              <button 
                onClick={() => { setIsViewModalOpen(false); setSelectedStudent(null); }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-[12px] font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ================= EDIT PROFILE MODAL ================= */}
      {isEditModalOpen && selectedStudent && createPortal(
        <div 
          onClick={() => { setIsEditModalOpen(false); setSelectedStudent(null); }}
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs select-text"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150 relative text-left flex flex-col max-h-[90vh]"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-[#F8FAFC]">
              <h3 className="text-[14px] font-black text-slate-800 tracking-tight">Edit Student</h3>
              <button 
                onClick={() => { setIsEditModalOpen(false); setSelectedStudent(null); }}
                className="p-1.5 hover:bg-slate-200/60 rounded-lg cursor-pointer transition-colors text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form Body */}
            <div className="flex-grow p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <label className="text-[11px] font-bold text-slate-450 uppercase tracking-wider mb-1 text-slate-400">Student Name *</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-[11px] font-bold text-slate-450 uppercase tracking-wider mb-1 text-slate-400">Roll Number *</label>
                  <input
                    type="text"
                    required
                    value={editRoll}
                    onChange={(e) => setEditRoll(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-[11px] font-bold text-slate-450 uppercase tracking-wider mb-1 text-slate-400">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-[11px] font-bold text-slate-450 uppercase tracking-wider mb-1 text-slate-400">Phone / Contact *</label>
                  <input
                    type="text"
                    required
                    value={editContact}
                    onChange={(e) => setEditContact(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-[11px] font-bold text-slate-450 uppercase tracking-wider mb-1 text-slate-400">Course / Degree *</label>
                  <input
                    type="text"
                    required
                    value={editCourse}
                    onChange={(e) => setEditCourse(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-[11px] font-bold text-slate-450 uppercase tracking-wider mb-1 text-slate-400">Batch *</label>
                  <input
                    type="text"
                    required
                    value={editBatch}
                    onChange={(e) => setEditBatch(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-[11px] font-bold text-slate-450 uppercase tracking-wider mb-1 text-slate-400">Branch *</label>
                  <input
                    type="text"
                    required
                    value={editBranch}
                    onChange={(e) => setEditBranch(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-[11px] font-bold text-slate-450 uppercase tracking-wider mb-1 text-slate-400">Status *</label>
                  <EduSelect
                    value={editStatus}
                    onChange={(val) => setEditStatus(val)}
                    options={[
                      { value: "Active", label: "Active" },
                      { value: "Inactive", label: "Inactive" },
                      { value: "Completed", label: "Completed" }
                    ]}
                    placeholder="Select Status"
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer actions */}
            <div className="px-5 py-3.5 border-t border-slate-100 bg-[#F8FAFC] flex justify-end gap-2 shrink-0">
              <button 
                onClick={() => { setIsEditModalOpen(false); setSelectedStudent(null); }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-[12px] font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveStudentEdit}
                className="px-4 py-2 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[12px] font-bold shadow-sm transition-colors cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
}

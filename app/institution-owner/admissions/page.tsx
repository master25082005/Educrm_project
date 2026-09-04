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
  HelpCircle,
  Clock,
  Sparkles,
  ClipboardCheck,
  AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

export interface AdmissionItem {
  id: number;
  sourceTable?: "admissions" | "students";
  admissionNo: string;
  studentName: string;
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
  course: string;
  batch: string;
  admissionDate: string;
  feeStatus: "Paid" | "Partial" | "Pending" | string;
  status: "Confirmed" | "In Process" | "Completed" | "Cancelled" | "New" | string;
  assignedTo: string;
  feeAmount?: number;
  discount?: number;
  amountPaid?: number;
  paymentMethod?: string;
  paymentRef?: string;
  paymentDate?: string;
  remarks?: string;
  source?: string;
}

export default function AdmissionsPage() {
  const [mounted, setMounted] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [admissions, setAdmissions] = useState<AdmissionItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const pageSize = 10;

  // Modals state
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);
  const [selectedAdmission, setSelectedAdmission] = useState<AdmissionItem | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Edit Form state
  const [editFormData, setEditFormData] = useState<Partial<AdmissionItem>>({});
  const [editError, setEditError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const normalizeStatus = (status?: string) => {
    if (!status) return "Confirmed";
    const s = status.toLowerCase().trim();
    if (s === "confirmed" || s === "active") return "Confirmed";
    if (s === "in process" || s === "in_process" || s === "processing" || s === "pending") return "In Process";
    if (s === "completed") return "Completed";
    if (s === "cancelled" || s === "inactive") return "Cancelled";
    if (s === "new") return "New";
    return status;
  };

  const fetchAdmissions = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      const [admRes, stdRes] = await Promise.all([
        supabase.from("admissions").select("*").order("id", { ascending: false }),
        supabase.from("students").select("*").order("id", { ascending: false })
      ]);

      if (admRes.error && stdRes.error) {
        console.error("Supabase error fetching admissions:", {
          message: admRes.error.message,
          code: admRes.error.code,
          details: admRes.error.details,
          hint: admRes.error.hint
        });
        console.error("Supabase error fetching students:", {
          message: stdRes.error.message,
          code: stdRes.error.code,
          details: stdRes.error.details,
          hint: stdRes.error.hint
        });
        setErrorMessage(admRes.error.message || stdRes.error.message || "Failed to query admissions data.");
        setAdmissions([]);
        return;
      }

      const combined: AdmissionItem[] = [];
      const seenKeys = new Set<string>();

      // 1. Process admissions table records if present
      if (admRes.data && admRes.data.length > 0) {
        admRes.data.forEach((item: any) => {
          const key = (item.email || item.admission_no || item.admissionNo || `adm-${item.id}`).toLowerCase().trim();
          seenKeys.add(key);
          combined.push({
            id: item.id,
            sourceTable: "admissions",
            admissionNo: item.admission_no || item.admissionNo || `ADM-${item.id}`,
            studentName: item.student_name || item.studentName || item.name || "-",
            email: item.email || "-",
            phone: item.phone || item.mobile || "-",
            course: item.course_name || item.course || "-",
            batch: item.batch_name || item.batch || "-",
            admissionDate: item.admission_date || (item.created_at ? new Date(item.created_at).toLocaleDateString() : "-"),
            feeStatus: item.fee_status || item.feeStatus || "Paid",
            status: normalizeStatus(item.status),
            assignedTo: item.assigned_to || item.assignedTo || "-",
            feeAmount: Number(item.fee_amount || item.total_fee || 120000),
            discount: Number(item.discount || 0),
            amountPaid: Number(item.amount_paid || 0),
            paymentMethod: item.payment_method || "Bank Transfer",
            paymentRef: item.payment_ref || `REF-${item.id}`,
            paymentDate: item.payment_date || item.admission_date || "-",
            remarks: item.remarks || "",
            source: item.source || "Direct",
            dob: item.dob || "-",
            gender: item.gender || "-",
            alternateNumber: item.alternate_number || item.alt_phone || "-",
            address: item.address || "-",
            city: item.city || "-",
            state: item.state || "-",
            country: item.country || "-",
            pincode: item.pincode || "-"
          });
        });
      }

      // 2. Process students table records (canonical database source for confirmed admissions)
      if (stdRes.data && stdRes.data.length > 0) {
        stdRes.data.forEach((item: any) => {
          const emailKey = (item.email || "").toLowerCase().trim();
          const unameKey = (item.username || "").toLowerCase().trim();
          if ((emailKey && seenKeys.has(emailKey)) || (unameKey && seenKeys.has(unameKey))) {
            return;
          }
          if (emailKey) seenKeys.add(emailKey);
          if (unameKey) seenKeys.add(unameKey);

          let feeStatusMapped = "Paid";
          const fp = (item.fees_progress || "").toLowerCase();
          if (fp.includes("50%") || fp.includes("25%") || fp.includes("emi") || fp.includes("partial")) {
            feeStatusMapped = "Partial";
          } else if (fp.includes("pending") || fp.includes("not paid")) {
            feeStatusMapped = "Pending";
          } else if (fp.includes("paid") || fp.includes("fully")) {
            feeStatusMapped = "Paid";
          } else if (item.fee_status) {
            feeStatusMapped = item.fee_status;
          }

          let rawStatus = item.status || "Active";
          let normStatus = normalizeStatus(rawStatus);

          let trainerName = item.trainer || item.instructor_name || "";
          if (!trainerName && item.notes) {
            const match = item.notes.match(/Trainer:\s*([^;,\n|]+)/);
            if (match) trainerName = match[1].trim();
          }

          combined.push({
            id: item.id,
            sourceTable: "students",
            admissionNo: item.username || item.admission_no || `ENR-2026-${item.id}`,
            studentName: item.name || "-",
            email: item.email || "-",
            phone: item.phone || "-",
            course: item.course || "-",
            batch: item.batch || "-",
            admissionDate: item.admission_date || (item.created_at ? new Date(item.created_at).toLocaleDateString() : "-"),
            feeStatus: feeStatusMapped,
            status: normStatus,
            assignedTo: trainerName || "Admin",
            feeAmount: 120000,
            discount: 0,
            amountPaid: feeStatusMapped === "Paid" ? 120000 : feeStatusMapped === "Partial" ? 60000 : 0,
            paymentMethod: "Bank Transfer",
            paymentRef: `REF-${item.id}`,
            paymentDate: item.admission_date || "-",
            remarks: item.notes || "",
            source: item.referral_source || "Direct",
            dob: item.dob || "-",
            gender: item.gender || "-",
            alternateNumber: "-",
            address: item.address || "-",
            city: item.city || "-",
            state: item.state || "-",
            country: item.country || "-",
            pincode: item.pincode || "-"
          });
        });
      }

      setAdmissions(combined);
    } catch (err: any) {
      console.error("Error fetching admissions from Supabase:", err);
      setErrorMessage("Unexpected error loading admissions data.");
      setAdmissions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchAdmissions();

    const channel = supabase
      .channel("realtime-admissions-owner-combined")
      .on("postgres_changes", { event: "*", schema: "public", table: "admissions" }, () => fetchAdmissions())
      .on("postgres_changes", { event: "*", schema: "public", table: "students" }, () => fetchAdmissions())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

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

  const handleDelete = async (item: AdmissionItem) => {
    if (confirm(`Are you sure you want to delete the admission for ${item.studentName}?`)) {
      const table = item.sourceTable || "students";
      const { error } = await supabase.from(table).delete().eq("id", item.id);
      if (error) {
        console.error(`Error deleting admission from ${table}:`, {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint
        });
        alert(`Failed to delete record: ${error.message}`);
        return;
      }
      fetchAdmissions();
    }
  };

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
        }

        const insertPayloads = importedList.map((item) => ({
          name: item.studentName || item.student_name || item.name || "Imported Student",
          username: item.admissionNo || item.admission_no || `ENR-2026-${Math.floor(Math.random() * 9000 + 1000)}`,
          email: item.email || "student@educrm.com",
          phone: item.phone || "+91 99999 88888",
          course: item.course || item.course_name || "B.Tech",
          batch: item.batch || item.batch_name || "2026-27 A",
          fees_progress: item.feeStatus || item.fee_status || "Fully Paid",
          status: item.status === "Confirmed" ? "Active" : item.status || "Active"
        }));

        if (insertPayloads.length > 0) {
          const { error } = await supabase.from("students").insert(insertPayloads);
          if (error) {
            console.error("Error importing admissions:", {
              code: error.code,
              message: error.message,
              details: error.details,
              hint: error.hint
            });
            alert(`Import failed: ${error.message}`);
            return;
          }
          fetchAdmissions();
          alert(`Successfully imported ${insertPayloads.length} admissions!`);
        }
      } catch (err) {
        console.error(err);
        alert("Failed to parse file.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFormData.id) return;
    setEditError(null);

    try {
      const table = editFormData.sourceTable || "students";
      if (table === "students") {
        let dbStatus = editFormData.status;
        if (editFormData.status === "Confirmed") dbStatus = "Active";
        else if (editFormData.status === "Cancelled") dbStatus = "Inactive";

        const { error } = await supabase.from("students").update({
          name: editFormData.studentName,
          email: editFormData.email,
          phone: editFormData.phone,
          course: editFormData.course,
          batch: editFormData.batch,
          status: dbStatus,
          fees_progress: editFormData.feeStatus,
          notes: editFormData.remarks
        }).eq("id", editFormData.id);

        if (error) {
          console.error("Supabase student update error:", {
            code: error.code,
            message: error.message,
            details: error.details,
            hint: error.hint
          });
          setEditError(`Failed to update student: ${error.message}`);
          return;
        }
      } else {
        const { error } = await supabase.from("admissions").update({
          student_name: editFormData.studentName,
          email: editFormData.email,
          phone: editFormData.phone,
          course_name: editFormData.course,
          batch_name: editFormData.batch,
          fee_status: editFormData.feeStatus,
          status: editFormData.status,
          assigned_to: editFormData.assignedTo,
          fee_amount: editFormData.feeAmount,
          discount: editFormData.discount,
          amount_paid: editFormData.amountPaid,
          remarks: editFormData.remarks
        }).eq("id", editFormData.id);

        if (error) {
          console.error("Supabase admission update error:", {
            code: error.code,
            message: error.message,
            details: error.details,
            hint: error.hint
          });
          setEditError(`Failed to update admission: ${error.message}`);
          return;
        }
      }

      setIsEditModalOpen(false);
      setSelectedAdmission(null);
      fetchAdmissions();
    } catch (err: any) {
      console.error("Error updating admission record:", err);
      setEditError(err.message || "An error occurred while saving changes.");
    }
  };

  // Filter logic
  const filteredAdmissions = admissions.filter((item: AdmissionItem) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      item.studentName.toLowerCase().includes(q) ||
      item.admissionNo.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q) ||
      item.phone.toLowerCase().includes(q) ||
      item.course.toLowerCase().includes(q) ||
      item.batch.toLowerCase().includes(q) ||
      item.assignedTo.toLowerCase().includes(q)
    );
  });

  // Pagination calculation
  const totalItems = filteredAdmissions.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedAdmissions = filteredAdmissions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // KPI: computed directly from real admissions dataset — normalized for exact consistency
  const totalCount = admissions.length;
  const newCount = admissions.filter((a: AdmissionItem) => normalizeStatus(a.status) === "New").length;
  const inProcessCount = admissions.filter((a: AdmissionItem) => normalizeStatus(a.status) === "In Process").length;
  const confirmedCount = admissions.filter((a: AdmissionItem) => normalizeStatus(a.status) === "Confirmed").length;
  const cancelledCount = admissions.filter((a: AdmissionItem) => normalizeStatus(a.status) === "Cancelled").length;
  const completedCount = admissions.filter((a: AdmissionItem) => normalizeStatus(a.status) === "Completed").length;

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
              <span className="text-[10px] font-bold text-[#64748B]">Admissions</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Admissions
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage and track all student admissions in one place.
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

        {/* Error notification banner if Supabase error occurred */}
        {errorMessage && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-[13px] p-3.5 rounded-xl font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>Database Connection Error: {errorMessage}</span>
          </div>
        )}

        {/* 6 KPI Cards Row */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 flex-shrink-0">
          {/* Card 1: Total Admissions */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalCount.toLocaleString()}</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">Total Admissions</span>
              <span className="text-[9.5px] text-slate-400 font-bold block mt-0.5">All time</span>
            </div>
          </div>

          {/* Card 2: New Admissions */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{newCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">New Admissions</span>
              <span className="text-[9.5px] text-blue-600 font-bold block mt-0.5">
                {totalCount ? ((newCount / totalCount) * 100).toFixed(1) : 0}% of total
              </span>
            </div>
          </div>

          {/* Card 3: In Process */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0">
              <Clock className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{inProcessCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">In Process</span>
              <span className="text-[9.5px] text-amber-600 font-bold block mt-0.5">
                {totalCount ? ((inProcessCount / totalCount) * 100).toFixed(1) : 0}% of total
              </span>
            </div>
          </div>

          {/* Card 4: Confirmed */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <CheckCircle className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{confirmedCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">Confirmed</span>
              <span className="text-[9.5px] text-emerald-600 font-bold block mt-0.5">
                {totalCount ? ((confirmedCount / totalCount) * 100).toFixed(1) : 0}% of total
              </span>
            </div>
          </div>

          {/* Card 5: Cancelled */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-rose-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100/60 flex-shrink-0">
              <X className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{cancelledCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">Cancelled</span>
              <span className="text-[9.5px] text-rose-600 font-bold block mt-0.5">
                {totalCount ? ((cancelledCount / totalCount) * 100).toFixed(1) : 0}% of total
              </span>
            </div>
          </div>

          {/* Card 6: Completed */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-violet-650 flex items-center justify-center text-violet-600 border border-purple-100/60 flex-shrink-0">
              <ClipboardCheck className="w-4.5 h-4.5" />
            </div>
            <div className="text-left min-w-0">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{completedCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block truncate">Completed</span>
              <span className="text-[9.5px] text-purple-600 font-bold block mt-0.5">
                {totalCount ? ((completedCount / totalCount) * 100).toFixed(1) : 0}% of total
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
              placeholder="Search admissions..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors text-left"
            />
          </div>

          <button
            onClick={() => handleDownload(admissions, "admissions")}
            className="h-9 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-[#613AF5] rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#613AF5]" /> Export Admissions
          </button>

          <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
            {filteredAdmissions.length} Admissions
          </div>
        </div>

        {/* Table Container Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                  <th className="py-2.5 px-4 w-12 text-center rounded-tl-2xl">#</th>
                  <th className="py-2.5 px-3 w-[140px]">Admission No.</th>
                  <th className="py-2.5 px-3 min-w-[200px]">Student Name</th>
                  <th className="py-2.5 px-3 min-w-[140px]">Course</th>
                  <th className="py-2.5 px-3 w-[100px]">Batch</th>
                  <th className="py-2.5 px-3 w-[120px]">Admission Date</th>
                  <th className="py-2.5 px-3 w-[100px] text-center">Fee Status</th>
                  <th className="py-2.5 px-3 w-[100px] text-center">Status</th>
                  <th className="py-2.5 px-3 min-w-[140px]">Assigned To</th>
                  <th className="py-2.5 px-3 w-[80px] text-center rounded-tr-2xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedAdmissions.length > 0 ? (
                  paginatedAdmissions.map((item, index) => {
                    const absoluteIndex = (currentPage - 1) * pageSize + index + 1;
                    return (
                      <tr key={`${item.sourceTable || 'item'}-${item.id}`} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px] h-[47px] align-middle">
                        <td className="py-3 px-4 text-center text-slate-400 font-semibold">{absoluteIndex}</td>
                        <td className="py-3 px-3 text-[12px] font-mono font-bold text-[#613AF5] truncate">
                          {item.admissionNo}
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center bg-indigo-50 text-[#613AF5] text-[12px] font-bold uppercase shrink-0">
                              {item.studentName.charAt(0)}
                            </div>
                            <div className="flex flex-col text-left truncate">
                              <span className="text-[12px] font-bold text-slate-800 leading-none truncate">
                                {item.studentName}
                              </span>
                              <span className="text-[11px] font-medium text-slate-500 mt-1 leading-none truncate">
                                {item.email}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-[12px] font-bold text-slate-700 text-left truncate">
                          {item.course}
                        </td>
                        <td className="py-3 px-3 text-[12px] font-semibold text-slate-500 text-left truncate">
                          {item.batch}
                        </td>
                        <td className="py-3 px-3 text-[12px] font-bold text-slate-500 text-left">
                          {item.admissionDate}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={cn(
                              "inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border leading-none uppercase tracking-wide",
                              item.feeStatus === "Paid" && "bg-emerald-50 text-emerald-700 border-emerald-200",
                              item.feeStatus === "Partial" && "bg-amber-50 text-amber-700 border-amber-200",
                              item.feeStatus === "Pending" && "bg-rose-50 text-rose-700 border-rose-200"
                            )}
                          >
                            {item.feeStatus}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={cn(
                              "inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border leading-none uppercase tracking-wide",
                              item.status === "Confirmed" && "bg-emerald-50 text-emerald-700 border-emerald-200",
                              item.status === "In Process" && "bg-amber-50 text-amber-700 border-amber-200",
                              item.status === "Completed" && "bg-blue-50 text-blue-700 border-blue-200",
                              item.status === "Cancelled" && "bg-rose-50 text-rose-700 border-rose-200",
                              item.status === "New" && "bg-violet-50 text-violet-700 border-violet-200",
                              item.status !== "Confirmed" && item.status !== "In Process" && item.status !== "Completed" && item.status !== "Cancelled" && item.status !== "New" && "bg-violet-50 text-violet-700 border-violet-200"
                            )}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5 truncate">
                            {item.assignedTo && item.assignedTo !== "-" ? (
                              <div className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-650 flex items-center justify-center font-bold text-[9px] shrink-0 uppercase border border-indigo-100">
                                {item.assignedTo.charAt(0)}
                              </div>
                            ) : null}
                            <span className="text-[12px] font-semibold text-slate-750 truncate">{item.assignedTo || "-"}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => handleToggleActions(e, item)}
                            className={cn(
                              "p-1 border rounded-lg cursor-pointer bg-white transition-all",
                              activeDropdownId === item.id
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
                ) : loading ? (
                  <tr>
                    <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                      <div className="flex items-center justify-center gap-2">
                        <svg className="animate-spin w-4 h-4 text-[#613AF5]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                        <span>Loading admissions...</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                      No admission records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0">
            <span className="text-[12px] font-semibold text-slate-500">
              Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, totalItems)} of {totalItems} admissions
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

      {/* ================= VIEW ADMISSION DETAILS MODAL ================= */}
      {isViewModalOpen && selectedAdmission && (
        <div className="fixed inset-0 z-[9995] flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-[15px] font-extrabold text-slate-900 flex items-center gap-2 text-left">
                <ClipboardCheck className="w-5 h-5 text-[#613AF5]" />
                <span>Admission Details - {selectedAdmission.admissionNo}</span>
              </h3>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setSelectedAdmission(null);
                }}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex items-center justify-center cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-grow overflow-y-auto p-5 space-y-4 text-left text-[12.5px] text-slate-600">
              {/* Student info */}
              <div>
                <h4 className="text-[12px] font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-1 mb-2.5">Student Information</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-y-3 gap-x-4">
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Student Name</span>
                    <span className="text-slate-800 text-[13px] font-bold mt-0.5">{selectedAdmission.studentName}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Email Address</span>
                    <span className="text-slate-800 mt-0.5">{selectedAdmission.email}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Phone Number</span>
                    <span className="text-slate-800 mt-0.5">{selectedAdmission.phone}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Date of Birth</span>
                    <span className="text-slate-800 mt-0.5">{selectedAdmission.dob || "---"}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Gender</span>
                    <span className="text-slate-800 mt-0.5">{selectedAdmission.gender || "---"}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Alternate Phone</span>
                    <span className="text-slate-800 mt-0.5">{selectedAdmission.alternateNumber || "---"}</span>
                  </div>
                  <div className="flex flex-col col-span-2 md:col-span-3">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Address</span>
                    <span className="text-slate-800 mt-0.5 leading-snug">{selectedAdmission.address || "---"}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">City / State / Pincode</span>
                    <span className="text-slate-800 mt-0.5">
                      {selectedAdmission.city || "---"}, {selectedAdmission.state || "---"} - {selectedAdmission.pincode || "---"}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Country</span>
                    <span className="text-slate-800 mt-0.5">{selectedAdmission.country || "---"}</span>
                  </div>
                </div>
              </div>

              {/* Admission details */}
              <div>
                <h4 className="text-[12px] font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-1 mb-2.5">Admission Details</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-y-3 gap-x-4">
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Course Registered</span>
                    <span className="text-slate-900 font-bold mt-0.5">{selectedAdmission.course}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Batch Name</span>
                    <span className="text-slate-800 mt-0.5 font-bold">{selectedAdmission.batch}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Admission Date</span>
                    <span className="text-slate-800 mt-0.5">{selectedAdmission.admissionDate}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Fee Status</span>
                    <span className="mt-1">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border leading-none uppercase tracking-wide bg-emerald-50 text-emerald-700 border-emerald-200">
                        {selectedAdmission.feeStatus}
                      </span>
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Admission Status</span>
                    <span className="mt-1">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border leading-none uppercase tracking-wide bg-emerald-50 text-emerald-700 border-emerald-200">
                        {selectedAdmission.status}
                      </span>
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Assigned Counselor</span>
                    <span className="text-slate-800 mt-0.5">{selectedAdmission.assignedTo}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Fee Amount</span>
                    <span className="text-slate-800 font-bold mt-0.5">₹{selectedAdmission.feeAmount?.toLocaleString() || "0"}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Discount Applied</span>
                    <span className="text-slate-800 mt-0.5">₹{selectedAdmission.discount?.toLocaleString() || "0"}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Amount Paid</span>
                    <span className="text-emerald-700 font-bold mt-0.5">₹{selectedAdmission.amountPaid?.toLocaleString() || "0"}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Payment Method</span>
                    <span className="text-slate-800 mt-0.5">{selectedAdmission.paymentMethod || "---"}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Payment Reference No.</span>
                    <span className="text-slate-800 font-mono mt-0.5">{selectedAdmission.paymentRef || "---"}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Payment Date</span>
                    <span className="text-slate-800 mt-0.5">{selectedAdmission.paymentDate || "---"}</span>
                  </div>
                </div>
              </div>

              {/* Additional info */}
              <div>
                <h4 className="text-[12px] font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-1 mb-2.5">Additional Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Source Campaign</span>
                    <span className="text-slate-800 mt-0.5">{selectedAdmission.source || "Direct Enquiry"}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Remarks / Note</span>
                    <span className="text-slate-800 mt-0.5 leading-snug">{selectedAdmission.remarks || "No remarks added."}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 shrink-0 bg-slate-50 flex items-center justify-end gap-2">
              <button
                onClick={() => {
                  handleDownload(selectedAdmission, `admission_${selectedAdmission.admissionNo}`);
                }}
                className="flex items-center gap-1.5 px-4 h-9 rounded-lg border border-slate-200 bg-white text-[12.5px] font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer select-none"
              >
                <Download className="w-4 h-4 text-slate-400" />
                <span>Download Report</span>
              </button>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setSelectedAdmission(null);
                }}
                className="px-5 h-9 rounded-lg bg-slate-800 hover:bg-slate-900 text-[12.5px] font-bold text-white transition-all cursor-pointer select-none"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= EDIT ADMISSION MODAL ================= */}
      {isEditModalOpen && editFormData.id && (
        <div className="fixed inset-0 z-[9995] flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <form onSubmit={handleEditSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200 text-left">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 shrink-0 bg-slate-50/50">
              <h3 className="text-[15px] font-extrabold text-slate-900 flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-[#613AF5]" />
                <span>Edit Admission Record - {editFormData.admissionNo}</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsEditModalOpen(false);
                  setSelectedAdmission(null);
                  setEditError(null);
                }}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Error in modal if edit fails */}
            {editError && (
              <div className="mx-5 mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-[12px] font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{editError}</span>
              </div>
            )}

            {/* Form Body */}
            <div className="flex-grow overflow-y-auto p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Student Name *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.studentName || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, studentName: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={editFormData.email || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.phone || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Course Registered *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.course || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, course: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Batch *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.batch || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, batch: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Admission Date *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.admissionDate || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, admissionDate: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Fee Status *</label>
                  <div className="relative">
                    <select
                      value={editFormData.feeStatus}
                      onChange={(e) => setEditFormData({ ...editFormData, feeStatus: e.target.value as any })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="Paid">Paid</option>
                      <option value="Partial">Partial</option>
                      <option value="Pending">Pending</option>
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Admission Status *</label>
                  <div className="relative">
                    <select
                      value={editFormData.status}
                      onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value as any })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="Confirmed">Confirmed</option>
                      <option value="In Process">In Process</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                      <option value="New">New</option>
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Assigned Counselor</label>
                  <input
                    type="text"
                    value={editFormData.assignedTo || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, assignedTo: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Remarks / Notes</label>
                <textarea
                  rows={2}
                  value={editFormData.remarks || ""}
                  onChange={(e) => setEditFormData({ ...editFormData, remarks: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-100 shrink-0 bg-slate-50 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsEditModalOpen(false);
                  setSelectedAdmission(null);
                  setEditError(null);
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
              const item = admissions.find((a) => a.id === activeDropdownId);
              if (!item) return null;
              return (
                <>
                  <button
                    onClick={() => {
                      setSelectedAdmission(item);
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
                      setSelectedAdmission(item);
                      setEditFormData(item);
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
                      handleDownload(item, `admission_${item.admissionNo}`);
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
                      handleDelete(item);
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

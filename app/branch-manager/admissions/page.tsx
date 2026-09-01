"use client";

import React, { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  MoreVertical,
  Trash2,
  X,
  Check,
  Clock,
  FileText,
  Users,
  CheckCircle2,
  XCircle,
  Filter,
  Sliders
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Admission {
  admNo: string;
  name: string;
  email: string;
  course: string;
  batch: string;
  admDate: string;
  feeStatus: "Paid" | "Partial" | "Pending";
  status: "Confirmed" | "In Process" | "Pending Docs" | "Completed" | "Cancelled";
  assignedTo: string;
  avatar: string;
}

interface Toast {
  id: number;
  message: string;
  type: "success" | "info" | "error";
}

export default function AdmissionsPage() {
  const router = useRouter();

  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // Modals & Menu Portal State
  const [activeActionsAdmNo, setActiveActionsAdmNo] = useState<string | null>(null);
  const [menuCoords, setMenuCoords] = useState<{ top: number; left: number } | null>(null);
  const [mounted, setMounted] = useState(false);
  const [activeModal, setActiveModal] = useState<"view" | "edit" | null>(null);
  const [selectedAdm, setSelectedAdm] = useState<Admission | null>(null);

  const [formState, setFormState] = useState({
    admNo: "",
    name: "",
    email: "",
    course: "B.Tech (CSE)",
    batch: "2025-26 A",
    admDate: "",
    feeStatus: "Paid" as Admission["feeStatus"],
    status: "Confirmed" as Admission["status"],
    assignedTo: "Neha Sharma"
  });

  const [toasts, setToasts] = useState<Toast[]>([]);
  const showToast = (message: string, type: Toast["type"] = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  useEffect(() => {
    setMounted(true);
    const handleScrollOrResize = () => {
      setActiveActionsAdmNo(null);
      setMenuCoords(null);
    };
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, []);

  const fetchAdmissions = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("admissions").select("*").order("created_at", { ascending: false });
      if (error) console.warn("Supabase fetch notice:", error);
      if (data) {
        setAdmissions(data.map((item: any) => ({
          admNo: item.adm_no || item.id || `ADM-${item.id}`,
          name: item.student_name || item.name || "",
          email: item.email || "",
          course: item.course || "B.Tech",
          batch: item.batch || "Batch A",
          admDate: item.admission_date || (item.created_at ? new Date(item.created_at).toLocaleDateString() : ""),
          feeStatus: item.fee_status || "Pending",
          status: item.status || "In Process",
          assignedTo: item.assigned_to || "Unassigned",
          avatar: (item.student_name || "A").substring(0, 2).toUpperCase()
        })));
      }
    } catch (err) {
      console.warn("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmissions();

    const channel = supabase
      .channel("admissions-channel")
      .on("postgres_changes", { event: "*", schema: "public", table: "admissions" }, () => {
        fetchAdmissions();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredAdmissions = useMemo(() => {
    return admissions.filter((adm) => {
      const matchesSearch =
        adm.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        adm.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        adm.admNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        adm.course.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        selectedStatus === "All Status" ||
        adm.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [admissions, searchQuery, selectedStatus]);

  // Reset page when search or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedStatus]);

  const statsSummary = useMemo(() => {
    const total = filteredAdmissions.length;
    const confirmed = filteredAdmissions.filter((a) => a.status === "Confirmed").length;
    const inProcess = filteredAdmissions.filter((a) => a.status === "In Process" || a.status === "Pending Docs").length;
    const completed = filteredAdmissions.filter((a) => a.status === "Completed").length;
    const cancelled = filteredAdmissions.filter((a) => a.status === "Cancelled").length;
    
    return {
      total,
      confirmed,
      inProcess,
      completed,
      cancelled
    };
  }, [filteredAdmissions]);

  const totalPages = Math.ceil(filteredAdmissions.length / rowsPerPage) || 1;
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredAdmissions.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredAdmissions, currentPage, rowsPerPage]);

  const handleMenuToggle = (e: React.MouseEvent<HTMLButtonElement>, admNo: string) => {
    e.stopPropagation();
    if (activeActionsAdmNo === admNo) {
      setActiveActionsAdmNo(null);
      setMenuCoords(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const popoverWidth = 130;
      const popoverHeight = 114;
      const left = Math.min(rect.right - popoverWidth, window.innerWidth - popoverWidth - 12);
      const top = rect.bottom + popoverHeight > window.innerHeight
        ? rect.top - popoverHeight - 4
        : rect.bottom + 4;
      setMenuCoords({ top, left });
      setActiveActionsAdmNo(admNo);
    }
  };

  const handleView = (adm: Admission) => {
    setSelectedAdm(adm);
    setActiveModal("view");
    setActiveActionsAdmNo(null);
  };

  const handleEdit = (adm: Admission) => {
    setSelectedAdm(adm);
    setFormState({
      admNo: adm.admNo,
      name: adm.name,
      email: adm.email,
      course: adm.course,
      batch: adm.batch,
      admDate: adm.admDate,
      feeStatus: adm.feeStatus,
      status: adm.status,
      assignedTo: adm.assignedTo
    });
    setActiveModal("edit");
    setActiveActionsAdmNo(null);
  };

  const handleDelete = async (admNo: string) => {
    try {
      await supabase.from("admissions").delete().eq("adm_no", admNo);
    } catch (err) {
      console.warn("Delete error:", err);
    }
    setAdmissions((prev) => prev.filter((a) => a.admNo !== admNo));
    showToast(`Deleted admission record ${admNo}`, "success");
    setActiveActionsAdmNo(null);
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeModal === "edit" && selectedAdm) {
      try {
        await supabase.from("admissions").update({
          student_name: formState.name,
          email: formState.email,
          course: formState.course,
          batch: formState.batch,
          fee_status: formState.feeStatus,
          status: formState.status,
          assigned_to: formState.assignedTo
        }).eq("adm_no", selectedAdm.admNo);
      } catch (err) {
        console.warn("Update error:", err);
      }

      setAdmissions((prev) =>
        prev.map((a) =>
          a.admNo === selectedAdm.admNo
            ? { ...a, name: formState.name, email: formState.email, course: formState.course, batch: formState.batch, feeStatus: formState.feeStatus, status: formState.status, assignedTo: formState.assignedTo }
            : a
        )
      );
      showToast(`Updated record ${selectedAdm.admNo}!`, "success");
    }
    setActiveModal(null);
  };

  const getStatusBadgeStyle = (status: Admission["status"]) => {
    switch (status) {
      case "Confirmed":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "In Process":
      case "Pending Docs":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Completed":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "Cancelled":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  return (
    <div className="w-full bg-slate-50/40 relative font-sans">
      {/* Toast Notification */}
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-center gap-2 px-3 py-2 rounded-xl shadow-md border text-xs font-bold pointer-events-auto bg-emerald-50 border-emerald-200 text-emerald-800"
        >
          <Check className="h-3.5 w-3.5 bg-emerald-500 text-white rounded-full p-0.5" />
          <span>{toast.message}</span>
        </div>
      ))}

      <div className="p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto">
        
        {/* ── 1. Page Header (No background card) ───────────────────────── */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/branch-manager/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                  Dashboard
                </Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Admissions</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Admissions
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage and track student admissions with Supabase realtime integration.
            </p>
          </div>
        </div>

        {/* ── 2. KPI Cards ───────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 flex-shrink-0">
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.total}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Admissions</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <CheckCircle2 className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.confirmed}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Confirmed</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-amber-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0">
              <Clock className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.inProcess}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">In Process</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <FileText className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.completed}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Completed</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-rose-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100/60 flex-shrink-0">
              <XCircle className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.cancelled}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Cancelled</span>
            </div>
          </div>
        </div>

        {/* ── 3. Search & Filter Bar ─────────────────────────────────────── */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by student name, admission number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-medium"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <div className="w-44 shrink-0">
              <EduSelect
                value={selectedStatus}
                onChange={(val) => setSelectedStatus(val)}
                options={[
                  { value: "All Status", label: "All Statuses" },
                  { value: "Confirmed", label: "Confirmed" },
                  { value: "In Process", label: "In Process" },
                  { value: "Completed", label: "Completed" },
                  { value: "Cancelled", label: "Cancelled" }
                ]}
                size="sm"
              />
            </div>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-xs">
              {filteredAdmissions.length} Admissions
            </div>
          </div>
        </div>

        {/* ── 4. Table Card (Content-driven height) ─────────────────────── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden h-auto">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400 font-semibold">
              Loading admissions from Supabase...
            </div>
          ) : paginatedData.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400 font-medium">
              No admissions found.
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[850px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-tl-2xl">Adm No.</th>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Batch</th>
                    <th className="py-3 px-4">Fee Status</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-center rounded-tr-2xl w-16">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {paginatedData.map((adm) => (
                    <tr key={adm.admNo} className="hover:bg-[#F8FAFC] transition-colors duration-150">
                      <td className="py-3 px-4 font-bold text-[#613AF5]">{adm.admNo}</td>
                      <td className="py-3 px-4">
                        <strong className="font-bold text-slate-800 leading-tight block">{adm.name}</strong>
                        <span className="text-[10px] text-slate-400 font-medium block">{adm.email}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{adm.course}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{adm.batch}</td>
                      <td className="py-3 px-4 font-semibold text-slate-700">{adm.feeStatus}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeStyle(adm.status)}`}>
                          {adm.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          aria-label={`Actions for ${adm.admNo}`}
                          onClick={(e) => handleMenuToggle(e, adm.admNo)}
                          className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          {!loading && paginatedData.length > 0 && (
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0 flex-wrap gap-2 text-xs font-medium text-slate-500">
              <span>
                Showing {(currentPage - 1) * rowsPerPage + 1} to {Math.min(currentPage * rowsPerPage, filteredAdmissions.length)} of {filteredAdmissions.length} admissions
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-600" />
                </button>

                <span className="px-3 py-1 bg-[#613AF5] text-white rounded-lg text-xs font-bold shadow-xs">
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                >
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── 3-dot Action Menu Portal ────────────────────────────────────────── */}
      {mounted && activeActionsAdmNo && menuCoords && createPortal(
        <div
          style={{ position: "fixed", top: menuCoords.top, left: menuCoords.left, zIndex: 9999 }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="w-32 bg-white border border-slate-200 rounded-xl shadow-lg py-1 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-100 text-left">
            <button
              type="button"
              onClick={() => {
                const target = admissions.find(a => a.admNo === activeActionsAdmNo);
                if (target) handleView(target);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              View
            </button>
            <button
              type="button"
              onClick={() => {
                const target = admissions.find(a => a.admNo === activeActionsAdmNo);
                if (target) handleEdit(target);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => {
                handleDelete(activeActionsAdmNo);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              Delete
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* View Modal */}
      {activeModal === "view" && selectedAdm && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={() => setActiveModal(null)} />
          <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 text-left animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">{selectedAdm.name}</h3>
                <p className="text-xs text-slate-400 font-semibold">{selectedAdm.admNo}</p>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs font-semibold">
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-400">Email</span>
                <span className="text-slate-800">{selectedAdm.email}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-400">Course</span>
                <span className="text-slate-800">{selectedAdm.course}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-400">Batch</span>
                <span className="text-slate-800">{selectedAdm.batch}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-400">Fee Status</span>
                <span className="text-slate-800 font-bold">{selectedAdm.feeStatus}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-400">Status</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeStyle(selectedAdm.status)}`}>
                  {selectedAdm.status}
                </span>
              </div>
            </div>
            <div className="flex justify-end pt-4 mt-4 border-t border-slate-100">
              <button
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {activeModal === "edit" && selectedAdm && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={() => setActiveModal(null)} />
          <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 text-left animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-base font-extrabold text-slate-900">Edit Admission {selectedAdm.admNo}</h3>
              <button onClick={() => setActiveModal(null)} className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveForm} className="space-y-3.5 text-xs font-semibold">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Student Name</label>
                <input
                  type="text"
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  className="w-full h-9 px-3 border border-slate-200 rounded-xl outline-none focus:border-[#613AF5]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email</label>
                <input
                  type="email"
                  value={formState.email}
                  onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                  className="w-full h-9 px-3 border border-slate-200 rounded-xl outline-none focus:border-[#613AF5]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Course</label>
                  <input
                    type="text"
                    value={formState.course}
                    onChange={(e) => setFormState({ ...formState, course: e.target.value })}
                    className="w-full h-9 px-3 border border-slate-200 rounded-xl outline-none focus:border-[#613AF5]"
                  />
                </div>
                <div>
                  <EduSelect
                    label="Status"
                    value={formState.status}
                    onChange={(val) => setFormState({ ...formState, status: val as Admission["status"] })}
                    options={[
                      { value: "Confirmed", label: "Confirmed" },
                      { value: "In Process", label: "In Process" },
                      { value: "Completed", label: "Completed" },
                      { value: "Cancelled", label: "Cancelled" }
                    ]}
                    size="sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2.5 pt-4 mt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#613AF5] hover:bg-[#4f2de8] text-white text-xs font-semibold rounded-xl shadow-xs"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

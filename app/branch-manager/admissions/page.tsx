"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Users,
  CheckCircle2,
  XCircle
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import DetailsModal, { DetailField } from "@/components/ui/DetailsModal";

interface Admission {
  admNo: string;
  name: string;
  email: string;
  phone?: string;
  course: string;
  batch: string;
  admDate: string;
  feeStatus: string;
  status: string;
  assignedTo?: string;
  branch?: string;
  notes?: string;
  rawRecord?: any;
}

export default function AdmissionsPage() {
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;
  
  // Read-only Details Modal State
  const [selectedAdm, setSelectedAdm] = useState<Admission | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const fetchAdmissions = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      let userInstId: number | null = null;
      let userBranchId: number | null = null;
      if (user) {
        const { data: profile } = await supabase.from("users").select("institute_id, branch_id").eq("id", user.id).single();
        if (profile?.institute_id) userInstId = profile.institute_id;
        if (profile?.branch_id) userBranchId = profile.branch_id;
      }

      let query = supabase.from("admissions").select("*").order("created_at", { ascending: false });
      if (userInstId) {
        query = query.or(`institute_id.eq.${userInstId},institute_id.is.null`);
      }

      const { data, error } = await query;
      if (error) console.warn("Supabase fetch notice for admissions:", error);
      
      if (data) {
        setAdmissions(data.map((item: any) => ({
          admNo: item.adm_no || item.id || `ADM-${item.id}`,
          name: item.student_name || item.name || "Student",
          email: item.email || "N/A",
          phone: item.phone || item.contact || "N/A",
          course: item.course_name || item.course || "General Course",
          batch: item.batch_name || item.batch || "Default Batch",
          admDate: item.admission_date || (item.created_at ? new Date(item.created_at).toLocaleDateString() : "N/A"),
          feeStatus: item.fee_status || "Pending",
          status: item.status || "In Process",
          assignedTo: item.assigned_to || item.counsellor || "Unassigned",
          branch: item.branch || item.branch_name,
          notes: item.notes || item.remarks,
          rawRecord: item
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
      .channel("bm-admissions-channel")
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

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedStatus]);

  const statsSummary = useMemo(() => {
    const total = filteredAdmissions.length;
    const confirmed = filteredAdmissions.filter((a) => a.status === "Confirmed" || a.status === "Admitted").length;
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

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case "Confirmed":
      case "Admitted":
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

  const getAdmissionFields = (adm: Admission): DetailField[] => {
    if (!adm) return [];
    const fields: DetailField[] = [
      { label: "Admission Number", value: adm.admNo },
      { label: "Student Name", value: adm.name },
      { label: "Student Email", value: adm.email },
      { label: "Phone Number", value: adm.phone },
      { label: "Course", value: adm.course },
      { label: "Batch", value: adm.batch },
      { label: "Fee Status", value: adm.feeStatus },
      { label: "Admission Status", value: adm.status },
      { label: "Admission Date", value: adm.admDate },
      { label: "Assigned Counselor", value: adm.assignedTo },
      { label: "Branch", value: adm.branch }
    ];
    if (adm.notes) {
      fields.push({ label: "Remarks / Notes", value: adm.notes, fullWidth: true });
    }
    return fields.filter(f => f.value !== undefined && f.value !== null && f.value !== "" && f.value !== "N/A");
  };

  return (
    <div className="w-full bg-slate-50/40 relative font-sans">
      <div className="p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto">
        
        {/* ── 1. Page Header ────────────────────────────────────────────── */}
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
              Admissions Directory
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              View and monitor student admissions across your branch in real-time.
            </p>
          </div>
        </div>

        {/* ── 2. KPI Cards ───────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 flex-shrink-0">
          <div className="bg-white border border-slate-300 rounded-2xl py-3 px-3.5 flex items-center gap-3 transition-all">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100 flex-shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.total}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Admissions</span>
            </div>
          </div>

          <div className="bg-white border border-slate-300 rounded-2xl py-3 px-3.5 flex items-center gap-3 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 flex-shrink-0">
              <CheckCircle2 className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.confirmed}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Confirmed</span>
            </div>
          </div>

          <div className="bg-white border border-slate-300 rounded-2xl py-3 px-3.5 flex items-center gap-3 transition-all">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 flex-shrink-0">
              <Clock className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.inProcess}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">In Process</span>
            </div>
          </div>

          <div className="bg-white border border-slate-300 rounded-2xl py-3 px-3.5 flex items-center gap-3 transition-all">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 flex-shrink-0">
              <FileText className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.completed}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Completed</span>
            </div>
          </div>

          <div className="bg-white border border-slate-300 rounded-2xl py-3 px-3.5 flex items-center gap-3 transition-all">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100 flex-shrink-0">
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

        {/* ── 4. Table Card (Actions Column Removed, Rows Clickable) ─────── */}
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
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-tl-2xl">Adm No.</th>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Batch</th>
                    <th className="py-3 px-4">Fee Status</th>
                    <th className="py-3 px-4 rounded-tr-2xl">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {paginatedData.map((adm) => (
                    <tr
                      key={adm.admNo}
                      tabIndex={0}
                      role="button"
                      aria-label={`View details for admission ${adm.admNo}`}
                      onClick={() => { setSelectedAdm(adm); setIsViewModalOpen(true); }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedAdm(adm);
                          setIsViewModalOpen(true);
                        }
                      }}
                      className="hover:bg-slate-50 transition-colors duration-150 cursor-pointer focus:outline-none focus:bg-slate-50"
                    >
                      <td className="py-3 px-4 font-bold text-[#613AF5] font-mono">{adm.admNo}</td>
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

      {/* Read-Only Admission Details Modal */}
      {selectedAdm && (
        <DetailsModal
          isOpen={isViewModalOpen}
          onClose={() => { setIsViewModalOpen(false); setSelectedAdm(null); }}
          title="Admission Details"
          subtitle={`Admission No: ${selectedAdm.admNo}`}
          badge={{
            text: selectedAdm.status,
            variant: selectedAdm.status === "Confirmed" ? "success" : "info"
          }}
          fields={getAdmissionFields(selectedAdm)}
        />
      )}
    </div>
  );
}

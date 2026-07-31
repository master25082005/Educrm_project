"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  MoreVertical,
  Trash2,
  X,
  Check,
  UploadCloud,
  Clock,
  FileText,
  Users,
  CheckCircle2,
  XCircle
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
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);
  const [activeActionsMenu, setActiveActionsMenu] = useState<string | null>(null);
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
          admDate: item.admission_date || item.created_at ? new Date(item.created_at).toLocaleDateString() : "",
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
        adm.admNo.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        selectedStatus === "All Status" ||
        adm.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [admissions, searchQuery, selectedStatus]);

  const statsSummary = useMemo(() => {
    const total = filteredAdmissions.length;
    const confirmed = filteredAdmissions.filter((a) => a.status === "Confirmed").length;
    const inProcess = filteredAdmissions.filter((a) => a.status === "In Process" || a.status === "Pending Docs").length;
    const completed = filteredAdmissions.filter((a) => a.status === "Completed").length;
    const cancelled = filteredAdmissions.filter((a) => a.status === "Cancelled").length;
    
    return {
      total,
      newAdms: total,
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

  const handleView = (adm: Admission) => {
    setSelectedAdm(adm);
    setActiveModal("view");
    setActiveActionsMenu(null);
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
    setActiveActionsMenu(null);
  };

  const handleDelete = async (admNo: string) => {
    try {
      await supabase.from("admissions").delete().eq("adm_no", admNo);
    } catch (err) {
      console.warn("Delete error:", err);
    }
    setAdmissions((prev) => prev.filter((a) => a.admNo !== admNo));
    showToast(`Deleted admission record ${admNo}`, "success");
    setActiveActionsMenu(null);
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

  return (
    <div className="h-full flex flex-col overflow-y-auto font-sans p-4 space-y-4 bg-[#f8fafc] text-slate-800 select-none">
      {/* Toast Notification */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="flex items-center gap-2 px-3 py-2 rounded-lg shadow-md border text-[10px] font-bold pointer-events-auto bg-emerald-50 border-emerald-100 text-emerald-800"
          >
            <Check className="h-3 w-3 bg-emerald-500 text-white rounded-full p-0.5" />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Title Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-base font-black text-slate-900 tracking-tight">Admissions</h1>
          <p className="text-xs text-slate-400 font-medium">Manage and track student admissions with Supabase realtime integration.</p>
        </div>

        <button
          onClick={() => router.push("/branch-manager/admissions/add")}
          className="h-8 px-3.5 bg-[#1e0ebd] hover:bg-[#150a8a] text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Admission</span>
        </button>
      </div>

      {/* Stats Counter Row */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {[
          { label: "Total Admissions", value: statsSummary.total, icon: Users, bg: "bg-indigo-50 text-indigo-600" },
          { label: "Confirmed", value: statsSummary.confirmed, icon: CheckCircle2, bg: "bg-emerald-50 text-emerald-600" },
          { label: "In Process", value: statsSummary.inProcess, icon: Clock, bg: "bg-amber-50 text-amber-600" },
          { label: "Completed", value: statsSummary.completed, icon: FileText, bg: "bg-blue-50 text-blue-600" },
          { label: "Cancelled", value: statsSummary.cancelled, icon: XCircle, bg: "bg-rose-50 text-rose-600" }
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="bg-white border border-slate-200/80 p-3 rounded-xl shadow-xs flex items-center gap-3">
              <div className={`p-2 rounded-lg ${item.bg}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase">{item.label}</p>
                <h3 className="text-sm font-black text-slate-900 mt-0.5">{item.value}</h3>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Controls & Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs flex flex-col flex-1 overflow-hidden">
        <div className="p-3 border-b border-slate-100 flex flex-col md:flex-row gap-3 justify-between items-center">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by student name, adm no..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 outline-none"
          >
            <option value="All Status">All Statuses</option>
            <option value="Confirmed">Confirmed</option>
            <option value="In Process">In Process</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400 font-semibold">Loading admissions from Supabase...</div>
          ) : paginatedData.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400 font-medium">No admissions found in Supabase.</div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-4">Adm No.</th>
                  <th className="py-2.5 px-4">Student Name</th>
                  <th className="py-2.5 px-4">Course</th>
                  <th className="py-2.5 px-4">Batch</th>
                  <th className="py-2.5 px-4">Fee Status</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedData.map((adm) => (
                  <tr key={adm.admNo} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-4 font-bold text-slate-800">{adm.admNo}</td>
                    <td className="py-2.5 px-4 font-bold text-slate-900">{adm.name}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-600">{adm.course}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-600">{adm.batch}</td>
                    <td className="py-2.5 px-4 font-semibold text-slate-700">{adm.feeStatus}</td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100">
                        {adm.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <div className="flex justify-end gap-2 text-slate-400">
                        <button onClick={() => handleEdit(adm)} className="hover:text-indigo-600 p-1">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => handleDelete(adm.admNo)} className="hover:text-rose-600 p-1">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

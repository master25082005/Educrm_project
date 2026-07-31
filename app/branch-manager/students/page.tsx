"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  ChevronRight,
  ChevronLeft,
  Users,
  Eye,
  Pencil,
  Trash2,
  Check,
  GraduationCap
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface StudentRow {
  id: string;
  name: string;
  avatar: string;
  rollNo: string;
  course: string;
  batch: string;
  branch: string;
  phone: string;
  email: string;
  enrollmentDate: string;
  status: "Active" | "Inactive" | "Completed" | "Cancelled";
}

export default function StudentsPage() {
  const router = useRouter();
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("students").select("*").order("created_at", { ascending: false });
      if (error) console.warn("Supabase fetch notice:", error);
      if (data) {
        setStudents(data.map((item: any) => ({
          id: item.student_id || item.id || `STU-${item.id}`,
          name: item.name || item.full_name || "",
          avatar: (item.name || "S").charAt(0).toUpperCase(),
          rollNo: item.roll_no || `Roll No: ${item.id}`,
          course: item.course || "B.Tech",
          batch: item.batch || "Batch A",
          branch: item.branch || "Main Branch",
          phone: item.phone || "",
          email: item.email || "",
          enrollmentDate: item.enrollment_date || item.created_at ? new Date(item.created_at).toLocaleDateString() : "",
          status: item.status || "Active"
        })));
      }
    } catch (err) {
      console.warn("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();

    const channel = supabase
      .channel("students-channel")
      .on("postgres_changes", { event: "*", schema: "public", table: "students" }, () => {
        fetchStudents();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleDeleteStudent = async (id: string) => {
    if (confirm("Are you sure you want to delete this student record?")) {
      try {
        await supabase.from("students").delete().eq("id", id);
      } catch (err) {
        console.warn("Delete error:", err);
      }
      setStudents((prev) => prev.filter((s) => s.id !== id));
      triggerToast("Student record deleted successfully.");
    }
  };

  const filteredStudents = useMemo(() => {
    return students.filter((row) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        row.name.toLowerCase().includes(q) ||
        row.id.toLowerCase().includes(q) ||
        row.phone.includes(q) ||
        row.email.toLowerCase().includes(q);

      const matchesStatus = statusFilter === "All Status" || row.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [students, searchQuery, statusFilter]);

  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredStudents.slice(start, start + itemsPerPage);
  }, [filteredStudents, currentPage, itemsPerPage]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / itemsPerPage));

  const stats = useMemo(() => {
    const total = students.length;
    const active = students.filter((s) => s.status === "Active").length;
    const completed = students.filter((s) => s.status === "Completed").length;

    return { total, active, completed };
  }, [students]);

  return (
    <div className="flex flex-col bg-[#f8fafc] px-6 py-4 gap-4 font-sans text-slate-800 select-none overflow-y-auto min-h-0">
      {toastMsg && (
        <div className="fixed top-4 right-4 z-50 bg-blue-50 border border-blue-200 text-blue-800 px-4 py-2 rounded-lg flex items-center gap-2 shadow-md text-xs font-semibold">
          <Check className="h-4 w-4 text-emerald-500" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight">Students Directory</h2>
          <p className="text-xs text-slate-500 mt-0.5">Manage student records with Supabase realtime updates.</p>
        </div>
        <button
          onClick={() => router.push("/branch-manager/students/add")}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#5c24ff] text-white rounded-lg text-xs font-semibold hover:bg-[#4f1ee0]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Student</span>
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/80 p-4 rounded-xl flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-bold uppercase">Total Students</span>
            <div className="text-lg font-black text-slate-900 mt-0.5">{stats.total}</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 p-4 rounded-xl flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-bold uppercase">Active Students</span>
            <div className="text-lg font-black text-slate-900 mt-0.5">{stats.active}</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 p-4 rounded-xl flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600">
            <Check className="h-5 w-5" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-bold uppercase">Completed</span>
            <div className="text-lg font-black text-slate-900 mt-0.5">{stats.completed}</div>
          </div>
        </div>
      </div>

      {/* Controls & Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs flex flex-col flex-1 overflow-hidden">
        <div className="p-3 border-b border-slate-100 flex flex-col md:flex-row justify-between gap-3">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by student name, roll no, email..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 outline-none"
          >
            <option value="All Status">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400 font-semibold">Loading students from Supabase...</div>
          ) : paginatedStudents.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400 font-medium">No student records found in Supabase.</div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-4">Student Name</th>
                  <th className="py-2.5 px-4">Roll / ID</th>
                  <th className="py-2.5 px-4">Course</th>
                  <th className="py-2.5 px-4">Batch</th>
                  <th className="py-2.5 px-4">Phone</th>
                  <th className="py-2.5 px-4 text-center">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-4">
                      <div className="font-bold text-slate-900">{s.name}</div>
                      <div className="text-[10px] text-slate-400">{s.email}</div>
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-700">{s.id}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-600">{s.course}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-600">{s.batch}</td>
                    <td className="py-2.5 px-4 text-slate-600 font-medium">{s.phone}</td>
                    <td className="py-2.5 px-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                        s.status === "Active" ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-slate-50 text-slate-600 border-slate-100"
                      }`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button onClick={() => handleDeleteStudent(s.id)} className="hover:text-rose-600 p-1 text-slate-400">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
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

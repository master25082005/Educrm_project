"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import {
  Search,
  GraduationCap,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  AlertCircle
} from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import DetailsModal, { DetailField } from "@/components/ui/DetailsModal";

interface Student {
  id: string;
  name: string;
  rollNo: string;
  email: string;
  phone: string;
  course: string;
  batch: string;
  status: string;
  enrollmentDate: string;
  branch?: string;
  rawRecord?: any;
}

export default function BranchManagerStudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [presenceMap, setPresenceMap] = useState<Record<string, string>>({});
  const [userMapByEmail, setUserMapByEmail] = useState<Record<string, { id: string; status: string }>>({});
  const [userMapById, setUserMapById] = useState<Record<string, { id: string; status: string }>>({});
  const [loading, setLoading] = useState(true);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Read-Only Modal State
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  const getStudentEffectiveStatus = (s: Student): "Active" | "Inactive" => {
    if (!s) return "Inactive";
    const studentStatus = (s.status || "Active").toLowerCase();
    if (studentStatus === "inactive" || studentStatus === "dropped" || studentStatus === "held" || studentStatus === "disabled") {
      return "Inactive";
    }

    const emailKey = (s.email || "").toLowerCase().trim();
    const userAcc = userMapByEmail[emailKey] || userMapById[String(s.id)];
    if (userAcc) {
      const accStatus = (userAcc.status || "Active").toLowerCase();
      if (accStatus === "inactive" || accStatus === "held" || accStatus === "disabled") {
        return "Inactive";
      }
      const presence = presenceMap[userAcc.id];
      if (presence === "online") {
        return "Active";
      }
    } else if (presenceMap[String(s.id)] === "online") {
      return "Active";
    }

    return "Inactive";
  };

  const fetchStudents = async () => {
    setLoading(true);
    setQueryError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      let userInstId: number | string | null = null;

      if (user) {
        const { data: profile, error: profErr } = await supabase
          .from("users")
          .select("institute_id")
          .eq("id", user.id)
          .maybeSingle();

        if (profErr) {
          console.error("Error fetching branch manager profile for students:", profErr);
        }
        if (profile?.institute_id) userInstId = profile.institute_id;
      }

      // 1. Scoped student query
      let query = supabase
        .from("students")
        .select("*")
        .order("created_at", { ascending: false });

      if (userInstId) {
        query = query.eq("institute_id", userInstId);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Error fetching students:", error.message || error);
        setQueryError("Unable to load students. Please try again.");
        setStudents([]);
      } else if (data && data.length > 0) {
        setStudents(
          data.map((s: any, idx: number) => ({
            id: s.id || `STD-${idx + 1}`,
            name: s.name || s.student_name || "Student",
            rollNo: s.username || s.roll_no || s.student_id || `ENR-${idx + 1001}`,
            email: s.email || "N/A",
            phone: s.phone || s.contact || "N/A",
            course: s.course || s.program || "General Course",
            batch: s.batch || s.batch_name || "Default Batch",
            status: s.status || "Active",
            enrollmentDate: s.admission_date || (s.created_at ? new Date(s.created_at).toLocaleDateString() : "N/A"),
            branch: s.branch || s.branch_name,
            rawRecord: s
          }))
        );
      } else {
        setStudents([]);
      }

      // 2. Query student user accounts for canonical user mapping
      const { data: studentUsers, error: uErr } = await supabase
        .from("users")
        .select("id, email, status")
        .eq("role", "Student");

      if (uErr) {
        console.error("Error fetching student users:", uErr);
      } else if (studentUsers) {
        const emailMap: Record<string, { id: string; status: string }> = {};
        const idMap: Record<string, { id: string; status: string }> = {};
        studentUsers.forEach((u: any) => {
          if (u.email) emailMap[u.email.toLowerCase().trim()] = { id: u.id, status: u.status || "Active" };
          if (u.id) idMap[String(u.id)] = { id: u.id, status: u.status || "Active" };
        });
        setUserMapByEmail(emailMap);
        setUserMapById(idMap);
      }

      // 3. Query real-time presence data
      const { data: presenceData, error: presErr } = await supabase
        .from("user_presence")
        .select("user_id, status, last_seen");

      if (presErr) {
        console.error("Error fetching user presence for students:", presErr);
      } else if (presenceData) {
        const pMap: Record<string, string> = {};
        presenceData.forEach((p: any) => {
          if (p.user_id) pMap[p.user_id] = p.status;
        });
        setPresenceMap(pMap);
      }

    } catch (err: any) {
      console.error("Fetch students exception:", err?.message || err);
      setQueryError("Unable to load students. Please try again.");
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
    const channel = supabase
      .channel("bm-students-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "students" }, () => fetchStudents())
      .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => fetchStudents())
      .on("postgres_changes", { event: "*", schema: "public", table: "user_presence" }, () => fetchStudents())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.rollNo.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase()) ||
        s.course.toLowerCase().includes(search.toLowerCase());

      const effectiveStatus = getStudentEffectiveStatus(s);
      const matchesStatus =
        statusFilter === "all" ||
        effectiveStatus.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [students, search, statusFilter, presenceMap, userMapByEmail, userMapById]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  // Preserve existing business meaning for KPI cards
  const statsSummary = useMemo(() => {
    const total = students.length;
    const active = students.filter((s) => s.status === "Active" || s.status === "Enrolled").length;
    return { total, active };
  }, [students]);

  const totalPages = Math.ceil(filteredStudents.length / rowsPerPage) || 1;
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredStudents.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredStudents, currentPage, rowsPerPage]);

  const getStudentFields = (s: Student): DetailField[] => {
    if (!s) return [];
    const effectiveStatus = getStudentEffectiveStatus(s);
    return [
      { label: "Student Name", value: s.name },
      { label: "Enrollment / Student ID", value: s.rollNo },
      { label: "Email Address", value: s.email },
      { label: "Phone Number", value: s.phone },
      { label: "Enrolled Course", value: s.course },
      { label: "Batch", value: s.batch },
      { label: "Presence Status", value: effectiveStatus },
      { label: "Enrollment Status", value: s.status },
      { label: "Enrollment Date", value: s.enrollmentDate },
      { label: "Branch", value: s.branch }
    ].filter(f => f.value !== undefined && f.value !== null && f.value !== "");
  };

  return (
    <div className="w-full bg-slate-50/40 relative font-sans min-h-screen">
      <div className="p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/branch-manager/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                  Dashboard
                </Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Students</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Student Directory
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              View and manage enrolled students and real-time presence in your branch.
            </p>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-shrink-0">
          <div className="bg-white border border-slate-300 hover:border-violet-500 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-none transition-colors duration-200">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100 flex-shrink-0">
              <GraduationCap className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.total}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Students</span>
            </div>
          </div>

          <div className="bg-white border border-slate-300 hover:border-emerald-500 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-none transition-colors duration-200">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 flex-shrink-0">
              <CheckCircle2 className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{statsSummary.active}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Active Enrolled</span>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by student name, roll number, email, course..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-medium"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <div className="w-44 shrink-0">
              <EduSelect
                value={statusFilter}
                onChange={(val) => setStatusFilter(val)}
                options={[
                  { value: "all", label: "All Statuses" },
                  { value: "active", label: "Active" },
                  { value: "inactive", label: "Inactive" }
                ]}
                size="sm"
              />
            </div>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-xs">
              {filteredStudents.length} Students
            </div>
          </div>
        </div>

        {/* Table Card (Clickable Rows) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden h-auto">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400 font-semibold">
              Loading students from Supabase...
            </div>
          ) : queryError ? (
            <div className="p-10 text-center text-xs text-rose-500 font-semibold flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500" />
              <span>{queryError}</span>
            </div>
          ) : paginatedData.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400 font-medium">
              No student records found.
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-tl-2xl">Student ID</th>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Batch</th>
                    <th className="py-3 px-4 rounded-tr-2xl">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {paginatedData.map((s) => {
                    const effectiveStatus = getStudentEffectiveStatus(s);
                    const isOnline = effectiveStatus === "Active";

                    return (
                      <tr
                        key={s.id}
                        tabIndex={0}
                        role="button"
                        aria-label={`View details for student ${s.name}`}
                        onClick={() => { setSelectedStudent(s); setIsViewModalOpen(true); }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedStudent(s);
                            setIsViewModalOpen(true);
                          }
                        }}
                        className="hover:bg-violet-50/40 transition-colors duration-150 cursor-pointer focus:outline-none"
                      >
                        <td className="py-3 px-4 font-mono font-bold text-[#613AF5]">{s.rollNo}</td>
                        <td className="py-3 px-4 font-bold text-slate-800">{s.name}</td>
                        <td className="py-3 px-4 text-slate-600 font-medium font-mono">{s.email}</td>
                        <td className="py-3 px-4 text-slate-700 font-medium">{s.course}</td>
                        <td className="py-3 px-4 text-slate-600 font-medium">{s.batch}</td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${isOnline ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? "bg-emerald-500" : "bg-amber-500"}`} />
                            {effectiveStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          {!loading && paginatedData.length > 0 && (
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0 flex-wrap gap-2 text-xs font-medium text-slate-500">
              <span>
                Showing {(currentPage - 1) * rowsPerPage + 1} to {Math.min(currentPage * rowsPerPage, filteredStudents.length)} of {filteredStudents.length} students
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

      {/* Read-Only Student Details Modal */}
      {selectedStudent && (
        <DetailsModal
          isOpen={isViewModalOpen}
          onClose={() => { setIsViewModalOpen(false); setSelectedStudent(null); }}
          title="Student Details"
          subtitle={`Student ID: ${selectedStudent.rollNo}`}
          badge={{
            text: getStudentEffectiveStatus(selectedStudent),
            variant: getStudentEffectiveStatus(selectedStudent) === "Active" ? "success" : "warning"
          }}
          fields={getStudentFields(selectedStudent)}
        />
      )}
    </div>
  );
}

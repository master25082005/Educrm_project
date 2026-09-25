"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Users,
  GraduationCap,
  CheckCircle,
  XCircle,
  RefreshCw,
  Download
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import DetailsModal, { DetailField } from "@/components/ui/DetailsModal";
import { useRealtimePresenceMap } from "@/lib/hooks/useRealtimePresenceMap";

export default function StudentsManagementPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [usersMap, setUsersMap] = useState<Record<string, string>>({}); // email -> user_id
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const { isUserOnline } = useRealtimePresenceMap();

  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      let userInstId: number | null = null;
      if (user) {
        const { data: profile } = await supabase.from("users").select("institute_id").eq("id", user.id).single();
        if (profile?.institute_id) userInstId = profile.institute_id;
      }

      let query = supabase.from("students").select("*").order("created_at", { ascending: false });
      if (userInstId) {
        query = query.or(`institute_id.eq.${userInstId},institute_id.is.null`);
      }

      const { data, error } = await query;

      // Fetch public.users for student role to map email/id to presence
      const { data: studentUsers } = await supabase
        .from("users")
        .select("id, email")
        .eq("role", "Student");

      if (studentUsers) {
        const uMap: Record<string, string> = {};
        studentUsers.forEach((u) => {
          if (u.email) uMap[u.email.toLowerCase()] = u.id;
          if (u.id) uMap[u.id] = u.id;
        });
        setUsersMap(uMap);
      }

      if (error) {
        console.warn("Supabase fetch error for students:", error);
      } else if (data) {
        setStudents(data);
      }
    } catch (e) {
      console.warn("Fetch students exception:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();

    const channel = supabase
      .channel("inst-admin-students")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "students" },
        () => fetchStudents()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleDeleteStudent = async (id: string | number) => {
    if (!confirm("Are you sure you want to delete this student record?")) return;
    try {
      await supabase.from("students").delete().eq("id", id);
      fetchStudents();
    } catch (e) {
      console.error("Delete student failed:", e);
    }
  };

  const handleExport = () => {
    if (students.length === 0) return alert("No students to export.");
    const content = students.map(s =>
      `Roll No: ${s.roll_no || s.id}\nName: ${s.name || s.student_name || 'N/A'}\nEmail: ${s.email || 'N/A'}\nPhone: ${s.phone || 'N/A'}\nCourse: ${s.course_name || s.course || 'N/A'}\nStatus: ${s.status || 'Active'}`
    ).join("\n\n====================\n\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "students_export.txt");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredStudents = students.filter((s: any) => {
    const name = (s.name || s.student_name || "").toLowerCase();
    const rollNo = (s.roll_no || s.username || String(s.id) || "").toLowerCase();
    const course = (s.course_name || s.course || "").toLowerCase();

    const matchesSearch = name.includes(searchTerm.toLowerCase()) || rollNo.includes(searchTerm.toLowerCase()) || course.includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalCount = students.length;
  const activeCount = students.filter(s => s.status === "Active" || !s.status).length;
  const completedCount = students.filter(s => s.status === "Completed" || s.status === "Graduated").length;
  const inactiveCount = students.filter(s => s.status === "Inactive" || s.status === "Cancelled").length;

  const kpis = [
    { label: "Total Students", value: totalCount, icon: Users, color: "bg-indigo-50 text-indigo-600" },
    { label: "Active Cohort", value: activeCount, icon: GraduationCap, color: "bg-emerald-50 text-emerald-600" },
    { label: "Graduated", value: completedCount, icon: CheckCircle, color: "bg-blue-50 text-blue-600" },
    { label: "Inactive", value: inactiveCount, icon: XCircle, color: "bg-rose-50 text-rose-600" }
  ];

  const getStudentFields = (s: any): DetailField[] => {
    if (!s) return [];
    const fields: DetailField[] = [
      { label: "Student Name", value: s.name || s.student_name },
      { label: "Enrollment / Student ID", value: s.roll_no || s.username || s.student_id || `STU-${s.id}` },
      { label: "Email", value: s.email },
      { label: "Phone", value: s.phone },
      { label: "Course", value: s.course_name || s.course },
      { label: "Batch", value: s.batch || s.batch_name },
      { label: "Status", value: s.status || "Active" },
      { label: "Admission No", value: s.admission_no || s.adm_no },
      { label: "Admission Date", value: s.created_at || s.admission_date ? new Date(s.created_at || s.admission_date).toLocaleDateString() : undefined },
      { label: "Branch", value: s.branch || s.branch_name },
    ];
    if (s.address || s.location) {
      fields.push({ label: "Address", value: s.address || s.location, fullWidth: true });
    }
    return fields.filter(f => f.value !== undefined && f.value !== null && f.value !== "");
  };

  return (
    <div className="space-y-5 text-slate-800 font-sans text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-1">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Student Profiles</h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Manage directory of enrolled students and academic performance.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchStudents()}
            className="flex items-center gap-1.5 border border-slate-200 bg-slate-50 px-3 py-2 rounded-lg font-semibold hover:bg-slate-100 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Sync</span>
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 border border-slate-200 bg-white px-3 py-2 rounded-lg font-semibold hover:bg-slate-50 transition"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((kpi, idx) => {
          const IconComp = kpi.icon;
          return (
            <div key={idx} className="bg-white border border-slate-300 p-3.5 rounded-xl flex items-center gap-3">
              <div className={`p-2.5 rounded-lg shrink-0 ${kpi.color}`}>
                <IconComp className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{kpi.label}</p>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{kpi.value}</h3>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Table Workspace */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <div className="relative w-full sm:max-w-[280px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search by student name, roll no..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Status Filter:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none text-slate-700"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[10px] font-extrabold uppercase text-slate-400">
                <th className="py-2.5 px-4">Student Name</th>
                <th className="py-2.5 px-4">Roll No / ID</th>
                <th className="py-2.5 px-4">Course</th>
                <th className="py-2.5 px-4">Contact</th>
                <th className="py-2.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 font-semibold">Loading real-time student profiles...</td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 font-semibold">No student profiles found.</td>
                </tr>
              ) : (
                filteredStudents.map((s: any) => (
                  <tr
                    key={s.id}
                    tabIndex={0}
                    role="button"
                    aria-label={`View details for student ${s.name || s.student_name}`}
                    onClick={() => { setSelectedStudent(s); setIsViewModalOpen(true); }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedStudent(s);
                        setIsViewModalOpen(true);
                      }
                    }}
                    className="hover:bg-slate-50 transition cursor-pointer focus:outline-none focus:bg-slate-50"
                  >
                    <td className="py-2.5 px-4 font-bold text-slate-900 flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 font-black flex items-center justify-center text-[11px]">
                        {(s.name || s.student_name || "S").charAt(0).toUpperCase()}
                      </div>
                      <span>{s.name || s.student_name || "Student"}</span>
                    </td>
                    <td className="py-2.5 px-4 font-mono font-bold text-slate-600">
                      {s.roll_no || s.username || s.student_id || `STU-${s.id}`}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-700">
                      {s.course_name || s.course || "General"}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-500">
                      {s.phone || s.email || "N/A"}
                    </td>
                    <td className="py-2.5 px-4">
                      {isUserOnline(s.user_id || usersMap[s.email?.toLowerCase()] || s.id) ? (
                        <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Active
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-slate-100 text-slate-600 border border-slate-200">
                          Inactive
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Student Modal */}
      {selectedStudent && (
        <DetailsModal
          isOpen={isViewModalOpen}
          onClose={() => { setIsViewModalOpen(false); setSelectedStudent(null); }}
          title="Student Details"
          subtitle={`Roll No / ID: ${selectedStudent.roll_no || selectedStudent.username || selectedStudent.id}`}
          badge={{
            text: selectedStudent.status || "Active",
            variant: selectedStudent.status === "Completed" ? "success" : "info"
          }}
          fields={getStudentFields(selectedStudent)}
        />
      )}
    </div>
  );
}
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  BookOpen,
  GraduationCap,
  Download,
  Trash2,
  RefreshCw,
  Eye
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function CoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedCourse, setSelectedCourse] = useState<any | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      let userInstId: number | null = null;
      if (user) {
        const { data: profile } = await supabase.from("users").select("institute_id").eq("id", user.id).single();
        if (profile?.institute_id) userInstId = profile.institute_id;
      }

      let query = supabase.from("courses").select("*").order("created_at", { ascending: false });
      if (userInstId) {
        query = query.or(`institute_id.eq.${userInstId},institute_id.is.null`);
      }

      const { data, error } = await query;

      if (!error && data && data.length > 0) {
        setCourses(data);
      } else {
        // Fallback: Check if any course records exist in students table
        const { data: stuData } = await supabase.from("students").select("course");
        if (stuData && stuData.length > 0) {
          const map: Record<string, number> = {};
          stuData.forEach((s: any) => {
            const c = s.course || "General";
            map[c] = (map[c] || 0) + 1;
          });
          const generated = Object.entries(map).map(([name, count], idx) => ({
            id: idx + 1,
            name: name,
            code: name.substring(0, 6).toUpperCase(),
            duration: "1 Year",
            enrollments: count,
            status: "Active"
          }));
          setCourses(generated);
        } else {
          setCourses([]);
        }
      }
    } catch (e) {
      console.warn("Fetch courses error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();

    const channel = supabase
      .channel("inst-admin-courses")
      .on("postgres_changes", { event: "*", schema: "public", table: "courses" }, () => fetchCourses())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleDeleteCourse = async (id: string | number) => {
    if (!confirm("Are you sure you want to remove this course?")) return;
    try {
      await supabase.from("courses").delete().eq("id", id);
      fetchCourses();
    } catch (e) {
      setCourses(prev => prev.filter(c => c.id !== id));
    }
  };

  const handleExport = () => {
    if (courses.length === 0) return alert("No courses to export.");
    const content = courses.map(c =>
      `Course: ${c.course_name || c.name || 'N/A'}\nCode: ${c.code || 'N/A'}\nDuration: ${c.duration || 'N/A'}\nStatus: ${c.status || 'Active'}`
    ).join("\n\n====================\n\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "courses_export.txt");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredCourses = courses.filter((c: any) => {
    const name = (c.course_name || c.name || "").toLowerCase();
    const code = (c.code || "").toLowerCase();
    return name.includes(searchTerm.toLowerCase()) || code.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-5 text-slate-800 font-sans text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-1">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Academic Programs & Courses</h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Manage all degree & certification courses across your institute.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchCourses()}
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
          <Link
            href="/institution-admin/courses/add"
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-3.5 py-2 rounded-lg font-bold hover:bg-indigo-700 transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Course</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Offered Courses</p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{courses.length}</h3>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-sm flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Cohorts</p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{courses.filter(c => c.status !== "Inactive").length}</h3>
          </div>
        </div>
      </div>

      {/* Workspace */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/50">
          <div className="relative w-full sm:max-w-[280px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search by course name or code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[10px] font-extrabold uppercase text-slate-400">
                <th className="py-2.5 px-4">Course Name</th>
                <th className="py-2.5 px-4">Course Code</th>
                <th className="py-2.5 px-4">Duration</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 font-semibold">Loading courses from database...</td>
                </tr>
              ) : filteredCourses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 font-semibold">No courses found.</td>
                </tr>
              ) : (
                filteredCourses.map((c: any) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 px-4 font-bold text-slate-900">
                      {c.course_name || c.name || "Course Program"}
                    </td>
                    <td className="py-2.5 px-4 font-mono font-bold text-indigo-600">
                      {c.code || "CRS-001"}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-slate-600">
                      {c.duration || "1 Year"}
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {c.status || "Active"}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right space-x-1">
                      <button
                        onClick={() => { setSelectedCourse(c); setIsViewModalOpen(true); }}
                        className="p-1.5 hover:bg-slate-100 rounded-md text-slate-600 transition"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCourse(c.id)}
                        className="p-1.5 hover:bg-rose-50 rounded-md text-rose-600 transition"
                        title="Delete Course"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      {isViewModalOpen && selectedCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 space-y-4 shadow-xl border border-slate-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900">Course Info</h3>
              <button onClick={() => setIsViewModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-base font-bold">×</button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Course Name:</span>
                <span className="font-bold text-slate-900">{selectedCourse.course_name || selectedCourse.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Code:</span>
                <span className="font-bold font-mono text-indigo-600">{selectedCourse.code}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Duration:</span>
                <span className="font-bold">{selectedCourse.duration || '1 Year'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-400">Status:</span>
                <span className="font-bold text-emerald-600">{selectedCourse.status || 'Active'}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
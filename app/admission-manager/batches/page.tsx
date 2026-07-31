"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Layers,
  Search,
  Plus,
  Edit2,
  Trash2,
  Users,
  CheckCircle2,
  Calendar,
  Clock,
  BookOpen,
  UserCheck,
  Check,
  X,
  Filter
} from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

interface Batch {
  id: string;
  name: string;
  code: string;
  course: string;
  trainer: string;
  branch: string;
  startDate: string;
  endDate: string;
  students: number;
  maxSeats: number;
  timing: string;
  status: "Active" | "Upcoming" | "Completed";
}

const AVAILABLE_TRAINERS = [
  "Priya Mehta",
  "Kavita Joshi",
  "Ronish Trainer",
  "Donia Patel",
  "Anjali Verma"
];

const AVAILABLE_COURSES = [
  "Full Stack Web Development",
  "Data Science & AI",
  "UI/UX Design",
  "Cyber Security",
  "Cloud Computing"
];

export default function AdmissionManagerBatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);

  // Form Fields
  const [formName, setFormName] = useState("");
  const [formCode, setFormCode] = useState("");
  const [formCourse, setFormCourse] = useState(AVAILABLE_COURSES[0]);
  const [formTrainer, setFormTrainer] = useState(AVAILABLE_TRAINERS[0]);
  const [formBranch, setFormBranch] = useState("New Delhi Branch");
  const [formStartDate, setFormStartDate] = useState("");
  const [formEndDate, setFormEndDate] = useState("");
  const [formStudents, setFormStudents] = useState("0");
  const [formMaxSeats, setFormMaxSeats] = useState("30");
  const [formTiming, setFormTiming] = useState("10:00 AM - 12:00 PM");
  const [formStatus, setFormStatus] = useState<"Active" | "Upcoming" | "Completed">("Upcoming");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const fetchBatches = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("batches")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) console.warn("Fetch batches notice:", error);

      if (data && data.length > 0) {
        setBatches(
          data.map((b: any, idx: number) => ({
            id: b.id || `BTC-${idx + 1}`,
            name: b.name || b.batch_name || "Batch Name",
            code: b.code || b.batch_code || `BTC-${idx + 101}`,
            course: b.course || "Full Stack Web Development",
            trainer: b.trainer || b.trainer_name || "Priya Mehta",
            branch: b.branch || "New Delhi Branch",
            startDate: b.start_date || "2026-08-01",
            endDate: b.end_date || "2026-11-30",
            students: b.students_count || b.students || 0,
            maxSeats: b.max_seats || 30,
            timing: b.timing || "10:00 AM - 12:00 PM",
            status: b.status || "Upcoming"
          }))
        );
      } else {
        // Default preset data if table is empty
        setBatches([
          {
            id: "BTC-101",
            name: "Full Stack Web Dev - Batch 4",
            code: "FSWD-B4",
            course: "Full Stack Web Development",
            trainer: "Priya Mehta",
            branch: "New Delhi Branch",
            startDate: "2026-08-01",
            endDate: "2026-11-30",
            students: 24,
            maxSeats: 30,
            timing: "10:00 AM - 12:00 PM",
            status: "Active"
          },
          {
            id: "BTC-102",
            name: "Data Science & AI - Batch 2",
            code: "DSAI-B2",
            course: "Data Science & AI",
            trainer: "Kavita Joshi",
            branch: "New Delhi Branch",
            startDate: "2026-08-15",
            endDate: "2026-12-15",
            students: 18,
            maxSeats: 25,
            timing: "02:00 PM - 04:00 PM",
            status: "Upcoming"
          },
          {
            id: "BTC-103",
            name: "UI/UX Masterclass - Batch 1",
            code: "UIUX-B1",
            course: "UI/UX Design",
            trainer: "Donia Patel",
            branch: "New Delhi Branch",
            startDate: "2026-05-01",
            endDate: "2026-07-31",
            students: 20,
            maxSeats: 20,
            timing: "09:00 AM - 11:00 AM",
            status: "Completed"
          }
        ]);
      }
    } catch (err) {
      console.warn("Fetch exception:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
    const channel = supabase
      .channel("adm-batches-ch")
      .on("postgres_changes", { event: "*", schema: "public", table: "batches" }, () => fetchBatches())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const openCreateModal = () => {
    setEditingBatch(null);
    setFormName("");
    setFormCode(`BTC-${Math.floor(100 + Math.random() * 900)}`);
    setFormCourse(AVAILABLE_COURSES[0]);
    setFormTrainer(AVAILABLE_TRAINERS[0]);
    setFormBranch("New Delhi Branch");
    setFormStartDate(new Date().toISOString().split("T")[0]);
    setFormEndDate("");
    setFormStudents("0");
    setFormMaxSeats("30");
    setFormTiming("10:00 AM - 12:00 PM");
    setFormStatus("Upcoming");
    setShowModal(true);
  };

  const openEditModal = (batch: Batch) => {
    setEditingBatch(batch);
    setFormName(batch.name);
    setFormCode(batch.code);
    setFormCourse(batch.course);
    setFormTrainer(batch.trainer);
    setFormBranch(batch.branch);
    setFormStartDate(batch.startDate);
    setFormEndDate(batch.endDate);
    setFormStudents(batch.students.toString());
    setFormMaxSeats(batch.maxSeats.toString());
    setFormTiming(batch.timing);
    setFormStatus(batch.status);
    setShowModal(true);
  };

  const handleSaveBatch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formName.trim() || !formCode.trim()) {
      triggerToast("Batch Name and Batch Code are required");
      return;
    }

    const payload = {
      name: formName.trim(),
      batch_name: formName.trim(),
      code: formCode.trim(),
      batch_code: formCode.trim(),
      course: formCourse,
      trainer: formTrainer,
      trainer_name: formTrainer,
      branch: formBranch,
      start_date: formStartDate,
      end_date: formEndDate,
      students: parseInt(formStudents) || 0,
      students_count: parseInt(formStudents) || 0,
      max_seats: parseInt(formMaxSeats) || 30,
      timing: formTiming,
      status: formStatus
    };

    if (editingBatch) {
      try {
        await supabase.from("batches").update(payload).eq("code", editingBatch.code);
      } catch (err) {
        console.warn("Update error:", err);
      }
      setBatches((prev) =>
        prev.map((b) =>
          b.code === editingBatch.code
            ? {
                ...b,
                name: formName.trim(),
                code: formCode.trim(),
                course: formCourse,
                trainer: formTrainer,
                branch: formBranch,
                startDate: formStartDate,
                endDate: formEndDate,
                students: parseInt(formStudents) || 0,
                maxSeats: parseInt(formMaxSeats) || 30,
                timing: formTiming,
                status: formStatus
              }
            : b
        )
      );
      triggerToast(`Batch "${formName}" updated successfully!`);
    } else {
      const newBatchId = `BTC-${Date.now()}`;
      try {
        await supabase.from("batches").insert([{ id: newBatchId, ...payload }]);
      } catch (err) {
        console.warn("Insert error:", err);
      }
      const newBatchObj: Batch = {
        id: newBatchId,
        name: formName.trim(),
        code: formCode.trim(),
        course: formCourse,
        trainer: formTrainer,
        branch: formBranch,
        startDate: formStartDate,
        endDate: formEndDate,
        students: parseInt(formStudents) || 0,
        maxSeats: parseInt(formMaxSeats) || 30,
        timing: formTiming,
        status: formStatus
      };
      setBatches([newBatchObj, ...batches]);
      triggerToast(`Batch "${formName}" created and assigned to ${formTrainer}!`);
    }

    setShowModal(false);
  };

  const handleDeleteBatch = async (code: string, name: string) => {
    if (confirm(`Are you sure you want to delete batch "${name}" (${code})?`)) {
      try {
        await supabase.from("batches").delete().eq("code", code);
      } catch (err) {
        console.warn("Delete error:", err);
      }
      setBatches((prev) => prev.filter((b) => b.code !== code));
      triggerToast(`Batch "${name}" deleted.`);
    }
  };

  const filteredBatches = useMemo(() => {
    return batches.filter((b) => {
      const matchesSearch =
        b.name.toLowerCase().includes(search.toLowerCase()) ||
        b.code.toLowerCase().includes(search.toLowerCase()) ||
        b.course.toLowerCase().includes(search.toLowerCase()) ||
        b.trainer.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = statusFilter === "All" || b.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [batches, search, statusFilter]);

  const activeCount = batches.filter((b) => b.status === "Active").length;
  const upcomingCount = batches.filter((b) => b.status === "Upcoming").length;
  const completedCount = batches.filter((b) => b.status === "Completed").length;
  const totalStudents = batches.reduce((acc, b) => acc + b.students, 0);

  return (
    <div className="flex-1 overflow-y-auto bg-[#f8fafc] p-6 space-y-6 select-none font-sans text-slate-800">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-slate-900 text-white text-xs py-2.5 px-4 rounded-xl shadow-lg animate-bounce">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-3xs">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-50 text-[#5c24ff] p-2.5 rounded-xl border border-indigo-100 shadow-2xs flex items-center justify-center flex-shrink-0">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-indigo-950 font-sora tracking-tight leading-tight">
              Student Batches Directory
            </h2>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              Create, update, and manage student batches and assign trainers.
            </p>
          </div>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-[#5c24ff] hover:bg-[#4d1bd6] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Create New Batch</span>
        </button>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-3xs flex flex-col justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-50 text-[#5c24ff] flex items-center justify-center">
              <Layers className="h-4 w-4" />
            </div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Total Batches</span>
          </div>
          <div className="mt-3">
            <h3 className="text-xl font-extrabold text-indigo-950 font-sora">{batches.length}</h3>
            <p className="text-[9.5px] font-semibold text-emerald-600 mt-0.5">Active & Scheduled</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-3xs flex flex-col justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <UserCheck className="h-4 w-4" />
            </div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Active Batches</span>
          </div>
          <div className="mt-3">
            <h3 className="text-xl font-extrabold text-indigo-950 font-sora">{activeCount}</h3>
            <p className="text-[9.5px] font-semibold text-emerald-600 mt-0.5">Currently Running</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-3xs flex flex-col justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Calendar className="h-4 w-4" />
            </div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Upcoming Batches</span>
          </div>
          <div className="mt-3">
            <h3 className="text-xl font-extrabold text-indigo-950 font-sora">{upcomingCount}</h3>
            <p className="text-[9.5px] font-semibold text-amber-600 mt-0.5">Starting Soon</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-3xs flex flex-col justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="h-4 w-4" />
            </div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Total Enrolled</span>
          </div>
          <div className="mt-3">
            <h3 className="text-xl font-extrabold text-indigo-950 font-sora">{totalStudents}</h3>
            <p className="text-[9.5px] font-semibold text-blue-600 mt-0.5">Students in Batches</p>
          </div>
        </div>
      </div>

      {/* Control Panel: Search & Status Filters */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-3xs p-4 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          {/* Search Input */}
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by batch name, code, course, trainer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
            />
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 bg-slate-100/70 p-1 rounded-xl text-xs font-bold text-slate-500 w-full sm:w-auto overflow-x-auto">
            {["All", "Active", "Upcoming", "Completed"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  statusFilter === st
                    ? "bg-white text-[#5c24ff] shadow-xs"
                    : "hover:text-slate-800"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Batches Table */}
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400 font-semibold">
            Loading batches from database...
          </div>
        ) : filteredBatches.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400 font-medium">
            No batch records found matching criteria.
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Batch Details</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Assigned Trainer</th>
                  <th className="py-3 px-4">Duration & Timing</th>
                  <th className="py-3 px-4 text-center">Enrollment</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold">
                {filteredBatches.map((b) => (
                  <tr key={b.code} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-extrabold text-indigo-950">{b.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{b.code}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{b.course}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-[11px] font-bold">
                        <UserCheck className="h-3 w-3 text-indigo-500" />
                        {b.trainer}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 text-[11px]">
                      <div>{b.startDate} to {b.endDate || "Ongoing"}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{b.timing}</div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-extrabold text-slate-900">{b.students}</span>
                      <span className="text-slate-400 text-[10px]"> / {b.maxSeats}</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                          b.status === "Active"
                            ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                            : b.status === "Upcoming"
                            ? "bg-amber-50 text-amber-600 border-amber-100"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEditModal(b)}
                          className="p-1.5 hover:bg-indigo-50 rounded-lg text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
                          title="Edit Batch"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteBatch(b.code, b.name)}
                          className="p-1.5 hover:bg-rose-50 rounded-lg text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                          title="Delete Batch"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Batch Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-lg w-full p-6 relative animate-in fade-in zoom-in-95 duration-150">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-lg font-bold cursor-pointer"
            >
              ×
            </button>

            <h3 className="text-base font-extrabold text-indigo-950 font-sora mb-1">
              {editingBatch ? "Edit Batch Details" : "Create New Student Batch"}
            </h3>
            <p className="text-xs text-slate-400 font-medium mb-4">
              Configure batch schedule, course details, and assign trainer.
            </p>

            <form onSubmit={handleSaveBatch} className="space-y-4 text-xs font-semibold text-slate-650">
              <div>
                <label className="block text-slate-500 mb-1">Batch Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Full Stack Web Dev - Batch 4"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 mb-1">Batch Code *</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="FSWD-B4"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Course Program</label>
                  <select
                    value={formCourse}
                    onChange={(e) => setFormCourse(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white"
                  >
                    {AVAILABLE_COURSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 mb-1">Assign Trainer *</label>
                  <select
                    value={formTrainer}
                    onChange={(e) => setFormTrainer(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white"
                  >
                    {AVAILABLE_TRAINERS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white"
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={formStartDate}
                    onChange={(e) => setFormStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">End Date</label>
                  <input
                    type="date"
                    value={formEndDate}
                    onChange={(e) => setFormEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 mb-1">Class Timing</label>
                  <input
                    type="text"
                    value={formTiming}
                    onChange={(e) => setFormTiming(e.target.value)}
                    placeholder="10:00 AM - 12:00 PM"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Max Seats Capacity</label>
                  <input
                    type="number"
                    value={formMaxSeats}
                    onChange={(e) => setFormMaxSeats(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-650 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#5c24ff] hover:bg-[#4d1bd6] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  {editingBatch ? "Save Changes" : "Create & Assign Batch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

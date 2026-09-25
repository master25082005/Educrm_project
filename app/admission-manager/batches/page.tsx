"use client";

import React, { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  Layers,
  Search,
  Plus,
  Edit2,
  Trash2,
  Info,
  CheckCircle2,
  Calendar,
  BookOpen,
  UserCheck,
  Check,
  X,
  Clock,
  Users,
  ChevronRight,
  MoreVertical,
  ChevronDown
} from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import AdmissionManagerKPICard from "@/components/admission-manager/AdmissionManagerKPICard";

const formatTimeTo12Hour = (time24: string): string => {
  if (!time24) return "";
  const [hourStr, minStr] = time24.split(":");
  let hour = parseInt(hourStr);
  const minute = minStr;
  const ampm = hour >= 12 ? "PM" : "AM";
  hour = hour % 12;
  hour = hour ? hour : 12;
  const hourFormatted = hour < 10 ? `0${hour}` : `${hour}`;
  return `${hourFormatted}:${minute} ${ampm}`;
};

const parseTimeTo24Hour = (time12: string): string => {
  if (!time12) return "";
  // Handles formats like 10:00 AM, 2:00 PM, 02:00 PM
  const match = time12.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return "";
  let hour = parseInt(match[1]);
  const minute = match[2];
  const ampm = match[3].toUpperCase();
  if (ampm === "PM" && hour < 12) hour += 12;
  if (ampm === "AM" && hour === 12) hour = 0;
  const hourStr = hour < 10 ? `0${hour}` : `${hour}`;
  return `${hourStr}:${minute}`;
};

const parseTimingRange = (timingStr: string): { start: string; end: string } => {
  if (!timingStr) return { start: "10:00", end: "12:00" };
  const parts = timingStr.split(/[-–]/);
  if (parts.length < 2) return { start: "10:00", end: "12:00" };
  return {
    start: parseTimeTo24Hour(parts[0].trim()),
    end: parseTimeTo24Hour(parts[1].trim())
  };
};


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

const AVAILABLE_COURSES = [
  "Full Stack Web Development",
  "Data Science & AI",
  "UI/UX Design",
  "Cyber Security",
  "Cloud Computing"
];

interface CustomSelectProps {
  label: string;
  value: string;
  options: string[];
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onChange: (val: string) => void;
  required?: boolean;
}

const CustomSelect: React.FC<CustomSelectProps> = ({
  label,
  value,
  options,
  isOpen,
  onToggle,
  onClose,
  onChange,
  required = false
}) => {
  const [focusedIndex, setFocusedIndex] = useState(-1);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!isOpen) {
        onToggle();
        setFocusedIndex(options.indexOf(value));
      } else {
        if (focusedIndex >= 0 && focusedIndex < options.length) {
          onChange(options[focusedIndex]);
        }
        onClose();
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) {
        onToggle();
        setFocusedIndex(0);
      } else {
        setFocusedIndex((prev) => (prev + 1) % options.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) {
        onToggle();
        setFocusedIndex(options.length - 1);
      } else {
        setFocusedIndex((prev) => (prev - 1 + options.length) % options.length);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div className="relative">
      <label className="block text-slate-500 mb-1">
        {label} {required && "*"}
      </label>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          onToggle();
        }}
        onKeyDown={handleKeyDown}
        className="w-full h-[38px] px-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white flex items-center justify-between text-left cursor-pointer text-slate-800 font-semibold text-xs"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span>{value}</span>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <>
          {/* Backdrop to close dropdown on click outside */}
          <div className="fixed inset-0 z-[40]" onClick={onClose} />
          <ul
            className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-[50] max-h-48 overflow-y-auto animate-in fade-in slide-in-from-top-1 duration-100"
            role="listbox"
          >
            {options.map((option, idx) => (
              <li
                key={option}
                role="option"
                aria-selected={value === option}
                onClick={() => {
                  onChange(option);
                  onClose();
                }}
                className={`px-3 py-2 text-xs font-semibold cursor-pointer flex items-center justify-between transition-colors ${
                  value === option
                    ? "bg-violet-50 text-[#613AF5]"
                    : focusedIndex === idx
                    ? "bg-slate-50 text-slate-900"
                    : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span>{option}</span>
                {value === option && <Check className="w-3.5 h-3.5 text-[#613AF5]" />}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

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
  const [formTrainer, setFormTrainer] = useState("");
  const [formTrainerId, setFormTrainerId] = useState("");
  const [trainersList, setTrainersList] = useState<{ id: string; name: string }[]>([]);
  const [loadingTrainers, setLoadingTrainers] = useState<boolean>(true);
  const [trainersError, setTrainersError] = useState<string | null>(null);
  const [formBranch, setFormBranch] = useState("New Delhi Branch");
  const [formStartDate, setFormStartDate] = useState("");
  const [formEndDate, setFormEndDate] = useState("");
  const [formStudents, setFormStudents] = useState("0");
  const [formMaxSeats, setFormMaxSeats] = useState("30");
  const [formTimingStart, setFormTimingStart] = useState("10:00");
  const [formTimingEnd, setFormTimingEnd] = useState("12:00");
  const [formStatus, setFormStatus] = useState<"Active" | "Upcoming" | "Completed">("Upcoming");

  // Row actions menu dropdown toggle
  const [activeActionsId, setActiveActionsId] = useState<string | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);
  const [mounted, setMounted] = useState(false);
  const [deleteConfirmBatch, setDeleteConfirmBatch] = useState<Batch | null>(null);
  const [isDeletingBatch, setIsDeletingBatch] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Single open dropdown state to coordinate closing other dropdowns
  const [openDropdown, setOpenDropdown] = useState<"course" | "trainer" | "status" | null>(null);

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

      if (data) {
        setBatches(
          data.map((b: any, idx: number) => ({
            id: b.id || `BTC-${idx + 1}`,
            name: b.title || b.name || b.batch_name || "Batch Name",
            code: b.code || b.batch_code || `BTC-${idx + 101}`,
            course: b.course || "Full Stack Web Development",
            trainer: b.instructor_name || b.trainer || b.trainer_name || "Priya Mehta",
            branch: b.branch || "New Delhi Branch",
            startDate: b.start_date || "2026-08-01",
            endDate: b.end_date || "2026-11-30",
            students: b.students_count || b.students || 0,
            maxSeats: b.max_seats || b.max_students || 30,
            timing: b.schedule_time || b.timing || "10:00 AM - 12:00 PM",
            status: b.status || "Upcoming"
          }))
        );
      } else {
        setBatches([]);
      }
    } catch (err) {
      console.warn("Fetch exception:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTrainers = async () => {
    try {
      setLoadingTrainers(true);
      setTrainersError(null);

      const { data: { user } } = await supabase.auth.getUser();
      let userInstId: number | null = null;
      if (user) {
        const { data: profile } = await supabase
          .from("users")
          .select("institute_id")
          .eq("id", user.id)
          .single();
        if (profile?.institute_id) userInstId = profile.institute_id;
      }

      let query = supabase
        .from("users")
        .select("id, name, email, role, institute_id")
        .eq("role", "Trainer");

      if (userInstId) {
        query = query.or(`institute_id.eq.${userInstId},institute_id.is.null`);
      }

      const { data, error } = await query;
      if (error) {
        console.error("Error fetching trainers:", error);
        setTrainersError("Unable to load trainers");
      } else if (data) {
        const mapped = data.map(t => ({ id: t.id, name: t.name || t.email || "Trainer" }));
        setTrainersList(mapped);
      }
    } catch (err) {
      console.error("fetchTrainers exception:", err);
      setTrainersError("Unable to load trainers");
    } finally {
      setLoadingTrainers(false);
    }
  };

  useEffect(() => {
    fetchBatches();
    fetchTrainers();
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
    setFormTrainer(trainersList.length > 0 ? trainersList[0].name : "");
    setFormTrainerId(trainersList.length > 0 ? trainersList[0].id : "");
    setFormBranch("New Delhi Branch");
    setFormStartDate(new Date().toISOString().split("T")[0]);
    setFormEndDate("");
    setFormStudents("0");
    setFormMaxSeats("30");
    setFormTimingStart("10:00");
    setFormTimingEnd("12:00");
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
    
    const times = parseTimingRange(batch.timing);
    setFormTimingStart(times.start || "10:00");
    setFormTimingEnd(times.end || "12:00");
    
    setFormStatus(batch.status);
    setShowModal(true);
  };

  const handleSaveBatch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formName.trim() || !formCode.trim()) {
      triggerToast("Batch Name and Batch Code are required");
      return;
    }

    // Timing start/end validation
    const [startHour, startMin] = formTimingStart.split(":").map(Number);
    const [endHour, endMin] = formTimingEnd.split(":").map(Number);
    if (endHour < startHour || (endHour === startHour && endMin <= startMin)) {
      triggerToast("Class timing End Time must be after Start Time");
      return;
    }

    // Date validation
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const startDateVal = new Date(formStartDate);
    startDateVal.setHours(0, 0, 0, 0);

    const endDateVal = new Date(formEndDate);
    endDateVal.setHours(0, 0, 0, 0);

    if (endDateVal.getTime() < tomorrow.getTime()) {
      triggerToast("End Date must be tomorrow or later");
      return;
    }

    if (endDateVal.getTime() <= startDateVal.getTime()) {
      triggerToast("End Date must be after Start Date");
      return;
    }

    const finalTiming = `${formatTimeTo12Hour(formTimingStart)} - ${formatTimeTo12Hour(formTimingEnd)}`;

    const selectedTrainerObj = trainersList.find(t => t.name === formTrainer || t.id === formTrainerId);

    const payload: any = {
      title: formName.trim(),
      code: formCode.trim(),
      course: formCourse,
      instructor_name: selectedTrainerObj ? selectedTrainerObj.name : formTrainer,
      instructor_id: selectedTrainerObj ? selectedTrainerObj.id : (formTrainerId || null),
      start_date: formStartDate,
      end_date: formEndDate,
      max_seats: parseInt(formMaxSeats) || 30,
      schedule_time: finalTiming,
      status: formStatus,
      schedule_days: "Mon, Wed, Fri",
      duration: "3 Months",
      date_range: `${formStartDate} to ${formEndDate}`
    };

    if (editingBatch) {
      const { error } = await supabase
        .from("batches")
        .update(payload)
        .eq("id", editingBatch.id);

      if (error) {
        console.error("Update error:", error);
        triggerToast(`Failed to update batch: ${error.message}`);
        return;
      }
      triggerToast(`Batch "${formName}" updated successfully!`);
    } else {
      const newBatchId = `BTC-${Date.now()}`;
      const { error } = await supabase
        .from("batches")
        .insert([{ id: newBatchId, ...payload }]);

      if (error) {
        console.error("Insert error:", error);
        triggerToast(`Failed to create batch: ${error.message}`);
        return;
      }
      triggerToast(`Batch "${formName}" created successfully!`);
    }

    setShowModal(false);
    fetchBatches();
  };

  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, b: Batch) => {
    e.stopPropagation();
    if (activeActionsId === b.id) {
      setActiveActionsId(null);
      setDropdownCoords(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const popoverHeight = 90;
      const popoverWidth = 140;
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < popoverHeight && spaceAbove > spaceBelow;
      const top = openUpward ? rect.top - popoverHeight - 6 : rect.bottom + 6;
      let left = rect.right - popoverWidth;
      if (left < 12) left = 12;
      if (left + popoverWidth > window.innerWidth - 12) left = window.innerWidth - popoverWidth - 12;
      setDropdownCoords({ top, left, openUpward });
      setActiveActionsId(b.id);
    }
  };

  const confirmDeleteBatch = async () => {
    if (!deleteConfirmBatch) return;
    setIsDeletingBatch(true);
    try {
      const { error } = await supabase.from("batches").delete().eq("id", deleteConfirmBatch.id);
      if (error) {
        console.error("Delete error:", error);
        triggerToast(`Failed to delete batch: ${error.message}`);
        return;
      }
      triggerToast(`Batch "${deleteConfirmBatch.name}" deleted successfully.`);
      setDeleteConfirmBatch(null);
      fetchBatches();
    } catch (err: any) {
      console.error("Delete exception:", err);
      triggerToast("Failed to delete batch.");
    } finally {
      setIsDeletingBatch(false);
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
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-100 shadow-lg transition-all duration-300 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="flex-grow p-4 flex flex-col min-h-0 overflow-hidden space-y-4 text-left">
        
        {/* Breadcrumb & Header Title */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 mb-2">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/admission-manager/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Batches</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Student Batches
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Configure batch schedules, assign course trainers, and manage student enrollments.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
            <button 
              onClick={openCreateModal}
              className="h-10 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm hover:shadow-md active:scale-[0.98] transition-all"
            >
              <Plus className="w-4 h-4" /> Create New Batch
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 flex-shrink-0">
          <AdmissionManagerKPICard
            title="Total Batches"
            value={batches.length}
            icon={Layers}
            color="bg-violet-50 text-violet-600"
            hoverBorder="hover:border-violet-400"
          />
          <AdmissionManagerKPICard
            title="Active Batches"
            value={activeCount}
            icon={UserCheck}
            color="bg-emerald-50 text-emerald-600"
            hoverBorder="hover:border-emerald-400"
          />
          <AdmissionManagerKPICard
            title="Upcoming Batches"
            value={upcomingCount}
            icon={Calendar}
            color="bg-amber-50 text-amber-600"
            hoverBorder="hover:border-amber-400"
          />
          <AdmissionManagerKPICard
            title="Total Enrolled"
            value={totalStudents}
            icon={Users}
            color="bg-blue-50 text-blue-600"
            hoverBorder="hover:border-blue-400"
          />
        </div>

        {/* SEARCH AND FILTERS BAR */}
        <div className="bg-white border border-slate-200/85 rounded-2xl px-4 py-2.5 flex flex-wrap gap-2.5 items-center justify-between shadow-sm flex-shrink-0">
          <div className="relative w-full sm:w-72 flex-shrink-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input 
              type="text"
              placeholder="Search by batch name, code, course, trainer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Status Filter Tab Buttons */}
            <div className="flex items-center gap-0.5 bg-slate-100/70 p-0.5 rounded-lg text-[11px] font-extrabold text-slate-500 border border-slate-200/50 h-9">
              {["All", "Active", "Upcoming", "Completed"].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-md transition-all cursor-pointer whitespace-nowrap h-full flex items-center ${
                    statusFilter === st
                      ? "bg-white text-[#613AF5] shadow-xs"
                      : "hover:text-slate-800"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px] flex-shrink-0">
              {filteredBatches.length} Batches
            </div>
          </div>

        </div>

        {/* TABLE CONTAINER CARD */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col overflow-hidden shadow-sm">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[13px] font-semibold tracking-wider bg-[#F8FAFC]">
                  <th className="py-2.5 px-5">Batch Details</th>
                  <th className="py-2.5 px-5">Course</th>
                  <th className="py-2.5 px-5">Assigned Trainer</th>
                  <th className="py-2.5 px-5">Duration & Timing</th>
                  <th className="py-2.5 px-5 text-center">Enrollment</th>
                  <th className="py-2.5 px-5 text-center w-[120px]">Status</th>
                  <th className="py-2.5 px-5 text-center w-[100px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 font-semibold text-[14px]">
                      Loading batches from database...
                    </td>
                  </tr>
                ) : filteredBatches.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 font-semibold text-[14px]">
                      No batch records found matching criteria.
                    </td>
                  </tr>
                ) : (
                  filteredBatches.map((b) => (
                    <tr key={b.id} className="hover:bg-[#F8FAFC] text-slate-655 transition-colors duration-150 text-[12px]">
                      <td className="py-3 px-5">
                        <div className="font-semibold text-slate-800 text-[13px] leading-snug">{b.name}</div>
                        <div className="text-[12px] text-slate-400 font-medium mt-0.5">{b.code}</div>
                      </td>
                      <td className="py-3 px-5 text-slate-700 font-semibold text-[12px] max-w-[200px] break-words">{b.course}</td>
                      <td className="py-3 px-5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-violet-50 text-[#613AF5] rounded-full text-[12px] font-bold border border-violet-100/60 shadow-2xs h-[26px]">
                          <UserCheck className="h-3.5 w-3.5" />
                          {b.trainer}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-slate-500 font-semibold text-[12px]">
                        <div className="flex items-center gap-1.5 leading-none">
                           <Calendar className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span>{b.startDate} to {b.endDate || "Ongoing"}</span>
                        </div>
                        <div className="text-[12px] text-slate-400 mt-1 flex items-center gap-1.5 leading-none">
                          <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span>{b.timing}</span>
                        </div>
                      </td>
                      <td className="py-3 px-5 text-center">
                        <span className="font-bold text-slate-800 text-[13px]">{b.students}</span>
                        <span className="text-slate-400 text-[12px]"> / {b.maxSeats}</span>
                      </td>
                      <td className="py-3 px-5 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border leading-none ${
                            b.status === "Active"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-250"
                              : b.status === "Upcoming"
                              ? "bg-amber-50 text-amber-700 border-amber-250"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-center relative overflow-visible">
                        <button
                          onClick={(e) => handleToggleActions(e, b)}
                          className={`w-8 h-8 inline-flex items-center justify-center border rounded-lg hover:bg-slate-50 text-slate-500 cursor-pointer shadow-xs bg-white transition-all active:scale-95 ${activeActionsId === b.id ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50" : "border-slate-200"}`}
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Bottom Table Footer Tip Bar */}
          <div className="flex items-center justify-between p-4 border-t border-slate-150 bg-[#F8FAFC] flex-shrink-0">
            <span className="text-[13px] font-semibold text-[#64748B]">
              Showing {filteredBatches.length} entries
            </span>
          </div>
        </div>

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
                <CustomSelect
                  label="Course Program"
                  value={formCourse}
                  options={AVAILABLE_COURSES}
                  isOpen={openDropdown === "course"}
                  onToggle={() => setOpenDropdown(openDropdown === "course" ? null : "course")}
                  onClose={() => setOpenDropdown(null)}
                  onChange={(val) => setFormCourse(val)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <CustomSelect
                  label="Assign Trainer"
                  value={loadingTrainers ? "Loading trainers..." : trainersError ? "Unable to load trainers" : trainersList.length === 0 ? "No trainers available" : (formTrainer || "Select Trainer")}
                  options={trainersList.length === 0 ? [] : trainersList.map(t => t.name)}
                  isOpen={openDropdown === "trainer"}
                  onToggle={() => setOpenDropdown(openDropdown === "trainer" ? null : "trainer")}
                  onClose={() => setOpenDropdown(null)}
                  onChange={(val) => {
                    setFormTrainer(val);
                    const sel = trainersList.find(t => t.name === val);
                    if (sel) setFormTrainerId(sel.id);
                  }}
                  required
                />
                <CustomSelect
                  label="Status"
                  value={formStatus}
                  options={["Upcoming", "Active", "Completed"]}
                  isOpen={openDropdown === "status"}
                  onToggle={() => setOpenDropdown(openDropdown === "status" ? null : "status")}
                  onClose={() => setOpenDropdown(null)}
                  onChange={(val) => setFormStatus(val as any)}
                />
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 mb-1">Class Timing (Start - End) *</label>
                  <div className="grid items-center gap-2" style={{ gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr)" }}>
                    <input
                      type="time"
                      required
                      value={formTimingStart}
                      onChange={(e) => setFormTimingStart(e.target.value)}
                      className="w-full min-w-0 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white"
                    />
                    <span className="text-slate-400 font-bold text-center">—</span>
                    <input
                      type="time"
                      required
                      value={formTimingEnd}
                      onChange={(e) => setFormTimingEnd(e.target.value)}
                      className="w-full min-w-0 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 bg-white"
                    />
                  </div>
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

      {/* Action Menu Portal */}
      {activeActionsId && dropdownCoords && mounted && typeof document !== "undefined" && createPortal(
        <>
          <div
            className="fixed inset-0 z-[9998] bg-transparent"
            onClick={() => {
              setActiveActionsId(null);
              setDropdownCoords(null);
            }}
          />
          <div
            style={{ top: dropdownCoords.top, left: dropdownCoords.left }}
            className="fixed z-[9999] bg-white border border-slate-200 rounded-xl shadow-xl py-1 w-[140px] text-left animate-in fade-in zoom-in-95 duration-100"
          >
            {(() => {
              const b = batches.find((item) => item.id === activeActionsId);
              if (!b) return null;
              return (
                <>
                  <button
                    onClick={() => {
                      setActiveActionsId(null);
                      setDropdownCoords(null);
                      openEditModal(b);
                    }}
                    className="w-full px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-slate-400" /> Edit
                  </button>
                  <button
                    onClick={() => {
                      setActiveActionsId(null);
                      setDropdownCoords(null);
                      setDeleteConfirmBatch(b);
                    }}
                    className="w-full px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" /> Delete
                  </button>
                </>
              );
            })()}
          </div>
        </>,
        document.body
      )}

      {/* Delete Confirmation Modal Portal */}
      {deleteConfirmBatch && mounted && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 bg-slate-900/40 z-[9999] flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200/90 rounded-2xl w-full max-w-md shadow-2xl p-6 text-left space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 flex-shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">Delete Batch</h3>
                <p className="text-[12px] text-slate-500 font-semibold mt-0.5">Are you sure you want to delete this batch?</p>
              </div>
            </div>
            <p className="text-[13px] text-slate-600 font-medium">
              This will permanently remove <strong className="text-slate-800">{deleteConfirmBatch.name}</strong> ({deleteConfirmBatch.code}). This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isDeletingBatch}
                onClick={() => setDeleteConfirmBatch(null)}
                className="h-10 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingBatch}
                onClick={confirmDeleteBatch}
                className="h-10 px-5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-[13px] shadow-sm cursor-pointer transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {isDeletingBatch ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

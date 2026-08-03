"use client";

import React, { useState, useMemo, useEffect, useTransition, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  Calendar,
  Clock,
  MapPin,
  X,
  Video,
  AlertCircle,
  Eye,
  Edit2,
  Trash2,
  Sparkles
} from "lucide-react";
import { ClassItem, MyClassesPageData } from "./types";
import { createClassAction, updateClassAction, deleteClassAction } from "./actions";

// Design System Components
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/card";
import Badge from "@/components/ui/badge";
import ActionMenu from "@/components/ui/ActionMenu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";

// Custom Premium SVG Icons for Classes
const PythonIcon = () => (
  <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M12 2C8.75 2 8.35 2.15 7.15 3.35C5.95 4.55 5.95 5.2 5.95 7.7H10.1V8.35H4.4C2.9 8.35 2.15 9.1 2.15 10.6C2.15 12.4 2.15 13.4 2.15 14.6C2.15 15.9 3.15 16.9 4.4 16.9H5.9V15.15C5.9 12.85 7.8 10.95 10.1 10.95H14.25V7.6C14.25 5.05 13.85 4.65 12.35 3.35C11.1 2.1 10.75 2 12 2Z"
      fill="#3572A5"
    />
    <path
      d="M12 22C15.25 22 15.65 21.85 16.85 20.65C18.05 19.45 18.05 18.8 18.05 16.3H13.9V15.65H19.6C21.1 15.65 21.85 14.9 21.85 13.4C21.85 11.6 21.85 10.6 21.85 9.4C21.85 8.1 20.85 7.1 19.6 7.1H18.1V8.85C18.1 11.15 16.2 13.05 13.9 13.05H9.75V16.4C9.75 18.95 10.15 19.35 11.65 20.65C12.9 21.9 13.25 22 12 22Z"
      fill="#F9D13E"
    />
    <circle cx="9.2" cy="5.8" r="0.65" fill="white" />
    <circle cx="14.8" cy="18.2" r="0.65" fill="black" />
  </svg>
);

const GreenCylinderIcon = () => (
  <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M4 6C4 4.34315 7.58172 3 12 3C16.4183 3 20 4.34315 20 6M4 6C4 7.65685 7.58172 9 12 9C16.4183 9 20 7.65685 20 6M4 6V11C4 12.6569 7.58172 14 12 14C16.4183 14 20 12.6569 20 11V6M4 11V16C4 17.6569 7.58172 19 12 19C16.4183 19 20 17.6569 20 16V11"
      stroke="#10B981"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ControlFlowIcon = () => (
  <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M9 12H15M9 12C9 13.6569 7.65685 15 6 15C4.34315 15 3 13.6569 3 12C3 10.3431 4.34315 9 6 9C7.65685 9 9 10.3431 9 12ZM15 12C15 13.6569 16.3431 15 18 15C19.6569 15 21 13.6569 21 12C21 10.3431 19.6569 9 18 9C16.3431 9 15 10.3431 15 12Z"
      stroke="#2563EB"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const FunctionsIcon = () => (
  <div className="w-4.5 h-4.5 font-serif font-black text-amber-600 text-[11px] flex items-center justify-center italic">
    f(x)
  </div>
);

const FileHandlingIcon = () => (
  <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M14 2H6C5.44772 2 5 2.44772 5 3V21C5 21.5523 5.44772 22 6 22H18C18.5523 22 19 21.5523 19 21V7L14 2Z"
      stroke="#7C3AED"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M14 2V7H19" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16 13H8M16 17H8M10 9H8" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const getTopicIcon = (topic: string) => {
  const t = topic.toLowerCase();
  if (t.includes("python") || t.includes("programming")) return <PythonIcon />;
  if (t.includes("structures") || t.includes("data")) return <GreenCylinderIcon />;
  if (t.includes("control") || t.includes("flow") || t.includes("loop")) return <ControlFlowIcon />;
  if (t.includes("function") || t.includes("method")) return <FunctionsIcon />;
  if (t.includes("file") || t.includes("handling")) return <FileHandlingIcon />;
  return <GreenCylinderIcon />;
};

// Skeleton Loader component to prevent layout shifts
const ClassSkeleton = () => (
  <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3.5 animate-pulse relative">
    <div className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl bg-slate-200" />
    <div className="flex justify-between items-center">
      <div className="flex items-center gap-3">
        <div className="w-4.5 h-4.5 bg-slate-100 rounded-full" />
        <div className="h-4.5 bg-slate-100 rounded w-[180px]" />
      </div>
      <div className="h-5 bg-slate-100 rounded w-16" />
    </div>
    <div className="h-3.5 bg-slate-100 rounded w-2/3 ml-7" />
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2 ml-7">
      <div className="h-3 bg-slate-100 rounded w-28" />
      <div className="h-3 bg-slate-100 rounded w-20" />
      <div className="h-3 bg-slate-100 rounded w-16" />
      <div className="h-3 bg-slate-100 rounded w-14" />
    </div>
  </div>
);

interface MyClassesClientProps {
  initialData: MyClassesPageData;
}

export default function MyClassesClient({ initialData }: MyClassesClientProps) {
  const router = useRouter();
  const [classes, setClasses] = useState<ClassItem[]>(initialData.classes);
  const [batches, setBatches] = useState(initialData.batches);
  const [isPending, startTransition] = useTransition();

  // Filter States
  const [activeTab, setActiveTab] = useState<"All" | "Live" | "Upcoming" | "Completed" | "Cancelled">("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBatch, setSelectedBatch] = useState("All Batches");

  // Modal States
  const [viewingClass, setViewingClass] = useState<ClassItem | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingClassId, setEditingClassId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    topic: "",
    description: "",
    batchId: "",
    startsAtDate: "",
    startsAtTime: "09:00",
    endsAtTime: "10:30",
    mode: "offline" as ClassItem["mode"],
    meetingUrl: "",
    status: "Upcoming" as ClassItem["status"],
  });

  // Load classes/batches from props updates
  useEffect(() => {
    setClasses(initialData.classes);
    setBatches(initialData.batches);
  }, [initialData]);

  // Escape key handler to close modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFormOpen(false);
        setViewingClass(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  }, []);

  // Compute stats counts dynamically from the classes data fetched from Supabase
  const counts = useMemo(() => {
    return {
      All: classes.length,
      Live: classes.filter((c) => c.status === "Live").length,
      Upcoming: classes.filter((c) => c.status === "Upcoming").length,
      Completed: classes.filter((c) => c.status === "Completed").length,
      Cancelled: classes.filter((c) => c.status === "Cancelled").length,
    };
  }, [classes]);

  // Filter logic
  const filteredClasses = useMemo(() => {
    return classes.filter((c) => {
      if (activeTab === "Live" && c.status !== "Live") return false;
      if (activeTab === "Upcoming" && c.status !== "Upcoming") return false;
      if (activeTab === "Completed" && c.status !== "Completed") return false;
      if (activeTab === "Cancelled" && c.status !== "Cancelled") return false;

      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        if (
          !c.topic.toLowerCase().includes(q) &&
          !c.description.toLowerCase().includes(q) &&
          !c.batchCode.toLowerCase().includes(q)
        )
          return false;
      }

      if (selectedBatch !== "All Batches" && c.batchId !== selectedBatch) return false;

      return true;
    });
  }, [classes, activeTab, searchTerm, selectedBatch]);

  // Helper date conversions for forms
  const handleOpenAddForm = () => {
    setEditingClassId(null);
    setErrorMessage(null);
    setFormErrors({});

    const now = new Date();
    const todayStr = now.toISOString().split("T")[0];

    setFormData({
      topic: "",
      description: "",
      batchId: batches[0]?.id ?? "",
      startsAtDate: todayStr,
      startsAtTime: "09:00",
      endsAtTime: "10:30",
      mode: "offline",
      meetingUrl: "",
      status: "Upcoming",
    });
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (item: ClassItem) => {
    setEditingClassId(item.id);
    setErrorMessage(null);
    setFormErrors({});

    const s = new Date(item.startsAt);
    const e = new Date(item.endsAt);

    const pad = (n: number) => String(n).padStart(2, "0");
    const getLocalDateStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const getLocalTimeStr = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

    setFormData({
      topic: item.topic,
      description: item.description,
      batchId: item.batchId,
      startsAtDate: getLocalDateStr(s),
      startsAtTime: getLocalTimeStr(s),
      endsAtTime: getLocalTimeStr(e),
      mode: item.mode,
      meetingUrl: item.meetingUrl || "",
      status: item.status,
    });
    setIsFormOpen(true);
  };

  // Form field-level validation logic
  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.topic || formData.topic.trim().length < 3) {
      errors.topic = "Topic must be at least 3 characters.";
    }
    if (formData.topic && formData.topic.length > 150) {
      errors.topic = "Topic cannot exceed 150 characters.";
    }
    if (!formData.batchId) {
      errors.batchId = "Batch is required.";
    }
    if (!formData.mode) {
      errors.mode = "Mode is required.";
    }
    if (!formData.startsAtDate) {
      errors.startsAtDate = "Date is required.";
    }
    if (!formData.startsAtTime) {
      errors.startsAtTime = "Start time is required.";
    }
    if (!formData.endsAtTime) {
      errors.endsAtTime = "End time is required.";
    }
    if (formData.startsAtDate && formData.startsAtTime && formData.endsAtTime) {
      const start = new Date(`${formData.startsAtDate}T${formData.startsAtTime}`);
      const end = new Date(`${formData.startsAtDate}T${formData.endsAtTime}`);
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        errors.endsAtTime = "Please enter valid date and time values.";
      } else if (end.getTime() <= start.getTime()) {
        errors.endsAtTime = "End time must be after start time.";
      }
    }
    if (formData.mode === "online") {
      if (!formData.meetingUrl || formData.meetingUrl.trim().length === 0) {
        errors.meetingUrl = "Meeting URL is required for online classes.";
      } else if (!formData.meetingUrl.startsWith("http://") && !formData.meetingUrl.startsWith("https://")) {
        errors.meetingUrl = "Meeting URL must start with http:// or https://";
      }
    }
    return errors;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setFormErrors({});

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const start = new Date(`${formData.startsAtDate}T${formData.startsAtTime}`);
    const end = new Date(`${formData.startsAtDate}T${formData.endsAtTime}`);

    const payload = {
      topic: formData.topic,
      description: formData.description,
      batchId: formData.batchId,
      startsAt: start.toISOString(),
      endsAt: end.toISOString(),
      mode: formData.mode,
      meetingUrl: formData.mode === "online" ? formData.meetingUrl : null,
      status: formData.status,
    };

    startTransition(async () => {
      let res;
      if (editingClassId) {
        res = await updateClassAction(editingClassId, payload);
      } else {
        res = await createClassAction(payload);
      }

      if (res && !res.success) {
        setErrorMessage(res.error || "Save failed.");
      } else {
        setIsFormOpen(false);
        showToast(editingClassId ? "Class details updated successfully." : "New class scheduled successfully.");
        router.refresh();
      }
    });
  };

  const handleDeleteClass = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to cancel/delete class "${name}"?`)) {
      startTransition(async () => {
        const res = await deleteClassAction(id);
        if (res && !res.success) {
          showToast(`Delete failed: ${res.error}`);
        } else {
          showToast("Class cancelled successfully.");
          router.refresh();
        }
      });
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "Live":
        return "active";
      case "Upcoming":
        return "scheduled";
      case "Completed":
        return "completed";
      case "Cancelled":
        return "cancelled";
      default:
        return "default";
    }
  };

  return (
    <TrainerPageLayout scrollable={false}>
      {/* Toast Alert popup banner */}
      {toastMessage && (
        <div 
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4.5 py-3 bg-[#0F172A] text-white rounded-xl shadow-xl text-xs font-bold animate-in fade-in slide-in-from-bottom-5 duration-200"
          role="status"
          aria-live="polite"
        >
          <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Section */}
      <PageHeader
        title="My Classes"
        description="Schedule and manage lecture, lab, and doubt sessions."
        actions={
          <Button 
            variant="primary" 
            onClick={handleOpenAddForm} 
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            className="shadow-sm hover:shadow-md transition-all duration-200"
          >
            Schedule Class
          </Button>
        }
      />

      {/* Main Container */}
      <div className="flex-1 min-h-0 flex flex-col bg-white border border-[#E2E8F0] rounded-2xl shadow-xs overflow-hidden transition-all duration-300">
        {/* Tabs Row */}
        <div className="border-b border-[#E2E8F0] flex-shrink-0 select-none px-6 pt-3.5 bg-slate-50/10 overflow-x-auto no-scrollbar">
          <div className="flex gap-6 flex-nowrap min-w-max pb-1">
            {(["All", "Live", "Upcoming", "Completed", "Cancelled"] as const).map((tab) => {
              const label = tab === "All" ? "All Classes" : tab;
              const isActive = activeTab === tab;
              const count = counts[tab];
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "pb-3.5 text-[11.5px] font-extrabold transition-all relative border-b-2 -mb-[1px] cursor-pointer whitespace-nowrap flex items-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-[#613AF5]/20 focus-visible:ring-offset-1 rounded-sm",
                    isActive ? "text-[#613AF5] border-[#613AF5]" : "text-[#64748B] border-transparent hover:text-[#1E1B4B] hover:border-slate-300"
                  )}
                >
                  <span>{label}</span>
                  <span className={cn(
                    "px-2 py-0.5 rounded-full text-[9px] font-black tracking-wide transition-all",
                    isActive ? "bg-[#613AF5]/10 text-[#613AF5]" : "bg-slate-100 text-slate-500"
                  )}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 flex-shrink-0 p-4 border-b border-[#E2E8F0] bg-white">
          <div className="relative w-full sm:max-w-xs select-none">
            <input
              type="text"
              placeholder="Search classes..."
              aria-label="Search classes"
              className="w-full text-[11px] h-10 font-semibold border border-[#E2E8F0] rounded-xl pl-9 pr-3 py-2 placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] shadow-xs bg-white select-none transition"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <span className="text-[11px] font-extrabold text-[#64748B] whitespace-nowrap">Batch:</span>
            <select
              value={selectedBatch}
              aria-label="Filter by batch"
              onChange={(e) => setSelectedBatch(e.target.value)}
              className="text-[11px] h-10 w-full sm:w-[180px] font-semibold border border-[#E2E8F0] rounded-xl px-3 bg-white text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] shadow-xs cursor-pointer transition"
            >
              <option value="All Batches">All Batches</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Classes List */}
        <div className="flex-grow overflow-y-auto p-4 space-y-3.5 bg-[#FAFBFD] no-scrollbar">
          {isPending ? (
            <div className="space-y-3.5">
              <ClassSkeleton />
              <ClassSkeleton />
              <ClassSkeleton />
            </div>
          ) : filteredClasses.length > 0 ? (
            filteredClasses.map((item) => {
              const actionItems = [
                {
                  label: "View details",
                  icon: Eye,
                  onClick: () => setViewingClass(item),
                },
                {
                  label: "Edit Details",
                  icon: Edit2,
                  onClick: () => handleOpenEditForm(item),
                },
                {
                  label: "Delete",
                  icon: Trash2,
                  onClick: () => handleDeleteClass(item.id, item.topic),
                  variant: "danger" as const,
                },
              ];

              return (
                <div
                  key={item.id}
                  onClick={() => setViewingClass(item)}
                  className="relative bg-white border border-[#E2E8F0] hover:border-[#613AF5] rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between shadow-xs transition-all duration-300 gap-3.5 lg:gap-0 cursor-pointer hover:shadow-md hover:-translate-y-0.5"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl bg-[#613AF5]" />

                  {/* Left Identity: Topic & Details */}
                  <div className="flex items-start lg:items-center w-full lg:w-[320px] xl:w-[380px] lg:flex-shrink-0 pr-3 relative text-left">
                    <div className="flex-shrink-0 mt-0.5 lg:mt-0">{getTopicIcon(item.topic)}</div>

                    <div className="ml-3.5 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-[13px] font-extrabold text-[#1E1B4B] tracking-tight">{item.topic}</h3>
                        <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold leading-none bg-indigo-50/80 text-indigo-700 border border-indigo-100">
                          Class
                        </span>
                      </div>

                      <p className="text-[10.5px] font-semibold text-[#64748B] line-clamp-1">
                        {item.description || "No description provided."}
                      </p>

                      <p className="text-[9.5px] font-bold text-slate-500">
                        Batch: <span className="text-[#613AF5] font-semibold">{item.batchName} ({item.batchCode})</span>
                      </p>
                    </div>
                  </div>

                  {/* Center Stats columns */}
                  <div className="flex-1 flex flex-wrap lg:flex-nowrap items-center justify-between text-left lg:pl-6 gap-4">
                    {/* Date & Time */}
                    <div className="w-[180px]">
                      <span className="text-[9.5px] font-extrabold text-[#64748B] block mb-1">Schedule</span>
                      <div className="space-y-0.5 text-[10.5px] font-bold text-[#1E1B4B]">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                          {item.date}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                          {item.time} ({item.duration})
                        </span>
                      </div>
                    </div>

                    {/* Mode */}
                    <div className="w-[100px]">
                      <span className="text-[9.5px] font-extrabold text-[#64748B] block mb-1">Mode</span>
                      <div className="flex items-center">
                        {item.mode === "online" ? (
                          <span className="text-[10.5px] font-extrabold text-indigo-650 flex items-center gap-1">
                            <Video className="w-4 h-4" />
                            Online
                          </span>
                        ) : (
                          <span className="text-[10.5px] font-extrabold text-[#1E1B4B] flex items-center gap-1">
                            <MapPin className="w-4 h-4 text-[#94A3B8]" />
                            Offline
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Students enrolled */}
                    <div className="w-16">
                      <span className="text-[9.5px] font-extrabold text-[#64748B] block mb-1">Students</span>
                      <span className="text-[12px] font-extrabold text-[#1E1B4B]">
                        {item.studentsEnrolled} <span className="text-[#94A3B8] font-semibold">/ {item.studentsCapacity}</span>
                      </span>
                    </div>

                    {/* Status Badging */}
                    <div className="w-20 text-center lg:text-left">
                      <span className="text-[9.5px] font-extrabold text-[#64748B] block mb-1">Status</span>
                      <Badge variant={getStatusBadgeVariant(item.status)}>{item.status}</Badge>
                    </div>

                    {/* Dropdown Options ellipsis */}
                    <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
                      <ActionMenu items={actionItems} align="end" side="bottom" />
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            /* Premium Centered Empty State */
            <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-[#E2E8F0] rounded-2xl w-full h-[400px] shadow-sm select-none">
              <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center mb-6">
                <span className="text-3xl">📅</span>
              </div>
              <h3 className="text-[15px] font-extrabold text-slate-800 mb-1.5 leading-none">
                No Classes Found
              </h3>
              <p className="text-xs font-semibold text-slate-400 max-w-xs leading-relaxed">
                There are no classes scheduled for your selected filters.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Viewing Details Modal */}
      {viewingClass && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none animate-in fade-in duration-200">
          <div className="bg-white border border-[#E2E8F0] w-full max-w-[420px] rounded-2xl p-6 shadow-2xl relative select-none animate-in fade-in zoom-in-95 duration-200 text-left">
            <button
              onClick={() => setViewingClass(null)}
              className="absolute right-4.5 top-4.5 text-slate-400 hover:text-slate-600 transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#613AF5]/20 rounded-md p-0.5"
              aria-label="Close details"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-[15px] font-extrabold text-[#07104d] tracking-tight leading-none mb-1.5 flex items-center gap-2">
              {viewingClass.topic}
              <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold leading-none bg-indigo-50 text-indigo-700 border border-indigo-100">
                Class
              </span>
            </h3>
            <span className="text-[10px] font-extrabold text-[#64748B] block mb-4">
              Batch: {viewingClass.batchName} ({viewingClass.batchCode})
            </span>

            <div className="space-y-4 text-[11.5px] font-bold text-[#475569] border-b border-[#F1F5F9] pb-4 mb-4">
              <div>
                <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Description</span>
                <span className="font-semibold text-[#1E293B] block leading-relaxed whitespace-pre-line">
                  {viewingClass.description || "No description provided."}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Class Date</span>
                  <span className="font-bold text-[#1E1B4B]">{viewingClass.date}</span>
                </div>
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Duration</span>
                  <span className="font-bold text-[#1E1B4B]">{viewingClass.duration}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Timings</span>
                  <span className="font-bold text-[#1E1B4B]">{viewingClass.time}</span>
                </div>
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Status</span>
                  <Badge variant={getStatusBadgeVariant(viewingClass.status)}>{viewingClass.status}</Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Location</span>
                  <span className="font-bold text-[#1E1B4B]">
                    {viewingClass.mode === "online" ? "Online" : "Offline"}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Mode</span>
                  <span className="font-bold text-[#1E1B4B] uppercase">{viewingClass.mode}</span>
                </div>
              </div>
            </div>

            {viewingClass.mode === "online" && viewingClass.meetingUrl && (
              <div className="mb-5 bg-[#FAFBFD] p-3 rounded-xl border border-slate-100">
                <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-1">Meeting Link</span>
                <a
                  href={viewingClass.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 hover:text-indigo-800 break-all hover:underline text-[11px] font-extrabold flex items-center gap-1.5"
                >
                  <Video className="w-4 h-4" />
                  {viewingClass.meetingUrl}
                </a>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setViewingClass(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none animate-in fade-in duration-200">
          <div className="bg-white border border-[#E2E8F0] w-full max-w-[450px] max-h-[90vh] overflow-y-auto rounded-2xl p-6 shadow-2xl relative select-none animate-in fade-in zoom-in-95 duration-200 no-scrollbar text-left">
            <button
              onClick={() => setIsFormOpen(false)}
              className="absolute right-4.5 top-4.5 text-slate-400 hover:text-slate-600 transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#613AF5]/20 rounded-md p-0.5"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header with Title and Spacing/Divider */}
            <div className="pb-3 mb-4 border-b border-slate-100">
              <h3 className="text-[15px] font-black text-[#07104d] tracking-tight">
                {editingClassId ? "Edit Class Details" : "Schedule New Class"}
              </h3>
            </div>

            {errorMessage && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-100 rounded-xl text-[10px] text-rose-600 font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Topic */}
              <div className="space-y-1.5">
                <label htmlFor="form-topic" className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block">
                  Topic <span className="text-rose-500">*</span>
                </label>
                <input
                  id="form-topic"
                  type="text"
                  required
                  placeholder="e.g. Loops & Logic"
                  className={cn(
                    "w-full h-10 border rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white text-[#1E293B] transition duration-200 placeholder:text-[#94A3B8]",
                    formErrors.topic ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20" : "border-[#E2E8F0]"
                  )}
                  value={formData.topic}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, topic: e.target.value }));
                    if (formErrors.topic) setFormErrors((prev) => ({ ...prev, topic: "" }));
                  }}
                />
                {formErrors.topic && (
                  <span className="text-[10px] text-rose-500 font-bold block mt-1" role="alert">
                    {formErrors.topic}
                  </span>
                )}
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label htmlFor="form-description" className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block">
                  Description
                </label>
                <textarea
                  id="form-description"
                  placeholder="Optional class description details..."
                  className="w-full min-h-[70px] border border-[#E2E8F0] rounded-xl px-3 py-2 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white text-[#1E293B] resize-none transition duration-200 placeholder:text-[#94A3B8]"
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                />
              </div>

              {/* Batch & Mode */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label htmlFor="form-batch" className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block">
                    Batch <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="form-batch"
                    required
                    className={cn(
                      "w-full h-10 border rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white cursor-pointer text-[#1E293B] transition duration-200",
                      formErrors.batchId ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20" : "border-[#E2E8F0]"
                    )}
                    value={formData.batchId}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, batchId: e.target.value }));
                      if (formErrors.batchId) setFormErrors((prev) => ({ ...prev, batchId: "" }));
                    }}
                  >
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.code})
                      </option>
                    ))}
                  </select>
                  {formErrors.batchId && (
                    <span className="text-[10px] text-rose-500 font-bold block mt-1" role="alert">
                      {formErrors.batchId}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="form-mode" className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block">
                    Mode <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="form-mode"
                    required
                    className={cn(
                      "w-full h-10 border rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white cursor-pointer text-[#1E293B] transition duration-200",
                      formErrors.mode ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20" : "border-[#E2E8F0]"
                    )}
                    value={formData.mode}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, mode: e.target.value as ClassItem["mode"] }));
                      if (formErrors.mode) setFormErrors((prev) => ({ ...prev, mode: "" }));
                    }}
                  >
                    <option value="offline">Offline</option>
                    <option value="online">Online</option>
                  </select>
                  {formErrors.mode && (
                    <span className="text-[10px] text-rose-500 font-bold block mt-1" role="alert">
                      {formErrors.mode}
                    </span>
                  )}
                </div>
              </div>

              {/* Meeting Link (Online Mode Only) */}
              {formData.mode === "online" && (
                <div className="space-y-1.5">
                  <label htmlFor="form-meetingUrl" className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block">
                    Meeting URL <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="form-meetingUrl"
                    type="url"
                    required
                    placeholder="e.g. https://meet.google.com/abc-defg-hij"
                    className={cn(
                      "w-full h-10 border rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white text-[#1E293B] transition duration-200 placeholder:text-[#94A3B8]",
                      formErrors.meetingUrl ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20" : "border-[#E2E8F0]"
                    )}
                    value={formData.meetingUrl}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, meetingUrl: e.target.value }));
                      if (formErrors.meetingUrl) setFormErrors((prev) => ({ ...prev, meetingUrl: "" }));
                    }}
                  />
                  {formErrors.meetingUrl && (
                    <span className="text-[10px] text-rose-500 font-bold block mt-1" role="alert">
                      {formErrors.meetingUrl}
                    </span>
                  )}
                </div>
              )}

              {/* Start Date */}
              <div className="space-y-1.5">
                <label htmlFor="form-date" className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block">
                  Start Date <span className="text-rose-500">*</span>
                </label>
                <input
                  id="form-date"
                  type="date"
                  required
                  className={cn(
                    "w-full h-10 border rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white cursor-pointer text-[#1E293B] transition duration-200",
                    formErrors.startsAtDate ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20" : "border-[#E2E8F0]"
                  )}
                  value={formData.startsAtDate}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, startsAtDate: e.target.value, endsAtDate: e.target.value }));
                    if (formErrors.startsAtDate) setFormErrors((prev) => ({ ...prev, startsAtDate: "" }));
                  }}
                />
                {formErrors.startsAtDate && (
                  <span className="text-[10px] text-rose-500 font-bold block mt-1" role="alert">
                    {formErrors.startsAtDate}
                  </span>
                )}
              </div>

              {/* Start Time & End Time */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label htmlFor="form-startTime" className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block">
                    Start Time <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="form-startTime"
                    type="time"
                    required
                    className={cn(
                      "w-full h-10 border rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white cursor-pointer text-[#1E293B] transition duration-200",
                      formErrors.startsAtTime ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20" : "border-[#E2E8F0]"
                    )}
                    value={formData.startsAtTime}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, startsAtTime: e.target.value }));
                      if (formErrors.startsAtTime) setFormErrors((prev) => ({ ...prev, startsAtTime: "" }));
                    }}
                  />
                  {formErrors.startsAtTime && (
                    <span className="text-[10px] text-rose-500 font-bold block mt-1" role="alert">
                      {formErrors.startsAtTime}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="form-endTime" className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block">
                    End Time <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="form-endTime"
                    type="time"
                    required
                    className={cn(
                      "w-full h-10 border rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white cursor-pointer text-[#1E293B] transition duration-200",
                      formErrors.endsAtTime ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20" : "border-[#E2E8F0]"
                    )}
                    value={formData.endsAtTime}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, endsAtTime: e.target.value }));
                      if (formErrors.endsAtTime) setFormErrors((prev) => ({ ...prev, endsAtTime: "" }));
                    }}
                  />
                  {formErrors.endsAtTime && (
                    <span className="text-[10px] text-rose-500 font-bold block mt-1" role="alert">
                      {formErrors.endsAtTime}
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 pt-4 border-t border-[#F1F5F9] mt-6">
                <Button variant="outline" type="button" onClick={() => setIsFormOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" isLoading={isPending}>
                  Save Class
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </TrainerPageLayout>
  );
}

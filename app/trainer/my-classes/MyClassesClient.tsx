"use client";

import React, { useState, useMemo, useEffect, useTransition } from "react";
import {
  Plus,
  Search,
  Calendar,
  Clock,
  MapPin,
  X,
  Video,
  CalendarDays,
  AlertCircle,
  Eye,
  Edit2,
  Trash2,
} from "lucide-react";
import { ClassItem, MyClassesPageData } from "./types";
import { createClassAction, updateClassAction, deleteClassAction } from "./actions";

// Design System Components
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/card";
import Badge from "@/components/ui/badge";
import ActionMenu from "@/components/ui/ActionMenu";
import EmptyState from "@/components/ui/EmptyState";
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

interface MyClassesClientProps {
  initialData: MyClassesPageData;
}

export default function MyClassesClient({ initialData }: MyClassesClientProps) {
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

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Reconstruct start and end dates (using startsAtDate for both start and end)
    const start = new Date(`${formData.startsAtDate}T${formData.startsAtTime}`);
    const end = new Date(`${formData.startsAtDate}T${formData.endsAtTime}`);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      setErrorMessage("Please select valid dates and times.");
      return;
    }

    if (end.getTime() <= start.getTime()) {
      setErrorMessage("End time must be after start time.");
      return;
    }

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
        window.location.reload();
      }
    });
  };

  const handleDeleteClass = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to cancel/delete class "${name}"?`)) {
      startTransition(async () => {
        const res = await deleteClassAction(id);
        if (res && !res.success) {
          alert(`Delete failed: ${res.error}`);
        } else {
          window.location.reload();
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
      {/* Header Section */}
      <PageHeader
        title="My Classes"
        description="Schedule and manage lecture, lab, and doubt sessions."
        actions={
          <Button variant="primary" onClick={handleOpenAddForm} leftIcon={<Plus className="w-3.5 h-3.5" />}>
            Schedule Class
          </Button>
        }
      />

      {/* Main Container */}
      <div className="flex-1 min-h-0 flex flex-col bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden transition-all duration-300 hover:border-[#613AF5] hover:shadow-md">
        {/* Tabs Row */}
        <div className="border-b border-[#E2E8F0] flex-shrink-0 select-none px-6 pt-3.5 bg-slate-50/10 overflow-x-auto no-scrollbar">
          <div className="flex gap-6 flex-nowrap min-w-max pb-1">
            {(["All", "Live", "Upcoming", "Completed", "Cancelled"] as const).map((tab) => {
              const label = tab === "All" ? "All Classes" : tab;
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "pb-3 text-[11px] font-extrabold transition-all relative border-b-[3px] border-transparent cursor-pointer whitespace-nowrap",
                    isActive ? "text-[#613AF5] border-[#613AF5]" : "text-[#64748B] hover:text-[#1E1B4B]"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-shrink-0 p-4 border-b border-[#e2e8f0] bg-white">
          <div className="relative w-full sm:max-w-xs select-none">
            <input
              type="text"
              placeholder="Search classes..."
              className="w-full text-[11px] h-10 font-semibold border border-[#E2E8F0] rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] shadow-xs bg-white select-none transition"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-extrabold text-[#64748B]">Batch:</span>
            <select
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
              className="text-[11px] h-10 w-[180px] sm:w-auto font-extrabold border border-[#E2E8F0] rounded-xl px-3.5 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer"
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
        <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-[#FAFBFD] no-scrollbar">
          {filteredClasses.length > 0 ? (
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
                  className="relative bg-white border border-[#E2E8F0] hover:border-[#613AF5] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between shadow-xs transition-all duration-200 gap-3 lg:gap-0 cursor-pointer"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl bg-[#613AF5]" />

                  {/* Left Identity: Topic & Details */}
                  <div className="flex items-start lg:items-center w-full lg:w-[320px] xl:w-[380px] lg:flex-shrink-0 pr-3 relative text-left">
                    <div className="flex-shrink-0 mt-0.5 lg:mt-0">{getTopicIcon(item.topic)}</div>

                    <div className="ml-3 min-w-0 space-y-0.5 lg:space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="text-[13px] font-extrabold text-[#1E1B4B] tracking-tight">{item.topic}</h3>
                        <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold leading-none bg-indigo-50 text-indigo-700 border border-indigo-100">
                          Class
                        </span>
                      </div>

                      <p className="text-[10px] font-semibold text-[#64748B] line-clamp-1">
                        {item.description || "No description provided."}
                      </p>

                      <p className="text-[9.5px] font-bold text-slate-500">
                        Batch: <span className="text-[#613AF5]">{item.batchName} ({item.batchCode})</span>
                      </p>
                    </div>
                  </div>

                  {/* Center Stats columns */}
                  <div className="flex-1 flex flex-wrap lg:flex-nowrap items-center justify-between text-left pl-4 gap-4">
                    {/* Date & Time */}
                    <div className="w-[180px]">
                      <span className="text-[9.5px] font-bold text-[#64748B] block mb-1">Schedule</span>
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
                      <span className="text-[9.5px] font-bold text-[#64748B] block mb-1">Mode</span>
                      <div className="flex items-center">
                        {item.mode === "online" ? (
                          <span className="text-[10.5px] font-extrabold text-indigo-600 flex items-center gap-1">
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
                      <span className="text-[9.5px] font-bold text-[#64748B] block mb-1">Students</span>
                      <span className="text-[12px] font-extrabold text-[#1E1B4B]">
                        {item.studentsEnrolled} <span className="text-[#94A3B8] font-semibold">/ {item.studentsCapacity}</span>
                      </span>
                    </div>

                    {/* Status Badging */}
                    <div className="w-16 text-center">
                      <span className="text-[9.5px] font-bold text-[#64748B] block mb-1">Status</span>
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
            <EmptyState
              title="No Classes Found"
              description="There are no classes scheduled for your batches matching the criteria."
              icon={CalendarDays}
            />
          )}
        </div>
      </div>

      {/* Viewing Details Modal */}
      {viewingClass && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none animate-in fade-in duration-200">
          <div className="bg-white border border-[#E2E8F0] w-full max-w-[420px] rounded-2xl p-6 shadow-2xl relative select-none animate-in fade-in zoom-in-95 duration-200 text-left">
            <button
              onClick={() => setViewingClass(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-[16px] font-extrabold text-[#07104d] tracking-tight leading-none mb-1 flex items-center gap-2">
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
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-[16px] font-extrabold text-[#07104d] tracking-tight leading-none mb-4">
              {editingClassId ? "Edit Class Details" : "Schedule New Class"}
            </h3>

            {errorMessage && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-100 rounded-xl text-[10px] text-rose-600 font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Topic */}
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block">
                  Topic <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Loops & Logic"
                  className="w-full h-10 border border-[#e2e8f0] rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white text-[#1E293B]"
                  value={formData.topic}
                  onChange={(e) => setFormData((prev) => ({ ...prev, topic: e.target.value }))}
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block">
                  Description
                </label>
                <textarea
                  placeholder="Optional class description details..."
                  className="w-full min-h-[70px] border border-[#e2e8f0] rounded-xl px-3 py-2 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white text-[#1E293B] resize-none"
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                />
              </div>

              {/* Batch & Mode */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block">
                    Batch <span className="text-rose-500">*</span>
                  </label>
                  <select
                    className="w-full h-10 border border-[#e2e8f0] rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white cursor-pointer text-[#1E293B]"
                    value={formData.batchId}
                    onChange={(e) => setFormData((prev) => ({ ...prev, batchId: e.target.value }))}
                  >
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block">
                    Mode <span className="text-rose-500">*</span>
                  </label>
                  <select
                    className="w-full h-10 border border-[#e2e8f0] rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white cursor-pointer text-[#1E293B]"
                    value={formData.mode}
                    onChange={(e) => setFormData((prev) => ({ ...prev, mode: e.target.value as ClassItem["mode"] }))}
                  >
                    <option value="offline">Offline</option>
                    <option value="online">Online</option>
                  </select>
                </div>
              </div>

              {/* Meeting Link (Online Mode Only) */}
              {formData.mode === "online" && (
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block">
                    Meeting URL <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="e.g. https://meet.google.com/abc-defg-hij"
                    className="w-full h-10 border border-[#e2e8f0] rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white text-[#1E293B]"
                    value={formData.meetingUrl}
                    onChange={(e) => setFormData((prev) => ({ ...prev, meetingUrl: e.target.value }))}
                  />
                </div>
              )}

              {/* Start Date */}
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block">
                  Start Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  className="w-full h-10 border border-[#e2e8f0] rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white cursor-pointer text-[#1E293B]"
                  value={formData.startsAtDate}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, startsAtDate: e.target.value, endsAtDate: e.target.value }))
                  }
                />
              </div>

              {/* Start Time & End Time */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block">
                    Start Time <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="time"
                    required
                    className="w-full h-10 border border-[#e2e8f0] rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white cursor-pointer text-[#1E293B]"
                    value={formData.startsAtTime}
                    onChange={(e) => setFormData((prev) => ({ ...prev, startsAtTime: e.target.value }))}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block">
                    End Time <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="time"
                    required
                    className="w-full h-10 border border-[#e2e8f0] rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white cursor-pointer text-[#1E293B]"
                    value={formData.endsAtTime}
                    onChange={(e) => setFormData((prev) => ({ ...prev, endsAtTime: e.target.value }))}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 pt-3 border-t border-[#F1F5F9]">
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

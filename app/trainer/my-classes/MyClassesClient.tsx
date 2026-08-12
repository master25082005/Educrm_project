"use client";

import React, { useState, useEffect, useTransition, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  Filter,
  ChevronDown,
  Calendar,
  Clock,
  MapPin,
  X,
  Video,
  AlertCircle,
  Eye,
  Edit2,
  Trash2,
  XCircle,
  Sparkles,
} from "lucide-react";
import { ClassItem, MyClassesPageData } from "./types";
import {
  fetchClassesPageData,
  createClassAction,
  updateClassAction,
  cancelClassAction,
} from "./actions";
import { formatTimeRange, calculateDuration } from "./mapper";

// Design System Components
import PageHeader from "@/components/ui/PageHeader";
import DataTable from "@/components/ui/DataTable";
import Pagination from "@/components/ui/Pagination";
import Badge from "@/components/ui/badge";
import ActionMenu from "@/components/ui/ActionMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import UniversalFilterCard, { FilterDropdown } from "@/components/ui/UniversalFilterCard";
import { cn } from "@/lib/utils/cn";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";

// Custom Topic Icon generator
const PythonIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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
  <div className="w-4 h-4 font-serif font-black text-amber-600 text-[11px] flex items-center justify-center italic">
    f(x)
  </div>
);

const FileHandlingIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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
  const router = useRouter();
  const [classes, setClasses] = useState<ClassItem[]>(initialData.classes);
  const [batches, setBatches] = useState(initialData.batches);
  const [isPending, startTransition] = useTransition();

  // Filter States
  const [activeTab, setActiveTab] = useState<"All" | "Live" | "Upcoming" | "Completed" | "Cancelled">("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBatch, setSelectedBatch] = useState("All Batches");
  const [isBatchDropdownOpen, setIsBatchDropdownOpen] = useState(false);
  const batchDropdownRef = useRef<HTMLDivElement>(null);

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

  const [customClasses, setCustomClasses] = useState<ClassItem[]>([]);
  const [cancelledClassIds, setCancelledClassIds] = useState<string[]>([]);
  const [cancellingClass, setCancellingClass] = useState<ClassItem | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  // Load custom classes and cancelled IDs from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("trainer_custom_classes");
      if (saved) {
        try {
          setCustomClasses(JSON.parse(saved));
        } catch (e) {
          console.error("[MyClassesClient] Error parsing custom classes:", e);
        }
      }
      const savedCancelled = localStorage.getItem("trainer_cancelled_classes");
      if (savedCancelled) {
        try {
          setCancelledClassIds(JSON.parse(savedCancelled));
        } catch (e) {
          console.error("[MyClassesClient] Error parsing cancelled classes:", e);
        }
      }
    }
  }, []);

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(initialData.totalCount || 0);
  const [, setTotalPages] = useState(initialData.totalPages || 1);

  // Sync classes and batches from server component props
  useEffect(() => {
    setClasses(initialData.classes);
    if (initialData.batches && initialData.batches.length > 0) {
      setBatches(initialData.batches);
    }
    if (initialData.totalCount !== undefined) setTotalCount(initialData.totalCount);
    if (initialData.totalPages !== undefined) setTotalPages(initialData.totalPages);
  }, [initialData]);

  // Reset pagination to page 1 on filter changes
  useEffect(() => {
    setPage(1);
  }, [activeTab, searchTerm, selectedBatch]);

  // Click outside listener for custom batch dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (batchDropdownRef.current && !batchDropdownRef.current.contains(e.target as Node)) {
        setIsBatchDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Listen to topbar layout date range change to reset page to 1
  const [layoutStart, setLayoutStart] = useState("");
  useEffect(() => {
    const checkDateRange = () => {
      if (typeof window !== "undefined") {
        const start = sessionStorage.getItem("role_layout_start_date") || "";
        if (start !== layoutStart) {
          setLayoutStart(start);
          setPage(1);
        }
      }
    };
    const interval = setInterval(checkDateRange, 1000);
    return () => clearInterval(interval);
  }, [layoutStart]);

  // Fetch paginated data from the server action
  const loadData = useCallback(() => {
    startTransition(async () => {
      const res = await fetchClassesPageData({
        page,
        pageSize: 10,
        activeTab,
        searchTerm,
        selectedBatch,
        customClasses,
        cancelledClassIds,
      });
      setClasses(res.classes);
      if (res.batches && res.batches.length > 0) {
        setBatches(res.batches);
      }
      setTotalCount(res.totalCount || 0);
      const computedTotalPages = res.totalPages || 1;
      setTotalPages(computedTotalPages);
      if (page > computedTotalPages && computedTotalPages > 0) {
        setPage(computedTotalPages);
      }
    });
  }, [page, activeTab, searchTerm, selectedBatch, customClasses, cancelledClassIds]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Escape key handler to close modals and dropdowns
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFormOpen(false);
        setViewingClass(null);
        setIsBatchDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  }, []);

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
    const getLocalDateStr = (d: Date) =>
      `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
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
        if (!editingClassId) {
          // Add custom class to localStorage
          const newClass: ClassItem = {
            id: `custom-${Date.now()}`,
            topic: payload.topic,
            description: payload.description,
            batchId: payload.batchId,
            batchName: batches.find((b) => b.id === payload.batchId)?.name || "Batch",
            batchCode: batches.find((b) => b.id === payload.batchId)?.code || "CODE",
            courseName: batches.find((b) => b.id === payload.batchId)?.courseName || "Course",
            date: new Date(payload.startsAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
            time: formatTimeRange(payload.startsAt, payload.endsAt),
            duration: calculateDuration(payload.startsAt, payload.endsAt),
            studentsEnrolled: 0,
            studentsCapacity: 30,
            status: payload.status as any,
            startsAt: payload.startsAt,
            endsAt: payload.endsAt,
            mode: payload.mode,
            meetingUrl: payload.meetingUrl,
          };
          const updated = [...customClasses, newClass];
          setCustomClasses(updated);
          localStorage.setItem("trainer_custom_classes", JSON.stringify(updated));
        } else {
          // Update custom class in localStorage
          const updated = customClasses.map((c) =>
            c.id === editingClassId
              ? {
                  ...c,
                  topic: payload.topic,
                  description: payload.description,
                  batchId: payload.batchId,
                  batchName: batches.find((b) => b.id === payload.batchId)?.name || c.batchName,
                  batchCode: batches.find((b) => b.id === payload.batchId)?.code || c.batchCode,
                  courseName: batches.find((b) => b.id === payload.batchId)?.courseName || c.courseName,
                  date: new Date(payload.startsAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  }),
                  time: formatTimeRange(payload.startsAt, payload.endsAt),
                  duration: calculateDuration(payload.startsAt, payload.endsAt),
                  status: payload.status as any,
                  startsAt: payload.startsAt,
                  endsAt: payload.endsAt,
                  mode: payload.mode,
                  meetingUrl: payload.meetingUrl,
                }
              : c
          );
          setCustomClasses(updated);
          localStorage.setItem("trainer_custom_classes", JSON.stringify(updated));
        }

        // Check if class falls outside the layout's header date range
        let outsideRange = false;
        if (typeof window !== "undefined") {
          const layoutStartStr = sessionStorage.getItem("role_layout_start_date");
          const layoutEndStr = sessionStorage.getItem("role_layout_end_date");
          if (layoutStartStr) {
            const lStart = new Date(layoutStartStr);
            const lEnd = layoutEndStr ? new Date(layoutEndStr) : null;
            const classDate = new Date(payload.startsAt);
            if (classDate < lStart || (lEnd && classDate > lEnd)) {
              outsideRange = true;
            }
          }
        }

        setIsFormOpen(false);
        setPage(1);
        if (outsideRange) {
          showToast("New class scheduled successfully! Note: It is outside the current topbar date range.");
        } else {
          showToast(editingClassId ? "Class details updated successfully." : "New class scheduled successfully.");
        }
        router.refresh();
      }
    });
  };

  const handleConfirmCancelClass = async () => {
    if (!cancellingClass || isCancelling) return;
    setIsCancelling(true);
    try {
      const res = await cancelClassAction(cancellingClass.id);
      if (res && !res.success) {
        showToast(`Cancel failed: ${res.error}`);
      } else {
        const newCancelledIds = Array.from(new Set([...cancelledClassIds, cancellingClass.id]));
        setCancelledClassIds(newCancelledIds);
        if (typeof window !== "undefined") {
          localStorage.setItem("trainer_cancelled_classes", JSON.stringify(newCancelledIds));
        }

        if (cancellingClass.id.startsWith("custom-")) {
          const updated = customClasses.map((c) =>
            c.id === cancellingClass.id ? { ...c, status: "Cancelled" as const } : c
          );
          setCustomClasses(updated);
          if (typeof window !== "undefined") {
            localStorage.setItem("trainer_custom_classes", JSON.stringify(updated));
          }
        }

        setClasses((prev) =>
          prev.map((c) => (c.id === cancellingClass.id ? { ...c, status: "Cancelled" as const } : c))
        );
        showToast("Class cancelled successfully.");
        setCancellingClass(null);
        router.refresh();
        loadData();
      }
    } catch (err: any) {
      showToast(err.message || "An unexpected error occurred.");
    } finally {
      setIsCancelling(false);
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

  // Derive all unique batches available to this trainer from server batches and classes
  const availableBatches: { id: string; name: string; code: string }[] = useMemo(() => {
    const map = new Map<string, { id: string; name: string; code: string }>();
    batches.forEach((b: { id: string; name?: string; code?: string }) => {
      if (b.id) map.set(b.id, { id: b.id, name: b.name || "Unnamed Batch", code: b.code || "NO-CODE" });
    });
    classes.forEach((c: ClassItem) => {
      if (c.batchId && !map.has(c.batchId)) {
        map.set(c.batchId, { id: c.batchId, name: c.batchName || "Unnamed Batch", code: c.batchCode || "NO-CODE" });
      }
    });
    return Array.from(map.values());
  }, [batches, classes]);

  const selectedBatchObj = availableBatches.find((b: { id: string; name: string; code: string }) => b.id === selectedBatch);
  const selectedBatchLabel = selectedBatch === "All Batches" ? "Batch" : (selectedBatchObj ? `${selectedBatchObj.name} (${selectedBatchObj.code})` : selectedBatch);

  return (
    <TrainerPageLayout scrollable={true} className="pb-8 pr-2">
      {/* Toast Alert banner */}
      {toastMessage && (
        <div
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 bg-[#07104d] text-white rounded-xl shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-5"
          role="status"
          aria-live="polite"
        >
          <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <PageHeader
        title="My Classes"
        description="Schedule and manage lecture, lab, and doubt sessions."
        actions={
          <Button
            variant="primary"
            onClick={handleOpenAddForm}
            leftIcon={<Plus className="w-4 h-4" />}
            className="shadow-sm hover:shadow-md transition-all duration-200"
          >
            Schedule Class
          </Button>
        }
      />

      {/* ── Unified Filter Card ─────────────────────────────────────────── */}
      <UniversalFilterCard
        tabs={[
          { id: "All", label: "All Classes" },
          { id: "Live", label: "Live" },
          { id: "Upcoming", label: "Upcoming" },
          { id: "Completed", label: "Completed" },
          { id: "Cancelled", label: "Cancelled" },
        ]}
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab as any)}
        searchPlaceholder="Search classes..."
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchAriaLabel="Search classes"
        filters={
          <FilterDropdown
            label="All Batches"
            value={selectedBatch}
            options={[
              { id: "All Batches", label: "All Batches" },
              ...availableBatches.map((b) => ({
                id: b.id,
                label: b.name,
                sublabel: b.code,
              })),
            ]}
            onChange={setSelectedBatch}
            ariaLabel="Filter by batch"
          />
        }
        count={totalCount}
        countLabel="Classes"
      />
      {/* ── End Unified Filter Card ──────────────────────────────────────── */}


      {/* Classes Data Table & Pagination Section */}
      <div className="flex flex-col flex-grow w-full">
        <DataTable
          isLoading={isPending}
          hasData={classes.length > 0}
          emptyState={
            <div className="flex flex-col items-center justify-center py-6 text-center w-full min-h-[360px] select-none bg-slate-50/20">
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 max-w-[460px] w-full shadow-sm flex flex-col items-center justify-center animate-in fade-in duration-350">
                <div className="w-16 h-16 rounded-full bg-[#F5F2FF] border border-[#613AF5]/15 flex items-center justify-center mb-5">
                  <span className="text-[32px] leading-none">📅</span>
                </div>

                <h3 className="text-[16px] font-black text-[#1E1B4B] mb-2 leading-none">
                  No Classes Found
                </h3>

                <p className="text-[11.5px] font-semibold text-[#64748B] leading-relaxed mb-6 max-w-[320px]">
                  There are currently no classes matching your selected filters.<br />
                  Click &quot;Schedule Class&quot; to create your first class.
                </p>

                <Button
                  variant="primary"
                  onClick={handleOpenAddForm}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  className="shadow-sm hover:shadow-md transition-all duration-200 h-10 px-5 rounded-xl text-[11px] font-bold"
                >
                  Schedule Class
                </Button>
              </div>
            </div>
          }
        >
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#e2e8f0] text-[10px] font-extrabold text-[#64748B] select-none">
              <th
                className="px-5 py-3 font-extrabold select-none text-left align-middle"
                style={{ minWidth: "260px" }}
              >
                Class / Session
              </th>
              <th
                className="px-5 py-3 font-extrabold select-none text-left align-middle"
                style={{ minWidth: "130px", width: "130px" }}
              >
                Date
              </th>
              <th
                className="px-5 py-3 font-extrabold select-none text-left align-middle"
                style={{ minWidth: "160px", width: "160px" }}
              >
                Time
              </th>
              <th
                className="px-5 py-3 font-extrabold select-none text-left align-middle"
                style={{ minWidth: "110px", width: "110px" }}
              >
                Mode
              </th>
              <th
                className="px-5 py-3 font-extrabold select-none text-left align-middle"
                style={{ minWidth: "110px", width: "110px" }}
              >
                Students
              </th>
              <th
                className="px-5 py-3 font-extrabold select-none text-center align-middle"
                style={{ minWidth: "120px", width: "120px" }}
              >
                Status
              </th>
              <th
                className="px-5 py-3 font-extrabold select-none text-center align-middle"
                style={{ minWidth: "80px", width: "80px" }}
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {classes.map((item) => {
              const actionItems = [
                {
                  label: "View Details",
                  icon: Eye,
                  onClick: () => setViewingClass(item),
                },
                {
                  label: "Edit Details",
                  icon: Edit2,
                  onClick: () => handleOpenEditForm(item),
                },
                ...(item.status !== "Cancelled"
                  ? [
                      {
                        label: "Cancel Class",
                        icon: XCircle,
                        onClick: () => setCancellingClass(item),
                        variant: "danger" as const,
                      },
                    ]
                  : []),
              ];

              return (
                <tr
                  key={item.id}
                  className="border-b border-[#f1f5f9] hover:bg-[#F8FAFC] transition-colors group cursor-pointer"
                  onClick={() => setViewingClass(item)}
                >
                  <td className="px-5 py-4 align-middle">
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <div className="w-8 h-8 rounded-full border border-[#613AF5]/15 bg-[#F5F2FF] text-[#613AF5] flex items-center justify-center font-bold text-[10px] flex-shrink-0 select-none">
                        {getTopicIcon(item.topic)}
                      </div>
                      <div className="min-w-0 text-left">
                        <div className="text-[11.5px] font-extrabold text-[#1E1B4B] line-clamp-2 break-words leading-tight group-hover:text-[#613AF5] transition-colors">
                          {item.topic}
                        </div>
                        <div className="text-[9px] font-bold text-[#64748B] whitespace-nowrap mt-0.5">
                          Batch: {item.batchName} ({item.batchCode})
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap align-middle text-left">
                    <span className="text-[10px] font-bold text-[#1E1B4B]">
                      {item.date}
                    </span>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap align-middle text-left">
                    <div className="text-[10.5px] font-extrabold text-[#1E1B4B] leading-tight">
                      {item.time}
                    </div>
                    {item.duration && (
                      <div className="text-[9px] font-bold text-[#64748B] mt-0.5">
                        {item.duration}
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap align-middle text-left">
                    <span className="text-[10.5px] font-extrabold text-[#1E1B4B] flex items-center gap-1.5">
                      {item.mode === "online" ? (
                        <>
                          <Video className="w-3.5 h-3.5 text-[#613AF5]" />
                          <span>Online</span>
                        </>
                      ) : (
                        <>
                          <MapPin className="w-3.5 h-3.5 text-[#64748B]" />
                          <span>Offline</span>
                        </>
                      )}
                    </span>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap align-middle text-left">
                    <span className="text-[10.5px] font-extrabold text-[#1E1B4B]">
                      {item.studentsEnrolled}{" "}
                      <span className="text-[#94A3B8] font-semibold">/ {item.studentsCapacity}</span>
                    </span>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap align-middle text-center">
                    <Badge variant={getStatusBadgeVariant(item.status)}>
                      {item.status}
                    </Badge>
                  </td>
                  <td
                    className="px-5 py-4 whitespace-nowrap align-middle text-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ActionMenu items={actionItems} align="end" side="bottom" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>

        {/* Pagination matching Students page */}
        <Pagination
          currentPage={page}
          totalCount={totalCount}
          itemsPerPage={10}
          onPageChange={(newPage) => setPage(newPage)}
          isLoading={isPending}
        />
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
                <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">
                  Description
                </span>
                <span className="font-semibold text-[#1E293B] block leading-relaxed whitespace-pre-line">
                  {viewingClass.description || "No description provided."}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">
                    Class Date
                  </span>
                  <span className="font-bold text-[#1E1B4B]">{viewingClass.date}</span>
                </div>
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">
                    Duration
                  </span>
                  <span className="font-bold text-[#1E1B4B]">{viewingClass.duration}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">
                    Timings
                  </span>
                  <span className="font-bold text-[#1E1B4B]">{viewingClass.time}</span>
                </div>
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">
                    Status
                  </span>
                  <Badge variant={getStatusBadgeVariant(viewingClass.status)}>
                    {viewingClass.status}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">
                    Location
                  </span>
                  <span className="font-bold text-[#1E1B4B]">
                    {viewingClass.mode === "online" ? "Online" : "Offline"}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">
                    Mode
                  </span>
                  <span className="font-bold text-[#1E1B4B] uppercase">{viewingClass.mode}</span>
                </div>
              </div>
            </div>

            {viewingClass.mode === "online" && viewingClass.meetingUrl && (
              <div className="mb-5 bg-[#FAFBFD] p-3 rounded-xl border border-slate-100">
                <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-1">
                  Meeting Link
                </span>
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

            {/* Header */}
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
                <label
                  htmlFor="form-topic"
                  className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block"
                >
                  Topic <span className="text-rose-500">*</span>
                </label>
                <input
                  id="form-topic"
                  type="text"
                  required
                  placeholder="e.g. Loops & Logic"
                  className={cn(
                    "w-full h-10 border rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white text-[#1E293B] transition duration-200 placeholder:text-[#94A3B8]",
                    formErrors.topic
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20"
                      : "border-[#E2E8F0]"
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
                <label
                  htmlFor="form-description"
                  className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block"
                >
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
                  <label
                    htmlFor="form-batch"
                    className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block"
                  >
                    Batch <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="form-batch"
                    required
                    className={cn(
                      "w-full h-10 border rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white cursor-pointer text-[#1E293B] transition duration-200",
                      formErrors.batchId
                        ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20"
                        : "border-[#E2E8F0]"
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
                  <label
                    htmlFor="form-mode"
                    className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block"
                  >
                    Mode <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="form-mode"
                    required
                    className={cn(
                      "w-full h-10 border rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white cursor-pointer text-[#1E293B] transition duration-200",
                      formErrors.mode
                        ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20"
                        : "border-[#E2E8F0]"
                    )}
                    value={formData.mode}
                    onChange={(e) => {
                      setFormData((prev) => ({
                        ...prev,
                        mode: e.target.value as ClassItem["mode"],
                      }));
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
                  <label
                    htmlFor="form-meetingUrl"
                    className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block"
                  >
                    Meeting URL <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="form-meetingUrl"
                    type="url"
                    required
                    placeholder="e.g. https://meet.google.com/abc-defg-hij"
                    className={cn(
                      "w-full h-10 border rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white text-[#1E293B] transition duration-200 placeholder:text-[#94A3B8]",
                      formErrors.meetingUrl
                        ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20"
                        : "border-[#E2E8F0]"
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
                <label
                  htmlFor="form-date"
                  className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block"
                >
                  Start Date <span className="text-rose-500">*</span>
                </label>
                <input
                  id="form-date"
                  type="date"
                  required
                  className={cn(
                    "w-full h-10 border rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white cursor-pointer text-[#1E293B] transition duration-200",
                    formErrors.startsAtDate
                      ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20"
                      : "border-[#E2E8F0]"
                  )}
                  value={formData.startsAtDate}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, startsAtDate: e.target.value }));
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
                  <label
                    htmlFor="form-startTime"
                    className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block"
                  >
                    Start Time <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="form-startTime"
                    type="time"
                    required
                    className={cn(
                      "w-full h-10 border rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white cursor-pointer text-[#1E293B] transition duration-200",
                      formErrors.startsAtTime
                        ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20"
                        : "border-[#E2E8F0]"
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
                  <label
                    htmlFor="form-endTime"
                    className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block"
                  >
                    End Time <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="form-endTime"
                    type="time"
                    required
                    className={cn(
                      "w-full h-10 border rounded-xl px-3 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white cursor-pointer text-[#1E293B] transition duration-200",
                      formErrors.endsAtTime
                        ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20"
                        : "border-[#E2E8F0]"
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

      {/* Cancel Class Confirmation Dialog */}
      <ConfirmDialog
        isOpen={cancellingClass !== null}
        onClose={() => setCancellingClass(null)}
        onConfirm={handleConfirmCancelClass}
        title="Cancel Class"
        description="Are you sure you want to cancel this class? The class will remain in your records and appear under Cancelled classes."
        confirmLabel="Cancel Class"
        cancelLabel="Keep Class"
        variant="destructive"
        isLoading={isCancelling}
      />
    </TrainerPageLayout>
  );
}

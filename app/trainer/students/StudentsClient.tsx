"use client";

import React, { useState, useEffect } from "react";
import { Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  Student,
  CourseOption,
  BatchOption,
  StudentStats,
  StudentDetails,
  StudentExportResult,
  BulkStudentAction,
  BulkStudentActionResult,
} from "./types";
import {
  getStudentDetails,
  exportStudents,
  performBulkStudentAction,
} from "./actions";

// Design System Components
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";

// Modular Student Subcomponents
import OverviewCards from "./components/OverviewCards";
import Toolbar from "./components/Toolbar";
import StudentTable from "./components/StudentTable";
import StudentDialogs from "./components/StudentDialogs";
import DetailsDrawer from "./components/DetailsDrawer";

export default function StudentsPage({
  initialStudents,
  courses,
  batches,
  stats,
}: {
  initialStudents: Student[];
  courses: CourseOption[];
  batches: BatchOption[];
  stats: StudentStats;
}) {
  const router = useRouter();
  const [students, setStudents] = useState(initialStudents);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("All");

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [viewStudentData, setViewStudentData] = useState<Student | null>(null);
  const [selectedStudentDetails, setSelectedStudentDetails] = useState<StudentDetails | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);



  // Selection and Export states
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(new Set());
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<"csv" | "xlsx">("xlsx");
  const [exportMode, setExportMode] = useState<"current" | "selected" | "all">("current");
  const [exportProgress, setExportProgress] = useState<string | null>(null);
  const [exportReport, setExportReport] = useState<StudentExportResult | null>(null);

  // Bulk actions states
  const [isBulkProgressModalOpen, setIsBulkProgressModalOpen] = useState(false);
  const [bulkProgressText, setBulkProgressText] = useState("");
  const [bulkActionResult, setBulkActionResult] = useState<BulkStudentActionResult | null>(null);
  const [isBulkConfirmOpen, setIsBulkConfirmOpen] = useState(false);
  const [bulkActionToRun, setBulkActionToRun] = useState<BulkStudentAction | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.phone.includes(searchTerm);
    const matchesCourse = selectedCourse === "All" || student.course === selectedCourse;
    return matchesSearch && matchesCourse;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage, selectedCourse]);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedStudents = filteredStudents.slice(startIndex, startIndex + itemsPerPage);



  const toggleStudentSelection = (id: string) => {
    setSelectedStudentIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleAllVisibleSelection = () => {
    const visibleIds = paginatedStudents.map((s) => s.id.toString());
    const allVisibleSelected = visibleIds.every((id) => selectedStudentIds.has(id));
    setSelectedStudentIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        visibleIds.forEach((id) => next.delete(id));
      } else {
        visibleIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  const handleExportStudents = async () => {
    setExportProgress("Preparing Export...");
    setExportReport(null);
    setSubmitError(null);
    try {
      setExportProgress("Loading Students...");
      await new Promise((r) => setTimeout(r, 350));

      const res = await exportStudents({
        mode: exportMode,
        searchQuery: searchTerm,
        selectedCourse: selectedCourse,
        selectedIds: Array.from(selectedStudentIds),
        format: exportFormat,
      });

      if (res.success && res.data && res.metadata) {
        setExportProgress("Generating File...");
        await new Promise((r) => setTimeout(r, 200));

        const mimeType =
          exportFormat === "csv"
            ? "text/csv;charset=utf-8;"
            : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        const blob = base64ToBlob(res.data, mimeType);
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = res.metadata.filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        setExportProgress("Download Ready");
        setExportReport(res.metadata);
      } else {
        setSubmitError(res.error || "Export operation failed.");
        setExportProgress(null);
      }
    } catch (err: any) {
      console.error("Client error during export:", err);
      setSubmitError(err.message || "An unexpected error occurred during export.");
      setExportProgress(null);
    }
  };

  const base64ToBlob = (base64: string, mimeType: string): Blob => {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  };

  const handleBulkAction = async (action: BulkStudentAction) => {
    setIsBulkProgressModalOpen(true);
    setBulkProgressText("Preparing bulk action...");
    setBulkActionResult(null);
    setIsBulkConfirmOpen(false);

    const studentIds = Array.from(selectedStudentIds);
    const total = studentIds.length;

    setBulkProgressText(`Processing 1 / ${total}...`);

    const progressInterval = setInterval(() => {
      setBulkProgressText((prev) => {
        const match = prev.match(/Processing (\d+) \/ (\d+)/);
        if (match) {
          const current = parseInt(match[1], 10);
          const totalCount = parseInt(match[2], 10);
          if (current < totalCount - 1) {
            return `Processing ${current + 1} / ${totalCount}...`;
          }
        }
        return prev;
      });
    }, 150);

    try {
      const result = await performBulkStudentAction({
        action,
        studentIds,
      });

      clearInterval(progressInterval);
      setBulkProgressText(`Processing ${total} / ${total}...`);
      await new Promise((r) => setTimeout(r, 200));

      setBulkActionResult(result);
      setBulkProgressText("Completed");

      if (result.success) {
        setSelectedStudentIds(new Set());
      } else {
        const failedIds = new Set(result.errors.map((e) => e.studentId));
        setSelectedStudentIds(failedIds);
      }
      router.refresh();
    } catch (err: any) {
      clearInterval(progressInterval);
      console.error("Client error during bulk action:", err);
      setBulkProgressText("Failed");
      setBulkActionResult({
        success: false,
        action,
        totalSelected: total,
        processed: total,
        succeeded: 0,
        failed: total,
        durationMs: 0,
        completedAt: new Date().toISOString(),
        errors: studentIds.map((id) => ({
          studentId: id,
          message: err.message || "An unexpected client-side error occurred.",
        })),
      });
    }
  };



  const handleViewDetails = async (student: Student) => {
    setViewStudentData(student);
    setIsLoadingDetails(true);
    setDetailsError(null);
    setSelectedStudentDetails(null);
    try {
      const res = await getStudentDetails(student.id.toString());
      if (res.success && res.data) {
        setSelectedStudentDetails(res.data);
      } else {
        setDetailsError(res.error || "Failed to load student details.");
      }
    } catch (err) {
      console.error("Error loading student details:", err);
      setDetailsError("An unexpected error occurred while fetching details.");
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <TrainerPageLayout scrollable={true} className="pb-8 pr-2">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 bg-[#07104d] text-white rounded-xl shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-5">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <PageHeader
        title="Students"
        description="Manage all students across your institute."
      />

      {/* KPI Overview Cards */}
      <OverviewCards stats={stats} onToast={showToast} />

      {/* Search & Filter Toolbar */}
      <div className="mb-6">
        <Toolbar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          selectedCourse={selectedCourse}
          onCourseChange={setSelectedCourse}
          courses={courses}
          filteredCount={filteredStudents.length}
          onExportClick={() => {
            setIsExportModalOpen(true);
            setSubmitError(null);
            setExportReport(null);
            setExportProgress(null);
            setExportMode(selectedStudentIds.size > 0 ? "selected" : "current");
          }}
        />
      </div>

      {/* Students Data Table & Pagination Section */}
      <div className="flex flex-col flex-grow w-full">
        <StudentTable
          students={paginatedStudents}
          selectedStudentIds={selectedStudentIds}
          toggleStudentSelection={toggleStudentSelection}
          toggleAllVisibleSelection={toggleAllVisibleSelection}
          onViewDetails={handleViewDetails}
        />

        <Pagination
          currentPage={currentPage}
          totalCount={filteredStudents.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Modals & Dialogs Bundle */}
      <StudentDialogs
        courses={courses}
        batches={batches}
        submitError={submitError}
        setSubmitError={setSubmitError}
        isSubmitting={isSubmitting}
        isExportModalOpen={isExportModalOpen}
        setIsExportModalOpen={setIsExportModalOpen}
        exportProgress={exportProgress}
        setExportProgress={setExportProgress}
        exportReport={exportReport}
        setExportReport={setExportReport}
        exportMode={exportMode}
        setExportMode={setExportMode}
        exportFormat={exportFormat}
        setExportFormat={setExportFormat}
        handleExportStudents={handleExportStudents}
        selectedStudentIds={selectedStudentIds}
        setSelectedStudentIds={setSelectedStudentIds}
        isBulkConfirmOpen={isBulkConfirmOpen}
        setIsBulkConfirmOpen={setIsBulkConfirmOpen}
        bulkActionToRun={bulkActionToRun}
        setBulkActionToRun={setBulkActionToRun}
        handleBulkAction={handleBulkAction}
        isBulkProgressModalOpen={isBulkProgressModalOpen}
        setIsBulkProgressModalOpen={setIsBulkProgressModalOpen}
        bulkProgressText={bulkProgressText}
        bulkActionResult={bulkActionResult}
        setBulkActionResult={setBulkActionResult}
      />

      {/* Details Side Panel / Drawer */}
      <DetailsDrawer
        viewStudentData={viewStudentData}
        selectedStudentDetails={selectedStudentDetails}
        isLoadingDetails={isLoadingDetails}
        detailsError={detailsError}
        onClose={() => {
          setViewStudentData(null);
          setSelectedStudentDetails(null);
          setDetailsError(null);
        }}
      />
    </TrainerPageLayout>
  );
}

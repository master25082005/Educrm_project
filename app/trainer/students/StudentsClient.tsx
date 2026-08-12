"use client";

import React, { useState, useEffect } from "react";
import { Plus, Sparkles } from "lucide-react";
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
import { StudentValidationError, validateStudentInput } from "./validation";
import {
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentDetails,
  importStudents,
  exportStudents,
  performBulkStudentAction,
} from "./actions";

// Design System Components
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import { Button } from "@/components/ui/button";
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

  // Create student form states
  const [addName, setAddName] = useState("");
  const [addEmail, setAddEmail] = useState("");
  const [addPhone, setAddPhone] = useState("");
  const [addRollNumber, setAddRollNumber] = useState("");
  const [addAdmissionNumber, setAddAdmissionNumber] = useState("");
  const [addCourseId, setAddCourseId] = useState("");
  const [addBatchId, setAddBatchId] = useState("");
  const [addGuardianName, setAddGuardianName] = useState("");
  const [addGender, setAddGender] = useState("");
  const [addDateOfBirth, setAddDateOfBirth] = useState("");
  const [addGuardianPhone, setAddGuardianPhone] = useState("");
  const [addAdmissionDate, setAddAdmissionDate] = useState("");

  const [validationErrors, setValidationErrors] = useState<StudentValidationError>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("All");

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false);

  const [viewStudentData, setViewStudentData] = useState<Student | null>(null);
  const [selectedStudentDetails, setSelectedStudentDetails] = useState<StudentDetails | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  const [importProgress, setImportProgress] = useState<string | null>(null);
  const [editStudentData, setEditStudentData] = useState<any>(null);
  const [deleteStudentData, setDeleteStudentData] = useState<{ id: string | number; name: string } | null>(null);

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
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const [importReport, setImportReport] = useState<{
    imported: number;
    failed: number;
    total: number;
    durationMs: number;
    importedIds: string[];
    errors: any[];
  } | null>(null);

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

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setValidationErrors({});
    setSubmitError(null);

    const payload = {
      name: addName,
      email: addEmail,
      phone: addPhone,
      courseId: addCourseId,
      batchId: addBatchId,
      rollNumber: addRollNumber,
      admissionNumber: addAdmissionNumber,
      guardianName: addGuardianName,
      gender: addGender,
      dateOfBirth: addDateOfBirth,
      guardianPhone: addGuardianPhone,
      admissionDate: addAdmissionDate,
    };

    // Client-side validation
    const { isValid, errors } = validateStudentInput(payload);
    if (!isValid) {
      setValidationErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createStudent(payload);
      if (res.success) {
        showToast("Student added successfully.");
        setIsAddStudentModalOpen(false);

        // Reset form states
        setAddName("");
        setAddEmail("");
        setAddPhone("");
        setAddRollNumber("");
        setAddAdmissionNumber("");
        setAddCourseId("");
        setAddBatchId("");
        setAddGuardianName("");
        setAddGender("");
        setAddDateOfBirth("");
        setAddGuardianPhone("");
        setAddAdmissionDate("");

        // Trigger App Router Refresh
        router.refresh();
      } else {
        if (res.validationErrors) {
          setValidationErrors(res.validationErrors);
        } else if (res.error) {
          setSubmitError(res.error);
        } else {
          setSubmitError("Failed to add student. Please try again.");
        }
      }
    } catch (err) {
      console.error("Client error submitting student:", err);
      setSubmitError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const downloadTemplate = () => {
    const headers =
      "Student Name,Email,Phone,Guardian Name,Guardian Phone,Gender,Date of Birth,Admission Date,Roll Number,Admission Number,Course,Batch\n";
    const sample =
      "John Doe,johndoe@example.com,9999912345,Robert Doe,9999954321,male,1998-05-15,2026-07-22,RL001,AD001,React,React Batch A\n";
    const blob = new Blob([headers + sample], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "student_import_template.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast("Template downloaded!");
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // File validation
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      showToast("File size exceeds 5MB limit.");
      return;
    }

    const allowedExtensions = [".csv", ".xlsx"];
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      showToast("Unsupported file format. Please upload CSV or XLSX.");
      return;
    }

    setImportProgress("Uploading...");
    setImportReport(null);
    setSubmitError(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        setImportProgress("Parsing...");
        const result = event.target?.result;
        if (!result) {
          throw new Error("Could not read file content.");
        }

        let base64Content = "";
        if (result instanceof ArrayBuffer) {
          const binary = new Uint8Array(result);
          let binaryString = "";
          for (let i = 0; i < binary.length; i++) {
            binaryString += String.fromCharCode(binary[i]);
          }
          base64Content = btoa(binaryString);
        } else {
          base64Content = btoa(unescape(encodeURIComponent(result)));
        }

        setImportProgress("Validating...");
        await new Promise((r) => setTimeout(r, 400));

        setImportProgress("Importing...");
        const res = await importStudents({
          name: file.name,
          content: base64Content,
          type: file.type,
        });

        setImportProgress("Completed");
        if (res.success) {
          setImportReport({
            imported: res.imported,
            failed: res.failed,
            total: res.total,
            durationMs: res.durationMs,
            importedIds: res.importedIds || [],
            errors: res.errors,
          });
          router.refresh();
        } else {
          setSubmitError(res.errors?.[0]?.reason || "Import operation failed.");
        }
      } catch (err: any) {
        console.error("Client error during file import:", err);
        setSubmitError(err.message || "An unexpected error occurred during import.");
        setImportProgress(null);
      }
    };

    if (ext === ".xlsx") {
      reader.readAsArrayBuffer(file);
    } else {
      reader.readAsText(file);
    }
  };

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

  const confirmEditStudent = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!editStudentData || isSubmitting) return;

    setValidationErrors({});
    setSubmitError(null);

    const originalStudent = students.find((s) => s.id === editStudentData.id);
    const originalEmail = editStudentData.originalEmail || originalStudent?.email || "";

    const payload = {
      name: editStudentData.name,
      originalEmail: originalEmail,
      email: editStudentData.email,
      phone: editStudentData.phone,
      courseId: editStudentData.courseId,
      batchId: editStudentData.batchId,
      status: editStudentData.status,
      rollNumber: editStudentData.rollNumber,
      admissionNumber: editStudentData.admissionNumber,
      guardianName: editStudentData.guardianName || "",
      gender: editStudentData.gender || "",
      dateOfBirth: editStudentData.dateOfBirth || "",
      guardianPhone: editStudentData.guardianPhone || "",
      admissionDate: editStudentData.admissionDate || "",
    };

    // Client-side validation
    const { isValid, errors } = validateStudentInput({
      name: editStudentData.name,
      email: editStudentData.email,
      phone: editStudentData.phone,
      courseId: editStudentData.courseId,
      batchId: editStudentData.batchId,
      guardianName: editStudentData.guardianName || "",
      gender: editStudentData.gender || "",
      dateOfBirth: editStudentData.dateOfBirth || "",
      guardianPhone: editStudentData.guardianPhone || "",
      admissionDate: editStudentData.admissionDate || "",
    });
    if (!isValid) {
      setValidationErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await updateStudent(editStudentData.id.toString(), payload);
      if (res.success) {
        showToast("Student updated successfully.");
        setEditStudentData(null);
        router.refresh();
      } else {
        if (res.validationErrors) {
          setValidationErrors(res.validationErrors);
        } else if (res.error) {
          setSubmitError(res.error);
        } else {
          setSubmitError("Failed to update student. Please try again.");
        }
      }
    } catch (err) {
      console.error("Client error updating student:", err);
      setSubmitError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = async (student: Student) => {
    setValidationErrors({});
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const res = await getStudentDetails(student.id.toString());
      const d = res.success && res.data ? res.data : null;

      const currentCourseName = d?.courseName || student.course || "";
      const currentBatchName = d?.batchName || student.batch || "";
      const currentBatchId = d?.batchId || student.batchId || "";

      // Match with available batches
      const matchingBatch = batches.find(
        (b) =>
          b.id === currentBatchId ||
          b.name.toLowerCase() === currentBatchName.toLowerCase() ||
          b.id === currentBatchName
      );
      const resolvedBatchId = matchingBatch ? matchingBatch.id : (currentBatchId || currentBatchName);

      setEditStudentData({
        id: student.id,
        name: d?.name || student.name || "",
        email: d?.email || student.email || "",
        originalEmail: d?.email || student.email || "",
        phone: d?.phone || student.phone || "",
        rollNumber: d?.rollNumber || student.roll || "",
        admissionNumber: d?.admissionNumber || student.roll || "",
        courseId: currentCourseName,
        batchId: resolvedBatchId,
        status: d?.status || student.status || "Active",
        guardianName: d?.guardianName || "",
        guardianPhone: d?.guardianPhone || student.guardianPhone || "",
        gender: d?.gender && d.gender !== "Not Specified" ? d.gender.toLowerCase() : (student.gender ? student.gender.toLowerCase() : ""),
        dateOfBirth: d?.dateOfBirth || student.dateOfBirth || "",
        admissionDate: d?.admissionDate || student.admissionDate || student.enrollmentDate || "",
      });
    } catch (err) {
      console.error("Error loading student for edit:", err);
      setEditStudentData({
        id: student.id,
        name: student.name || "",
        email: student.email || "",
        originalEmail: student.email || "",
        phone: student.phone || "",
        rollNumber: student.roll || "",
        admissionNumber: student.roll || "",
        courseId: student.course || "",
        batchId: student.batchId || student.batch || "",
        status: student.status || "Active",
        guardianName: "",
        guardianPhone: student.guardianPhone || "",
        gender: student.gender ? student.gender.toLowerCase() : "",
        dateOfBirth: student.dateOfBirth || "",
        admissionDate: student.admissionDate || student.enrollmentDate || "",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDeleteStudent = async () => {
    if (!deleteStudentData || isSubmitting) return;

    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const res = await deleteStudent(deleteStudentData.id.toString());
      if (res.success) {
        showToast(`Student ${deleteStudentData.name} removed.`);
        setDeleteStudentData(null);
        router.refresh();
      } else {
        setSubmitError(res.error || "Failed to delete student. Please try again.");
      }
    } catch (err) {
      console.error("Client error deleting student:", err);
      setSubmitError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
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
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setIsAddStudentModalOpen(true);
              setValidationErrors({});
              setSubmitError(null);
            }}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add Student
          </Button>
        }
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
          onImportClick={() => {
            setIsImportModalOpen(true);
            setSubmitError(null);
            setImportReport(null);
            setImportProgress(null);
          }}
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
          onEdit={handleEditClick}
          onDelete={(student) => setDeleteStudentData({ id: student.id, name: student.name })}
          onAddClick={() => {
            setIsAddStudentModalOpen(true);
            setValidationErrors({});
            setSubmitError(null);
          }}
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
        validationErrors={validationErrors}
        setValidationErrors={setValidationErrors}
        submitError={submitError}
        setSubmitError={setSubmitError}
        isSubmitting={isSubmitting}
        isAddStudentModalOpen={isAddStudentModalOpen}
        setIsAddStudentModalOpen={setIsAddStudentModalOpen}
        addName={addName}
        setAddName={setAddName}
        addEmail={addEmail}
        setAddEmail={setAddEmail}
        addPhone={addPhone}
        setAddPhone={setAddPhone}
        addRollNumber={addRollNumber}
        setAddRollNumber={setAddRollNumber}
        addAdmissionNumber={addAdmissionNumber}
        setAddAdmissionNumber={setAddAdmissionNumber}
        addCourseId={addCourseId}
        setAddCourseId={setAddCourseId}
        addBatchId={addBatchId}
        setAddBatchId={setAddBatchId}
        addGuardianName={addGuardianName}
        setAddGuardianName={setAddGuardianName}
        addGender={addGender}
        setAddGender={setAddGender}
        addDateOfBirth={addDateOfBirth}
        setAddDateOfBirth={setAddDateOfBirth}
        addGuardianPhone={addGuardianPhone}
        setAddGuardianPhone={setAddGuardianPhone}
        addAdmissionDate={addAdmissionDate}
        setAddAdmissionDate={setAddAdmissionDate}
        handleFormSubmit={handleFormSubmit}
        editStudentData={editStudentData}
        setEditStudentData={setEditStudentData}
        confirmEditStudent={confirmEditStudent}
        deleteStudentData={deleteStudentData}
        setDeleteStudentData={setDeleteStudentData}
        confirmDeleteStudent={confirmDeleteStudent}
        isImportModalOpen={isImportModalOpen}
        setIsImportModalOpen={setIsImportModalOpen}
        importProgress={importProgress}
        setImportProgress={setImportProgress}
        importReport={importReport}
        setImportReport={setImportReport}
        handleFileChange={handleFileChange}
        downloadTemplate={downloadTemplate}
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
        onEditClick={(student) => {
          setViewStudentData(null);
          setSelectedStudentDetails(null);
          handleEditClick(student);
        }}
      />
    </TrainerPageLayout>
  );
}

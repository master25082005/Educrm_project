"use client";

import React, { useRef, useEffect, useMemo } from "react";
import { X, Upload, Download, CheckCircle2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Badge from "@/components/ui/badge";
import FormSection, { FormField } from "@/components/ui/FormSection";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { CourseOption, BatchOption, StudentExportResult, BulkStudentActionResult, BulkStudentAction } from "../types";
import { StudentValidationError } from "../validation";
import { cn } from "@/lib/utils/cn";
import { ValidationError } from "@/lib/data/types";

interface StudentDialogsProps {
  // General
  courses: CourseOption[];
  batches: BatchOption[];
  validationErrors: StudentValidationError;
  setValidationErrors: React.Dispatch<React.SetStateAction<StudentValidationError>>;
  submitError: string | null;
  setSubmitError: (err: string | null) => void;
  isSubmitting: boolean;

  // Add Modal
  isAddStudentModalOpen: boolean;
  setIsAddStudentModalOpen: (open: boolean) => void;
  addName: string;
  setAddName: (val: string) => void;
  addEmail: string;
  setAddEmail: (val: string) => void;
  addPhone: string;
  setAddPhone: (val: string) => void;
  addRollNumber: string;
  setAddRollNumber: (val: string) => void;
  addAdmissionNumber: string;
  setAddAdmissionNumber: (val: string) => void;
  addCourseId: string;
  setAddCourseId: (val: string) => void;
  addBatchId: string;
  setAddBatchId: (val: string) => void;
  addGuardianName: string;
  setAddGuardianName: (val: string) => void;
  addGender: string;
  setAddGender: (val: string) => void;
  addDateOfBirth: string;
  setAddDateOfBirth: (val: string) => void;
  addGuardianPhone: string;
  setAddGuardianPhone: (val: string) => void;
  addAdmissionDate: string;
  setAddAdmissionDate: (val: string) => void;
  handleFormSubmit: (e: React.FormEvent) => void;

  // Edit Modal
  editStudentData: any;
  setEditStudentData: (data: any) => void;
  confirmEditStudent: (e?: React.FormEvent) => void;

  // Delete Confirm
  deleteStudentData: { id: string | number; name: string } | null;
  setDeleteStudentData: (data: { id: string | number; name: string } | null) => void;
  confirmDeleteStudent: () => void;

  // Import Modal
  isImportModalOpen: boolean;
  setIsImportModalOpen: (open: boolean) => void;
  importProgress: string | null;
  setImportProgress: (prog: string | null) => void;
  importReport: {
    imported: number;
    failed: number;
    total: number;
    durationMs: number;
    importedIds: string[];
    errors: ValidationError[];
  } | null;
  setImportReport: (report: any) => void;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  downloadTemplate: () => void;

  // Export Modal
  isExportModalOpen: boolean;
  setIsExportModalOpen: (open: boolean) => void;
  exportProgress: string | null;
  setExportProgress: (prog: string | null) => void;
  exportReport: StudentExportResult | null;
  setExportReport: (report: StudentExportResult | null) => void;
  exportMode: "current" | "selected" | "all";
  setExportMode: (mode: "current" | "selected" | "all") => void;
  exportFormat: "csv" | "xlsx";
  setExportFormat: (format: "csv" | "xlsx") => void;
  handleExportStudents: () => void;
  selectedStudentIds: Set<string>;
  setSelectedStudentIds: React.Dispatch<React.SetStateAction<Set<string>>>;

  // Bulk Actions
  isBulkConfirmOpen: boolean;
  setIsBulkConfirmOpen: (open: boolean) => void;
  bulkActionToRun: BulkStudentAction | null;
  setBulkActionToRun: (action: BulkStudentAction | null) => void;
  handleBulkAction: (action: BulkStudentAction) => void;
  isBulkProgressModalOpen: boolean;
  setIsBulkProgressModalOpen: (open: boolean) => void;
  bulkProgressText: string;
  bulkActionResult: BulkStudentActionResult | null;
  setBulkActionResult: (res: BulkStudentActionResult | null) => void;
}

export default function StudentDialogs({
  courses,
  batches,
  validationErrors,
  setValidationErrors,
  submitError,
  setSubmitError,
  isSubmitting,

  isAddStudentModalOpen,
  setIsAddStudentModalOpen,
  addName,
  setAddName,
  addEmail,
  setAddEmail,
  addPhone,
  setAddPhone,
  addRollNumber,
  setAddRollNumber,
  addAdmissionNumber,
  setAddAdmissionNumber,
  addCourseId,
  setAddCourseId,
  addBatchId,
  setAddBatchId,
  addGuardianName,
  setAddGuardianName,
  addGender,
  setAddGender,
  addDateOfBirth,
  setAddDateOfBirth,
  addGuardianPhone,
  setAddGuardianPhone,
  addAdmissionDate,
  setAddAdmissionDate,
  handleFormSubmit,

  editStudentData,
  setEditStudentData,
  confirmEditStudent,

  deleteStudentData,
  setDeleteStudentData,
  confirmDeleteStudent,

  isImportModalOpen,
  setIsImportModalOpen,
  importProgress,
  setImportProgress,
  importReport,
  setImportReport,
  handleFileChange,
  downloadTemplate,

  isExportModalOpen,
  setIsExportModalOpen,
  exportProgress,
  setExportProgress,
  exportReport,
  setExportReport,
  exportMode,
  setExportMode,
  exportFormat,
  setExportFormat,
  handleExportStudents,
  selectedStudentIds,
  setSelectedStudentIds,

  isBulkConfirmOpen,
  setIsBulkConfirmOpen,
  bulkActionToRun,
  setBulkActionToRun,
  handleBulkAction,
  isBulkProgressModalOpen,
  setIsBulkProgressModalOpen,
  bulkProgressText,
  bulkActionResult,
  setBulkActionResult,
}: StudentDialogsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Deduplicate courses by name, keeping the first occurrence
  const uniqueCourses = useMemo(() => {
    const seen = new Set<string>();
    return courses.filter((course) => {
      const lowerName = course.name.trim().toLowerCase();
      if (seen.has(lowerName)) {
        return false;
      }
      seen.add(lowerName);
      return true;
    });
  }, [courses]);

  // Keyboard listener: close active modals on Escape press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isAddStudentModalOpen) setIsAddStudentModalOpen(false);
        if (editStudentData) setEditStudentData(null);
        if (deleteStudentData) setDeleteStudentData(null);
        if (isImportModalOpen) setIsImportModalOpen(false);
        if (isExportModalOpen) setIsExportModalOpen(false);
        if (isBulkConfirmOpen) setIsBulkConfirmOpen(false);
        if (isBulkProgressModalOpen && bulkProgressText === "Completed") {
          setIsBulkProgressModalOpen(false);
          setBulkActionResult(null);
          setBulkActionToRun(null);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isAddStudentModalOpen,
    editStudentData,
    deleteStudentData,
    isImportModalOpen,
    isExportModalOpen,
    isBulkConfirmOpen,
    isBulkProgressModalOpen,
    bulkProgressText,
    setIsAddStudentModalOpen,
    setEditStudentData,
    setDeleteStudentData,
    setIsImportModalOpen,
    setIsExportModalOpen,
    setIsBulkConfirmOpen,
    setIsBulkProgressModalOpen,
    setBulkActionResult,
    setBulkActionToRun
  ]);

  const availableBatches = useMemo(() => {
    if (!addCourseId) return [];
    return batches.filter(
      (b) =>
        b.course_id.toLowerCase() === addCourseId.toLowerCase() ||
        b.name.toLowerCase().includes(addCourseId.toLowerCase())
    );
  }, [batches, addCourseId]);

  const editAvailableBatches = useMemo(() => {
    if (!editStudentData?.courseId) return [];
    return batches.filter(
      (b) =>
        b.course_id.toLowerCase() === editStudentData.courseId.toLowerCase() ||
        b.name.toLowerCase().includes(editStudentData.courseId.toLowerCase())
    );
  }, [batches, editStudentData?.courseId]);

  return (
    <>
      {/* 1. Add Student Modal */}
      {isAddStudentModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl max-w-xl w-full overflow-hidden flex flex-col transform transition-all animate-in fade-in zoom-in-95">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-extrabold text-[#1E1B4B] text-[13px] text-left">Add New Student</h3>
              <button
                type="button"
                onClick={() => setIsAddStudentModalOpen(false)}
                disabled={isSubmitting}
                className="p-1 hover:bg-slate-200 rounded-md text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="flex flex-col overflow-hidden">
              <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto no-scrollbar">
                {submitError && (
                  <div className="px-3.5 py-2.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-[10.5px] font-bold text-left">
                    ⚠️ {submitError}
                  </div>
                )}

                <FormSection title="GENERAL INFORMATION">
                  <FormField label="Student Name" required error={validationErrors.name} htmlFor="add-student-name">
                    <Input
                      id="add-student-name"
                      type="text"
                      value={addName}
                      onChange={(e) => setAddName(e.target.value)}
                      disabled={isSubmitting}
                      placeholder="e.g. John Doe"
                      error={validationErrors.name}
                    />
                  </FormField>

                  <FormField label="Email Address" required error={validationErrors.email} htmlFor="add-student-email">
                    <Input
                      id="add-student-email"
                      type="email"
                      value={addEmail}
                      onChange={(e) => setAddEmail(e.target.value)}
                      disabled={isSubmitting}
                      placeholder="e.g. john@example.com"
                      error={validationErrors.email}
                    />
                  </FormField>
                </FormSection>

                <FormSection title="ACADEMIC DETAILS">
                  <FormField label="Roll Number" required error={validationErrors.rollNumber} htmlFor="add-student-roll">
                    <Input
                      id="add-student-roll"
                      type="text"
                      value={addRollNumber}
                      onChange={(e) => setAddRollNumber(e.target.value)}
                      disabled={isSubmitting}
                      placeholder="e.g. CS25A010"
                      error={validationErrors.rollNumber}
                    />
                  </FormField>

                  <FormField label="Admission Number" required error={validationErrors.admissionNumber} htmlFor="add-student-adm">
                    <Input
                      id="add-student-adm"
                      type="text"
                      value={addAdmissionNumber}
                      onChange={(e) => setAddAdmissionNumber(e.target.value)}
                      disabled={isSubmitting}
                      placeholder="e.g. ADM1024"
                    />
                  </FormField>

                  <FormField label="Course" required error={validationErrors.courseId} htmlFor="add-student-course">
                    <select
                      id="add-student-course"
                      value={addCourseId}
                      onChange={(e) => {
                        setAddCourseId(e.target.value);
                        setAddBatchId("");
                      }}
                      disabled={isSubmitting}
                      className={cn(
                        "w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-semibold text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5]",
                        validationErrors.courseId && "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500"
                      )}
                    >
                      <option value="">Select Course</option>
                      {uniqueCourses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField label="Batch" required error={validationErrors.batchId} htmlFor="add-student-batch">
                    <select
                      id="add-student-batch"
                      value={addBatchId}
                      onChange={(e) => setAddBatchId(e.target.value)}
                      disabled={isSubmitting || !addCourseId || availableBatches.length === 0}
                      className={cn(
                        "w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-semibold text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] disabled:opacity-60 disabled:cursor-not-allowed",
                        validationErrors.batchId && "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500"
                      )}
                    >
                      <option value="">
                        {!addCourseId
                          ? "Choose Course First"
                          : availableBatches.length === 0
                          ? "No batches available"
                          : "Select Batch"}
                      </option>
                      {availableBatches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </FormField>
                </FormSection>

                <FormSection title="PERSONAL & GUARDIAN INFO">
                  <FormField label="Phone Number" required error={validationErrors.phone} htmlFor="add-student-phone">
                    <Input
                      id="add-student-phone"
                      type="text"
                      value={addPhone}
                      onChange={(e) => setAddPhone(e.target.value)}
                      disabled={isSubmitting}
                      placeholder="e.g. 9876543210"
                      error={validationErrors.phone}
                    />
                  </FormField>

                  <FormField label="Guardian Name" htmlFor="add-student-guardian">
                    <Input
                      id="add-student-guardian"
                      type="text"
                      value={addGuardianName}
                      onChange={(e) => setAddGuardianName(e.target.value)}
                      disabled={isSubmitting}
                      placeholder="Guardian Name"
                    />
                  </FormField>

                  <FormField label="Guardian Phone" error={validationErrors.guardianPhone} htmlFor="add-student-guardian-phone">
                    <Input
                      id="add-student-guardian-phone"
                      type="text"
                      value={addGuardianPhone}
                      onChange={(e) => setAddGuardianPhone(e.target.value)}
                      disabled={isSubmitting}
                      placeholder="Guardian Phone"
                      error={validationErrors.guardianPhone}
                    />
                  </FormField>

                  <FormField label="Gender" error={validationErrors.gender} htmlFor="add-student-gender">
                    <select
                      id="add-student-gender"
                      value={addGender}
                      onChange={(e) => setAddGender(e.target.value)}
                      disabled={isSubmitting}
                      className="w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-semibold text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                      <option value="prefer_not_to_say">Prefer Not to Say</option>
                    </select>
                  </FormField>

                  <FormField label="Date of Birth" error={validationErrors.dateOfBirth} htmlFor="add-student-dob">
                    <Input
                      id="add-student-dob"
                      type="date"
                      value={addDateOfBirth}
                      onChange={(e) => setAddDateOfBirth(e.target.value)}
                      disabled={isSubmitting}
                      error={validationErrors.dateOfBirth}
                    />
                  </FormField>

                  <FormField label="Admission Date" error={validationErrors.admissionDate} htmlFor="add-student-admission-date">
                    <Input
                      id="add-student-admission-date"
                      type="date"
                      value={addAdmissionDate}
                      onChange={(e) => setAddAdmissionDate(e.target.value)}
                      disabled={isSubmitting}
                      error={validationErrors.admissionDate}
                    />
                  </FormField>
                </FormSection>
              </div>

              <div className="flex justify-end gap-3 px-6 py-4 bg-[#F8FAFC] border-t border-[#e2e8f0] flex-shrink-0">
                <Button
                  variant="outline"
                  onClick={() => setIsAddStudentModalOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button variant="primary" type="submit" isLoading={isSubmitting}>
                  Add Student
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Edit Student Modal */}
      {editStudentData && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl max-w-xl w-full overflow-hidden flex flex-col transform transition-all animate-in fade-in zoom-in-95">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-extrabold text-[#1E1B4B] text-[13px] text-left">
                Edit Student ({editStudentData.name})
              </h3>
              <button
                type="button"
                onClick={() => setEditStudentData(null)}
                disabled={isSubmitting}
                className="p-1 hover:bg-slate-200 rounded-md text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={confirmEditStudent} className="flex flex-col overflow-hidden">
              <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto no-scrollbar">
                {submitError && (
                  <div className="px-3.5 py-2.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-[10.5px] font-bold text-left">
                    ⚠️ {submitError}
                  </div>
                )}

                <FormSection title="GENERAL INFORMATION">
                  <FormField label="Student Name" required error={validationErrors.name} htmlFor="edit-student-name">
                    <Input
                      id="edit-student-name"
                      type="text"
                      value={editStudentData.name}
                      onChange={(e) => setEditStudentData({ ...editStudentData, name: e.target.value })}
                      disabled={isSubmitting}
                      error={validationErrors.name}
                    />
                  </FormField>

                  <FormField label="Email Address" required error={validationErrors.email} htmlFor="edit-student-email">
                    <Input
                      id="edit-student-email"
                      type="email"
                      value={editStudentData.email}
                      onChange={(e) => setEditStudentData({ ...editStudentData, email: e.target.value })}
                      disabled={isSubmitting}
                      error={validationErrors.email}
                    />
                  </FormField>
                </FormSection>

                <FormSection title="ACADEMIC DETAILS">
                  <FormField label="Roll Number" required error={validationErrors.rollNumber} htmlFor="edit-student-roll">
                    <Input
                      id="edit-student-roll"
                      type="text"
                      value={editStudentData.rollNumber || ""}
                      onChange={(e) => setEditStudentData({ ...editStudentData, rollNumber: e.target.value })}
                      disabled={isSubmitting}
                      placeholder="e.g. CS25A010"
                      error={validationErrors.rollNumber}
                    />
                  </FormField>

                  <FormField label="Admission Number" htmlFor="edit-student-adm">
                    <Input
                      id="edit-student-adm"
                      type="text"
                      value={editStudentData.admissionNumber || ""}
                      onChange={(e) => setEditStudentData({ ...editStudentData, admissionNumber: e.target.value })}
                      disabled={isSubmitting}
                      placeholder="e.g. ADM1024"
                    />
                  </FormField>

                  <FormField label="Course" required error={validationErrors.courseId} htmlFor="edit-student-course">
                    <select
                      id="edit-student-course"
                      value={editStudentData.courseId || ""}
                      onChange={(e) =>
                        setEditStudentData({
                          ...editStudentData,
                          courseId: e.target.value,
                          batchId: "",
                        })
                      }
                      disabled={isSubmitting}
                      className="w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-semibold text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    >
                      <option value="">Select Course</option>
                      {uniqueCourses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField label="Batch" required error={validationErrors.batchId} htmlFor="edit-student-batch">
                    <select
                      id="edit-student-batch"
                      value={editStudentData.batchId || ""}
                      onChange={(e) => setEditStudentData({ ...editStudentData, batchId: e.target.value })}
                      disabled={isSubmitting || !editStudentData.courseId || editAvailableBatches.length === 0}
                      className="w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-semibold text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <option value="">
                        {!editStudentData.courseId
                          ? "Choose Course First"
                          : editAvailableBatches.length === 0
                          ? "No batches available"
                          : "Select Batch"}
                      </option>
                      {editAvailableBatches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField label="Status" htmlFor="edit-student-status">
                    <select
                      id="edit-student-status"
                      value={editStudentData.status}
                      onChange={(e) => setEditStudentData({ ...editStudentData, status: e.target.value })}
                      disabled={isSubmitting}
                      className="w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-semibold text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </FormField>
                </FormSection>

                <FormSection title="PERSONAL & GUARDIAN INFO">
                  <FormField label="Phone Number" required error={validationErrors.phone} htmlFor="edit-student-phone">
                    <Input
                      id="edit-student-phone"
                      type="text"
                      value={editStudentData.phone}
                      onChange={(e) => setEditStudentData({ ...editStudentData, phone: e.target.value })}
                      disabled={isSubmitting}
                      error={validationErrors.phone}
                    />
                  </FormField>

                  <FormField label="Guardian Name" htmlFor="edit-student-guardian">
                    <Input
                      id="edit-student-guardian"
                      type="text"
                      value={editStudentData.guardianName || ""}
                      onChange={(e) => setEditStudentData({ ...editStudentData, guardianName: e.target.value })}
                      disabled={isSubmitting}
                    />
                  </FormField>

                  <FormField label="Guardian Phone" error={validationErrors.guardianPhone} htmlFor="edit-student-guardian-phone">
                    <Input
                      id="edit-student-guardian-phone"
                      type="text"
                      value={editStudentData.guardianPhone || ""}
                      onChange={(e) => setEditStudentData({ ...editStudentData, guardianPhone: e.target.value })}
                      disabled={isSubmitting}
                      error={validationErrors.guardianPhone}
                    />
                  </FormField>

                  <FormField label="Gender" error={validationErrors.gender} htmlFor="edit-student-gender">
                    <select
                      id="edit-student-gender"
                      value={editStudentData.gender || ""}
                      onChange={(e) => setEditStudentData({ ...editStudentData, gender: e.target.value })}
                      disabled={isSubmitting}
                      className="w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-semibold text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                      <option value="prefer_not_to_say">Prefer Not to Say</option>
                    </select>
                  </FormField>

                  <FormField label="Date of Birth" error={validationErrors.dateOfBirth} htmlFor="edit-student-dob">
                    <Input
                      id="edit-student-dob"
                      type="date"
                      value={editStudentData.dateOfBirth || ""}
                      onChange={(e) => setEditStudentData({ ...editStudentData, dateOfBirth: e.target.value })}
                      disabled={isSubmitting}
                      error={validationErrors.dateOfBirth}
                    />
                  </FormField>

                  <FormField label="Admission Date" error={validationErrors.admissionDate} htmlFor="edit-student-admission-date">
                    <Input
                      id="edit-student-admission-date"
                      type="date"
                      value={editStudentData.admissionDate || ""}
                      onChange={(e) => setEditStudentData({ ...editStudentData, admissionDate: e.target.value })}
                      disabled={isSubmitting}
                      error={validationErrors.admissionDate}
                    />
                  </FormField>
                </FormSection>
              </div>

              <div className="flex justify-end gap-3 px-6 py-4 bg-[#F8FAFC] border-t border-[#e2e8f0] flex-shrink-0">
                <Button variant="outline" onClick={() => setEditStudentData(null)} disabled={isSubmitting}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" isLoading={isSubmitting}>
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Delete Student Dialog */}
      <ConfirmDialog
        isOpen={deleteStudentData !== null}
        onClose={() => setDeleteStudentData(null)}
        onConfirm={confirmDeleteStudent}
        title="Delete Student"
        description={`Are you sure you want to remove ${deleteStudentData?.name}? This action removes the student from active records. Historical information will be preserved.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="destructive"
        isLoading={isSubmitting}
      />

      {/* 4. Import Students Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-[#e2e8f0] flex items-center justify-between bg-[#F8FAFC] flex-shrink-0">
              <h3 className="text-[14px] font-extrabold text-[#1E1B4B] text-left">Import Students</h3>
              <button
                type="button"
                onClick={() => {
                  if (importProgress && importProgress !== "Completed") return;
                  setIsImportModalOpen(false);
                  setImportReport(null);
                  setImportProgress(null);
                  setSubmitError(null);
                }}
                disabled={importProgress !== null && importProgress !== "Completed"}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#EF4444] hover:bg-[#FEF2F2] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto no-scrollbar space-y-4 flex-grow text-left">
              {submitError && (
                <div className="px-3.5 py-2.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-[10.5px] font-bold">
                  ⚠️ {submitError}
                </div>
              )}

              {importProgress && importProgress !== "Completed" ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                  <div className="w-12 h-12 rounded-full border-4 border-[#e2e8f0] border-t-[#613AF5] animate-spin"></div>
                  <div className="text-[13px] font-extrabold text-[#1E1B4B]">{importProgress}</div>
                  <p className="text-[10.5px] font-bold text-[#64748B]">
                    Please keep this window open while the file is being processed.
                  </p>
                </div>
              ) : importReport ? (
                <div className="space-y-5">
                  <div className="bg-[#F8FAFC] border border-[#e2e8f0] p-4 rounded-xl text-center space-y-2">
                    <h4 className="text-[14px] font-extrabold text-[#1E1B4B]">Import Process Complete</h4>
                    <p className="text-[10.5px] font-bold text-[#64748B]">
                      Processed {importReport.total} rows in {(importReport.durationMs / 1000).toFixed(2)}s
                    </p>
                    <div className="flex justify-center gap-6 pt-2">
                      <div className="px-5 py-2 bg-emerald-50 border border-emerald-100 rounded-xl">
                        <div className="text-[10px] font-bold text-emerald-600 uppercase">Imported</div>
                        <div className="text-[20px] font-black text-emerald-700">{importReport.imported}</div>
                      </div>
                      <div className="px-5 py-2 bg-rose-50 border border-rose-100 rounded-xl">
                        <div className="text-[10px] font-bold text-rose-600 uppercase">Failed</div>
                        <div className="text-[20px] font-black text-rose-700">{importReport.failed}</div>
                      </div>
                    </div>
                  </div>

                  {importReport.errors.length > 0 && (
                    <div className="space-y-2.5">
                      <h4 className="text-[11px] font-extrabold text-[#1E1B4B] uppercase tracking-wider">
                        Error Details Table
                      </h4>
                      <div className="border border-[#e2e8f0] rounded-xl overflow-hidden max-h-[200px] overflow-y-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 text-[10px] font-extrabold text-[#1E1B4B] border-b border-[#e2e8f0]">
                              <th className="px-4 py-2">Row</th>
                              <th className="px-4 py-2">Field</th>
                              <th className="px-4 py-2">Reason</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#e2e8f0] text-[10.5px] font-bold text-slate-700">
                            {importReport.errors.map((err, i) => (
                              <tr key={i} className="hover:bg-slate-50/50">
                                <td className="px-4 py-2 font-mono">{err.row > 0 ? err.row : "File"}</td>
                                <td className="px-4 py-2 text-[#613AF5]">{err.field}</td>
                                <td className="px-4 py-2 text-rose-600 font-medium">{err.reason}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-[#F8FAFC] border border-[#e2e8f0] rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <h4 className="text-[12px] font-extrabold text-[#1E1B4B] mb-0.5">Download CSV Template</h4>
                      <p className="text-[10px] font-bold text-[#64748B]">Get the correctly formatted file</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={downloadTemplate} leftIcon={<Download className="w-3.5 h-3.5" />}>
                      Download
                    </Button>
                  </div>

                  <div className="relative border-2 border-dashed border-[#cbd5e1] hover:border-[#613AF5] bg-[#F8FAFC] rounded-xl p-8 flex flex-col items-center justify-center transition-colors group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept=".csv, .xlsx"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                      <Upload className="w-5 h-5 text-[#613AF5]" />
                    </div>
                    <h4 className="text-[13px] font-extrabold text-[#1E1B4B] mb-1">Click or drag CSV/Excel file here</h4>
                    <p className="text-[10px] font-bold text-[#64748B]">Maximum file size 5MB (CSV, XLSX)</p>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-[#e2e8f0] bg-[#F8FAFC] flex justify-end gap-3 flex-shrink-0">
              <Button
                variant="outline"
                onClick={() => {
                  setIsImportModalOpen(false);
                  setImportReport(null);
                  setImportProgress(null);
                  setSubmitError(null);
                }}
                disabled={importProgress !== null && importProgress !== "Completed"}
              >
                {importProgress === "Completed" ? "Done" : "Cancel"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Export Students Modal */}
      {isExportModalOpen && (
        <div className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-[#e2e8f0] flex items-center justify-between bg-[#F8FAFC] flex-shrink-0">
              <h3 className="text-[14px] font-extrabold text-[#1E1B4B] text-left">Export Students</h3>
              <button
                type="button"
                onClick={() => {
                  if (exportProgress && exportProgress !== "Download Ready") return;
                  setIsExportModalOpen(false);
                  setExportReport(null);
                  setExportProgress(null);
                  setSubmitError(null);
                }}
                disabled={exportProgress !== null && exportProgress !== "Download Ready"}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#EF4444] hover:bg-[#FEF2F2] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto no-scrollbar space-y-4 flex-grow text-left">
              {submitError && (
                <div className="px-3.5 py-2.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-[10.5px] font-bold">
                  ⚠️ {submitError}
                </div>
              )}

              {exportProgress && exportProgress !== "Download Ready" ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                  <div className="w-12 h-12 rounded-full border-4 border-[#e2e8f0] border-t-[#613AF5] animate-spin"></div>
                  <div className="text-[13px] font-extrabold text-[#1E1B4B]">{exportProgress}</div>
                  <p className="text-[10.5px] font-bold text-[#64748B]">Generating your download file. Please wait.</p>
                </div>
              ) : exportReport ? (
                <div className="space-y-4">
                  <div className="bg-[#F8FAFC] border border-[#e2e8f0] p-5 rounded-xl space-y-3.5">
                    <div className="flex items-center gap-2 text-emerald-600">
                      <CheckCircle2 className="w-5 h-5" />
                      <h4 className="text-[13px] font-extrabold text-[#1E1B4B]">Export Completed Successfully</h4>
                    </div>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-3 pt-2 text-[11px] font-bold border-t border-[#e2e8f0]">
                      <div>
                        <div className="text-[9.5px] font-bold text-[#64748B] mb-0.5">Format</div>
                        <div className="text-[#1E1B4B] uppercase font-extrabold">{exportReport.format}</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] font-bold text-[#64748B] mb-0.5">Mode</div>
                        <div className="text-[#1E1B4B] capitalize font-extrabold">
                          {exportReport.exportMode === "current"
                            ? "Current View"
                            : exportReport.exportMode === "selected"
                            ? "Selected Students"
                            : "All Accessible"}
                        </div>
                      </div>
                      <div>
                        <div className="text-[9.5px] font-bold text-[#64748B] mb-0.5">Rows Exported</div>
                        <div className="text-[#1E1B4B] font-extrabold">
                          {exportReport.exportedRows} / {exportReport.totalRows}
                        </div>
                      </div>
                      <div>
                        <div className="text-[9.5px] font-bold text-[#64748B] mb-0.5">Time Elapsed</div>
                        <div className="text-[#1E1B4B] font-extrabold">
                          {(exportReport.durationMs / 1000).toFixed(2)}s
                        </div>
                      </div>
                      <div className="col-span-2">
                        <div className="text-[9.5px] font-bold text-[#64748B] mb-0.5">Filename</div>
                        <div className="text-[#1E1B4B] font-mono select-all truncate font-extrabold">
                          {exportReport.filename}
                        </div>
                      </div>
                      <div className="col-span-2">
                        <div className="text-[9.5px] font-bold text-[#64748B] mb-0.5">Generated At</div>
                        <div className="text-[#1E1B4B] font-extrabold">
                          {new Date(exportReport.generatedAt).toLocaleString("en-GB")}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[11px] font-extrabold text-[#1E1B4B] uppercase tracking-wider">
                      Export Range
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => setExportMode("current")}
                        className={cn(
                          "p-3 rounded-xl border text-center transition-all cursor-pointer",
                          exportMode === "current"
                            ? "border-[#613AF5] bg-[#F5F2FF] text-[#613AF5]"
                            : "border-[#e2e8f0] bg-white hover:bg-slate-50 text-[#1E1B4B]"
                        )}
                      >
                        <div className="text-[11px] font-extrabold">Current View</div>
                        <div className="text-[8.5px] text-[#64748B] mt-0.5">Applies active filters</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setExportMode("selected")}
                        disabled={selectedStudentIds.size === 0}
                        className={cn(
                          "p-3 rounded-xl border text-center transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer",
                          exportMode === "selected"
                            ? "border-[#613AF5] bg-[#F5F2FF] text-[#613AF5]"
                            : "border-[#e2e8f0] bg-white hover:bg-slate-50 text-[#1E1B4B]"
                        )}
                      >
                        <div className="text-[11px] font-extrabold">Selected Rows</div>
                        <div className="text-[8.5px] text-[#64748B] mt-0.5">{selectedStudentIds.size} rows checked</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setExportMode("all")}
                        className={cn(
                          "p-3 rounded-xl border text-center transition-all cursor-pointer",
                          exportMode === "all"
                            ? "border-[#613AF5] bg-[#F5F2FF] text-[#613AF5]"
                            : "border-[#e2e8f0] bg-white hover:bg-slate-50 text-[#1E1B4B]"
                        )}
                      >
                        <div className="text-[11px] font-extrabold">All Students</div>
                        <div className="text-[8.5px] text-[#64748B] mt-0.5">All accessible data</div>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-extrabold text-[#1E1B4B] uppercase tracking-wider">
                      File Format
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setExportFormat("xlsx")}
                        className={cn(
                          "p-3 rounded-xl border text-center transition-all cursor-pointer",
                          exportFormat === "xlsx"
                            ? "border-[#613AF5] bg-[#F5F2FF] text-[#613AF5]"
                            : "border-[#e2e8f0] bg-white hover:bg-slate-50 text-[#1E1B4B]"
                        )}
                      >
                        <div className="text-[11px] font-extrabold">Excel Spreadsheet (.xlsx)</div>
                        <div className="text-[8.5px] text-[#64748B] mt-0.5">Best for editing and tables</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setExportFormat("csv")}
                        className={cn(
                          "p-3 rounded-xl border text-center transition-all cursor-pointer",
                          exportFormat === "csv"
                            ? "border-[#613AF5] bg-[#F5F2FF] text-[#613AF5]"
                            : "border-[#e2e8f0] bg-white hover:bg-slate-50 text-[#1E1B4B]"
                        )}
                      >
                        <div className="text-[11px] font-extrabold">CSV Document (.csv)</div>
                        <div className="text-[8.5px] text-[#64748B] mt-0.5">Best for database transfers</div>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-[#e2e8f0] bg-[#F8FAFC] flex justify-end gap-3 flex-shrink-0">
              <Button
                variant="outline"
                onClick={() => {
                  setIsExportModalOpen(false);
                  setExportReport(null);
                  setExportProgress(null);
                  setSubmitError(null);
                }}
                disabled={exportProgress !== null && exportProgress !== "Download Ready"}
              >
                {exportReport ? "Done" : "Cancel"}
              </Button>
              {!exportReport && (
                <Button variant="primary" onClick={handleExportStudents} disabled={exportProgress !== null}>
                  Export Data
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. Floating Bulk Actions Bar */}
      {selectedStudentIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#1E1B4B] text-white px-6 py-3.5 rounded-2xl shadow-2xl flex items-center gap-6 z-[80] animate-in slide-in-from-bottom-8 duration-300 border border-white/10 backdrop-blur-md bg-opacity-95 text-left">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-[#613AF5] text-white flex items-center justify-center text-[10px] font-black">
              {selectedStudentIds.size}
            </span>
            <span className="text-[11.5px] font-extrabold tracking-wide">
              {selectedStudentIds.size === 1 ? "student selected" : "students selected"}
            </span>
          </div>

          <div className="h-5 w-px bg-white/20" />

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleBulkAction("activate")}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-extrabold transition-all hover:shadow-md flex items-center gap-1.5 active:scale-[0.97] cursor-pointer"
            >
              Activate
            </button>
            <button
              onClick={() => handleBulkAction("deactivate")}
              className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-[10.5px] font-extrabold transition-all hover:shadow-md flex items-center gap-1.5 active:scale-[0.97] cursor-pointer"
            >
              Deactivate
            </button>
            <button
              onClick={() => {
                setBulkActionToRun("delete");
                setIsBulkConfirmOpen(true);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[10.5px] font-extrabold transition-all hover:shadow-md flex items-center gap-1.5 active:scale-[0.97] cursor-pointer"
            >
              Delete
            </button>
          </div>

          <div className="h-5 w-px bg-white/20" />

          <button
            onClick={() => setSelectedStudentIds(new Set())}
            className="text-white/60 hover:text-white text-[10.5px] font-extrabold hover:underline cursor-pointer"
          >
            Clear selection
          </button>
        </div>
      )}

      {/* 7. Bulk Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={isBulkConfirmOpen}
        onClose={() => {
          setIsBulkConfirmOpen(false);
          setBulkActionToRun(null);
        }}
        onConfirm={() => {
          if (bulkActionToRun) {
            handleBulkAction(bulkActionToRun);
          }
        }}
        title="Delete Selected Students?"
        description={`Are you sure you want to soft delete the ${selectedStudentIds.size} selected student records? They will be removed from normal views but remain recoverable.`}
        confirmLabel="Delete Students"
        cancelLabel="Cancel"
        variant="destructive"
        isLoading={isSubmitting}
      />

      {/* 8. Bulk Action Progress Modal */}
      {isBulkProgressModalOpen && (
        <div className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-[#e2e8f0] flex items-center justify-between bg-[#F8FAFC] flex-shrink-0">
              <h3 className="text-[14px] font-extrabold text-[#1E1B4B] capitalize text-left">
                Bulk{" "}
                {bulkActionToRun === "delete"
                  ? "Delete"
                  : bulkActionToRun === "activate"
                  ? "Activate"
                  : "Deactivate"}{" "}
                Students
              </h3>
              {bulkProgressText === "Completed" && (
                <button
                  type="button"
                  onClick={() => {
                    setIsBulkProgressModalOpen(false);
                    setBulkActionResult(null);
                    setBulkActionToRun(null);
                  }}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#EF4444] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="p-6 overflow-y-auto no-scrollbar space-y-4 flex-grow text-left">
              {bulkProgressText !== "Completed" && bulkProgressText !== "Failed" ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                  <div className="w-12 h-12 rounded-full border-4 border-[#e2e8f0] border-t-[#613AF5] animate-spin"></div>
                  <div className="text-[13px] font-extrabold text-[#1E1B4B]">{bulkProgressText}</div>
                  <p className="text-[10.5px] font-bold text-[#64748B]">Please wait while bulk operations are performed.</p>
                </div>
              ) : bulkActionResult ? (
                <div className="space-y-4">
                  <div className="bg-[#F8FAFC] border border-[#e2e8f0] p-5 rounded-xl space-y-3.5">
                    <div className="flex items-center gap-2 text-emerald-600">
                      <CheckCircle2 className="w-5 h-5" />
                      <h4 className="text-[13px] font-extrabold text-[#1E1B4B]">Bulk Action Complete</h4>
                    </div>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-3 pt-2 text-[11px] font-bold border-t border-[#e2e8f0]">
                      <div>
                        <div className="text-[9.5px] font-bold text-[#64748B] mb-0.5">Action</div>
                        <div className="text-[#1E1B4B] capitalize font-extrabold">{bulkActionResult.action}</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] font-bold text-[#64748B] mb-0.5">Total Selected</div>
                        <div className="text-[#1E1B4B] font-extrabold">{bulkActionResult.totalSelected}</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] font-bold text-[#64748B] mb-0.5">Succeeded</div>
                        <div className="text-[#1E1B4B] font-extrabold text-emerald-600">{bulkActionResult.succeeded}</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] font-bold text-[#64748B] mb-0.5">Failed</div>
                        <div className="text-[#1E1B4B] font-extrabold text-rose-600">{bulkActionResult.failed}</div>
                      </div>
                      <div>
                        <div className="text-[9.5px] font-bold text-[#64748B] mb-0.5">Time Elapsed</div>
                        <div className="text-[#1E1B4B] font-extrabold">
                          {(bulkActionResult.durationMs / 1000).toFixed(2)}s
                        </div>
                      </div>
                      <div>
                        <div className="text-[9.5px] font-bold text-[#64748B] mb-0.5">Completed At</div>
                        <div className="text-[#1E1B4B] font-extrabold">
                          {new Date(bulkActionResult.completedAt).toLocaleString("en-GB")}
                        </div>
                      </div>
                    </div>
                  </div>

                  {bulkActionResult.errors.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-[11px] font-extrabold text-[#EF4444] uppercase tracking-wider">
                        Failed Operations
                      </h4>
                      <div className="border border-rose-100 rounded-xl overflow-hidden max-h-48 overflow-y-auto no-scrollbar">
                        <table className="w-full text-left border-collapse text-[10.5px]">
                          <thead>
                            <tr className="bg-rose-50 text-rose-700 font-extrabold border-b border-rose-100 text-[9px] uppercase">
                              <th className="px-4 py-2">Student</th>
                              <th className="px-4 py-2">Reason</th>
                            </tr>
                          </thead>
                          <tbody className="font-bold text-[#1E1B4B]">
                            {bulkActionResult.errors.map((err, i) => (
                              <tr key={i} className="border-b border-rose-50/50 hover:bg-rose-50/20">
                                <td className="px-4 py-2 font-extrabold">{err.studentName || `ID: ${err.studentId}`}</td>
                                <td className="px-4 py-2 text-rose-600">{err.message}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            <div className="px-6 py-4 border-t border-[#e2e8f0] bg-[#F8FAFC] flex justify-end gap-3 flex-shrink-0">
              {bulkProgressText === "Completed" && (
                <Button
                  variant="primary"
                  onClick={() => {
                    setIsBulkProgressModalOpen(false);
                    setBulkActionResult(null);
                    setBulkActionToRun(null);
                  }}
                >
                  Done
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

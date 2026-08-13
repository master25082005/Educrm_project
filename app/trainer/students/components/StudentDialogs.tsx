"use client";

import React, { useRef, useEffect, useMemo } from "react";
import { X, CheckCircle2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Badge from "@/components/ui/badge";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { CourseOption, BatchOption, StudentExportResult, BulkStudentActionResult, BulkStudentAction } from "../types";
import { cn } from "@/lib/utils/cn";
import { ValidationError } from "@/lib/data/types";

interface StudentDialogsProps {
  // General
  courses: CourseOption[];
  batches: BatchOption[];
  submitError: string | null;
  setSubmitError: (err: string | null) => void;
  isSubmitting: boolean;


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
  submitError,
  setSubmitError,
  isSubmitting,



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
    isExportModalOpen,
    isBulkConfirmOpen,
    isBulkProgressModalOpen,
    bulkProgressText,
    setIsExportModalOpen,
    setIsBulkConfirmOpen,
    setIsBulkProgressModalOpen,
    setBulkActionResult,
    setBulkActionToRun
  ]);

  return (
    <>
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

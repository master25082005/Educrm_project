"use client";

import React, { useEffect } from "react";
import { X, Phone, GraduationCap, Building2, Settings, Edit2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import SectionCard from "@/components/ui/SectionCard";
import Badge from "@/components/ui/badge";
import { SkeletonDetail } from "@/components/ui/Skeletons";
import { Student, StudentDetails } from "../types";

interface DetailsDrawerProps {
  viewStudentData: Student | null;
  selectedStudentDetails: StudentDetails | null;
  isLoadingDetails: boolean;
  detailsError: string | null;
  onClose: () => void;
  onEditClick: (student: Student) => void;
}

export default function DetailsDrawer({
  viewStudentData,
  selectedStudentDetails,
  isLoadingDetails,
  detailsError,
  onClose,
  onEditClick,
}: DetailsDrawerProps) {
  // Keyboard accessibility: close drawer on Escape keypress
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!viewStudentData) return null;

  const avatarUrl =
    selectedStudentDetails &&
    typeof selectedStudentDetails.avatar === "string" &&
    selectedStudentDetails.avatar.trim()
      ? selectedStudentDetails.avatar.trim()
      : null;

  const getInitials = (name?: string) => {
    if (!name) return "S";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };
  const initials = selectedStudentDetails ? getInitials(selectedStudentDetails.name) : "S";

  const InfoItem = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <div className="bg-[#F8FAFC] p-3 rounded-xl border border-[#e2e8f0]">
      <div className="text-[9.5px] font-bold text-[#64748B] uppercase tracking-wider mb-1">
        {label}
      </div>
      <div className="text-[11.5px] font-extrabold text-[#1E1B4B] truncate">
        {value || <span className="text-[#94A3B8] font-semibold">—</span>}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#e2e8f0] flex items-center justify-between bg-[#F8FAFC] flex-shrink-0">
          <h3 className="text-[14px] font-bold text-[#1E1B4B]">Student Profile</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#EF4444] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto no-scrollbar space-y-6 flex-grow text-left">
          {isLoadingDetails ? (
            <SkeletonDetail />
          ) : detailsError ? (
            <div className="px-4 py-3 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl text-xs font-bold text-center">
              ⚠️ {detailsError}
            </div>
          ) : selectedStudentDetails ? (
            <div className="space-y-6">
              {/* Profile Header Card */}
              <div className="flex items-center gap-4.5 bg-white border border-[#e2e8f0] p-4 rounded-2xl shadow-xs">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={selectedStudentDetails.name}
                    className="w-16 h-16 rounded-full border border-[#e2e8f0] object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full border border-[#613AF5]/15 bg-[#F5F2FF] text-[#613AF5] flex items-center justify-center font-bold text-[18px] flex-shrink-0 select-none">
                    {initials}
                  </div>
                )}
                <div className="min-w-0">
                  <h4 className="text-[16px] sm:text-[18px] font-black text-[#1E1B4B] mb-1 leading-snug">
                    {selectedStudentDetails.name}
                  </h4>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-extrabold text-[#613AF5]">
                      Roll No: {selectedStudentDetails.rollNumber}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-[#cbd5e1]"></span>
                    <Badge
                      variant={
                        selectedStudentDetails.status === "Active"
                          ? "active"
                          : selectedStudentDetails.status === "Inactive"
                          ? "inactive"
                          : "completed"
                      }
                    >
                      {selectedStudentDetails.status}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Collapsible Sections using SectionCard */}
              <SectionCard
                title="Personal & Contact Details"
                subtitle="Primary email, phone numbers, gender, and date of birth info."
                collapsible
                defaultExpanded={true}
              >
                <div className="grid grid-cols-2 gap-4">
                  <InfoItem label="Email Address" value={viewStudentData.email} />
                  <InfoItem label="Phone Number" value={selectedStudentDetails.phone} />
                  <InfoItem label="Guardian Name" value={selectedStudentDetails.guardianName} />
                  <InfoItem label="Guardian Phone" value={selectedStudentDetails.guardianPhone} />
                  <InfoItem label="Gender" value={selectedStudentDetails.gender} />
                  <InfoItem label="Date of Birth" value={selectedStudentDetails.dateOfBirth} />
                </div>
              </SectionCard>

              <SectionCard
                title="Academic Information"
                subtitle="Course, batch enrollment date, roll and admission numbers."
                collapsible
                defaultExpanded={true}
              >
                <div className="grid grid-cols-2 gap-4">
                  <InfoItem label="Roll Number" value={selectedStudentDetails.rollNumber} />
                  <InfoItem label="Admission Number" value={selectedStudentDetails.admissionNumber} />
                  <div className="col-span-2">
                    <InfoItem
                      label="Course & Batch"
                      value={`${selectedStudentDetails.courseName} (${selectedStudentDetails.batchName})`}
                    />
                  </div>
                  <InfoItem label="Enrollment Date" value={selectedStudentDetails.enrollmentDate} />
                  <InfoItem label="Admission Date" value={selectedStudentDetails.admissionDate} />
                </div>
              </SectionCard>

              <SectionCard
                title="Institution Details"
                subtitle="Branch location and administrative audits."
                collapsible
                defaultExpanded={false}
              >
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <InfoItem label="Branch Location" value={selectedStudentDetails.branchName} />
                  </div>
                  <InfoItem label="Created At" value={selectedStudentDetails.createdAt} />
                  <InfoItem label="Last Updated" value={selectedStudentDetails.updatedAt} />
                  <div className="col-span-2">
                    <InfoItem label="Student System ID" value={selectedStudentDetails.id} />
                  </div>
                </div>
              </SectionCard>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#e2e8f0] bg-[#F8FAFC] flex justify-end gap-3 flex-shrink-0">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {selectedStudentDetails && (
            <Button
              variant="primary"
              onClick={() => onEditClick(viewStudentData)}
              leftIcon={<Edit2 className="w-3.5 h-3.5" />}
            >
              Edit Profile
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

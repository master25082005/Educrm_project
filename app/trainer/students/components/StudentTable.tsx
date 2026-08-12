"use client";

import React from "react";
import { Eye, Edit2, Trash2, Plus } from "lucide-react";
import DataTable from "@/components/ui/DataTable";
import ActionMenu from "@/components/ui/ActionMenu";
import Badge from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Student } from "../types";

interface StudentTableProps {
  students: Student[];
  selectedStudentIds: Set<string>;
  toggleStudentSelection: (id: string) => void;
  toggleAllVisibleSelection: () => void;
  onViewDetails: (student: Student) => void;
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
  onAddClick?: () => void;
  isLoading?: boolean;
}

export default function StudentTable({
  students,
  selectedStudentIds,
  toggleStudentSelection,
  toggleAllVisibleSelection,
  onViewDetails,
  onEdit,
  onDelete,
  onAddClick,
  isLoading = false,
}: StudentTableProps) {
  const allVisibleSelected =
    students.length > 0 &&
    students.every((s) => selectedStudentIds.has(s.id.toString()));

  return (
    <DataTable
      isLoading={isLoading}
      hasData={students.length > 0}
      emptyState={
        <div className="flex flex-col items-center justify-center py-6 text-center w-full min-h-[360px] select-none bg-slate-50/20">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 max-w-[460px] w-full shadow-sm flex flex-col items-center justify-center animate-in fade-in duration-350">
            <div className="w-16 h-16 rounded-full bg-[#F5F2FF] border border-[#613AF5]/15 flex items-center justify-center mb-5">
              <span className="text-[32px] leading-none">👨‍🎓</span>
            </div>
            
            <h3 className="text-[16px] font-black text-[#1E1B4B] mb-2 leading-none">
              No Students Found
            </h3>
            
            <p className="text-[11.5px] font-semibold text-[#64748B] leading-relaxed mb-6 max-w-[320px]">
              There are currently no students in this institute.<br />
              Click "Add Student" to create your first student.
            </p>
            
            <Button
              variant="primary"
              onClick={onAddClick}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              className="shadow-sm hover:shadow-md transition-all duration-200 h-10 px-5 rounded-xl text-[11px] font-bold"
            >
              Add Student
            </Button>
          </div>
        </div>
      }
    >
      <thead>
        <tr className="bg-[#F8FAFC] border-b border-[#e2e8f0] text-[10px] font-extrabold text-[#64748B]">
          <th
            className="px-5 py-3 font-extrabold select-none text-center align-middle"
            style={{ minWidth: "40px", width: "40px" }}
          >
            <input
              type="checkbox"
              checked={allVisibleSelected}
              onChange={toggleAllVisibleSelection}
              className="rounded border-[#cbd5e1] text-[#613AF5] focus:ring-[#613AF5]"
            />
          </th>
          <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "220px", width: "220px" }}>
            Student Details
          </th>
          <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "200px", width: "200px" }}>
            Course & Batch
          </th>
          <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "240px", width: "240px" }}>
            Contact
          </th>
          <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "140px", width: "140px" }}>
            Enrollment Date
          </th>
          <th className="px-5 py-3 font-extrabold select-none text-center align-middle" style={{ minWidth: "120px", width: "120px" }}>
            Status
          </th>
          <th className="px-5 py-3 font-extrabold select-none text-center align-middle" style={{ minWidth: "80px", width: "80px" }}>
            Actions
          </th>
        </tr>
      </thead>
      <tbody>
        {students.map((student) => {
          const actionItems = [
            {
              label: "View",
              icon: Eye,
              onClick: () => onViewDetails(student),
            },
            {
              label: "Edit",
              icon: Edit2,
              onClick: () => onEdit(student),
            },
            {
              label: "Delete",
              icon: Trash2,
              onClick: () => onDelete(student),
              variant: "danger" as const,
            },
          ];

          const avatarUrl =
            typeof student.avatar === "string" && student.avatar.trim()
              ? student.avatar.trim()
              : null;

          const getInitials = (name?: string) => {
            if (!name) return "S";
            const parts = name.trim().split(/\s+/);
            if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
            return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
          };
          const initials = getInitials(student.name);

          return (
            <tr
              key={student.id}
              className="border-b border-[#f1f5f9] hover:bg-[#F8FAFC] transition-colors group cursor-pointer"
              onClick={() => onViewDetails(student)}
            >
              <td
                className="px-5 py-4 whitespace-nowrap align-middle text-center"
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="checkbox"
                  checked={selectedStudentIds.has(student.id.toString())}
                  onChange={() => toggleStudentSelection(student.id.toString())}
                  className="rounded border-[#cbd5e1] text-[#613AF5] focus:ring-[#613AF5]"
                />
              </td>
              <td className="px-5 py-4 align-middle">
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={student.name}
                      className="w-8 h-8 rounded-full border border-[#e2e8f0] object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full border border-[#613AF5]/15 bg-[#F5F2FF] text-[#613AF5] flex items-center justify-center font-bold text-[10px] flex-shrink-0 select-none">
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0 text-left">
                    <div className="text-[11.5px] font-extrabold text-[#1E1B4B] line-clamp-2 break-words leading-tight group-hover:text-[#613AF5] transition-colors">
                      {student.name}
                    </div>
                    <div className="text-[9px] font-bold text-[#64748B] whitespace-nowrap mt-0.5">
                      Roll No: {student.roll}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-5 py-4 align-middle">
                <div className="min-w-0 pr-2 text-left">
                  <div className="text-[10.5px] font-extrabold text-[#1E1B4B] line-clamp-2 break-words leading-tight">
                    {student.course}
                  </div>
                  <div className="text-[9px] font-bold text-[#64748B] whitespace-nowrap mt-0.5">
                    {student.batch}
                  </div>
                </div>
              </td>
              <td className="px-5 py-4 align-middle">
                <div className="min-w-0 pr-2 text-left">
                  <div className="text-[10.5px] font-extrabold text-[#1E1B4B] whitespace-nowrap leading-tight">
                    {student.phone}
                  </div>
                  <div className="text-[9px] font-bold text-[#64748B] line-clamp-2 break-all mt-0.5">
                    {student.email}
                  </div>
                </div>
              </td>
              <td className="px-5 py-4 whitespace-nowrap align-middle text-left">
                <span className="text-[10px] font-bold text-[#1E1B4B]">
                  {student.date}
                </span>
              </td>
              <td className="px-5 py-4 whitespace-nowrap align-middle text-center">
                <Badge
                  variant={
                    student.status === "Active"
                      ? "active"
                      : student.status === "Inactive"
                      ? "inactive"
                      : "completed"
                  }
                >
                  {student.status}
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
  );
}

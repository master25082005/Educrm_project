"use client";

import React from "react";
import { Eye, Edit2, Trash2 } from "lucide-react";
import DataTable from "@/components/ui/DataTable";
import ActionMenu from "@/components/ui/ActionMenu";
import Badge from "@/components/ui/badge";
import { Student } from "../types";

interface StudentTableProps {
  students: Student[];
  selectedStudentIds: Set<string>;
  toggleStudentSelection: (id: string) => void;
  toggleAllVisibleSelection: () => void;
  onViewDetails: (student: Student) => void;
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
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
        <div className="text-center py-12 text-slate-400 font-bold text-[12px]">
          No students found matching selected criteria.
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
                  <img
                    src={student.avatar}
                    alt={student.name}
                    className="w-8 h-8 rounded-full border border-[#e2e8f0] object-cover flex-shrink-0"
                  />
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

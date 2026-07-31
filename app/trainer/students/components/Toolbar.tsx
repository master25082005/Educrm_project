"use client";

import React, { useState, useRef, useEffect } from "react";
import { Search, Filter, ChevronDown, Upload, Download, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CourseOption } from "../types";
import { cn } from "@/lib/utils/cn";

interface ToolbarProps {
  searchTerm: string;
  onSearchChange: (val: string) => void;
  selectedCourse: string;
  onCourseChange: (val: string) => void;
  courses: CourseOption[];
  filteredCount: number;
  onImportClick: () => void;
  onExportClick: () => void;
}

export default function Toolbar({
  searchTerm,
  onSearchChange,
  selectedCourse,
  onCourseChange,
  courses,
  filteredCount,
  onImportClick,
  onExportClick,
}: ToolbarProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const clickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", clickOutside);
    return () => document.removeEventListener("mousedown", clickOutside);
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 transition-all duration-300 hover:border-[#613AF5]">
      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 flex-1 max-w-xl items-stretch sm:items-center">
        <div className="relative flex-1">
          <Input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, phone, or email..."
            leftIcon={<Search className="w-4 h-4 text-[#94A3B8]" />}
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Custom Select Dropdown */}
          <div className="relative flex-1 sm:flex-none" ref={dropdownRef}>
            <Button
              variant="outline"
              size="md"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              leftIcon={<Filter className="w-3.5 h-3.5 text-[#64748B]" />}
              rightIcon={<ChevronDown className="w-3 h-3 text-[#64748B]" />}
              className="w-full sm:w-auto sm:min-w-[130px]"
            >
              <span>{selectedCourse === "All" ? "Course" : selectedCourse}</span>
            </Button>

            {isDropdownOpen && (
              <div className="absolute right-0 sm:left-0 mt-1.5 w-48 bg-white rounded-xl shadow-lg border border-[#e2e8f0] py-1.5 z-50 animate-in fade-in zoom-in-95">
                <button
                  onClick={() => {
                    onCourseChange("All");
                    setIsDropdownOpen(false);
                  }}
                  className={cn(
                    "w-full px-3.5 py-1.5 text-left text-[11px] font-bold transition-colors flex items-center justify-between cursor-pointer",
                    selectedCourse === "All"
                      ? "text-[#613AF5] bg-[#F5F2FF]"
                      : "text-[#1E1B4B] hover:bg-[#F8FAFC]"
                  )}
                >
                  All Courses
                </button>
                {courses.map((course) => (
                  <button
                    key={course.id}
                    onClick={() => {
                      onCourseChange(course.name);
                      setIsDropdownOpen(false);
                    }}
                    className={cn(
                      "w-full px-3.5 py-1.5 text-left text-[11px] font-bold transition-colors flex items-center justify-between cursor-pointer",
                      selectedCourse === course.name
                        ? "text-[#613AF5] bg-[#F5F2FF]"
                        : "text-[#1E1B4B] hover:bg-[#F8FAFC]"
                    )}
                  >
                    {course.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Filtered Count Badge */}
          <div className="px-2.5 py-1.5 h-10 rounded-xl bg-[#F5F2FF] border border-[#613AF5]/10 text-[#613AF5] text-[10.5px] font-extrabold flex items-center justify-center flex-shrink-0">
            {filteredCount} Students
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap justify-end">
        <Button
          variant="outline"
          onClick={onImportClick}
          leftIcon={<Upload className="w-3.5 h-3.5" />}
        >
          Import
        </Button>
        <Button
          variant="outline"
          onClick={onExportClick}
          leftIcon={<Download className="w-3.5 h-3.5" />}
        >
          Export
        </Button>
      </div>
    </div>
  );
}

"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { Search, Filter, ChevronDown, Upload, Download } from "lucide-react";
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
    <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 transition-all duration-300 hover:border-[#613AF5]">
      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Search Box - not consuming excessive width */}
        <div className="relative w-full sm:w-[240px]">
          <Input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, phone, or email..."
            leftIcon={<Search className="w-4 h-4 text-[#94A3B8]" />}
            className="h-10 text-[11px] font-semibold"
          />
        </div>

        {/* Custom Course Select Dropdown */}
        <div className="relative w-full sm:w-auto" ref={dropdownRef}>
          <Button
            variant="outline"
            size="md"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            leftIcon={<Filter className="w-3.5 h-3.5 text-[#64748B]" />}
            rightIcon={<ChevronDown className="w-3 h-3 text-[#64748B]" />}
            className="w-full sm:w-auto h-10 px-4 rounded-xl text-[11px] font-bold"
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
              {uniqueCourses.map((course) => (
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
        <div className="h-10 px-3.5 rounded-xl bg-[#F5F2FF] border border-[#613AF5]/15 text-[#613AF5] text-[10.5px] font-extrabold flex items-center justify-center whitespace-nowrap">
          {filteredCount} Students
        </div>
      </div>

      {/* Buttons Aligned to far right */}
      <div className="flex items-center gap-2.5 justify-end">
        <Button
          variant="outline"
          onClick={onImportClick}
          leftIcon={<Upload className="w-3.5 h-3.5" />}
          className="h-10 rounded-xl px-4 text-[11px] font-bold"
        >
          Import
        </Button>
        <Button
          variant="outline"
          onClick={onExportClick}
          leftIcon={<Download className="w-3.5 h-3.5" />}
          className="h-10 rounded-xl px-4 text-[11px] font-bold"
        >
          Export
        </Button>
      </div>
    </div>
  );
}

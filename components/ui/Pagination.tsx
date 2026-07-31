"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils/cn";

export interface PaginationProps {
  currentPage: number;
  totalCount: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  className?: string;
}

export default function Pagination({
  currentPage,
  totalCount,
  itemsPerPage,
  onPageChange,
  isLoading = false,
  className,
}: PaginationProps) {
  const totalPages = Math.ceil(totalCount / itemsPerPage);

  const startIdx = totalCount > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0;
  const endIdx = Math.min(currentPage * itemsPerPage, totalCount);

  return (
    <div
      className={cn(
        "p-4 bg-white border-t border-[#e2e8f0] flex items-center justify-between flex-shrink-0 text-left rounded-b-2xl",
        className
      )}
    >
      <div className="text-[10px] font-bold text-[#64748B]">
        Showing {startIdx} to {endIdx} of {totalCount} records
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1 || isLoading}
          className="w-8 h-8 p-0 rounded-lg"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>

        <Button
          variant="primary"
          size="sm"
          className="w-8 h-8 p-0 rounded-lg font-extrabold cursor-default"
        >
          {currentPage}
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages || totalPages === 0 || isLoading}
          className="w-8 h-8 p-0 rounded-lg"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

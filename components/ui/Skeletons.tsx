"use client";

import React from "react";
import { cn } from "@/lib/utils/cn";

// Shimmer block helper
const Shimmer = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse bg-slate-200 rounded-lg", className)} />
);

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-[20px] p-4.5 border border-[#e2e8f0] flex items-center gap-4.5 shadow-xs min-h-[82px] w-full">
      <Shimmer className="w-11 h-11 rounded-[14px]" />
      <div className="flex-1 space-y-2">
        <Shimmer className="h-3 w-1/3" />
        <Shimmer className="h-5 w-1/2" />
        <Shimmer className="h-2.5 w-1/4" />
      </div>
    </div>
  );
}

export function SkeletonTable({
  columns = 5,
  rows = 5,
}: {
  columns?: number;
  rows?: number;
}) {
  return (
    <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm overflow-hidden w-full">
      <div className="p-4 border-b border-[#e2e8f0] flex items-center justify-between gap-3">
        <Shimmer className="h-9 w-64" />
        <Shimmer className="h-9 w-28" />
      </div>
      <div className="overflow-x-auto w-full">
        <table className="w-full min-w-max border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#e2e8f0]">
              {Array.from({ length: columns }).map((_, i) => (
                <th key={i} className="px-5 py-3">
                  <Shimmer className="h-3 w-16" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }).map((_, r) => (
              <tr key={r} className="border-b border-[#f1f5f9]">
                {Array.from({ length: columns }).map((_, c) => (
                  <td key={c} className="px-5 py-4">
                    <Shimmer
                      className={cn(
                        "h-3.5",
                        c === 0 ? "w-32" : c === columns - 1 ? "w-10" : "w-20"
                      )}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SkeletonForm() {
  return (
    <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 space-y-6 w-full max-w-3xl mx-auto text-left">
      <div className="border-b border-[#e2e8f0] pb-3">
        <Shimmer className="h-5 w-48" />
      </div>
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Shimmer className="h-3 w-16" />
          <Shimmer className="h-10 w-full" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Shimmer className="h-3 w-16" />
            <Shimmer className="h-10 w-full" />
          </div>
          <div className="space-y-1.5">
            <Shimmer className="h-3 w-16" />
            <Shimmer className="h-10 w-full" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Shimmer className="h-3 w-24" />
          <Shimmer className="h-28 w-full" />
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-3 border-t border-[#e2e8f0]">
        <Shimmer className="h-10 w-20" />
        <Shimmer className="h-10 w-28" />
      </div>
    </div>
  );
}

export function SkeletonDetail() {
  return (
    <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 space-y-6 w-full max-w-3xl mx-auto text-left">
      <div className="flex items-center gap-4 border-b border-[#e2e8f0] pb-4">
        <Shimmer className="w-12 h-12 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Shimmer className="h-5 w-2/3" />
          <Shimmer className="h-3 w-1/4" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="p-3 bg-[#F8FAFC] border border-[#e2e8f0] rounded-xl flex gap-3">
            <Shimmer className="w-8 h-8 rounded-lg" />
            <div className="flex-1 space-y-1.5">
              <Shimmer className="h-2.5 w-1/3" />
              <Shimmer className="h-3.5 w-1/2" />
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-2 pt-2">
        <Shimmer className="h-3 w-12" />
        <Shimmer className="h-3.5 w-full" />
        <Shimmer className="h-3.5 w-5/6" />
        <Shimmer className="h-3.5 w-4/5" />
      </div>
    </div>
  );
}

export function SkeletonList({ items = 4 }: { items?: number }) {
  return (
    <div className="space-y-3 w-full">
      {Array.from({ length: items }).map((_, i) => (
        <div
          key={i}
          className="bg-white border border-[#e2e8f0] rounded-xl p-3.5 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <Shimmer className="w-8 h-8 rounded-lg flex-shrink-0" />
            <div className="flex-1 space-y-1.5 min-w-0">
              <Shimmer className="h-3 w-1/3" />
              <Shimmer className="h-2.5 w-2/3" />
            </div>
          </div>
          <Shimmer className="w-8 h-8 rounded-lg flex-shrink-0" />
        </div>
      ))}
    </div>
  );
}

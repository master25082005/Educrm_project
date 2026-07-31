"use client";

import React from "react";
import { cn } from "@/lib/utils/cn";

export interface TrainerPageLayoutProps {
  children: React.ReactNode;
  scrollable?: boolean;
  className?: string;
}

export default function TrainerPageLayout({
  children,
  scrollable = false,
  className,
}: TrainerPageLayoutProps) {
  return (
    <div
      className={cn(
        "h-full w-full flex flex-col text-[#1E293B] font-inter select-none text-left p-4 lg:p-6 pb-20 bg-[#FAFBFD]",
        scrollable ? "overflow-y-auto no-scrollbar" : "overflow-hidden",
        className
      )}
    >
      {children}
    </div>
  );
}

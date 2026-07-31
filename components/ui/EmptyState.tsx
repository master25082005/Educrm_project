"use client";

import React from "react";
import { LucideIcon } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils/cn";

export interface EmptyStateProps {
  title: string;
  description: string;
  icon: LucideIcon;
  actionLabel?: string;
  onActionClick?: () => void;
  className?: string;
}

export default function EmptyState({
  title,
  description,
  icon: Icon,
  actionLabel,
  onActionClick,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 text-center bg-white border border-[#e2e8f0] rounded-2xl max-w-md mx-auto w-full shadow-xs transition-all duration-300 hover:border-[#613AF5]",
        className
      )}
    >
      <div className="w-12 h-12 rounded-2xl bg-[#F5F2FF] flex items-center justify-center mb-4">
        <Icon className="w-6 h-6 text-[#613AF5]" />
      </div>
      <h3 className="text-[14px] font-black text-[#07104d] leading-none mb-2">
        {title}
      </h3>
      <p className="text-[11.5px] font-semibold text-[#64748B] leading-relaxed mb-6">
        {description}
      </p>
      {actionLabel && onActionClick && (
        <Button variant="primary" size="sm" onClick={onActionClick}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

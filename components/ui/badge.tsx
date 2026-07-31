"use client";

import React from "react";
import { cn } from "@/lib/utils/cn";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "published"
    | "draft"
    | "active"
    | "inactive"
    | "pending"
    | "completed"
    | "overdue"
    | "scheduled"
    | "expired"
    | "upcoming"
    | "cancelled"
    | "default";
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", children, ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border select-none transition-all duration-200";

    const variants = {
      default: "bg-[#F5F2FF] text-[#613AF5] border-[#613AF5]/20",
      published: "bg-emerald-50 text-emerald-700 border-emerald-200",
      active: "bg-emerald-50 text-emerald-700 border-emerald-200",
      completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
      draft: "bg-slate-100 text-slate-600 border-slate-200",
      inactive: "bg-slate-100 text-slate-600 border-slate-200",
      pending: "bg-amber-50 text-amber-700 border-amber-200",
      scheduled: "bg-amber-50 text-amber-700 border-amber-200",
      upcoming: "bg-amber-50 text-amber-700 border-amber-200",
      overdue: "bg-rose-50 text-rose-600 border-rose-200",
      expired: "bg-rose-50 text-rose-600 border-rose-200",
      cancelled: "bg-rose-50 text-rose-600 border-rose-200",
    };

    return (
      <span
        ref={ref}
        className={cn(baseStyles, variants[variant], className)}
        {...props}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";
export default Badge;

"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  className?: string;
}

export default function PageHeader({
  title,
  description,
  breadcrumbs,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-4 mb-6 border-b border-[#e2e8f0] px-4 sm:px-6 bg-white rounded-2xl shadow-xs text-left",
        className
      )}
    >
      <div className="flex-1 min-w-0">
        {/* Breadcrumbs */}
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return (
                <div key={index} className="flex items-center text-[10px] font-bold">
                  {index > 0 && <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />}
                  {isLast || !crumb.href ? (
                    <span className="text-[#64748B]">{crumb.label}</span>
                  ) : (
                    <Link
                      href={crumb.href}
                      className="text-[#613AF5] hover:text-[#4f2de8] transition-colors"
                    >
                      {crumb.label}
                    </Link>
                  )}
                </div>
              );
            })}
          </nav>
        )}

        <h1 className="text-[18px] sm:text-[20px] font-black text-[#07104d] tracking-tight leading-none">
          {title}
        </h1>
        {description && (
          <p className="text-[11px] sm:text-[12px] font-semibold text-[#64748B] mt-1.5">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
          {actions}
        </div>
      )}
    </div>
  );
}

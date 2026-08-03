"use client";

import React from "react";
import { cn } from "@/lib/utils/cn";

export interface FormSectionProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export default function FormSection({
  title,
  description,
  children,
  className,
}: FormSectionProps) {
  return (
    <div className={cn("space-y-4 text-left w-full", className)}>
      {(title || description) && (
        <div className="border-b border-[#e2e8f0] pb-2">
          {title && (
            <h4 className="text-[12.5px] font-black text-[#1E1B4B] uppercase tracking-wider">
              {title}
            </h4>
          )}
          {description && (
            <p className="text-[10px] font-semibold text-[#64748B] mt-0.5">
              {description}
            </p>
          )}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {children}
      </div>
    </div>
  );
}

export interface FormFieldProps {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
  className?: string;
  htmlFor?: string;
}

export function FormField({
  label,
  required = false,
  error,
  children,
  className,
  htmlFor,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5 text-left w-full", className)}>
      <label htmlFor={htmlFor} className="text-[11.5px] font-bold text-[#1E1B4B] flex items-center gap-0.5">
        {label}
        {required && <span className="text-rose-500 font-extrabold">*</span>}
      </label>
      <div className="relative">
        {children}
      </div>
      {error && (
        <p className="text-[9.5px] font-bold text-rose-500 mt-1 animate-in fade-in slide-in-from-top-1">
          {error}
        </p>
      )}
    </div>
  );
}

"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

export interface DetailField {
  label: string;
  value: React.ReactNode;
  fullWidth?: boolean;
  badge?: boolean;
  badgeColor?: string;
}

export interface DetailSection {
  title?: string;
  fields: DetailField[];
}

export interface DetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badge?: {
    text: string;
    variant?: "default" | "success" | "warning" | "danger" | "info";
  };
  sections?: DetailSection[];
  fields?: DetailField[];
  details?: DetailField[];
  actions?: React.ReactNode;
}

export default function DetailsModal({
  isOpen,
  onClose,
  title,
  subtitle,
  badge,
  sections,
  fields,
  details,
  actions,
}: DetailsModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const actualFields = fields || details;

  const normalizedSections: DetailSection[] = sections
    ? sections
    : actualFields
    ? [{ fields: actualFields }]
    : [];

  const getBadgeStyle = (variant?: string) => {
    switch (variant) {
      case "success":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "warning":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "danger":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "info":
        return "bg-sky-50 text-sky-700 border-sky-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="details-modal-title"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3 min-w-0 pr-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  id="details-modal-title"
                  className="text-lg font-bold text-slate-800 tracking-tight truncate"
                >
                  {title}
                </h2>
                {badge && (
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getBadgeStyle(
                      badge.variant
                    )}`}
                  >
                    {badge.text}
                  </span>
                )}
              </div>
              {subtitle && (
                <p className="text-xs text-slate-500 font-medium mt-0.5 truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors flex-shrink-0"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-700">
          {normalizedSections.map((sec, secIdx) => (
            <div key={secIdx} className="space-y-3">
              {sec.title && (
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  {sec.title}
                </h3>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/60 p-4 rounded-xl border border-slate-100">
                {sec.fields.map((field, fIdx) => (
                  <div
                    key={fIdx}
                    className={field.fullWidth ? "sm:col-span-2" : "col-span-1"}
                  >
                    <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                      {field.label}
                    </span>
                    <div className="mt-1 text-sm font-medium text-slate-800 break-words">
                      {field.value !== undefined && field.value !== null && field.value !== "" ? (
                        field.value
                      ) : (
                        <span className="text-slate-400 italic">N/A</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Actions */}
        {actions && (
          <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end gap-3">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}

export { DetailsModal };

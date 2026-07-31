"use client";

import React from "react";
import { AlertTriangle, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "destructive" | "primary" | "warning";
  isLoading?: boolean;
}

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "primary",
  isLoading = false
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const getVariantStyles = () => {
    switch (variant) {
      case "destructive":
        return {
          icon: AlertCircle,
          iconBg: "bg-rose-50 text-rose-600 border border-rose-100",
          confirmBtn: "bg-rose-600 hover:bg-rose-700 text-white shadow-xs focus:ring-rose-500",
        };
      case "warning":
        return {
          icon: AlertTriangle,
          iconBg: "bg-amber-50 text-amber-600 border border-amber-100",
          confirmBtn: "bg-amber-500 hover:bg-amber-600 text-white shadow-xs focus:ring-amber-500",
        };
      case "primary":
      default:
        return {
          icon: Info,
          iconBg: "bg-indigo-50 text-indigo-600 border border-indigo-100",
          confirmBtn: "bg-[#5D2DF5] hover:bg-[#4b22ec] text-white shadow-xs focus:ring-indigo-500",
        };
    }
  };

  const styles = getVariantStyles();
  const Icon = styles.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center select-none font-inter p-4">
      {/* Overlay Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-300"
        onClick={isLoading ? undefined : onClose}
      />

      {/* Dialog Body Box */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-2xl relative w-full max-w-sm flex flex-col justify-start z-10 transition-all transform scale-100 duration-300">
        
        {/* Upper details */}
        <div className="flex gap-4 items-start">
          <div className={cn("p-2.5 rounded-2xl flex-shrink-0", styles.iconBg)}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-[14px] font-black text-slate-800 tracking-tight leading-snug">
              {title}
            </h3>
            <p className="text-[11.5px] font-semibold text-slate-400 leading-normal mt-1">
              {description}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 mt-6 border-t border-slate-50 pt-4 text-[11px] font-bold">
          <button
            type="button"
            disabled={isLoading}
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer focus:outline-none"
          >
            {cancelLabel}
          </button>
          
          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className={cn(
              "px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2",
              styles.confirmBtn,
              isLoading && "opacity-75 cursor-not-allowed"
            )}
          >
            {isLoading ? (
              <>
                <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                Processing...
              </>
            ) : (
              confirmLabel
            )}
          </button>
        </div>

      </div>
    </div>
  );
}

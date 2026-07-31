"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils/cn";

export interface SectionCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  collapsible?: boolean;
  defaultExpanded?: boolean;
  actions?: React.ReactNode;
  className?: string;
}

export default function SectionCard({
  title,
  subtitle,
  children,
  collapsible = false,
  defaultExpanded = true,
  actions,
  className,
}: SectionCardProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <div
      className={cn(
        "bg-white rounded-2xl border border-[#e2e8f0] shadow-sm overflow-hidden transition-all duration-300 hover:border-[#613AF5] text-left",
        className
      )}
    >
      {/* Header */}
      <div
        className={cn(
          "px-5 py-4 border-b border-[#e2e8f0] flex items-center justify-between",
          collapsible && "cursor-pointer select-none hover:bg-slate-50/50"
        )}
        onClick={collapsible ? () => setIsExpanded(!isExpanded) : undefined}
      >
        <div className="min-w-0 flex-1">
          <h3 className="text-[13.5px] sm:text-[14px] font-black text-[#1E1B4B] tracking-tight leading-none">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[10px] sm:text-[10.5px] font-semibold text-[#64748B] mt-1 leading-normal">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
          {actions}
          {collapsible && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 rounded-lg hover:bg-slate-100 text-[#64748B] transition-colors cursor-pointer"
            >
              <motion.div
                animate={{ rotate: isExpanded ? 0 : -90 }}
                transition={{ duration: 0.15 }}
              >
                <ChevronDown className="w-4 h-4" />
              </motion.div>
            </button>
          )}
        </div>
      </div>

      {/* Body Content */}
      <AnimatePresence initial={false}>
        {(!collapsible || isExpanded) && (
          <motion.div
            initial={collapsible ? { height: 0, opacity: 0 } : undefined}
            animate={collapsible ? { height: "auto", opacity: 1 } : undefined}
            exit={collapsible ? { height: 0, opacity: 0 } : undefined}
            transition={{ duration: 0.2 }}
          >
            <div className="p-5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

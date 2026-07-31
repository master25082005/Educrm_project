"use client";

import React, { useState, useRef, useEffect } from "react";
import { MoreVertical } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

export interface ActionMenuItem {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
  variant?: "default" | "danger";
}

export interface ActionMenuProps {
  items: ActionMenuItem[];
  align?: "start" | "end";
  side?: "top" | "bottom";
  width?: number | string;
  className?: string;
}

export default function ActionMenu({
  items,
  align = "end",
  side = "bottom",
  width = 160,
  className,
}: ActionMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Keyboard navigation & accessibility
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        containerRef.current?.querySelector("button")?.focus();
      }

      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const focusable = menuRef.current?.querySelectorAll<HTMLButtonElement>("button");
        if (!focusable) return;

        const currentActive = document.activeElement as HTMLButtonElement;
        const index = Array.from(focusable).indexOf(currentActive);

        if (e.key === "ArrowDown") {
          const nextIndex = (index + 1) % focusable.length;
          focusable[nextIndex]?.focus();
        } else if (e.key === "ArrowUp") {
          const prevIndex = (index - 1 + focusable.length) % focusable.length;
          focusable[prevIndex]?.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const toggleMenu = () => setIsOpen((prev) => !prev);

  // Position styles
  const alignClass = align === "end" ? "right-0" : "left-0";
  const sideClass = side === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5";

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        onClick={toggleMenu}
        aria-expanded={isOpen}
        aria-haspopup="true"
        className={cn(
          "w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer outline-none focus:ring-2 focus:ring-[#613AF5]/40",
          isOpen
            ? "bg-[#613AF5] text-white"
            : "text-[#64748B] hover:text-[#1E1B4B] hover:bg-slate-100"
        )}
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={menuRef}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            style={{ width }}
            className={cn(
              "absolute z-[100] bg-white rounded-xl shadow-lg border border-[#e2e8f0] py-1.5 focus:outline-none",
              alignClass,
              sideClass,
              className
            )}
            role="menu"
          >
            {items.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  role="menuitem"
                  onClick={() => {
                    item.onClick();
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full px-3 py-1.5 text-left text-[11px] font-semibold flex items-center gap-2 transition-colors cursor-pointer outline-none focus:bg-slate-50",
                    item.variant === "danger"
                      ? "text-rose-600 hover:bg-rose-50"
                      : "text-[#1E1B4B] hover:bg-[#F8FAFC]"
                  )}
                >
                  <Icon className={cn("w-3.5 h-3.5", item.variant === "danger" ? "text-rose-500" : "text-[#64748B]")} />
                  {item.label}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

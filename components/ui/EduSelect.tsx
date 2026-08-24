"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { createPortal } from "react-dom";
import { Search, ChevronDown, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface EduSelectOption {
  value: string;
  label: string;
  [key: string]: any;
}

interface EduSelectProps {
  label?: string;
  placeholder?: string;
  value?: string;
  options: EduSelectOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  error?: string | null;
  helperText?: string;
  searchable?: boolean;
  loading?: boolean;
  emptyMessage?: string;
  icon?: React.ReactNode;
  className?: string;
  optionRenderer?: (option: EduSelectOption) => React.ReactNode;
  size?: "sm" | "md" | "lg";
}

export default function EduSelect({
  label,
  placeholder = "Select an option...",
  value = "",
  options = [],
  onChange,
  disabled = false,
  required = false,
  error = null,
  helperText,
  searchable = false,
  loading = false,
  emptyMessage = "No options available",
  icon,
  className,
  optionRenderer,
  size = "md",
}: EduSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0, openUpward: false, maxHeight: 260 });

  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const updateCoords = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    
    // Calculate actual estimated height based on options count
    const estimatedHeight = Math.min(260, (options.length * 36) + (searchable ? 40 : 0) + 16);
    
    const spaceBelow = window.innerHeight - rect.bottom - 12; // 12px margin from viewport bottom
    const spaceAbove = rect.top - 12; // 12px margin from viewport top
    
    let openUpward = false;
    let maxHeight = 260;
    
    if (spaceBelow >= estimatedHeight) {
      openUpward = false;
      maxHeight = estimatedHeight;
    } else if (spaceAbove >= estimatedHeight) {
      openUpward = true;
      maxHeight = estimatedHeight;
    } else {
      // Neither direction has enough space; pick the larger space and constraint height
      if (spaceAbove > spaceBelow) {
        openUpward = true;
        maxHeight = Math.max(100, spaceAbove);
      } else {
        openUpward = false;
        maxHeight = Math.max(100, spaceBelow);
      }
    }
    
    setCoords({
      top: openUpward 
        ? rect.top - 6 
        : rect.bottom + 6,
      left: rect.left,
      width: rect.width,
      openUpward,
      maxHeight
    });
  }, [options, searchable]);

  const useSafeLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

  useSafeLayoutEffect(() => {
    if (isOpen) {
      updateCoords();
      window.addEventListener("resize", updateCoords);
      window.addEventListener("scroll", updateCoords, true);
      return () => {
        window.removeEventListener("resize", updateCoords);
        window.removeEventListener("scroll", updateCoords, true);
      };
    }
  }, [isOpen, updateCoords]);

  // Reset search when opening/closing
  useEffect(() => {
    if (!isOpen) {
      setSearchTerm("");
      setHighlightedIndex(-1);
      setCoords({ top: 0, left: 0, width: 0, openUpward: false, maxHeight: 260 });
    } else {
      if (searchable && searchInputRef.current) {
        setTimeout(() => searchInputRef.current?.focus(), 50);
      }
    }
  }, [isOpen, searchable]);

  // Client-side filtering of options
  const filteredOptions = useMemo(() => {
    if (!searchTerm) return options;
    const term = searchTerm.toLowerCase();
    return options.filter((opt) => opt.label.toLowerCase().includes(term));
  }, [options, searchTerm]);

  // Adjust scroll when navigating via keyboard
  useEffect(() => {
    if (highlightedIndex < 0 || !optionsContainerRef.current) return;
    const container = optionsContainerRef.current;
    const children = container.querySelectorAll("[role='option']");
    const activeEl = children[highlightedIndex] as HTMLElement;

    if (activeEl) {
      const containerTop = container.scrollTop;
      const containerBottom = containerTop + container.clientHeight;
      const elemTop = activeEl.offsetTop;
      const elemBottom = elemTop + activeEl.clientHeight;

      if (elemTop < containerTop) {
        container.scrollTop = elemTop;
      } else if (elemBottom > containerBottom) {
        container.scrollTop = elemBottom - container.clientHeight;
      }
    }
  }, [highlightedIndex]);

  // Click outside detection
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current && 
        !containerRef.current.contains(target) && 
        (!dropdownRef.current || !dropdownRef.current.contains(target))
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const selectedOption = useMemo(() => {
    return options.find((opt) => opt.value === value);
  }, [options, value]);

  const handleSelectOption = useCallback((val: string) => {
    onChange(val);
    setIsOpen(false);
  }, [onChange]);

  // Keyboard navigation logic
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled || loading) return;

    switch (e.key) {
      case "Enter":
      case " ":
        if (!isOpen) {
          e.preventDefault();
          setIsOpen(true);
        } else {
          if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
            e.preventDefault();
            handleSelectOption(filteredOptions[highlightedIndex].value);
          }
        }
        break;
      case "ArrowDown":
        e.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
        } else {
          setHighlightedIndex((prev) => (prev + 1 < filteredOptions.length ? prev + 1 : 0));
        }
        break;
      case "ArrowUp":
        e.preventDefault();
        if (isOpen) {
          setHighlightedIndex((prev) => (prev - 1 >= 0 ? prev - 1 : filteredOptions.length - 1));
        }
        break;
      case "Escape":
        if (isOpen) {
          e.preventDefault();
          setIsOpen(false);
        }
        break;
      case "Tab":
        setIsOpen(false);
        break;
      default:
        break;
    }
  };

  return (
    <div className={cn("relative w-full flex flex-col gap-1.5 select-none text-left", className)} ref={containerRef}>
      {label && (
        <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">
          {label} {required && <span className="text-rose-500">*</span>}
        </span>
      )}

      {/* Select Field Button Trigger */}
      <div
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls="edu-select-listbox"
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={handleKeyDown}
        onClick={() => !disabled && !loading && setIsOpen((prev) => !prev)}
        className={cn(
          "w-full px-3 flex items-center justify-between border bg-white transition cursor-pointer outline-none shadow-xs select-none",
          size === "sm" ? "h-9 rounded-lg text-[13px]" : size === "lg" ? "h-11 rounded-xl text-[14px]" : "h-10 rounded-xl text-[11px]",
          isOpen ? "border-[#613AF5] ring-2 ring-[#613AF5]/15" : "border-[#E2E8F0] hover:border-slate-350",
          disabled && "bg-slate-50 border-[#E2E8F0] opacity-60 cursor-not-allowed pointer-events-none",
          error && "border-rose-400 focus:border-rose-550 focus:ring-rose-500/15"
        )}
      >
        <div className="flex items-center gap-2 min-w-0 flex-grow">
          {icon && <span className="text-[#94A3B8]">{icon}</span>}
          {selectedOption ? (
            <span className="text-[#1E293B] truncate">
              {optionRenderer ? optionRenderer(selectedOption) : selectedOption.label}
            </span>
          ) : (
            <span className="text-[#94A3B8] truncate">{placeholder}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0 pl-1.5">
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 text-[#613AF5] animate-spin" />
          ) : (
            <ChevronDown className={cn("w-3.5 h-3.5 text-[#94A3B8] transition-transform duration-200", isOpen && "rotate-180")} />
          )}
        </div>
      </div>

      {/* Options Panel Dropdown */}
      {isOpen && coords.width > 0 && mounted && typeof document !== "undefined" && createPortal(
        <div
          ref={dropdownRef}
          id="edu-select-listbox"
          role="listbox"
          style={{
            position: "fixed",
            top: coords.top,
            left: coords.left,
            width: coords.width,
            maxHeight: coords.maxHeight,
            transform: coords.openUpward ? "translateY(-100%)" : "none",
            visibility: coords.width === 0 ? "hidden" : "visible",
          }}
          className="z-[9999] bg-white border border-[#E2E8F0] rounded-2xl shadow-xl max-h-[260px] flex flex-col overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150"
        >
          {/* Search Input Box */}
          {searchable && (
            <div className="p-2 border-b border-[#E2E8F0] flex items-center gap-2 flex-shrink-0 bg-slate-50/50">
              <Search className="w-3.5 h-3.5 text-[#94A3B8] ml-1.5" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search options..."
                className="w-full h-8 text-[11px] font-semibold text-[#1E293B] bg-transparent outline-none border-none placeholder:text-[#94A3B8]"
              />
            </div>
          )}

          {/* Options Scrollable Area */}
          <div ref={optionsContainerRef} className="flex-grow overflow-y-auto py-1.5 no-scrollbar">
            {filteredOptions.length === 0 ? (
              <div className="px-3.5 py-4.5 text-center text-[10.5px] font-semibold text-[#94A3B8]">
                {emptyMessage}
              </div>
            ) : (
              filteredOptions.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isHighlighted = idx === highlightedIndex;

                return (
                  <div
                    key={opt.value}
                    role="option"
                    aria-selected={isSelected}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectOption(opt.value);
                    }}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    className={cn(
                      "px-3.5 py-2 flex items-center justify-between transition cursor-pointer select-none",
                      size === "sm" ? "text-[13px]" : size === "lg" ? "text-[14px]" : "text-[11px]",
                      isSelected ? "text-[#613AF5] bg-[#613AF5]/5 font-bold" : "text-[#1E293B] hover:bg-slate-50",
                      isHighlighted && !isSelected && "bg-slate-50 text-[#1E293B]"
                    )}
                  >
                    <div className="min-w-0 flex-grow pr-3 font-semibold">
                      {optionRenderer ? optionRenderer(opt) : opt.label}
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#613AF5] flex-shrink-0 ml-1.5" />}
                  </div>
                );
              })
            )}
          </div>
        </div>,
        document.body
      )}

      {/* Error or Helper text */}
      {error ? (
        <span className="text-[9.5px] font-bold text-rose-500 mt-1 leading-none">{error}</span>
      ) : (
        helperText && <span className="text-[9.5px] font-medium text-slate-400 mt-1 leading-none">{helperText}</span>
      )}
    </div>
  );
}

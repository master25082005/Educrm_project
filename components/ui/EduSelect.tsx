"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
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
}: EduSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionsContainerRef = useRef<HTMLDivElement>(null);

  // Reset search when opening/closing
  useEffect(() => {
    if (!isOpen) {
      setSearchTerm("");
      setHighlightedIndex(-1);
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
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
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
          "w-full h-10 px-3.5 flex items-center justify-between border bg-white rounded-xl text-[11px] font-semibold transition cursor-pointer outline-none shadow-xs select-none",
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
      {isOpen && (
        <div
          id="edu-select-listbox"
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 bg-white border border-[#E2E8F0] rounded-2xl shadow-xl max-h-[260px] flex flex-col overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150"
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
                      "px-3.5 py-2.5 flex items-center justify-between text-[11px] font-semibold transition cursor-pointer select-none",
                      isSelected ? "text-[#613AF5] bg-[#613AF5]/5 font-bold" : "text-[#1E293B] hover:bg-slate-50",
                      isHighlighted && !isSelected && "bg-slate-50 text-[#1E293B]"
                    )}
                  >
                    <div className="min-w-0 flex-grow pr-3">
                      {optionRenderer ? optionRenderer(opt) : opt.label}
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#613AF5] flex-shrink-0 ml-1.5" />}
                  </div>
                );
              })
            )}
          </div>
        </div>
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

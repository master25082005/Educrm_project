"use client";

import React from "react";
import { cn } from "@/lib/utils/cn";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, leftIcon, rightIcon, type = "text", ...props }, ref) => {
    return (
      <div className="relative w-full">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center justify-center text-[#94A3B8]">
            {leftIcon}
          </div>
        )}
        <input
          ref={ref}
          type={type}
          className={cn(
            "w-full bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-medium text-[#1E1B4B] placeholder:text-[#94A3B8] transition-all duration-200",
            "h-10 outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5]",
            leftIcon ? "pl-9" : "pl-4",
            rightIcon ? "pr-9" : "pr-4",
            error && "border-rose-300 focus:ring-rose-500/20 focus:border-rose-500",
            className
          )}
          {...props}
        />
        {rightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center text-[#94A3B8]">
            {rightIcon}
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;

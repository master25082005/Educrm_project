import React from 'react';

interface CustomTimePickerProps {
  value?: string;
  onChange?: (val: string) => void;
  placeholder?: string;
}

export function CustomTimePicker({ value, onChange, placeholder }: CustomTimePickerProps) {
  return (
    <input
      type="time"
      value={value || ''}
      onChange={(e) => onChange && onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-[#5D2DF5] focus:ring-1 focus:ring-[#5D2DF5] shadow-sm bg-white text-[#1E293B] transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md"
    />
  );
}

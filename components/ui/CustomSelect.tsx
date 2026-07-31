import React from 'react';

interface Option {
  value: string;
  label: string;
}

interface CustomSelectProps {
  options?: Option[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  optionClassName?: string;
}

export function CustomSelect({
  options = [],
  value = '',
  onChange,
  placeholder,
  className = '',
  optionClassName = ''
}: CustomSelectProps) {
  return React.createElement(
    'div',
    { className: 'relative w-full' },
    React.createElement(
      'select',
      {
        value: value,
        onChange: (e: any) => onChange && onChange(e.target.value),
        className: `w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-[11px] font-bold text-slate-600 outline-none focus:border-[#5D2DF5] focus:ring-1 focus:ring-[#5D2DF5] appearance-none cursor-pointer ${className}`
      },
      placeholder
        ? React.createElement(
            'option',
            { value: '', disabled: true, className: 'text-slate-400 bg-white' },
            placeholder
          )
        : null,
      options.map((opt) =>
        React.createElement(
          'option',
          { key: opt.value, value: opt.value, className: `text-slate-600 bg-white ${optionClassName}` },
          opt.label
        )
      )
    ),
    React.createElement(
      'div',
      { className: 'pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400' },
      React.createElement(
        'svg',
        { className: 'fill-current h-4 w-4', xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 20 20' },
        React.createElement('path', { d: 'M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z' })
      )
    )
  );
}

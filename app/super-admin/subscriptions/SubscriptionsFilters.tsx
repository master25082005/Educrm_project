'use client';

import { Search } from 'lucide-react';

interface SubscriptionsFiltersProps {
  onSearchChange?: (search: string) => void;
}

export default function SubscriptionsFilters({
  onSearchChange,
}: SubscriptionsFiltersProps) {
  return (
    <div className="mb-4 rounded-2xl border border-gray-200 bg-white p-2 shadow-sm">
      <div className="relative min-w-0">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search by institute name, plan or invoice..."
          onChange={(e) => {
            onSearchChange?.(e.target.value);
          }}
          className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-3 text-sm text-gray-900 outline-none transition focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
        />
      </div>
    </div>
  );
}

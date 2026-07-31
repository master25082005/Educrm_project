'use client';

import { Download, Filter } from 'lucide-react';

interface TransactionsHeaderProps {
  onExport?: () => void;
}

export default function TransactionsHeader({ onExport }: TransactionsHeaderProps) {
  return (
    <div className="mb-2 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
      <div>
        <h1 className="text-3xl font-bold text-[var(--color-text)]">Transactions</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Track and manage all financial transactions across institutes and subscriptions.</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onExport}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-slate-50 transition"
        >
          <Download className="h-4 w-4" /> Export
        </button>
        <button type="button" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-primary-hover)] transition">
          <Filter className="h-4 w-4" /> Filters
        </button>
      </div>
    </div>
  );
}

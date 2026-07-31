'use client';

import { Eye, Download, RefreshCw } from 'lucide-react';
import { TransactionRecord } from './types';

interface TransactionsTableProps {
  records: TransactionRecord[];
  onView?: (id: string) => void;
  onDownload?: (id: string) => void;
  onRetry?: (id: string) => void;
}

const typeStyles: Record<string, string> = {
  Subscription: 'bg-purple-100 text-purple-700',
  'Setup Fee': 'bg-blue-100 text-blue-700',
  Refund: 'bg-rose-100 text-rose-700',
  'Add-on': 'bg-slate-100 text-slate-700',
};

const statusStyles: Record<string, string> = {
  Success: 'bg-emerald-100 text-emerald-700',
  Failed: 'bg-red-100 text-red-700',
  Refunded: 'bg-slate-100 text-slate-700',
};

export default function TransactionsTable({ records, onView, onDownload, onRetry }: TransactionsTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white shadow-sm flex-1">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase text-gray-500">Transaction ID</th>
            <th className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase text-gray-500">Institute</th>
            <th className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase text-gray-500">Type</th>
            <th className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase text-gray-500">Description</th>
            <th className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase text-gray-500">Amount</th>
            <th className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase text-gray-500">Payment Method</th>
            <th className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase text-gray-500">Status</th>
            <th className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase text-gray-500">Date & Time</th>
            <th className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase text-gray-500">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {records.length === 0 ? (
            <tr>
              <td colSpan={9} className="px-3 py-8 text-center text-sm text-[var(--color-text-secondary)]">
                No transactions found. Adjust filters or reset to view all records.
              </td>
            </tr>
          ) : (
            records.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="truncate px-3 py-2 text-xs font-medium text-[var(--color-text)]">{r.transactionId}</td>
                <td className="truncate px-3 py-2 text-xs text-[var(--color-text-secondary)]">{r.institute}</td>
                <td className="truncate px-3 py-2"><span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${typeStyles[r.type] || 'bg-gray-100 text-gray-700'}`}>{r.type}</span></td>
                <td className="truncate px-3 py-2 text-xs text-[var(--color-text-secondary)]">{r.description}</td>
                <td className="truncate px-3 py-2 text-xs text-[var(--color-text-secondary)]">{r.amount}</td>
                <td className="truncate px-3 py-2 text-xs text-[var(--color-text-secondary)]">{r.paymentMethod}</td>
                <td className="truncate px-3 py-2"><span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${statusStyles[r.status] || 'bg-gray-100 text-gray-700'}`}>{r.status}</span></td>
                <td className="truncate px-3 py-2 text-xs text-[var(--color-text-secondary)]">{r.date}</td>
                <td className="px-3 py-2">
                  <div className="flex items-center justify-center gap-1">
                    <button type="button" onClick={() => onView?.(r.id)} className="p-1 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded transition shrink-0" title="View"><Eye className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => onDownload?.(r.id)} className="p-1 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded transition shrink-0" title="Download"><Download className="h-3.5 w-3.5" /></button>
                    {r.status === 'Failed' && (
                      <button type="button" onClick={() => onRetry?.(r.id)} className="p-1 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded transition shrink-0" title="Retry"><RefreshCw className="h-3.5 w-3.5" /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

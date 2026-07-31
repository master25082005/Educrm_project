'use client';

import { Eye, FileText, MoreVertical } from 'lucide-react';
import { SubscriptionRecord } from './types';

interface SubscriptionsTableProps {
  records: SubscriptionRecord[];
  onView?: (id: string) => void;
  onInvoice?: (id: string) => void;
  onMore?: (id: string) => void;
}

const statusStyles = {
  Active: 'bg-emerald-100 text-emerald-700',
  'Expiring Soon': 'bg-orange-100 text-orange-700',
  Expired: 'bg-red-100 text-red-700',
};

const planStyles = {
  Professional: 'bg-purple-100 text-purple-700',
  Enterprise: 'bg-blue-100 text-blue-700',
  Basic: 'bg-slate-100 text-slate-700',
};

export default function SubscriptionsTable({ records, onView, onInvoice, onMore }: SubscriptionsTableProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="whitespace-nowrap px-2 py-1.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Institute</th>
            <th className="whitespace-nowrap px-2 py-1.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Plan</th>
            <th className="whitespace-nowrap px-2 py-1.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Billing Cycle</th>
            <th className="whitespace-nowrap px-2 py-1.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Status</th>
            <th className="whitespace-nowrap px-2 py-1.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Start Date</th>
            <th className="whitespace-nowrap px-2 py-1.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Next Billing Date</th>
            <th className="whitespace-nowrap px-2 py-1.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Amount</th>
            <th className="whitespace-nowrap px-2 py-1.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Payment Method</th>
            <th className="whitespace-nowrap px-2 py-1.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {records.map((record) => (
            <tr key={record.id} className="hover:bg-gray-50">
              <td className="truncate px-2 py-1.5 text-xs font-medium text-gray-900">
                <div className="truncate">{record.institute}</div>
                <div className="truncate text-xs text-gray-500">{record.code}</div>
              </td>
              <td className="truncate px-2 py-1.5">
                <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${planStyles[record.plan]}`}>
                  {record.plan}
                </span>
              </td>
              <td className="truncate px-2 py-1.5 text-xs text-gray-600">{record.billingCycle}</td>
              <td className="truncate px-2 py-1.5">
                <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${statusStyles[record.status]}`}>
                  {record.status}
                </span>
              </td>
              <td className="truncate px-2 py-1.5 text-xs text-gray-600">{record.startDate}</td>
              <td className="truncate px-2 py-1.5 text-xs text-gray-600">{record.nextBillingDate}</td>
              <td className="truncate px-2 py-1.5 text-xs text-gray-600">{record.amount}</td>
              <td className="truncate px-2 py-1.5">
                <div className="flex min-w-0 items-center gap-1">
                  <span className="truncate text-xs font-medium text-gray-900">{record.paymentMethod}</span>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">•••• {record.paymentMask}</span>
                </div>
              </td>
              <td className="px-2 py-1.5">
                <div className="flex items-center justify-center gap-1">
                  <button
                    type="button"
                    onClick={() => onView?.(record.id)}
                    className="p-1 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded transition shrink-0"
                    title="View"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onInvoice?.(record.id)}
                    className="p-1 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded transition shrink-0"
                    title="Invoice"
                  >
                    <FileText className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMore?.(record.id)}
                    className="p-1 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded transition shrink-0"
                    title="More"
                  >
                    <MoreVertical className="h-3.5 w-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

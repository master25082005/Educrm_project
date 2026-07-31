'use client';

import Link from 'next/link';
import { Download, Plus, CreditCard } from 'lucide-react';

interface SubscriptionsHeaderProps {
  onExport?: () => void;
  onNewSubscription?: () => void;
}

export default function SubscriptionsHeader({ onExport, onNewSubscription }: SubscriptionsHeaderProps) {
  return (
    <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-100 text-purple-700">
          <CreditCard className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Subscriptions</h1>
          <p className="mt-2 text-gray-600">
            Manage all institute subscriptions, plans, and billing status.
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onExport}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
        >
          <Download className="h-4 w-4" />
          Export
        </button>
        <Link
          href="/super-admin/subscriptions/new"
          onClick={() => onNewSubscription?.()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 transition"
        >
          <Plus className="h-4 w-4" />
          New Subscription
        </Link>
      </div>
    </div>
  );
}

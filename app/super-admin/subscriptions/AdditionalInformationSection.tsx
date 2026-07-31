"use client";

import FormSectionHeader from './FormSectionHeader';
import { useMemo } from 'react';

const mockUsers = [
  { name: 'Super Admin', role: 'Super Admin' },
  { name: 'Rajesh Patel', role: 'Institute Admin' },
  { name: 'Neha Sharma', role: 'Staff' },
  { name: 'Amit Verma', role: 'Teacher' },
  { name: 'Pooja Singh', role: 'Staff' },
  { name: 'Vikram Joshi', role: 'Staff' },
  { name: 'Sandeep Kumar', role: 'Support' },
  { name: 'Priya Mehta', role: 'Teacher' }
];

interface AdditionalInformationSectionProps {
  purchaseOrder: string;
  referenceSource: string;
  assignedTo: string;
  tags: string[];
  onPurchaseOrderChange: (value: string) => void;
  onReferenceSourceChange: (value: string) => void;
  onAssignedToChange: (value: string) => void;
  onTagsChange: (value: string[]) => void;
}

const referenceSources = ['Direct', 'Referral', 'Website', 'Sales Team'];

export default function AdditionalInformationSection({
  purchaseOrder,
  referenceSource,
  assignedTo,
  tags,
  onPurchaseOrderChange,
  onReferenceSourceChange,
  onAssignedToChange,
  onTagsChange,
}: AdditionalInformationSectionProps) {
  const users = useMemo(
    () => mockUsers.map((user) => `${user.name} • ${user.role}`),
    []
  );

  const availableTagOptions = ['Renewal', 'Upsell', 'Priority', 'Partner'];

  const toggleTag = (tag: string) => {
    if (tags.includes(tag)) {
      onTagsChange(tags.filter((item) => item !== tag));
    } else {
      onTagsChange([...tags, tag]);
    }
  };

  return (
    <section className="crm-card p-6">
      <FormSectionHeader
        number={5}
        title="Additional Information"
        description="Add any additional details for this subscription."
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-4">
        <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
          <span>Purchase Order (PO) Number</span>
          <input
            type="text"
            value={purchaseOrder}
            onChange={(e) => onPurchaseOrderChange(e.target.value)}
            placeholder="Enter PO number"
            className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          />
        </label>

        <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
          <span>Reference Source</span>
          <select
            value={referenceSource}
            onChange={(e) => onReferenceSourceChange(e.target.value)}
            className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          >
            <option value="" disabled>
              Select reference source
            </option>
            {referenceSources.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
          <span>Assigned To</span>
          <select
            value={assignedTo}
            onChange={(e) => onAssignedToChange(e.target.value)}
            className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          >
            <option value="" disabled>
              Select user
            </option>
            {users.map((user) => (
              <option key={user} value={user}>
                {user}
              </option>
            ))}
          </select>
        </label>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
            <span>Tags</span>
            <span className="text-[10px] text-[var(--color-text-secondary)]">Add / remove tags</span>
          </div>
          <div className="flex flex-wrap gap-2 rounded-lg border border-[var(--color-border)] bg-white p-3">
            {availableTagOptions.map((tag) => {
              const active = tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

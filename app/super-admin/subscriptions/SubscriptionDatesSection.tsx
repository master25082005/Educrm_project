"use client";

import FormSectionHeader from './FormSectionHeader';

interface SubscriptionDatesSectionProps {
  startDate: string;
  nextBillingDate: string;
  endDate: string;
  autoRenew: boolean;
  onStartDateChange: (value: string) => void;
  onNextBillingDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onAutoRenewChange: (value: boolean) => void;
}

export default function SubscriptionDatesSection({
  startDate,
  nextBillingDate,
  endDate,
  autoRenew,
  onStartDateChange,
  onNextBillingDateChange,
  onEndDateChange,
  onAutoRenewChange,
}: SubscriptionDatesSectionProps) {
  return (
    <section className="crm-card p-6">
      <FormSectionHeader
        number={2}
        title="Subscription Dates"
        description="Set the subscription start and end dates."
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_240px]">
        <div className="grid gap-4 xl:grid-cols-3">
          <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
            <span>
              Start Date <span className="text-[var(--color-danger)]">*</span>
            </span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
            />
          </label>

          <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
            <span>
              Next Billing Date <span className="text-[var(--color-danger)]">*</span>
            </span>
            <input
              type="date"
              value={nextBillingDate}
              onChange={(e) => onNextBillingDateChange(e.target.value)}
              className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
            />
            <p className="text-[10px] text-[var(--color-text-secondary)]">
              Date on which the next invoice will be generated.
            </p>
          </label>

          <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
            <span>
              End Date <span className="text-[var(--color-danger)]">*</span>
            </span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
            />
          </label>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-slate-50 p-4">
          <label className="flex items-center gap-3 text-sm font-semibold text-[var(--color-text)]">
            <span className="switch">
              <input
                type="checkbox"
                checked={autoRenew}
                onChange={(e) => onAutoRenewChange(e.target.checked)}
              />
              <span className="slider" />
            </span>
            Auto Renew
          </label>
          <p className="mt-3 text-xs text-[var(--color-text-secondary)]">
            Auto renew this subscription at the end of the billing cycle.
          </p>
        </div>
      </div>
    </section>
  );
}

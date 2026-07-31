"use client";

import FormSectionHeader from './FormSectionHeader';

interface BillingNotificationSectionProps {
  billingEmail: string;
  sendInvoiceEmail: boolean;
  paymentReminder: string;
  subscriptionStatus: string;
  onBillingEmailChange: (value: string) => void;
  onSendInvoiceEmailChange: (value: boolean) => void;
  onPaymentReminderChange: (value: string) => void;
  onSubscriptionStatusChange: (value: string) => void;
}

const reminderOptions = ['1 Day Before', '3 Days Before', '7 Days Before', '14 Days Before'];
const statusOptions = ['Active', 'Pending', 'Expired', 'Suspended'];

export default function BillingNotificationSection({
  billingEmail,
  sendInvoiceEmail,
  paymentReminder,
  subscriptionStatus,
  onBillingEmailChange,
  onSendInvoiceEmailChange,
  onPaymentReminderChange,
  onSubscriptionStatusChange,
}: BillingNotificationSectionProps) {
  return (
    <section className="crm-card p-6">
      <FormSectionHeader
        number={4}
        title="Billing & Notifications"
        description="Configure billing and notification preferences."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-4">
        <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)] xl:col-span-2">
          <span>Billing Contact Email (Optional)</span>
          <input
            type="email"
            value={billingEmail}
            onChange={(e) => onBillingEmailChange(e.target.value)}
            placeholder="Enter billing contact email"
            className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          />
          <p className="text-[10px] text-[var(--color-text-secondary)]">
            Invoices and billing notifications will be sent to this email.
          </p>
        </label>

        <div className="rounded-2xl border border-[var(--color-border)] bg-slate-50 p-4 xl:col-span-2">
          <label className="flex items-center gap-3 text-sm font-semibold text-[var(--color-text)]">
            <span className="switch">
              <input
                type="checkbox"
                checked={sendInvoiceEmail}
                onChange={(e) => onSendInvoiceEmailChange(e.target.checked)}
              />
              <span className="slider" />
            </span>
            Send invoice email to billing contact
          </label>
        </div>

        <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
          <span>Payment Reminder</span>
          <select
            value={paymentReminder}
            onChange={(e) => onPaymentReminderChange(e.target.value)}
            className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          >
            <option value="" disabled>
              Select reminder
            </option>
            {reminderOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
          <span>Subscription Status</span>
          <select
            value={subscriptionStatus}
            onChange={(e) => onSubscriptionStatusChange(e.target.value)}
            className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          >
            <option value="" disabled>
              Select status
            </option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}

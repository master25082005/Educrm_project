"use client";

import FormSectionHeader from './FormSectionHeader';

interface PricingPaymentSectionProps {
  amount: string;
  discount: string;
  tax: string;
  totalAmount: string;
  paymentMethod: string;
  paymentReference: string;
  notes: string;
  onAmountChange: (value: string) => void;
  onDiscountChange: (value: string) => void;
  onTaxChange: (value: string) => void;
  onPaymentMethodChange: (value: string) => void;
  onPaymentReferenceChange: (value: string) => void;
  onNotesChange: (value: string) => void;
}

const paymentMethods = ['Credit Card', 'Debit Card', 'Net Banking', 'UPI', 'Cash'];

export default function PricingPaymentSection({
  amount,
  discount,
  tax,
  totalAmount,
  paymentMethod,
  paymentReference,
  notes,
  onAmountChange,
  onDiscountChange,
  onTaxChange,
  onPaymentMethodChange,
  onPaymentReferenceChange,
  onNotesChange,
}: PricingPaymentSectionProps) {
  return (
    <section className="crm-card p-6">
      <FormSectionHeader
        number={3}
        title="Pricing & Payment"
        description="Configure pricing details and payment method."
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
          <span>
            Amount (MRR) <span className="text-[var(--color-danger)]">*</span>
          </span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => onAmountChange(e.target.value)}
            placeholder="Enter amount"
            className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          />
          <p className="text-[10px] text-[var(--color-text-secondary)]">Monthly Recurring Revenue</p>
        </label>

        <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
          <span>Discount (%)</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={discount}
            onChange={(e) => onDiscountChange(e.target.value)}
            placeholder="Enter discount"
            className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          />
          <p className="text-[10px] text-[var(--color-text-secondary)]">Discount on the subscription</p>
        </label>

        <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
          <span>Tax (%)</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={tax}
            onChange={(e) => onTaxChange(e.target.value)}
            placeholder="Enter tax"
            className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          />
          <p className="text-[10px] text-[var(--color-text-secondary)]">Applicable tax percentage</p>
        </label>

        <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
          <span>Total Amount</span>
          <input
            type="text"
            value={totalAmount}
            readOnly
            className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 text-sm text-[var(--color-text-secondary)] outline-none"
          />
        </label>

        <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
          <span>
            Payment Method <span className="text-[var(--color-danger)]">*</span>
          </span>
          <select
            value={paymentMethod}
            onChange={(e) => onPaymentMethodChange(e.target.value)}
            className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          >
            <option value="" disabled>
              Select payment method
            </option>
            {paymentMethods.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
          <span>Payment Reference (Optional)</span>
          <input
            type="text"
            value={paymentReference}
            onChange={(e) => onPaymentReferenceChange(e.target.value)}
            placeholder="Enter transaction ID / reference number"
            className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          />
        </label>

        <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
          <span>Notes (Optional)</span>
          <textarea
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            placeholder="Enter any additional notes"
            maxLength={300}
            className="min-h-[100px] w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          />
          <div className="flex items-center justify-between text-[10px] text-[var(--color-text-secondary)]">
            <span />
            <span>{notes.length}/300</span>
          </div>
        </label>
      </div>
    </section>
  );
}

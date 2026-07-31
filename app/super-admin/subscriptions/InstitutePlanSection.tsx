"use client";

import FormSectionHeader from './FormSectionHeader';

interface InstitutePlanSectionProps {
  institute: string;
  plan: string;
  planVariant: string;
  billingCycle: string;
  onInstituteChange: (value: string) => void;
  onPlanChange: (value: string) => void;
  onPlanVariantChange: (value: string) => void;
  onBillingCycleChange: (value: string) => void;
}

const institutes = [
  'Excel Computer Institute',
  'Future Tech Academy',
  'Bright Career Institute',
  'Success Coaching Center',
];

const plans = ['Basic', 'Professional', 'Enterprise'];
const planVariants = ['Standard', 'Pro', 'Premium'];
const billingCycles = ['Monthly', 'Quarterly', 'Annual'];

export default function InstitutePlanSection({
  institute,
  plan,
  planVariant,
  billingCycle,
  onInstituteChange,
  onPlanChange,
  onPlanVariantChange,
  onBillingCycleChange,
}: InstitutePlanSectionProps) {
  return (
    <section className="crm-card p-6">
      <FormSectionHeader
        number={1}
        title="Institute & Plan Information"
        description="Select the institute and subscription plan."
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
          <span>
            Institute <span className="text-[var(--color-danger)]">*</span>
          </span>
          <select
            value={institute}
            onChange={(e) => onInstituteChange(e.target.value)}
            className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          >
            <option value="" disabled>
              Select institute
            </option>
            {institutes.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
          <span>
            Plan <span className="text-[var(--color-danger)]">*</span>
          </span>
          <select
            value={plan}
            onChange={(e) => onPlanChange(e.target.value)}
            className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          >
            <option value="" disabled>
              Select plan
            </option>
            {plans.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
          <span>Plan Variant</span>
          <select
            value={planVariant}
            onChange={(e) => onPlanVariantChange(e.target.value)}
            className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          >
            <option value="" disabled>
              Select plan variant
            </option>
            {planVariants.map((variant) => (
              <option key={variant} value={variant}>
                {variant}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-secondary)]">
          <span>
            Billing Cycle <span className="text-[var(--color-danger)]">*</span>
          </span>
          <select
            value={billingCycle}
            onChange={(e) => onBillingCycleChange(e.target.value)}
            className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          >
            <option value="" disabled>
              Select billing cycle
            </option>
            {billingCycles.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}

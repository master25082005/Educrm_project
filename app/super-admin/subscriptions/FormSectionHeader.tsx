"use client";

interface FormSectionHeaderProps {
  number: number;
  title: string;
  description?: string;
}

export default function FormSectionHeader({ number, title, description }: FormSectionHeaderProps) {
  return (
    <div className="mb-6 flex items-start gap-4">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)] text-sm font-semibold">
        {number}
      </div>
      <div className="min-w-0">
        <div className="text-sm font-semibold text-[var(--color-text)]">{title}</div>
        {description ? (
          <p className="mt-1 text-xs text-[var(--color-text-secondary)]">{description}</p>
        ) : null}
      </div>
    </div>
  );
}

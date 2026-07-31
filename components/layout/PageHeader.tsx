"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

interface Breadcrumb {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  description?: string;
  showBack?: boolean;
  breadcrumbs?: Breadcrumb[];
  actions?: React.ReactNode;
  icon?: React.ReactNode;
}

export default function PageHeader({
  title,
  description,
  showBack,
  breadcrumbs,
  actions,
  icon
}: PageHeaderProps) {
  const router = useRouter();

  return (
    <header className="bg-white border-b border-slate-200 px-5 py-3 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3">
        {showBack && (
          <button
            type="button"
            onClick={() => router.back()}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
        )}
        {icon && (
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 border border-violet-100 shrink-0">
            {icon}
          </div>
        )}
        <div className="min-w-0">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav className="flex items-center gap-1 text-[10px] text-slate-400 mb-0.5">
              {breadcrumbs.map((bc, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <ChevronRight className="h-3 w-3 text-slate-300" />}
                  {bc.href ? (
                    <Link href={bc.href} className="hover:text-slate-600 transition">
                      {bc.label}
                    </Link>
                  ) : (
                    <span className="text-slate-600 font-medium">{bc.label}</span>
                  )}
                </React.Fragment>
              ))}
            </nav>
          )}
          <h1 className="text-lg font-bold text-slate-900 leading-tight">{title}</h1>
          {description && <p className="text-xs text-slate-500 leading-none mt-1">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </header>
  );
}

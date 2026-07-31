'use client';

import { Database, CheckCircle, XCircle, IndianRupee, CornerDownLeft } from 'lucide-react';

const stats = [
  { title: 'Total Transactions', value: '18,645', trend: '', icon: Database, colorClass: 'bg-violet-50 text-violet-600', isPositive: true },
  { title: 'Successful', value: '16,892', trend: '', icon: CheckCircle, colorClass: 'bg-emerald-50 text-emerald-500', isPositive: true },
  { title: 'Failed', value: '1,753', trend: '', icon: XCircle, colorClass: 'bg-rose-50 text-rose-500', isPositive: false },
  { title: 'Total Amount (MRR)', value: '₹ 4,25,78,300', trend: '', icon: IndianRupee, colorClass: 'bg-sky-50 text-sky-600', isPositive: true },
  { title: 'Refunded Amount', value: '₹ 18,45,750', trend: '', icon: CornerDownLeft, colorClass: 'bg-rose-50 text-rose-500', isPositive: false },
];

export default function TransactionsStatsCards() {
  return (
    <div className="mb-0 grid gap-3 grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 select-none overflow-hidden">
      {stats.map((s) => {
        const Icon = s.icon as any;
        return (
          <div key={s.title} className="flex items-center gap-3 bg-white rounded-2xl border border-slate-100 p-2.5 shadow-xs hover:shadow-sm hover:border-slate-200 transition duration-200 min-h-[82px]">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${s.colorClass}`}>
              <Icon className="h-4.5 w-4.5" strokeWidth={2.2} />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider leading-none">{s.title}</p>
              <p className="text-[17px] font-extrabold text-slate-800 leading-none mt-1.5">{s.value}</p>
              {s.trend && (
                <div className="flex items-center gap-0.5 mt-1.5 text-[9px] font-semibold leading-none">
                  {s.isPositive ? (
                    <span className="flex items-center text-emerald-500">
                      <span className="text-[8px] mr-0.5">▲</span>
                      {s.trend}
                    </span>
                  ) : (
                    <span className="flex items-center text-rose-500">
                      <span className="text-[8px] mr-0.5">▼</span>
                      {s.trend}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

